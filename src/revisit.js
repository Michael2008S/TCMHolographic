import {hours} from './hours.js'
import {readings} from './readings.js'
import {wristQuiz} from './wristQuiz.js'
import {traditionalText} from './chineseScript.js'
import {components,detailMark} from './detailProgress.js'
import {frameFor,frameGroups} from './teachingFrames.js'

// A saved tour, reading, channel or hour can be revisited without
// recording answers, search history or a separate return timestamp.
export function readingReturn(scene){
 const step=scene.kind==='projection'?scene.plan.steps[scene.plan.index]:null
 const previous=scene.kind==='reading'&&readings.find(r=>r.key===scene.reading.key)
 const id=previous?.id||(['route','clock'].includes(scene.kind)?scene.path.id:
   ['route','fork'].includes(step?.kind)?step.id:step?.kind==='point'?step.id.replace(/\d+$/,''):'')
 const i=hours.findIndex(h=>h.id===id)
 if(i<0)return
 const item=hours[i],lines=readings.filter(r=>r.id===id&&r.kind!=='deep')
 const links=[]
 for(const row of lines)if(previous!==row)links.push({key:'reading:'+row.key,text:'「'+row.line+'」',type:'reading'})
 if(scene.kind!=='route')links.push({key:'route:'+id,text:item.name,type:'route'})
 if(scene.kind!=='clock')links.push({key:'topic:clock/'+i,text:item.label+' · '+item.span,type:'clock'})
 return {name:previous?'「'+previous.line+'」':step?.kind==='fork'?'腕后两条线':item.name,links,id}
}

const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
// Calendar days survive daylight-saving and month changes. Archived IDs have
// no timestamps. Never treat them as evidence of a visit on a specific day.
export function revisit(value,now,tracking){
 const yesterday=day(now)-1
 const list=[...value.saved,...(tracking?value.recent:[])]
 for(const {at,scene} of list.sort((a,b)=>b.at-a.at)){
   if(day(new Date(at))!==yesterday)continue
   const {component:c,frame:f}=detailMark(scene)
   if(!c&&!f){
     const reading=readingReturn(scene)
     if(reading)return {at,scene,...reading,alternatives:[]}
     continue
   }
   const name=(c?.label||'气机图例')+(f?' · '+f.label:'')
   const alternatives=[]
   const add=(item,label)=>{
     if(!item||item===c)return
     const target={...item.scene}
     if(f&&frameFor(target,f.id))target.frame=f.id
     if(scene.anatomy?.plate?.family&&c.part.family===item.part.family)target.family=true
     if(scene.anatomy?.plate?.solo>=0)target.solo=true
     if(target.solo&&target.frame&&!frameFor(target,f.id))delete target.frame
     alternatives.push({text:label+' · '+item.label,scene:target})
   }
   if(c){
     const {id,side,focus}=c.scene
     const opposite=components.get([id,side==='L'?'R':'L',focus].join('.'))
     add(opposite,'另一侧')
     // Adjacency here means catalogue order, never inferred spatial proximity.
     const group=[...components.values()].filter(i=>i.group===c.group)
     const related=group.filter(i=>c.part.lobe?i.part.lobe&&i.label[0]===c.label[0]:
       c.part.family?c.part.family===i.part.family:i.part.group===c.part.group)
     const items=related.length>1?related:group
     const next=items[(items.indexOf(c)+1)%items.length]
     add(next,c.part.lobe?'同侧肺叶':related.length>1?'同组下一项':'目录下一项')
   }
   if(f){
     const choices=frameGroups[f.group],next=choices[(choices.indexOf(f)+1)%choices.length]
     const original=c?c.scene:{kind:'image',symbol:'qi'}
     const target={...original,frame:next.id}
     if(c&&scene.anatomy?.plate?.solo>=0)target.solo=true
     if(frameFor(target,next.id))alternatives.push({text:'下一帧 · '+next.label,scene:target})
   }
   return {name,at,scene,alternatives}
 }
}
export function revisitPanel(root,entry,open,compare,visit){
 const lang=document.documentElement.lang
 const say=(cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
 const box=document.createElement('section')
 box.id='yesterday'
 const title=document.createElement('strong')
 title.textContent=say('昨天看过 · ','Yesterday · ')+(lang==='en'&&entry.id?entry.id:entry.name)
 box.append(title)
 function add(text,run){
   const b=document.createElement('button')
   b.type='button';b.textContent=text;b.onclick=run
   box.append(b)
 }
 add(say('回到原画面','Resume'),()=>open(entry.scene))
 if(entry.links){
   const hint=document.createElement('p')
   hint.textContent=say('先回想沿哪条线走，再读一句原文。时辰配属另有来源。','Recall the path and check an excerpt. Hour pairings have a separate source.')
   for(const link of entry.links){
     const [zh,en]={route:['看路线','Trace path'],clock:['换到时辰','Hour'],reading:['读摘句','Read']}[link.type]
     const name=lang==='en'&&link.type!=='reading'?(link.type==='route'?entry.id:link.text.split(' · ')[1]):link.text
     add(say(zh,en)+' · '+name,()=>visit(link.key))
   }
   box.append(hint)
   if(entry.id==='LU'){
     const quiz=document.createElement('div')
     quiz.className='wristQuiz'
     wristQuiz(quiz,lang,()=>open(entry.scene))
     box.append(quiz)
   }
 }
 for(const item of entry.alternatives)add(item.text,()=>compare(item.scene))
 root.prepend(box)
}
