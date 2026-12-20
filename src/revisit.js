import {components,detailMark} from './detailProgress.js'
import {frameFor,frameGroups} from './teachingFrames.js'

const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
// Calendar days survive daylight-saving and month changes. Archived IDs have
// no timestamps. Never treat them as evidence of a visit on a specific day.
export function revisit(value,now,tracking){
 const yesterday=day(now)-1
 const list=[...value.saved,...(tracking?value.recent:[])]
 for(const {at,scene} of list.sort((a,b)=>b.at-a.at)){
   if(day(new Date(at))!==yesterday)continue
   const {component:c,frame:f}=detailMark(scene)
   if(!c&&!f)continue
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
export function revisitPanel(root,entry,open,compare){
 const box=document.createElement('section')
 box.id='yesterday'
 const title=document.createElement('strong')
 title.textContent='昨天看过 · '+entry.name
 box.append(title)
 function add(text,run){
   const b=document.createElement('button')
   b.type='button';b.textContent=text;b.onclick=run
   box.append(b)
 }
 add('回到原画面',()=>open(entry.scene))
 for(const item of entry.alternatives)add(item.text,()=>compare(item.scene))
 root.prepend(box)
}
