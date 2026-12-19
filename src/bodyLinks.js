import {nodes,edges} from './graph.js'
import {ranges,segments} from './segments.js'
import {organs} from './relations.js'
import {channels} from './routes.js'

const models=new Map(),concepts=new Map()
for(const [a,,b,,,left,right] of organs)for(const [id,key] of [[a,left],[b,right]]){
 if(key){models.set(id,key);concepts.set(key,id)}
}
const regional=new Map([['airway','肺'],['vessels','肺'],['ribs','chest'],['hands','wrist'],['palm','wrist']])

// The traditional concept and a model used for orientation stay distinct.
// No symptom, condition, formula or remedy is given an inferred coordinate.
export function bodyReference(id,preferredSide='L'){
 const node=nodes.get(id)
 if(!node)return null
 const side=preferredSide==='R'?'R':'L'
 if(node.type==='经穴'){
   const [,code,index]=node.action
   if(channels[code]?.points[index]?.id!==id)return null
   return {kind:'route',code,index,side:channels[code].midline?'M':side,label:node.name+' '+id}
 }
 if(node.type==='经脉'&&Object.hasOwn(channels,id)){
   return {kind:'route',code:id,index:null,side:channels[id].midline?'M':side,label:node.name}
 }
 const key=models.get(id)
 if(key){
   const ref={kind:'anatomy',ids:[key],label:node.name+' · 解剖参照',side}
   if(key==='digestive')ref.solo=segments(key).findIndex(p=>p.items.some(i=>i.name==='Stomach'))
   return ref
 }
 if(id==='chest')return {kind:'anatomy',ids:['ribs'],region:id,label:'胸前 · 胸廓参照',side}
 if(['wrist','thumb','index'].includes(id))return {kind:'anatomy',ids:['hands','palm'],region:id,closeup:'hand',side,label:node.name+' · 手部区域'}
 return null
}

export function pairReference(edgeId){
 const edge=edges.find(e=>e.id===edgeId)
 if(!edge||!models.has(edge.from)||!models.has(edge.to))return null
 return {kind:'anatomy',ids:[models.get(edge.from),models.get(edge.to)],edge:edge.id,
   label:edge.from+' · '+edge.relation+' → '+edge.to}
}

// Identify the existing mesh index range used as a regional landmark.
// These are bony references only. A point on the skin is not inferred.
export function landmark(topic,side='L'){
 if(topic==='胃')return ranges('digestive').find(i=>i.name==='Stomach')||null
 const hand=side==='R'?'right':'left'
 const name=new Map([
   ['wrist',hand+' capitate'],
   ['thumb','distal phalanx of '+hand+' thumb'],
   ['index','distal phalanx of '+hand+' index finger'],
   ['chest','body of sternum']
 ]).get(topic)
 if(!name)return null
 return ranges(topic==='chest'?'ribs':'hands').find(i=>i.name.toLowerCase()===name)||null
}

export function referenceMarkers(ref){
 if(ref.edge)return ref.ids.map(key=>{
   const topic=topicForKey(key)
   return {key,topic,name:nodes.get(topic).name,part:key==='digestive'}
 })
 if(ref.region)return [{key:ref.ids[0],topic:ref.region,name:nodes.get(ref.region).name,regional:true}]
 return null
}

export function linkedTopicAt(items,key,faceIndex,side){
 const link=items?.find(n=>n.key===key)
 if(!link)return null
 if(!link.part&&!link.regional)return link.topic
 const range=landmark(link.topic,side),offset=faceIndex*3
 return range&&offset>=range.start&&offset<range.start+range.count?link.topic:null
}

export function anatomyTopics({selected,plate,networkLabels}){
 if(!plate&&networkLabels?.length)return networkLabels.map(n=>n.topic)
 let ids=selected
 if(plate?.study==='wrist')return ['wrist']
 if(plate?.study==='cage')return ['chest']
 if(plate?.study)ids=[plate.pieces[plate.focus].id]
 else if(plate?.solo>=0)ids=[plate.pieces[plate.solo].id]
 const topics=ids.map(key=>{
   if(key==='digestive'&&plate?.solo>=0&&!plate.pieces[plate.solo].items.some(i=>i.name==='Stomach'))return null
   return topicForKey(key)
 }).filter(Boolean)
 if(ids.includes('hands'))topics.push('thumb','index')
 return [...new Set(topics)]
}
export function topicForKey(key){return concepts.get(key)||regional.get(key)||null}

export function graphButton(id,label='三维知识网络'){
 return nodes.has(id)?'<button class="bodyNetAction" data-body-topic="'+id+'">'+label+' · '+nodes.get(id).name+' ↗</button>':''
}
export function anatomyButtons(topics){
 if(topics.length<2)return ''
 const links=topics.map(id=>graphButton(id,'看关系')).join('')
 return '<details class="bodyTopics"><summary>三维网络 · '+topics.length+' 个相关主题</summary><div class="bodyNetLinks">'+links+'</div></details>'
}
export function referenceNote(ref){
 if(ref.kind==='route')return '经脉与穴位为体表示意，空间位置待复核。'
 if(ref.region){
   const mark=({chest:'胸骨体',wrist:'腕骨中的头状骨',thumb:'拇指远节指骨',index:'食指远节指骨'})[ref.region]
   return '以'+mark+'辅助辨认区域。指引线落在骨模型上，不代表皮肤或穴位的具体位置。'
 }
 return '传统概念用解剖模型辅助对照。'+(ref.edge?'关系来自中医理论，不表示解剖连接。':'')+
   (ref.ids.includes('lungs')?'肺外形为估算轮廓。':'')+(ref.ids.includes('digestive')?(ref.edge?'胃与食管同层显示，引线指向胃。':'初始定位单独显示胃，可切回食管与胃合层。'):'')
}
