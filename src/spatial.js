import {surfaceWarp} from './surfacePose.js'
import {betweenRows,projectedRows} from './visibleClues.js'
import {Box3,Vector3} from 'three'
import {catalog} from './structures.js'
import {sameLungView} from './lungLobes.js'
import {studyPieces} from './detailAtlas.js'
import {segments} from './segments.js'
import {limbFor} from './limbs.js'

const labels=Object.fromEntries(catalog.map(([id,name])=>[id,name]))
const signs={左:[1,0,0],右:[-1,0,0],前:[0,0,1],后:[0,0,-1],上:[0,1,0],下:[0,-1,0]}
export const directionWords={左:'左侧',右:'右侧',前:'前方',后:'后方',上:'上方',下:'下方'}

// Body space uses positive x for the subject's left. Screen space uses
// the live camera's right/up vectors. Its positive z is toward the viewer.
export function directionVector(dir,frame,camera){
 const v=new Vector3(...signs[dir])
 if(frame!=='screen')return v
 v.x*=-1
 return v.applyQuaternion(camera.quaternion).normalize()
}
function inView(point,camera,projected){
 projected.copy(point).project(camera)
 return Math.abs(projected.x)<=1&&Math.abs(projected.y)<=1&&Math.abs(projected.z)<=1
}

// Sample indexed source surfaces, retaining clipped, transformed locations.
// Local vertex offsets precede the matrix, clipping and screen projection.
export function sampleSurface(mesh,{camera,screen=false,cut=false,side,range,displayed=true,rest}={}){
 const g=mesh?.geometry
 if(!g?.index||!g.attributes.position)return []
 const pos=g.attributes.position,indices=g.index.array
 const first=range?.start??0,count=range?.count??indices.length
 const section=cut&&mesh.material.uniforms.section.value
 const window=displayed&&mesh.material?.uniforms?.window3D?.value
 const points=[],v=new Vector3(),test=new Vector3()
 const warp=displayed&&surfaceWarp(mesh)
 const stride=Math.max(1,Math.ceil(count/420))
 mesh.updateWorldMatrix(true,false)
 for(let i=first;i<first+count;i+=stride){
   v.fromBufferAttribute(pos,indices[i])
   if(warp)warp(v)
   if(displayed)v.applyMatrix4(mesh.matrixWorld)
   if(side&&(v.x<0?'R':'L')!==side)continue
   if(section&&v.x*section.x+v.y*section.y+v.z*section.z+section.w>0)continue
   if(window?.w>0&&test.copy(window).distanceToSquared(v)>window.w**2*.92)continue
   if(screen&&!inView(v,camera,test))continue
   if(rest)rest.push(new Vector3().fromArray(mesh.userData.restPosition||pos.array,indices[i]*3))
   points.push(v.clone())
 }
 return points
}

const center=points=>points.reduce((sum,p)=>sum.add(p),new Vector3()).multiplyScalar(1/points.length)
function surfaceDistance(a,b){
 let min=Infinity
 for(const u of a)for(const v of b)min=Math.min(min,u.distanceToSquared(v))
 return Math.sqrt(min)
}
// Use the direction between sample centroids, then rank by surface gap,
// alignment and centroid distance. Reject structures almost perpendicular
// to the requested direction or remote from the current region.
export function rankSpatial(origin,others,axis,reach=.14){
 if(!origin.length)return []
 const base=center(origin),box=new Box3().setFromPoints(origin)
 const scored=[]
 for(const item of others){
   const points=item.points
   if(!points.length)continue
   const target=center(points),delta=target.clone().sub(base)
   const span=delta.length()
   if(box.distanceToPoint(target)>reach+.12)continue
   const dot=axis?axis.dot(delta):span
   const alignment=span>1e-7?dot/span:0
   if(axis&&(dot<.001||alignment<.46))continue
   const gap=surfaceDistance(origin,points)
   if(gap>reach)continue
   const score=gap+.19*span+(axis?Math.min(.09,reach)*.65*(1-alignment):0)
   scored.push({item,score})
 }
 return scored.sort((a,b)=>a.score-b.score).map(({item:{points,...rest}})=>rest)
}

function routeSamples(path,marks,screen,camera){
 const projected=new Vector3(),others=[]
 let origin=[]
 for(const {m,i,side} of marks){
   const point=m.getWorldPosition(new Vector3())
   if(screen&&!inView(point,camera,projected))continue
   if(i===path.point&&side===path.side){origin=[point];continue}
   const label=({L:'左侧',R:'右侧',M:'正中'})[side]+m.userData.labelZh+' '+m.userData.code
   others.push({label,points:[point],action:{type:'route',id:path.id,point:i,side},topic:m.userData.code})
 }
 return {origin,others,reach:.16}
}

