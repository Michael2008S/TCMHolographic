import {pointLessons} from './pointLessons.js'
import {shotId} from './wristShot.js'
import {channelLessons} from './channelLessons.js'
import {frameShots,soloFrames} from './frameShots.js'
import {channels,routeSide} from './routes.js'
import {topicShots} from './topicShots.js'
import {detailShots} from './detailShots.js'
import {relationShots} from './relationShots.js'
import {nodes} from './graph.js'
import {title} from './storyboard.js'

// Reconstruct the entire vocabulary at both ends. No prompt, conversation,
// arbitrary label or URL from the browser can enter a provider message.
const vocabulary=new Map()
export const shotKey=step=>step.kind+':'+shotId(step)+(step.side==null?'':':'+step.side)
function register(kind,id,sides=[],preset={}){
 const base={kind,id,...preset}
 for(const item of [base,...sides.map(side=>({...base,side}))])vocabulary.set(shotKey(item),item)
}
for(const [id,c] of channelLessons)register('chain',id,c.channel?['L','R']:[])
register('fork','LU',['L','R'])
register('fork','LU',['L','R'],{hands:true})
for(const {kind,id} of [...frameShots,...soloFrames])register(kind,id)
for(const {kind,id} of topicShots){
 register(kind,id)
 if(kind==='part')register('slice',id)
}
for(const {kind,id} of detailShots)register(kind,id,/^(wrist|ankle)\./.test(id)?['L','R']:[])
for(const id of relationShots.keys())for(const kind of ['relation','recap'])register(kind,id)
for(const id of ['chest',...Object.values(channels).map(r=>r.organ).filter(Boolean)]){
 register('organ',id);register('slice',id)
}
for(const r of Object.values(channels)){
 const sides=r.midline?['M']:['L','R']
 register('route',r.id,sides)
 for(const p of r.points)register('point',p.id,sides)
}
for(const {id,channel} of pointLessons.values())register('belongs',id,channels[channel].midline?['M']:['L','R'])
export const availableShots=()=>[...vocabulary.values()].map(s=>({...s}))
function candidates(keys){
 if(!Array.isArray(keys)||!keys.length||keys.length>6||keys.some(k=>!vocabulary.has(k)))throw Error('keys')
 const list=keys.map(k=>vocabulary.get(k))
 function extra(key){
   const step=vocabulary.get(key)
   if(step&&!list.includes(step))list.push(step)
 }
 for(const {kind,id,side} of list.slice()){
   if(kind==='route'){
     const r=channels[id]
     if(r.organ)extra('organ:'+r.organ)
     for(const i of [0,r.points.length-1])extra(shotKey({kind:'point',id:r.points[i].id,side:side&&routeSide(r,side,null,i)}))
   }
   if(kind==='organ')extra('slice:'+id)
   if(kind==='point'){
     const [,code,i]=nodes.get(id).action
     extra(shotKey({kind:'route',id:code,side:side&&routeSide(channels[code],side,i)}))
   }
 }
 return list
}
export function options(keys){
 return candidates(keys).map((s,index)=>({index,name:title(s),required:index<keys.length}))
}
export function checkedPlan(keys,shots){
 return validate(keys,shots,20)
}
// A saved local lecture can take three minutes. Provider and extension
// plans keep their original, stricter 20 second per-shot bound.
export function checkedLocalPlan(keys,shots){
 return validate(keys,shots,30)
}
function validate(keys,shots,maxSeconds){
 const choices=candidates(keys)
 if(!Array.isArray(shots)||shots.length<keys.length||shots.length>6)throw Error('count')
 let expected=0
 const seen=new Set()
 const plan=shots.map(({index,seconds,view='auto',axis='z'})=>{
   if(!Number.isInteger(index)||!choices[index]||seen.has(index))throw Error('index')
   seen.add(index)
   if(index<keys.length&&index!==expected++)throw Error('order')
   if(!Number.isInteger(seconds)||seconds<4||seconds>maxSeconds||
      !['auto','front','rear','side'].includes(view)||!['x','y','z'].includes(axis))throw Error('camera')
   const step=choices[index]
   return {...step,seconds,...(step.kind==='slice'?{axis}:['organ','part'].includes(step.kind)&&view!=='auto'?{view}:{})}
 })
 if(expected!==keys.length)throw Error('missing')
 return plan
}
