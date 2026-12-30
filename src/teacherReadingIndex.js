import {packetBytes,packetSha} from './teacherReadingData.js'
import {studyWording} from './teacherWording.js'
import {reviewedPacket} from './teacherReadingScope.js'
import {editPacket} from './teacherPacket.js'
import {nearReadings} from './teacherLexicon.js'
import {cleanBook,figureQuery} from './teacherBooks.js'

async function checksum(data){
 if(!globalThis.crypto?.subtle)throw Error('此环境不能核对文件。请用本机离线版或 HTTPS 页面。')
 const digest=await globalThis.crypto.subtle.digest('SHA-256',data)
 return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
}
export async function readPacket(input){
 const error='研读包与当前应用版本不匹配，原有资料未变动。'
 if(!input||(typeof input!=='string'&&input.size!==packetBytes))throw Error(error)
 const data=typeof input==='string'?new TextEncoder().encode(input):new Uint8Array(await input.arrayBuffer())
 if(data.byteLength!==packetBytes||await checksum(data)!==packetSha)throw Error(error)
 const previous=new Map()
 const source=await editPacket(data,(id,title)=>previous.set(id,cleanBook(title)))
 if(source.schema!=='guanluo.reader/2'||source.scope!=='local-study'||source.review!=='pending')throw Error(error)
 const packet=reviewedPacket(source,packetSha)
 const entries=new Map(),aliases=new Map(),buckets=new Map(),terms=new Map(),subjects=new Map()
 const pack=(x,id,tag)=>{
   const item={...x,id,tag,private:true,organs:[],tags:[],rows:x.rows||[],next:x.next||[]}
   entries.set(id,item)
   aliases.set(cleanBook(id),item)
   if(item.background)return
   for(const b of item.bids)for(const k of [b,b.split('.')[0]]){
    if(!buckets.has(k))buckets.set(k,new Set())
    buckets.get(k).add(id)
   }
 }
 for(const [key,theme,kind,a,verb,b,why,limit,anchors,names] of packet.cards){
   const bids=anchors.split(' ')
   const title=a+' · '+verb+b
   const background=packet.background.has(key)
   pack({title,answer:why,limit,bids,background,keywords:[theme,names].join(' '),
    rows:[{group:kind,from:a,verb,to:b,note:why,kind,bids}]},key,background?'背景旁读':'研读卡 · '+kind)
   if(background)continue
   // Exact subjects are optional alternatives. Never change the first
   // teacher result or fold two homonyms into a single private card.
   const subject=cleanBook(a)
   if(subject){
     if(!subjects.has(subject))subjects.set(subject,[])
     subjects.get(subject).push(key)
   }
 }
 for(const [key,title,group,a,verb,b,why,limit,anchors,next] of packet.figures){
   const bids=anchors.split(' ')
   pack({title:key+' '+title,answer:a+verb+b+'。'+why,limit:limit||'这里只讨论课中这组关系，不能代替完整论证。',bids,
     rows:[{group,from:a,verb,to:b,note:why,kind:'编者读图',bids}],next},key,'图表')
 }
 const sections=new Map()
 for(const [bid,path,end,ids,band,direct] of packet.chapters){
   const list=ids.map(id=>entries.get(id)).filter(Boolean)
   const name=path.split(' / ').at(-1)
   pack({title:name,band,answer:path+'。本节可查 '+list.length+' 张研读卡。',limit:'同一材料可用于多个专题。请按所选卡片核对。',bids:[bid,end],
    next:ids,keywords:band+' '+path,rows:list.map(t=>({...t.rows[0],group:'研读卡',link:t.id}))},'h.'+bid,'篇目')
    for(const cid of direct){
      if(!sections.has(cid))sections.set(cid,[])
      sections.get(cid).push('h.'+bid)
    }
 }
 // 只沿编者已明确列出的主职、专题、推演、选读关联，保留卡片自己的原段。
 for(const [key,links] of [...Object.entries(packet.expanded),...Object.entries(packet.trials).map(([id,r])=>[id,r.claims])])
   for(const cid of links)entries.get(cid).next.push(key)
 const byTopic=new Map(),paths=[]
 const topicKey=raw=>cleanBook(raw).replace(/^(?:什么是|请讲讲|再讲讲|讲一讲|讲讲|说说)|(?:是什么|是什么意思|如何理解|怎么理解|怎么读|呢)$/g,'')
 for(const [id,title,answer,words,ids,next] of packet.paths){
   const list=ids.map(k=>entries.get(k))
   const bids=[...new Set(list.flatMap(t=>t.bids))]
   pack({title,answer,keywords:words,bids,next,limit:'这是编者编排的选读路线。每步分别核对，原清单的候选范围另列。',
     rows:list.map(t=>({...t.rows[0],group:'逐题选读',link:t.id}))},id,'选读','t='+id.slice(1))
   const path=entries.get(id)
   paths.push(path)
   for(const t of list)t.next.push(id)
   for(const k of [id,title,...words.split(' ')])byTopic.set(topicKey(k),path)
 }
 for(const [id,parents] of sections)entries.get(id).next.push(...parents)
 function pathFor(raw){return byTopic.get(topicKey(raw))}
 for(const [key,ids] of packet.terms)terms.set(cleanBook(key),ids.split(' '))
 function definitions(q){
   const head=q.replace(/^(?:请|解释|讲一下|讲讲|说说|何谓|何为|什么是|什么叫|怎么理解|如何理解|怎样理解)+/,'')
    .replace(/(?:指什么|的含义|的意思|的定义|是什么|是指什么|是什么意思|什么意思|怎么理解|如何理解|呢|啊)$/,'')
   return terms.get(head)||[]
 }
 const lookup=Array.from(entries.values()).filter(t=>!t.background).map(t=>[t,cleanBook(t.title),cleanBook((t.keywords||'')+t.answer+(t.tag==='图表'?t.limit:''))])
 function figures(q){
   const m=figureQuery(q)
   if(!m)return
   const [key,n]=[m[3]||m[4],Number(m[2]||m[5])]
   const vols=m[1]?['a一1'.includes(m[1])?'A':'B']:['A','B']
   const values=vols.map(v=>entries.get(v+key+n)).filter(Boolean)
   // 图号在两册分别起算，仅在文字能消歧时选择其中一册。
   if(values.length>1&&m[6]){
     const hint=m[6].replace(/里面|怎么|为何|为什么|中有|两个|两处|写的|里的|中的|是不是|是否|里|的|有|出现|印着/g,'')
     if(hint.length>1){
       const matching=values.filter(t=>cleanBook(t.title+t.answer+t.limit).includes(hint))
       if(matching.length)return matching
     }
   }
   return values
 }
 function find(raw,limit=18){
   const q=cleanBook(raw)
   if(!q)return []
   const exact=aliases.get(q)
   if(exact)return [exact]
   // An exact earlier heading is a search key, never an answer or a
   // second version of the same card. Keep ambiguous headings separate.
   const known=[]
   for(const [id,word] of previous)if(word===q&&entries.has(id)&&!entries.get(id).background)known.push(entries.get(id))
   if(known.length)return known.slice(0,limit)
   const path=pathFor(q)
   const figs=path?null:figures(q)
   if(figs)return figs
   if(/^[ab][rk][a-hj-np-z2-9]{6}$/.test(q))return Array.from(buckets.get(q.toUpperCase())||[]).slice(0,limit).map(id=>entries.get(id))
   const matches=definitions(q)
   const tokens=raw.trim().split(/\s+/g).map(cleanBook).filter(Boolean)
   const score=(t,k,v)=>t===path?150:matches.includes(t.id)?100:k===q?80:k.startsWith(q)?60:k.includes(q)?40:v.includes(q)?20:
     tokens.length>1&&tokens.every(x=>k.includes(x)||v.includes(x))?15:0
   return lookup.map(([t,k,v])=>[t,score(t,k,v)]).filter(x=>x[1]>0)
     .sort((a,b)=>b[1]-a[1]).slice(0,limit).map(([item])=>item)
 }
 function near(q,limit){
   q=studyWording(q)
   const part=/^(第一册[上下]篇|第二册专题)/.exec(q)
   if(part){
     const scope=lookup.filter(([t])=>sections.get(t.id)?.some(id=>entries.get(id).band.endsWith(part[0])))
     const topic=q.slice(part[0].length).replace(/(?:是|怎么|怎样|如何|讲了|讲|说了|说|谈|关于|的|什么|主要|有哪些|哪些|内容|概况|目录|包括|哪几章)/g,'')
     if(topic.length>1)return nearReadings(topic,scope,limit)
     if(topic)return scope.filter(([t])=>t.title.startsWith(topic)).slice(0,6).map(([item])=>({item,hits:[topic]}))
     return lookup.filter(([t])=>t.band?.endsWith(part[0])&&!t.keywords.includes(' / '))
       .map(([item])=>({item,hits:[part[0]]}))
   }
   return nearReadings(q,lookup,limit)
 }
 const background=Array.from(entries.values()).filter(t=>t.background)
 const sameSubject=term=>(subjects.get(cleanBook(term))||[]).map(id=>entries.get(id))
 return {find,near,definitions,paths,pathFor,sameSubject,background,findChapters:()=>[...entries.values()].filter(t=>t.tag==='篇目'),get:key=>entries.get(key),size:entries.size,terms:terms.size,
  cards:packet.cards.length,figures:packet.figures.length,chapters:packet.chapters.length,
  expanded:packet.expanded,trials:packet.trials}
}

// 经典对读只列题目和课程编号。内部来源字段及文件位置不参与显示。
export function readPairs(raw){
 const pairs=[]
 try{
   for(const [id,title,keywords,lessons,bids] of JSON.parse(raw||'[]')){
     if(!/^[a-z][a-z0-9._-]{0,95}$/i.test(id)||typeof title!=='string'||typeof keywords!=='string'||
        !Array.isArray(lessons)||!Array.isArray(bids)||!bids.every(x=>/^[AB]R[A-HJ-NP-Z2-9]{6}$/.test(x)))continue
     const text=cleanBook([id,title,keywords,...lessons,...bids].join(' '))
     pairs.push({id,title:studyWording(title),lessons,bids,text})
   }
 }catch{return []}
 return pairs
}
export function pairMatches(pairs,{q='',item,bids}={}){
 if(item||bids)return pairs.filter(p=>(!bids&&p.lessons.includes(item.parent||item.id))||
   (bids||item.bids).some(b=>p.bids.includes(b)))
 const tokens=q.replace(/经典对读|文献对读|^对读|^查书/g,' ').split(/[\s、，,和与的]+/).map(cleanBook).filter(Boolean)
 return pairs.filter(p=>tokens.every(word=>p.text.includes(word)))
}