function detailSamples(plate,meshes,options){
 const {focus,study,solo,pieces}=plate
 const others=[]
 let origin=[]
 for(const [i,part] of pieces.entries()){
   if(!sameLungView(pieces[focus],part))continue
   if(plate.family&&part.family!==pieces[focus].family)continue
   if(solo>=0&&options.screen&&i!==solo)continue
   const mesh=meshes[i]
   const points=sampleSurface(mesh,options)
   if(i===focus)origin=points
   else others.push({label:part.label,points,hidden:solo>=0,action:{type:'detail',study,focus:i}})
 }
 return {origin,others,reach:study==='ankle'?.05:study==='wrist'?.04:study==='cardiac'?.055:.115}
}

function anatomySamples(state,subject,meshes,options,solo){
 const {selected,closeSide,slice}=state.anatomy
 // Hidden structures can only be offered as context for a single, uncut
 // structure. Never guess shape from a lazy region's framing box.
 const extend=(solo||selected.length===1)&&!slice&&!options.screen&&!state.layers?.xray
 const side=!solo&&limbFor(selected)?closeSide:null
 const others=[]
 let origin=solo?sampleSurface(solo,options):[]
 for(const [id,mesh] of Object.entries(meshes)){
   const displayed=!solo&&selected.includes(id)&&mesh.visible
   if((!displayed&&(!extend||id===subject))||!mesh.geometry.index)continue
   const opt={...options,side,cut:!!slice,displayed}
   if(id===subject){
     origin=sampleSurface(mesh,opt)
     continue
   }
   if(options.direction&&['ribs','spine'].includes(id)){
     // A cage surrounds the subject. Its aggregate centroid cannot
     // distinguish the sternum in front from the vertebrae behind.
     studyPieces('cage').forEach((piece,focus)=>{
       if(piece.id!==id)return
       const points=piece.items.flatMap(range=>sampleSurface(mesh,{...opt,range}))
       others.push({id,label:piece.label,hidden:!displayed,points,action:{type:'detail',study:'cage',focus}})
     })
   }else if(options.direction&&['lungs','kidneys'].includes(id)){
     segments(id).forEach(({label,items},solo)=>{
       const points=items.flatMap(range=>sampleSurface(mesh,{...opt,range}))
       others.push({id,label,hidden:!displayed,points,action:{type:'component',id,solo}})
     })
   }else{
     others.push({id,label:labels[id],hidden:!displayed,points:sampleSurface(mesh,opt),
       action:{type:'parts',ids:[id],side:closeSide}})
   }
 }
 return {origin,others,reach:side?.075:.065}
}

// Return only catalog identifiers and derived choices. Never retain mesh
// arrays or a screenshot in a visit, a prompt, a transcript or a request.
export function spatialQuery({state,intent,subject,visible,camera,parts,plate,meshes,marks,waiting}){
 if(waiting)return {reason:'loading'}
 camera.updateMatrixWorld()
 const screen=intent.frame==='screen'
 const options={camera,screen,direction:intent.direction}
 const axis=intent.direction?directionVector(intent.direction,intent.frame,camera):null
 if(['between','clue'].includes(intent.op)){
   const side=limbFor(visible)?state.anatomy?.closeSide:null
   const rows=visible.filter(id=>parts[id]?.visible).map(id=>({
     id,points:sampleSurface(parts[id],{camera,screen:true,side,cut:!!state.anatomy?.slice})
   })).filter(row=>row.points.length>=3)
   const result=intent.op==='between'?betweenRows(rows,intent.ids):projectedRows(rows,camera,intent)
   if(result.choices)result.choices=result.choices.map(({id})=>({id}))
   return result
 }
 if(intent.op==='compare'){
   const selected=intent.ids.map(id=>parts[id])
   if(selected.some(m=>!m?.visible))return {reason:'hidden'}
   const points=selected.map(m=>sampleSurface(m,{...options,cut:!!state.anatomy?.slice}))
   if(points.some(p=>p.length<3))return {reason:screen?'outside':'empty'}
   const offset=center(points[0]).sub(center(points[1])).dot(axis)
   return {winner:Math.abs(offset)<.004?null:intent.ids[offset>0?0:1]}
 }
 const sample=state.path?routeSamples(state.path,marks,screen,camera):
   plate?.study?detailSamples(plate,meshes,options):anatomySamples(state,subject,parts,options,plate&&meshes[plate.solo])
 const {origin,others,reach}=sample
 if(!origin.length)return {reason:screen?'outside':'empty'}
 const items=rankSpatial(origin,others,axis,reach)
 const ranked=items.filter((r,i)=>!['ribs','spine'].includes(r.id)||items.findIndex(t=>t.id===r.id)===i)
 // Keep the introductory heart–lung comparison when BOTH surfaces were
 // actually found nearby. Directional answers never use this preference.
 const pair=['lungs','airway'].map(id=>ranked.find(r=>r.id===id))
 const lesson=subject==='heart'&&!axis&&!screen&&!state.layers?.xray&&!plate&&pair.every(Boolean)
 return {choices:lesson?pair:ranked.slice(0,2),lesson}
}
