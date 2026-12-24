import {detailMark} from './detailProgress.js'
// A visit never contains a query, generated prose, speech, HTML or a URL.
// Rebuild every nested value from the same catalog used by the viewer.
import {checkedTopic,visitTopic,topicBook} from './topicBook.js'
import {archiveWhenReplaced,cleanArchive} from './atlasProgress.js'
import {limbFor} from './limbs.js'
import {cleanExhibit,exhibitTitle,exhibitKey} from './exhibits.js'
import {validView} from './viewState.js'
import {channels,codes} from './routes.js'
import {tissue,groups} from './transparency.js'
import {symbols} from './theory.js'
import {readings} from './readings.js'
import {lessons} from './cases.js'
import {moment,minuteText} from './hours.js'
import {studies,studyPieces,studySide,studyZoom} from './detailAtlas.js'
import {segments,regionalLayers} from './segments.js'
import {checkedLocalPlan,shotKey} from './shotOptions.js'
import {title} from './storyboard.js'

export const recentLimit=24,saveLimit=24
function requireValue(ok){
 if(!ok)throw Error('不兼容的探索记录')
}
const bool=v=>{requireValue(typeof v==='boolean');return v}
const member=(v,items)=>{requireValue(items.includes(v));return v}
const number=(v,min=0,max=1)=>{requireValue(Number.isFinite(v)&&v>=min&&v<=max);return v}
const integer=(v,min,max)=>{requireValue(Number.isInteger(v));return number(v,min,max)}
const organ=id=>member(id,Object.keys(tissue))
const organs=ids=>{
 requireValue(Array.isArray(ids)&&ids.length<=Object.keys(tissue).length&&new Set(ids).size===ids.length)
 return ids.map(organ)
}
export function layersOf(s){
 const flags=Object.fromEntries(['particles','labels','organs','bones','stomach'].map(k=>[k,bool(s[k])]))
 const x=s.xray
 let xray=null
 if(x!=null){
   xray=Object.fromEntries(groups.map(([k])=>[k,number(x[k])]))
   xray.meridian=member(x.meridian??'auto',['auto','none','all','twelve',...codes])
   xray.symbol=member(x.symbol??'off',Object.keys(symbols))
   xray.ink=number(x.ink??1,.1,1)
   xray.phase=number(x.phase??0)
   xray.moving=false
 }
 return {...flags,opacity:number(s.opacity),skin:number(s.skin),xray,overlay:s.overlay==null?null:organ(s.overlay)}
}
function anatomyOf(s){
 const selected=organs(s.selected)
 requireValue(selected.length)
 const closeup=member(s.closeup,['','face','chest','abdomen','hand','foot'])
 const closeSide=member(s.closeSide,['L','R'])
 const {slice,plate}=s
 requireValue(!(plate&&slice))
 const cut=slice==null?null:{axis:member(slice.axis,['x','y','z']),depth:integer(slice.depth,0,98)}
 if(plate?.study!=null){
   const study=member(plate.study,Object.keys(studies))
   requireValue(closeup===''&&selected.join(' ')===studies[study].ids.join(' '))
   const pieces=studyPieces(study,closeSide)
   const focus=integer(plate.focus,0,pieces.length-1)
   const solo=member(plate.solo,[-1,focus])
   const family=plate.family==null?false:bool(plate.family)
   const unframed=plate.unframed==null?false:bool(plate.unframed)
   requireValue(!family||solo<0&&pieces[focus].family)
   return {selected,closeup,closeSide,mix:false,slice:null,plate:{study,solo,focus,spread:0,...(family?{family:true}:{}),...(unframed?{unframed:true}:{})}}
 }
 const count=plate&&selected.length===1?segments(selected[0]).length:selected.length
 const parts=plate==null?null:{solo:integer(plate.solo,-1,count-1),spread:integer(plate.spread,0,100)}
 if(parts)requireValue(count>1)
 if(plate?.context!=null){
   requireValue(bool(plate.context)&&selected.length===1&&segments(selected[0])[plate.solo]?.base)
   parts.context=true
 }
 return {selected,closeup,closeSide,mix:bool(s.mix),slice:cut,plate:parts}
}
function planOf(s){
 const {steps}=s
 requireValue(Array.isArray(steps)&&steps.length>0&&steps.length<=6)
 const keys=steps.map(shotKey)
 // Accept the bounded times for local narrated lectures.
 const shots=steps.map(({seconds,axis,view},index)=>({index,seconds:seconds??5,axis,view}))
 const safe=checkedLocalPlan(keys,shots)
 safe.forEach((step,i)=>{
   requireValue(step.kind===steps[i].kind&&step.id===steps[i].id&&step.side===steps[i].side)
   if(steps[i].seconds==null)delete step.seconds
 })
 return {steps:safe,index:integer(s.index,0,safe.length-1),t:number(s.t),sound:bool(s.sound),extra:organs(s.extra)}
}
function routeOf(s){
 const id=member(s.id,codes),channel=channels[id]
 const point=s.point===null?null:integer(s.point,0,channel.points.length-1)
 return {id,point,side:member(s.side,channel.midline?['M']:['L','R']),time:number(s.time),
   speed:member(s.speed,[.5,1,1.5,2]),follow:bool(s.follow),tour:bool(s.tour),loop:bool(s.loop)}
}
function labOf(s){
 const ids=Object.keys(lessons)
 const primary=member(s.primary,ids),compare=member(s.compare,ids.filter(id=>id!==primary))
 requireValue(Array.isArray(s.enabled)&&s.enabled.length===3)
 return {primary,compare,depth:integer(s.depth,0,100),same:bool(s.same),time:number(s.time),side:member(s.side,[0,1]),enabled:s.enabled.map(bool)}
}
export function cleanVisit(s){
 const body=cleanBody(s)
 return s.exhibit==null?body:{...body,exhibit:cleanExhibit(s.exhibit)}
}
function cleanBody(s){
 const {camera:c,pose:p,kind}=s
 const a=s.anatomy
 const detail=kind==='anatomy'&&(a?.plate?.study||a?.plate?.solo>=0&&a.selected?.length===1&&regionalLayers.includes(a.selected[0]))||kind==='projection'&&['solo','detail','frame'].includes(s.plan?.steps?.[s.plan.index]?.kind)
 requireValue(validView(c,detail?studyZoom:13))
 const camera={eye:[...c.eye],target:[...c.target],zoom:c.zoom}
 const pose={breathing:bool(p.breathing),beating:bool(p.beating),rate:member(p.rate,[.5,1]),time:number(p.time,0,1e9)}
 const clean={kind,camera,pose,focus:bool(s.focus??false),layers:layersOf(s.layers)}
 switch(kind){
   case 'anatomy':{
     const anatomy=anatomyOf(s.anatomy)
     return {...clean,anatomy,...checkedTopic(s.topic,anatomy)}
   }
   case 'projection':return {...clean,plan:planOf(s.plan)}
   case 'route':return {...clean,path:routeOf(s.path)}
   case 'clock':{
     const minute=integer(s.minute,0,1439),path=routeOf(s.path)
     requireValue(moment(minute).item.id===path.id)
     return {...clean,minute,path}
   }
   case 'reading':{
     const {key,tab,clip}=s.reading
     const item=readings.find(v=>v.key===key)
     requireValue(item&&(clip===null||tab==='sketch'&&item.span))
     member(tab,['original','plain','sketch'])
     const path=item.kind==='surface'?routeOf(s.path):null
     if(path)requireValue(path.id===item.id)
     const side=item.kind==='fork'&&Object.hasOwn(s.reading,'side')?member(s.reading.side,['L','R']):null
     return {...clean,reading:{key,tab,clip:clip===null?null:number(clip),...(side?{side}:{})},path}
   }
   case 'lab':return {...clean,lab:labOf(s.lab)}
   case 'home':case 'all':return {...clean,central:bool(s.central)}
   default:throw Error('未知场景')
 }
}
export function cleanVisits(value){
 requireValue(value?.version===1&&Array.isArray(value.saved)&&Array.isArray(value.recent))
 requireValue(value.saved.length<=saveLimit&&value.recent.length<=recentLimit)
 const read=({at,scene})=>({at:integer(at,0,8640000000000000),scene:cleanVisit(scene)})
 return {version:1,saved:value.saved.map(read),recent:value.recent.map(read),
   ...(Object.hasOwn(value,'archive')?cleanArchive(value.archive):{})}
}
export const emptyVisits=()=>({version:1,saved:[],recent:[]})
function limbSide(a){
 return !a.plate&&limbFor(a.selected)?(a.closeSide==='R'?'右侧':'左侧'):''
}
export function visitKey(s){
 if(s.exhibit)return exhibitKey(s.exhibit)
 if(s.topic)return 'topic:'+visitTopic(s)
 switch(s.kind){
   case 'anatomy':if(s.anatomy.plate?.study){
     const {plate,closeSide}=s.anatomy
     return 'study:'+plate.study+studySide(plate.study,closeSide)+':'+plate.focus+(plate.family?':group':'')
   }
   if(s.anatomy.plate?.solo>=0&&s.anatomy.selected.length===1&&segments(s.anatomy.selected[0])[s.anatomy.plate.solo]?.base)
     return 'piece:'+s.anatomy.selected[0]+':'+s.anatomy.plate.solo
   return 'anatomy:'+s.anatomy.selected.join('/')+':'+s.anatomy.closeup+limbSide(s.anatomy)
   case 'projection':return 'plan:'+s.plan.steps.map(shotKey).join('/')
   case 'reading':return 'reading:'+s.reading.key
   case 'lab':return 'lab:'+s.lab.primary
   case 'route':return 'route:'+s.path.id
   default:return s.kind
 }
}
function sameBookmark(s,last){
 if(s.kind!=='projection'||last.kind!=='projection')return JSON.stringify(s)===JSON.stringify(last)
 // A stationary shot can still have a moving pulse and floating-point noise
 // from the orbit controls. Keep the latest exact pose on a repeated save.
 const values=c=>[...c.eye,...c.target,c.zoom]
 const other=values(last.camera)
 if(values(s.camera).some((n,i)=>Math.abs(n-other[i])>1e-6))return false
 return JSON.stringify({...last,camera:s.camera,pose:{...last.pose,time:s.pose.time}})===JSON.stringify(s)
}
export function addVisit(value,scene,manual=false,at=Date.now()){
 const s=cleanVisit(scene)
 const bucket=manual?'saved':'recent'
 const list=value[bucket].slice()
 if(list.length&&sameBookmark(s,list[0].scene)){
   // Re-saving a position must refresh "continue" even after a more recent auto-save.
   if(!manual)return value
   list[0]={at,scene:s}
   return {...value,saved:list}
 }
 if(manual&&list.length>=saveLimit)throw Error('保存的位置已满，请先删除一条。')
 let displaced
 if(!manual&&list.length&&visitKey(list[0].scene)===visitKey(s))displaced=list.shift()
 list.unshift({at,scene:s})
 if(manual)return {...value,saved:list}
 if(list.length>recentLimit)displaced=list.pop()
 const {archive,...rest}=value
 return {...rest,recent:list,...archiveWhenReplaced(archive,displaced,list)}
}
const percent=v=>Math.round(100*v)+'%'
export function describe(s,entries){
 if(s.exhibit)return exhibitTitle(s.exhibit)
 switch(s.kind){
   case 'anatomy':{
     if(s.topic)return ['专题',topicBook.get(visitTopic(s)).label,'已保存画面']
     const {selected,plate,slice}=s.anatomy
     if(plate?.study){
       const {study,focus,solo}=plate,{closeSide}=s.anatomy
       const part=studyPieces(study,closeSide)[focus]
       const frame=detailMark(s).frame
       return ['精细观察',studySide(study,closeSide)+part.label+(frame?' · '+frame.label:''),plate.family?part.family:solo<0?'原位':'单独观察']
     }
     const part=plate?.solo>=0?(selected.length===1?segments(selected[0])[plate.solo].label:entries[selected[plate.solo]].label):''
     const label=selected.slice(0,2).map(k=>entries[k].label).join('、')+(selected.length>2?'等 '+selected.length+' 层':'')
     return [plate?'拆解':slice?'剖面':'部位',limbSide(s.anatomy)+(part||label),slice?slice.depth+'%':plate?.solo>=0?(plate.context?'原位参照':'单独观察'):plate?'展开 '+plate.spread+'%':'']
   }
   case 'projection':{
     const {steps,index,t}=s.plan
     return ['分镜',title(steps[index]),(index+1)+' / '+steps.length+' · '+percent(t)]
   }
   case 'reading':return ['古籍',readings.find(v=>v.key===s.reading.key).line,({original:'原文',plain:'白话',sketch:'图解'})[s.reading.tab]]
   case 'clock':return ['时辰',moment(s.minute).item.label+' · '+channels[s.path.id].name,minuteText(s.minute)]
   case 'route':{
     const {id,point,side,time}=s.path,route=channels[id]
     const where=side==='M'?'':side==='R'?'右侧':'左侧'
     return point===null?['经络',route.name,percent(time)]:['穴位',where+route.points[point].name+' · '+route.name,percent(time)]
   }
   case 'lab':return ['沙盘',lessons[s.lab.primary].title,percent(s.lab.time)]
   default:{
     const style=s.layers.xray?.symbol
     const frame=detailMark(s).frame
     if(frame)return ['图例','气机 · '+frame.label,frame.tip]
     return ['人体',style&&style!=='off'?symbols[style]:s.layers.xray?'分层透视':s.kind==='home'?'身体地图':'经脉总览','']
   }
 }
}
