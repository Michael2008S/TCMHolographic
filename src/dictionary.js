import {enabledPacks} from './extensionPacks.js'
import {channels} from './routes.js'
import {normalize} from './knowledge.js'
import {catalog} from './structures.js'
import {sources} from './graph.js'
import {shotEvidence} from './shotEvidence.js'

import {glossary} from './glossary.js'
export {glossary}
const hints={lungs:'估算轮廓，观察两侧形态和气道的位置。',heart:'围绕心脏旋转，比较正面、侧面和背面的外形。',diaphragm:'可在心肺联动中对照膈肌轮廓的起伏。',hands:'把视角转到掌侧，对照手指和腕部。',airway:'从粗到细观察分支，试试转到背面。',feet:'转向足底，沿脚跟看到脚趾。',ribs:'从侧面观察肋骨围出的空间。',eyes:'可与颅面骨和虹膜叠加观察。'}
const aliases={lungs:'肺 肺部',heart:'心',liver:'肝',kidneys:'肾 肾脏',eyes:'眼球',hands:'手掌',feet:'脚',skull:'头骨 颅骨',digestive:'胃',airway:'气管',ribs:'肋骨'}
let index
export function dictionary(){
 if(index)return index
 const list=glossary.map(([name,note,topic,link],i)=>({name,note,topic,link,group:'入门',key:'glossary/'+i,source:'观络 · 图谱导读'}))
 for(const [id,name] of catalog)list.push({name,note:hints[id]||'可在人体图层中单独查看这一组结构，旋转模型比较轮廓。',alias:aliases[id],group:'人体',key:'organ/'+id,place:'organ:'+id,
   source:id==='lungs'?'观络 · 估算外形':'BodyParts3D 4.0 · 模型分组'})
 for(const r of Object.values(channels)){
   list.push({name:r.name,alias:r.id,note:r.summary,group:'经脉',key:'route/'+r.id,place:'route:'+r.id,source:'传统图解 · '+r.id+' · '+r.direction})
   r.points.forEach(({name,id},i)=>list.push({name,alias:id,note:r.name+'的第 '+(i+1)+' 个图谱标记。模型位置仅供观察。',group:'穴名',key:'route/'+r.id,place:'point:'+id,source:'GB/T 12346—2021 · '+id,url:sources.STD.url}))
 }
 index=list
 return list
}
export function findTerms(raw,group='全部',extras=[]){
 const q=normalize(raw)
 const items=dictionary().concat(extras).filter(row=>group==='全部'||row.group===group)
 if(!q)return items
 const rank=row=>{
   const words=[row.name,...(row.alias||'').split(' ')].map(normalize)
   if(words.includes(q))return 0
   if(words.some(s=>s.includes(q)))return 1
   return normalize(row.note).includes(q)?2:3
 }
 return items.map(row=>({row,score:rank(row)})).filter(v=>v.score<3).sort((a,b)=>a.score-b.score).map(v=>v.row)
}
export function bindDictionary(){
 const $=id=>document.getElementById(id)
 const dialog=$('glossary'),dl=dialog.querySelector('dl'),input=$('termSearch'),group=$('termGroup'),more=$('moreTerms')
 for(const kind of ['全部','入门','人体','经脉','穴名'])group.add(new Option(kind,kind))
 let limit=6,extras=[]
 function render(reset=true){
   if(reset){limit=input.value||group.value!=='全部'?30:6;dialog.scrollTop=0}
   const list=findTerms(input.value,group.value,extras)
   $('termCount').textContent=list.length?'共 '+list.length+' 条 · 按图谱目录整理，待复核':'没有找到，试试换一个词或编号'
   dl.replaceChildren()
   for(const item of list.slice(0,limit)){
     const dt=document.createElement('dt'),dd=document.createElement('dd')
     dt.textContent=item.name+(item.group==='穴名'?' '+item.alias:'')
     if(item.topic||item.place){
       const b=document.createElement('button')
       b.textContent=(item.link||'定位')+' ↗'
       if(item.topic)b.dataset.topic=item.topic
       if(item.place)b.dataset.place=item.place
       b.onclick=()=>{
         dialog.close()
         window.dispatchEvent(new CustomEvent('guanluo:dictionary',{detail:item}))
       }
       dt.append(b)
     }
     dd.textContent=item.note
     const ref=document.createElement('small')
     ref.textContent=item.source+' · '+item.key
     const url=item.group==='经脉'?shotEvidence({kind:'route',id:item.alias}).find(r=>r.type==='古籍对读')?.url:item.url
     if(url){
       const a=document.createElement('a')
       a.href=url;a.rel='noreferrer noopener';a.target='_blank';a.textContent=' 查阅资料 ↗'
       ref.append(a)
     }
     dd.append(ref);dl.append(dt,dd)
   }
   more.hidden=limit>=list.length
 }
 more.onclick=()=>{limit+=30;render(false)}
 input.oninput=group.onchange=()=>render()
 $('terms').onclick=()=>{
   extras=enabledPacks().filter(p=>p.kind==='resource').flatMap(pack=>pack.data.entries.map(entry=>({
     group:'扩展',name:entry.name,note:entry.text,source:'扩展 · 待复核 · '+pack.author+' · '+entry.source,
     key:pack.id,place:'addon:'+entry.key,link:'看参考画面'
   })))
   group.querySelector('[value="扩展"]')?.remove()
   if(extras.length)group.add(new Option('扩展','扩展'))
   group.value='全部';input.value=''
   dialog.showModal();render()
 }
 $('closeTerms').onclick=()=>dialog.close()
}
