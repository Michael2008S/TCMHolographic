import {adj,nodes,sources} from '../src/graph.js'
import {sha,modelId} from './atlas-anchors.mjs'

export function task(fields,input){
 return {...fields,digest:sha(JSON.stringify([modelId,fields,input])),status:fields.blocked?'受阻':'待复核'}
}
export function pointTasks(anchors){
 return anchors.map(a=>{
   const edges=adj.get(a.id)?.filter(e=>e.from===a.id&&e.to===a.route&&e.relation==='归属')
   const e=edges?.[0]
   if(edges?.length!==1||e.source!=='STD'||!sources[e.source]?.url||nodes.get(a.id)?.name!==a.name)throw Error('穴位资料不一致 '+a.key)
   return task({key:a.key,category:'逐穴',title:a.route+' · '+a.name,locator:e.source+' · '+a.id+' '+a.name,
     edge:e.id,review:e.review,method:{glb:'GLB 锚点',landmark:'路径配准',proxy:'口内缺模，外表占位'}[a.method],
     blocked:a.method==='proxy'},[a,e,sources[e.source]])
 })
}
