import {breathingMotion} from './studyMotion.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {mobileCache} from './mobileCache.js'
import {getChunk as readChunk,decodeMeshes} from './meshChunks.js'
import {wristBranch} from './wristBranch.js'
import {skin} from './materials.js'

const models=mobileCache('mesh',24*1024*1024)
const getChunk=spec=>readChunk(spec,models)

// Use exactly the atlas mannequin, animation track and surface anchors.
export async function mobileScene(canvas,task,rows){
 const {body,hand,chest,cage,reference}=__MOBILE_MESH__
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,8)
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const orbit=new OrbitControls(camera,canvas)
 orbit.minZoom=.6;orbit.maxZoom=5;orbit.enablePan=false
 const draw=()=>renderer.render(scene,camera)
 let shot,width,height
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h||!shot)return
   renderer.setSize(w,h,false)
   const half=Math.max(height,width*h/w)/2
   Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half})
   camera.updateProjectionMatrix()
   draw()
 }
 function focus(box,padding){
   const size=box.getSize(new T.Vector3())
   const view=task.wristView
   width=(view==='side'?size.z:size.x)+padding;height=size.y+padding
   box.getCenter(orbit.target)
   const offset=view==='side'?new T.Vector3(2,0,0):new T.Vector3(0,0,view==='rear'?-2:2)
   camera.position.copy(orbit.target).add(offset)
   camera.zoom=1
   orbit.update()
   resize()
 }
 orbit.addEventListener('change',draw)
 new ResizeObserver(resize).observe(canvas)
 function geometry({positions,indices}){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(positions,n=>n/32000),3))
   geo.setIndex(new T.BufferAttribute(indices,1))
   geo.computeVertexNormals()
   geo.computeBoundingBox()
   return geo
 }
 if(task.topic==='breath'){
   const ids=['diaphragm','ribs','spine']
   const meshes=await Promise.all([chest,cage,reference].map(async(group,i)=>{
     const decoded=decodeMeshes(await getChunk(group),group.records)
     const material=new T.MeshStandardMaterial({color:i?0x98c4cb:0xffbd44,side:T.DoubleSide,
       transparent:!!i,opacity:i ? .42 : 1,depthWrite:!i})
     return new T.Mesh(geometry(decoded[ids[i]]),material)
   }))
   const lamp=new T.DirectionalLight(0xfff5ea,2)
   lamp.position.set(1,2,3)
   scene.add(...meshes,lamp,new T.AmbientLight(0xffffff,1.25))
   const pose=breathingMotion(ids.map(id=>({id})),meshes)
   function tick(t){
     const breath=shot.kind==='frame'?Number(shot.id.endsWith('.inhale')):(1-Math.cos(t*2*Math.PI))/2
     pose(breath,0,0)
     draw()
   }
   return {tick,show(step){
     shot=step
     meshes[1].visible=meshes[2].visible=step.kind!=='solo'
     focus(meshes[step.kind==='solo'?0:1].geometry.boundingBox,.06)
     tick(0)
   }}
 }
 const needsBones=rows.some(r=>r.step.hands)
 const glb=await getChunk(body)
 const model=await new GLTFLoader().parseAsync(glb.buffer,'')
 const side=task.side
 const point=id=>model.scene.getObjectByName(id+'_'+side).position
 const surface=model.scene.getObjectByName('Body')
 surface.updateMatrixWorld()
 const track=model.animations.flatMap(a=>a.tracks).find(t=>t.name==='LU_flow_'+side+'.position')
 const path=new T.CatmullRomCurve3(Array.from(track.times,(_,i)=>new T.Vector3().fromArray(track.values,3*i)))
 const branch=wristBranch(surface,side).curve
 const wrist=path.getSpacedPoints(500).reduce((best,p,i,all)=>
   p.distanceTo(point('LU7'))<all[best].distanceTo(point('LU7'))?i:best,0)/500
 const mat=skin()
 mat.uniforms.full.value=1
 scene.add(new T.Mesh(surface.geometry,mat))
 const add=(geometry,color)=>{
   const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color,depthTest:false,transparent:true}))
   mesh.renderOrder=3
   scene.add(mesh)
   return mesh
 }
 add(new T.TubeGeometry(path,180,.002,8),0xffc957)
 const dots=branch.getSpacedPoints(32).map(p=>{
   const dot=add(new T.SphereGeometry(.002,10,8),0x6effda)
   dot.position.copy(p)
   return dot
 })
 const cursor=add(new T.SphereGeometry(.006,16,12),0xfff6d8)
 let bones,loading
 function prepareHands(){
   if(!needsBones||bones)return Promise.resolve()
   if(loading)return loading
   loading=getChunk(hand).then(regional=>{
     const geo=geometry(decodeMeshes(regional,hand.records).hands)
     bones=new T.Mesh(geo,new T.MeshNormalMaterial({transparent:true,opacity:.65,depthTest:false}))
     bones.renderOrder=2
     scene.add(bones)
     bones.visible=!!shot?.hands
     draw()
   }).finally(()=>{loading=null})
   return loading
 }
 function show(step){
   shot=step
   const fork=step.kind==='fork',route=step.kind==='route'
   if(bones)bones.visible=!!step.hands
   dots.forEach(dot=>dot.visible=fork)
   const box=new T.Box3().setFromPoints(route?path.getPoints(100):fork?[...branch.getPoints(40),point('LU11')]:[point(step.id)])
   focus(box,route ? .26 : .15)
   tick(0)
 }
 function tick(t){
   if(shot.kind==='point')cursor.position.copy(point(shot.id))
   else if(shot.kind==='fork'&&t>=.5)branch.getPointAt((t-.5)*2,cursor.position)
   else path.getPointAt(shot.kind==='fork' ? wrist+2*t*(1-wrist) : t,cursor.position)
   draw()
 }
 return {show,tick,prepareHands,
   waitingForHands:()=>!!shot?.hands&&!bones}
}
