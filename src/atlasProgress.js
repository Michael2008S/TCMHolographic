import {channelFor} from './channelLessons.js'
import {components,frameBook,detailMark} from './detailProgress.js'
import {topicBook,visitTopic} from './topicBook.js'
import {topicKey} from './publicScene.js'
import {timeFor,topicScript} from './topicShots.js'
import {regions} from './explore.js'
import {systems} from './structures.js'
import {channels,codes} from './routes.js'
import {themes} from './themes.js'
import {shotKey} from './shotOptions.js'
import {passages} from './passages.js'

// Count catalog identities, not projected dots or the number of sides.
export const pointIndex=new Map()
for(const id of codes)channels[id].points.forEach(({id:key,name},index)=>pointIndex.set(key,{id,index,name}))
export const tours=new Map([
 ['hand','手部特写'],['land','内经图'],
 ...Object.entries(passages).map(([id,item])=>['tube:'+id,item.title+'漫游']),
 ...themes.map(t=>['theme:'+t.id,t.title])
])
const catalogs={
 areas:new Set(regions.map(([id])=>id)),routes:new Set(codes),
 components:new Set(components.keys()),frames:new Set(frameBook.keys()),
 points:new Set(pointIndex.keys()),tours:new Set(tours.keys()),topics:new Set(topicBook.keys())
}
const groups=Object.keys(catalogs)
const entries=fn=>Object.fromEntries(groups.map(k=>[k,fn(k)]))
export const totals=entries(k=>catalogs[k].size)
const areasByPart=new Map(regions.flatMap(([id,,,index])=>systems[index][1].split(' ').map(k=>[k,id])))
for(const [id,items] of Object.entries({
 face:['brain','nerves'],chest:['chest','heart','ribs'],abdomen:['kidneys','bladder','digestive']
}))for(const item of items)areasByPart.set(item,id)
const themeSignature=steps=>steps.map(shotKey).join('/')
const topicBySequence=new Map(themes.map(t=>[themeSignature(t.steps),'theme:'+t.id]))

// The optional archive contains only marks that rolled out of the recent
// list. No timestamps, conversations, viewport values or free-form text.
export function cleanArchive(raw){
 const require=ok=>{if(!ok)throw Error('不兼容的探索地图')}
 require(raw&&typeof raw==='object'&&!Array.isArray(raw))
 const archive={}
 for(const key of Object.keys(raw)){
   require(groups.includes(key))
   const values=raw[key],catalog=catalogs[key]
   require(Array.isArray(values)&&values.length<=catalog.size&&values.every(id=>catalog.has(id)))
   if(values.length)archive[key]=[...new Set(values)]
 }
 return Object.keys(archive).length?{archive}:{}
}
// Highlight only one definite region. A study's solo index is a component
// number within the study, not an index into the list of model resources.
const studyRegion=study=>({wrist:'hand',ankle:'foot',cage:'chest',pulmonary:'chest',cardiac:'chest'})[study]
function region(parts){
 const groups=new Set(parts.map(id=>areasByPart.get(id)))
 return groups.size===1?areasByPart.get(parts[0]):null
}
function projectedTopic(steps,index){
 const direct=timeFor(steps[index])
 if(direct)return direct
 // An anatomy cut can belong to a guided term. Only infer a parent from
 // a full, unchanged catalog sequence, never from a neighbouring custom shot.
 const first=timeFor(steps[0])
 if(!first||steps.length<4||themeSignature(steps)!==themeSignature(topicScript(first,steps.length)))return
 for(let i=index-1;i>=0;i--){
   const t=timeFor(steps[i])
   if(t)return t
 }
}
function mark(view,s){
 const area=id=>{if(id)view.areas.add(id)}
 const point=id=>{view.points.add(id);view.routes.add(pointIndex.get(id).id)}
 // A separate viewer can obscure an unrelated body scene.
 if(s.exhibit){
   const {type,id}=s.exhibit
   if(type==='flight'){
     if(channels[id])view.routes.add(id)
     else view.tours.add('tube:'+id)
     return
   }
   view.tours.add(type==='tube'?'tube:'+id:type)
   if(type==='hand')area('hand')
   return
 }
 const {component,frame}=detailMark(s)
 if(component){
   view.components.add(component.key)
   area(studyRegion(component.scene.id))
 }
 if(frame)view.frames.add(frame.id)
 const topic=visitTopic(s)
 if(topic)view.topics.add(topic)
 if(s.path){
   const {id,point:index}=s.path
   view.routes.add(id)
   if(index!=null)point(channels[id].points[index].id)
 }else if(s.kind==='anatomy'){
   const {closeup,selected,plate}=s.anatomy
   if(!plate?.study)area(closeup||region(plate?.solo>=0&&selected.length>1?[selected[plate.solo]]:selected))
 }else if(s.kind==='projection'){
   const {steps,index}=s.plan
   const tour=topicBySequence.get(themeSignature(steps))
   if(tour)view.tours.add(tour)
   // Only the current shot has been seen, not the entire sequence.
   const shot=steps[index],{kind,id}=shot
   const page=projectedTopic(steps,index)
   if(page){
     view.topics.add(topicKey(page))
     if(timeFor(shot))area(region(page.ids))
   }
   if(kind==='fork')area('hand')
   if(kind==='point')point(id)
   if(kind==='route'||kind==='fork')view.routes.add(id)
   const course=channelFor({kind,id})
   if(course?.point)point(course.point)
   if(course?.channel)view.routes.add(course.channel)
   if(kind==='organ'||kind==='slice'||kind==='part')area(areasByPart.get(id))
 }
}
export function progressOf(value){
 const view=entries(k=>new Set(value.archive?.[k]))
 for(const key of view.points)view.routes.add(pointIndex.get(key).id)
 for(const {scene} of [...value.saved,...value.recent])mark(view,scene)
 return view
}
// A new camera position can coalesce a previous point on the same route.
// Keep the displaced mark, but let visible entries be deleted normally.
export function archiveWhenReplaced(archive,displaced,recent){
 if(!displaced&&!archive)return {}
 const old=entries(k=>new Set(archive?.[k]))
 if(displaced)mark(old,displaced.scene)
 const active=entries(()=>new Set())
 for(const item of recent)mark(active,item.scene)
 const kept={}
 for(const k of groups){
   const ids=[...old[k]].filter(id=>!active[k].has(id))
   if(ids.length)kept[k]=ids
 }
 return Object.keys(kept).length?{archive:kept}:{}
}
