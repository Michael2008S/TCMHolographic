// Positions in the verified local packet, valid for this digest only.
// They identify no edition, source file or page. A new digest requires a
// fresh review. The private master index lives outside this application.
const reviewed='d7cf82620b546e4338718b29352df87f7dfafd1f409f0e8f31ad3fa2860160ac'
const reserved=[63,65,66,81,82,159,160,161,164,165,166,167,168,169,307,509,792,1080,1093,1134,1135,1147,1151,1159,1186,1241]
const optional=[58,67,70,71,72,74,79,83,85,88,95,97,101,102,103,106,171,220,300,1082,1086,1087,1139,1141,1142,1145,1149,1152,1154,1157,1187,1188,1238,1281]
const words=s=>s.split(' ').filter(Boolean)
export function reviewedPacket(packet,sha){
 if(sha!==reviewed||packet.cards?.length!==1323)throw Error('请核对研读包版本，内置课程仍可使用。')
 return forTeaching(packet,reserved,optional)
}

// Discard before indexing, including the second-order references. A shared
// anchor does not grant access to the other card, even on a deep link.
export function forTeaching(packet,hold,optional){
 const blocked=new Set(hold.map(i=>packet.cards[i][0]))
 const background=new Set(optional.map(i=>packet.cards[i][0]))
 const hidden=new Set(hold.flatMap(i=>words(packet.cards[i][8])))
 const available=b=>!hidden.has(b)
 const current=id=>!blocked.has(id)&&!background.has(id)
 const cards=[],subjects=new Map()
 for(const row of packet.cards){
   const [id]=row
   if(blocked.has(id))continue
   const refs=words(row[8]).filter(available)
   if(!refs.length)continue
   const item=row.slice()
   item[8]=refs.join(' ')
   cards.push(item)
   subjects.set(id,item[3])
 }
 const taught=id=>current(id)&&subjects.has(id)
 const figures=packet.figures.filter(f=>words(f[8]).every(available))
 const figuresAllowed=new Set(figures.map(f=>f[0]))
 const omitted=new Set(packet.figures.map(f=>f[0]).filter(id=>!figuresAllowed.has(id)))
 const dropped=new Set(packet.cards.map(r=>r[0]).filter(id=>!subjects.has(id)))
 const allowed=id=>current(id)&&!omitted.has(id)&&!dropped.has(id)
 const chapters=[]
 for(const [bid,label,end,ids,band,links] of packet.chapters){
   const open=ids.filter(taught)
   if(!open.length||!available(bid))continue
   const a=subjects.get(open[0]),b=subjects.get(open.at(-1))
   const title=open.length===ids.length?label:'专题 / '+a+(a===b?'':'与'+b)
   chapters.push([bid,title,available(end)?end:bid,open,band,links.filter(taught)])
 }
 const terms=packet.terms.map(([word,ids])=>[word,words(ids).filter(taught).join(' ')]).filter(t=>t[1])
 const paths=packet.paths.filter(p=>p[4].every(taught))
 const droppedPaths=new Set(packet.paths.filter(p=>!paths.includes(p)).map(p=>p[0]))
 const next=ls=>ls.filter(id=>allowed(id)&&!droppedPaths.has(id))
 const expanded=Object.fromEntries(Object.entries(packet.expanded).map(([k,v])=>[k,v.filter(taught)]))
 const trials=Object.fromEntries(Object.entries(packet.trials).filter(([,t])=>t.claims.every(taught)&&t.bids.every(available)))
 return {cards,background,terms,chapters,expanded,trials,
   figures:figures.map(f=>[...f.slice(0,9),next(f[9])]),
   paths:paths.map(p=>[...p.slice(0,5),next(p[5])])}
}
