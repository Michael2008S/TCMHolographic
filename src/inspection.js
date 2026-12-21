// A review link selects exactly one predeclared scene. Fragments contain no
// text fields, model requests, storage changes, microphone or playback commands.
import {fieldAreas} from './fieldCatalog.js'
import {topics} from './observationTopics.js'
import {lessons as rings} from './ringLessons.js'
import {shotId} from './wristShot.js'
import {availableShots} from './shotOptions.js'
import {title} from './storyboard.js'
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
   if(scenes.has(token)||!/^[a-zA-Z0-9+_./\p{Script=Han}-]+$/u.test(token))throw Error('无效复核目标 '+token)
   scenes.set(token,{token,label,kind,key,...extra})
 }
 for(const t of topics)add('observation/'+t.id,'打开科普问题','observation',t.id)
 // Ring lessons can be checked without opening a personal record or a form.
 for(const {shape,name} of rings)add('rings/'+shape,'看'+name,'anatomy',shape)
 for(const s of availableShots()){
   const lateral=['route','point','fork','belongs'].includes(s.kind)||/^(wrist|ankle)\./.test(s.id)
   if(lateral&&!s.side)continue
   for(const axis of s.kind==='slice'?['x','y','z']:[null]){
     const step=axis?{...s,axis}:s
     const token=['clip',s.kind,shotId(s),s.side||axis].filter(Boolean).join('/')
     add(token,title(s)+(axis?' · '+axis:''),'clip',step,{t:s.kind==='fork'?.84:.5})
   }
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
 for(const [area,[label]] of Object.entries(fieldAreas))add('parts/field-'+area,'全身分层 · '+label,'field',area)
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
 const [kind,id,part,axis]=key.split('/')
 if(kind==='shot'){
   const base='clip/'+id+'/'+part
   if(axis)append(base+'/'+axis)
   else for(const suffix of ['','/L','/R','/M'])append(base+suffix)
 }
 if(kind==='check')append('observation/'+id)
 if(kind==='rings')append('route/'+rings.find(r=>r.shape===id)?.route.id)
 if(kind==='parts'&&id.startsWith('study-')){
   const [,study,side]=id.split('-')
   for(const token of scenes.keys())if(token.startsWith('clip/detail/'+study+'.')&&(!side||token.endsWith('/'+side)))append(token)
 }
 if(key==='parts/lobe-fit')for(const i of [22,3,4,5,23,6,7,8,24,9,10,11,25,12,13,14,26,15,16,17])append('clip/detail/pulmonary.'+i)
 if(key==='motion/qi-compare')for(const token of ['symbol/qi','clip/detail/cage.31','clip/detail/pulmonary.19'])append(token)
 if(key==='motion/valves')for(const i of [4,5,6,7])for(const mode of ['detail','solo'])append('clip/'+mode+'/cardiac.'+i)
 if(key==='motion/study-breath')for(const id of ['cage.1','pulmonary.19','pulmonary.3','pulmonary.22','pulmonary.26'])append('clip/detail/'+id)
 if(key==='motion/wrist')for(const side of ['L','R'])append('clip/fork/LU/'+side)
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
