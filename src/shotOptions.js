import {channels} from './routes.js'
import {nodes} from './graph.js'
import {title} from './storyboard.js'

// Reconstruct the entire vocabulary at both ends. No prompt, conversation,
// arbitrary label or URL from the browser can enter a provider message.
const vocabulary=new Map()
function register(kind,id){vocabulary.set(kind+':'+id,{kind,id})}
register('fork','LU')
for(const id of ['chest',...Object.values(channels).map(r=>r.organ).filter(Boolean)]){
 register('organ',id);register('slice',id)
}
for(const r of Object.values(channels)){
 register('route',r.id)
 for(const p of r.points)register('point',p.id)
}
export const availableShots=()=>[...vocabulary.values()].map(s=>({...s}))
export const shotKey=step=>step.kind+':'+step.id
function candidates(keys){
 if(!Array.isArray(keys)||!keys.length||keys.length>6||keys.some(k=>!vocabulary.has(k)))throw Error('keys')
 const list=keys.map(k=>vocabulary.get(k))
 function extra(key){
   const step=vocabulary.get(key)
   if(step&&!list.includes(step))list.push(step)
 }
 for(const {kind,id} of list.slice()){
   if(kind==='route'){
     const r=channels[id]
     if(r.organ)extra('organ:'+r.organ)
     extra('point:'+r.points[0].id)
     extra('point:'+r.points.at(-1).id)
   }
   if(kind==='organ')extra('slice:'+id)
   if(kind==='point')extra('route:'+nodes.get(id).action[1])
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
   return {...step,seconds,...(step.kind==='slice'?{axis}:step.kind==='organ'&&view!=='auto'?{view}:{})}
 })
 if(expected!==keys.length)throw Error('missing')
 return plan
}
