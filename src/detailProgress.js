import {studies,studySide,studyPieces} from './detailAtlas.js'
import {frameGroups,selectedFrame} from './teachingFrames.js'
import {detailFor} from './detailShots.js'
import {frameShot,frameShots} from './frameShots.js'

// Stable IDs only. A side belongs to a part if the study has two separate
// catalogues. An anatomically named left lung lobe is a single entry.
export const components=new Map()
export const frameBook=new Map()
const groups=new Map()
for(const [study,spec] of Object.entries(studies)){
 for(const side of studySide(study,'R')?['L','R']:['L']){
   const prefix=studySide(study,side),group=study+'.'+side
   groups.set(group,prefix+spec.title)
   for(const [focus,part] of studyPieces(study,side).entries()){
     const key=group+'.'+focus
     components.set(key,{key,group,part,label:prefix+part.label,scene:{kind:'study',id:study,side,focus,solo:false}})
   }
 }
}
for(const f of Object.values(frameGroups).flat()){
 const motion=frameShot(frameShots.find(s=>frameShot(s).frame===f))
 const scene=f.group==='qi'?{kind:'image',symbol:'qi'}:{kind:'study',id:motion.study,side:'L',focus:motion.focus,solo:false}
 frameBook.set(f.id,{key:f.id,frame:f,label:motion.label,scene:{...scene,frame:f.id}})
}
export function detailMark(s){
 if(!s||s.exhibit||s.topic)return {}
 let ref,frame
 if(s.kind==='projection'){
   const step=s.plan.steps[s.plan.index],still=frameShot(step)
   ref=detailFor(step)||still
   frame=still?.frame
 }else{
   const a=s.kind==='anatomy'&&s.anatomy
   if(a?.plate?.study)ref={study:a.plate.study,focus:a.plate.focus,side:a.closeSide}
   if(ref||s.layers?.xray?.symbol==='qi')frame=selectedFrame(s)
 }
 let component
 if(ref?.study){
   const side=ref.side==='R'&&studySide(ref.study,'R')?'R':'L'
   component=components.get([ref.study,side,ref.focus].join('.'))
 }
 return {component,frame}
}
export function detailPanel(known){
 const options=[...groups].map(([key,label])=>{
   const list=[...components.values()].filter(row=>row.group===key)
   const seen=list.filter(row=>known.components.has(row.key)).length
   return '<option value="'+key+'">'+label+'　'+seen+' / '+list.length+'</option>'
 })
 return '<details id="partProgress"><summary>精细部件 <small id="partTotal">'+known.components.size+' / '+components.size+'</small>　定格 <small id="frameTotal">'+known.frames.size+' / '+frameBook.size+'</small></summary>'+
   '<small>同一部件的原位和单看合并。左右手分开计，定格按动作去重。只统计保存的位置和自愿开启的足迹。</small>'+
   '<div class="partFilters"><select id="partScope" aria-label="选择部件目录">'+options.join('')+'<option value="frames">九种定格</option></select>'+
   '<select id="partStatus" aria-label="筛选进度"><option value="any">全部</option><option value="seen">已看</option><option value="next">待看</option></select></div>'+
   '<div id="partChoices"></div></details>'
}
export function bindDetailPanel(root,known,open){
 const scope=root.querySelector('#partScope'),filter=root.querySelector('#partStatus'),box=root.querySelector('#partChoices')
 function draw(){
   box.replaceChildren()
   const isFrame=scope.value==='frames',seen=isFrame?known.frames:known.components
   for(const item of (isFrame?frameBook:components).values()){
     if(!isFrame&&item.group!==scope.value)continue
     const done=seen.has(item.key)
     if(filter.value!=='any'&&done!==(filter.value==='seen'))continue
     const b=document.createElement('button')
     b.type='button';b.dataset.partKey=item.key;b.dataset.seen=String(done)
     b.textContent=(done?'✓ ':'')+item.label
     b.onclick=()=>open(item.scene)
     box.append(b)
   }
   if(!box.childElementCount)box.textContent='这一组没有符合条件的部件或定格。'
 }
 root.ontoggle=()=>{if(root.open)draw()}
 scope.onchange=filter.onchange=draw
}
