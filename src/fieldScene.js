import * as T from 'three'
import {fittedViewZoom} from './fieldFile.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {fieldGroups,fieldLayers} from './fieldModel.js'
import {fieldMaterial,reliefTint,shadePart} from './fieldMaterial.js'

export function fieldScene(canvas,{items,geometry},pick,onLoss){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,16)
 const light=new T.DirectionalLight(0xfff6de,2.35),rim=new T.DirectionalLight(0xc1ecff,1.48)
 light.position.set(3.5,4.6,4);rim.position.set(-3,1,-2)
 camera.add(light,rim)
 scene.add(new T.HemisphereLight(0xfff8ea,0x4c6979,1.1),camera)
 const control=new OrbitControls(camera,canvas)
 control.minZoom=.65;control.maxZoom=230
 control.screenSpacePanning=true
 control.maxTargetRadius=1.5
 let next=0,ended=false,previous,focus,base,marked,onView
 const cursor=canvas.parentElement.querySelector('#fieldProbe')
 const screen=new T.Vector3()
 function mark(point){
   marked=point
   cursor.hidden=true
   if(!point||ended)return
   screen.fromArray(point).project(camera)
   if(Math.max(Math.abs(screen.x),Math.abs(screen.y),Math.abs(screen.z))>1)return
   cursor.style.left=canvas.offsetLeft+(screen.x+1)*canvas.clientWidth/2+'px'
   cursor.style.top=canvas.offsetTop+(1-screen.y)*canvas.clientHeight/2+'px'
   cursor.hidden=false
 }
 function aim(point,direction,span){
   control.target.fromArray(point)
   camera.position.fromArray(direction).multiplyScalar(3).add(control.target)
   camera.zoom=T.MathUtils.clamp(1.85*Math.min(1,camera.right)/span,control.minZoom,control.maxZoom)
   camera.updateProjectionMatrix();control.update()
   changed()
 }
 const draw=()=>{
   if(ended)return
   onView?.()
   if(next)return
   next=requestAnimationFrame(()=>{
     next=0
     if(!ended){
       renderer.render(scene,camera)
       if(marked)mark(marked)
     }
   })
 }
 function capture(){
   return {target:control.target.toArray(),direction:camera.position.clone().sub(control.target).normalize().toArray(),
     zoom:camera.zoom,aspect:camera.right}
 }
 function changed(){
   base=capture()
   draw()
 }
 control.addEventListener('change',changed)
 function restore(pose){
   control.target.fromArray(pose.target)
   camera.position.fromArray(pose.direction).multiplyScalar(3).add(control.target)
   camera.zoom=fittedViewZoom(pose.zoom,pose.aspect,camera.right)
   camera.updateProjectionMatrix()
   control.update()
   base=pose
   draw()
 }
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',geometry.attributes.position)
 surface.setAttribute('normal',geometry.attributes.normal)
 surface.setAttribute('color',reliefTint(geometry))
 surface.boundingBox=geometry.boundingBox
 surface.boundingSphere=geometry.boundingBox.getBoundingSphere(new T.Sphere())
 const index=geometry.index,stream=new T.BufferAttribute(new Uint32Array(index.count),1).setUsage(T.DynamicDrawUsage)
 surface.setIndex(stream)
 const names=['focus','pin',...Object.keys(fieldLayers)]
 const materials=names.map(fieldMaterial)
 const object=new T.Mesh(surface,materials)
 scene.add(object)
 let ranges=[]
 function show(chosen,pin,visible,solo,opacity){
   focus=chosen
   const groups=fieldGroups(items,chosen,pin,visible,solo)
   let offset=0
   ranges=[]
   surface.clearGroups()
   for(const [type,parts] of groups){
     const start=offset,idx=names.indexOf(type),material=materials[idx]
     shadePart(material,type,parts[0].type,opacity)
     for(const p of parts){
       stream.array.set(index.array.subarray(p.start,p.start+p.indices),offset)
       offset+=p.indices
       ranges.push({part:p,end:offset})
     }
     surface.addGroup(start,offset-start,idx)
   }
   stream.needsUpdate=true
   surface.setDrawRange(0,offset)
   draw()
 }
 function fit(parts,back=false){
   const bounds=new T.Box3()
   if(parts)for(const p of parts)bounds.union(p.box)
   else bounds.copy(geometry.boundingBox)
   const center=bounds.getCenter(new T.Vector3()),extent=bounds.getSize(new T.Vector3())
   const width=canvas.clientWidth||1,height=canvas.clientHeight||1
   const span=Math.max(extent.x*height/width,extent.y,extent.z,.012)
   camera.position.copy(center);camera.position.z+=back?-3:3
   control.target.copy(center)
   camera.zoom=T.MathUtils.clamp(1.73/span,control.minZoom,220)
   camera.updateProjectionMatrix();control.update()
   changed()
 }
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h||ended)return
   renderer.setSize(w,h,false)
   camera.left=-w/h;camera.right=w/h
   if(base)camera.zoom=fittedViewZoom(base.zoom,base.aspect,camera.right)
   camera.updateProjectionMatrix()
   draw()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 resize()
 canvas.onpointerdown=e=>{
   previous=e.isPrimary?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
 }
 canvas.onpointercancel=()=>{previous=null}
 canvas.onpointerup=e=>{
   const first=previous;previous=null
   if(!first||first.id!==e.pointerId||Math.hypot(first.x-e.clientX,first.y-e.clientY)>5)return
   const b=canvas.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
   const hits=ray.intersectObject(object,false)
   const hit=hits.find(h=>h.face.materialIndex<2)||hits[0]
   const part=hit&&ranges.find(row=>row.end>3*hit.faceIndex)?.part
   if(part&&part!==focus)pick(part)
 }
 const lost=e=>{e.preventDefault();if(!ended)onLoss()}
 canvas.addEventListener('webglcontextlost',lost)
 function projection(){
   camera.updateMatrixWorld()
   return {...capture(),matrix:new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)}
 }
 return {show,fit,capture,projection,observe:fn=>{onView=fn},restore,mark,aim,zoom:k=>{
   camera.zoom=T.MathUtils.clamp(camera.zoom*k,control.minZoom,control.maxZoom)
   camera.updateProjectionMatrix();changed()
 },dispose(){
   if(ended)return
   ended=true
   observer.disconnect();cancelAnimationFrame(next);control.dispose()
   canvas.removeEventListener('webglcontextlost',lost)
   canvas.onpointerdown=canvas.onpointercancel=canvas.onpointerup=null
   surface.dispose();geometry.dispose()
   for(const m of materials)m.dispose()
   renderer.dispose();renderer.forceContextLoss()
 }}
}
