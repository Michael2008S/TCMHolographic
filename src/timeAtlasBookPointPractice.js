import {figure,row,text,line} from './timeAtlasStudyKit.js'
import {blue,gold,ink,mint,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// Advance both dimensions. 12 and 5 have no common factor, so each pair
// occurs once before the initial question comes round again.
const deck=Array.from({length:60},(_,n)=>({channel:n%12,shu:(n+1)%5}))
const position=(i,j)=>deck.findIndex(x=>x.channel===i&&x.shu===j)

function problem({channel:i,shu:j,side,first:x1,second:x2},c){
 const r=c.shuRows[i],p=r.points[j],peer=c.shuRows[i^1],other=peer.points[j]
 const channel=c.short[i],head=r.yin?'阴经':'阳经'
 const [a,b]=positions(position(i,j))
 const candidate=r.points.find(pt=>pt.alias)
 const name=t=>t.alias?t.name+'（候选）':t.name
 const next=r.points[(j+1)%5]
 const option=(pt,ch)=>[name(pt),'它在'+ch+'的'+pt.role+'列。']
 const first=ask('哪一穴在这一列',a,
   [name(p),'在'+channel+'的第'+(j+1)+'列。'+(p.alias?'这个简称有不同候选，仍待专业核对。':'编号只用来查图谱。')],
   option(next,channel),option(other,c.short[i^1]))
 const extra=r.points.find(q=>q.phase!==p.phase&&q.phase!==other.phase&&q.phase===r.element)||next
 const alt=extra.phase===other.phase?r.points[(j+4)%5]:extra
 const second=ask('这一列配哪一行',b,
   [p.phase,'对应'+head+'的'+p.role+'列。沿井到合读作'+r.sequence+'。'],
   [other.phase,'这是'+(r.yin?'阳':'阴')+'经同列的读法。'],
   [alt.phase,'在'+head+'排到'+alt.role+'列。'+(alt.phase===r.element?'整条经的配行另读。':'')])
 const focus=channel+' · '+p.role+'穴'
 const scene=c.markedPoint(p.code,side,p.alias?'名称候选 · 待核':p.role+'穴 · '+p.phase)
 if(p.alias)scene.legend='只标图谱候选 · 简称待核'
 return {focus,subject:channel,questions:[first,second],
   controls:row('换经保留列','channel',c.short,i,4)+
     row('图谱参照侧','side',c.network.sideLabels,side,2),
   instruction:'在'+c.network.main[i]+'找'+p.role+'穴。先确定它在五输里的次序，再想这条经用哪种表头。',
   before:'点图中角色可换列。核对后展开全行和图谱标记。',
   diagram:done=>{
     const pins=[]
     const cells=r.points.map((q,n)=>{
       const x=32+64*n,tone=n===j?gold:mint
       const selected=n===j
       pins.push([x,25,'shu',n,q.role,selected,52,gold])
       const word=first.choices[x1]?.[0].split('（')[0]
       return line(x,42,x,56,selected?gold:ink)+
         text(x,70,done?q.name+(q.alias?'*':''):selected?word||'？':'·',tone,13)+
         text(x,96,done?q.phase:selected?second.choices[x2]?.[0]||'？':'·',blue)
     }).join('')
     return figure(channel+'的五输角色，'+(done?'展开穴名和配行':'点选一列，待补穴名和配行'),111,line(32,25,288,25,ink)+cells,pins)
   },
   after:p.code+' · '+name(p)+'。本经配'+r.element+'，五输'+p.role+'列配'+p.phase+'。'+
     (candidate?'* '+candidate.name+'为简称候选，待核。':'')+'人体只作位置参照。',
   preview:{lights:[],routes:[i],legend:'先看本经 · 核对后标点'},scene,
   rows:[[p.code,j,'查此列 · '+name(p)],['Q08',r.yin?1:2,'对照 · '+head+'五输'],[p.code,5,'另读 · 经水']],
   cards:['W12',r.yin?'J04':'J03'],
   links:[reading('还原本经五输',19,{tab:1,channel:i,shu:j,side}),
     reading('换到'+c.short[i^1]+'同一列',133,{channel:i^1,shu:j,side}),
     candidate&&reading('核对两个同名候选',122,{duet:candidate.code==='GB44'?1:0,side})],
   quiz:['换到'+c.short[i^1]+'，仍读'+p.role+'列，应当配哪一行？',second.choices.map(x=>x[0]),second.choices.findIndex(x=>x[0]===other.phase),
     c.short[i^1]+'换用了'+(r.yin?'阳经':'阴经')+'的次序。'+other.role+'列配'+other.phase+'，与人体侧别无关。']}
}

export const pointPractice=practice(133,{channel:0,shu:1,side:0},problem,(s,k,n)=>{
 if(k==='side'){s.side=n;return false}
 if(k==='nextPair'){Object.assign(s,deck[(position(s.channel,s.shu)+1)%deck.length]);return}
 if(k!=='channel'&&k!=='shu'||s[k]===n)return false
 s[k]=n
})
