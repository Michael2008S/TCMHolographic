// A review link selects exactly one predeclared scene. Fragments contain no
// text fields, model requests, storage changes, microphone or playback commands.
import {channels} from './routes.js'
import {edges,nodes,pathBetween} from './graph.js'
import {themes} from './themes.js'
import {readings} from './readings.js'
import {stops} from './inscriptions.js'
import {stories} from './explore.js'
import {lessons} from './cases.js'
import {passages} from './passages.js'
import {symbols} from './theory.js'
import {segments,sourceGroups} from './segments.js'
import {hours} from './hours.js'
import {course} from './knowledge.js'

export function sceneCatalog(){
 const scenes=new Map()
 function add(token,label,kind,key,extra={}){
   if(scenes.has(token)||!/^[a-zA-Z0-9+_/\p{Script=Han}-]+$/u.test(token))throw Error('无效复核目标 '+token)
   scenes.set(token,{token,label,kind,key,...extra})
 }
 for(const [id,r] of Object.entries(channels)){
   add('route/'+id,'看完整路线','route',id)
   r.points.forEach((p,index)=>{
     for(const side of r.midline?['M']:['L','R']){
       const name=({L:'左侧',R:'右侧',M:'正中'})[side]
       add('point/'+p.id+'/'+side,p.id+' '+p.name+' · '+name,'point',id,{index,side})
     }
   })
 }
 for(const e of edges){
   const pair=pathBetween(e.from,e.to)
   // Respect graph navigation restrictions on prescription/symptom pairs.
   if(pair.length===1&&pair[0].id===e.id)add('graph/'+e.id,'看图谱关系','graph',e.from,{end:e.to})
 }
 for(const id of Object.keys(course.cards))if(id!=='formula')add('card/'+id,'查看课程卡片','card',id)
 for(const r of readings)add('reading/'+r.key,'对读原文与图解','reading',r.index)
 for(const [i,h] of hours.entries())add('hour/'+h.id,'查看这个时辰','hour',i)
 for(const [i] of stops.entries())add('land/'+(i+1),'定位到这一景','land',i+1)
 for(const id of Object.keys(passages))add('passage/'+id,'查看内部路径','passage',id)
 for(const id of Object.keys(lessons))add('case/'+id,'打开沙盘对照','case',id)
 for(const id of Object.keys(sourceGroups))if(segments(id).length)add('parts/'+id,'查看拆解部件','parts',id)
 for(const id of Object.keys(symbols))if(id!=='off')add('symbol/'+id,'查看传统意象','symbol',id)
 for(const [id] of stories)add('story/'+id,'打开首页图解','story',id)
 add('story/first-walk','进入四步引导','guide','first-walk')
 add('motion/rhythm','观察心肺联动','home','rhythm')
 for(const t of themes){
   add('theme/'+t.id,'查看分镜','theme',t.id,{index:0})
   t.steps.forEach((step,index)=>{
     add('shot/'+t.id+'/'+index,'镜头 '+(index+1),'theme',t.id,{index})
     if(t.id==='lung-two-fingers'&&step.kind==='fork')add('motion/wrist','查看腕后双线','theme',t.id,{index,t:.84})
   })
 }
 return scenes
}
export function sceneLinks(key,scenes){
 const list=[]
 const append=token=>{
   const scene=scenes.get(token)
   if(scene)list.push({token,label:scene.label})
 }
 append(key)
 const [kind,id]=key.split('/')
 if(kind==='route'||kind==='graph'){
   const edge=kind==='graph'?edges.find(e=>e.id===id):null
   const node=edge&&[edge.from,edge.to].map(k=>nodes.get(k)).find(n=>n?.type==='经穴')
   const route=kind==='route'?channels[id]:null
   const points=route?.points||(node?[node]:[])
   for(const p of points)for(const side of ['M','L','R'])append('point/'+p.id+'/'+side)
 }
 if(kind==='theme'){
   const t=themes.find(t=>t.id===id)
   t?.steps.forEach((_,i)=>append('shot/'+id+'/'+i))
   if(t?.note)append('reading/'+t.note.key)
 }
 if(kind==='lung')append('graph/'+id)
 return list
}
export function inspectionFor(hash,digest){
 const prefix='#inspect/'+digest+'/'
 if(!/^[a-f0-9]{64}$/.test(digest)||!hash.startsWith(prefix)||hash.length>384)return null
 let token
 try{token=decodeURIComponent(hash.slice(prefix.length))}catch{return null}
 return sceneCatalog().get(token)||null
}
