import {AmbientLight,BufferAttribute,BufferGeometry,DirectionalLight,DoubleSide,Mesh,MeshStandardMaterial,OrthographicCamera,Scene,WebGLRenderer} from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

// One canvas for the whole volume. Allocate only for the visible page and
// draw on demand, including resize, pointer, touch and keyboard adjustments.
const canvas=document.createElement('canvas')
canvas.tabIndex=0
const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,.1,20)
const light=new DirectionalLight(0xffefd6,2.2),rim=new DirectionalLight(0xb2efff,1.45)
light.position.set(-2,3,3)
rim.position.set(3,0,-3)
scene.add(new AmbientLight(0xfffdf9,1.1),camera)
camera.add(light,rim)
camera.position.z=3.4
let renderer,controls,mesh,holder
function draw(){
 if(mesh)renderer.render(scene,camera)
}
function size(){
 if(!holder||!mesh)return
 const w=holder.clientWidth,h=holder.clientHeight
 if(!w||!h)return
 const x=Math.max(w/h,1)*1.14,y=Math.max(h/w,1)*1.14
 Object.assign(camera,{left:-x,right:x,top:y,bottom:-y})
 camera.updateProjectionMatrix()
 renderer.setSize(w,h,false)
 draw()
}
const observer=new ResizeObserver(size)
function adjust(action){
 if(!mesh||!controls)return
 if(action==='reset'){
   controls.reset()
   camera.position.set(0,0,3.4)
   camera.zoom=1
   camera.updateProjectionMatrix()
 }else if(action==='in'||action==='out'){
   camera.zoom=Math.max(.55,Math.min(6,camera.zoom*(action==='in'?1.22:1/1.22)))
   camera.updateProjectionMatrix()
 }else{
   const a=action==='left'?-1:1
   camera.position.applyAxisAngle(camera.up,a*Math.PI/6)
 }
 controls.update()
 draw()
}
canvas.onkeydown=event=>{
 const action={ArrowLeft:'left',ArrowRight:'right','+':'in','=':'in','-':'out','0':'reset',Home:'reset'}[event.key]
 if(!action||event.metaKey||event.ctrlKey||event.altKey)return
 event.preventDefault()
 adjust(action)
}
function decode(str,Type){
 const binary=atob(str),array=new Uint8Array(binary.length)
 for(let i=0;i<binary.length;i++)array[i]=binary.charCodeAt(i)
 return new Type(array.buffer)
}
function dispose(){
 observer.disconnect()
 if(mesh){
   scene.remove(mesh)
   mesh.geometry.dispose()
   mesh.material.dispose()
   mesh=null
 }
 canvas.remove()
}
function load(){
 dispose()
 const page=document.querySelector('article:not([hidden])')
 holder=page?.querySelector('.object')
 if(!holder)return
 const message=page.querySelector('.fallback'),tools=page.querySelector('.objectControls')
 try{
   if(!renderer){
     if(!canvas.getContext('webgl2',{antialias:true,alpha:true}))throw Error('WebGL2')
     renderer=new WebGLRenderer({canvas,alpha:true,antialias:true})
     renderer.setPixelRatio(Math.min(devicePixelRatio||1,2))
     controls=new OrbitControls(camera,canvas)
     controls.enablePan=false
     controls.minZoom=.55;controls.maxZoom=6
     controls.addEventListener('change',draw)
   }
   const {positions,indices,color}=JSON.parse(page.querySelector('[data-mesh]').content.textContent)
   const geometry=new BufferGeometry()
   const xyz=decode(positions,Int16Array)
   geometry.setAttribute('position',new BufferAttribute(Float32Array.from(xyz),3))
   geometry.setIndex(new BufferAttribute(decode(indices,Uint32Array),1))
   geometry.center()
   geometry.computeBoundingSphere()
   const scale=1/geometry.boundingSphere.radius
   geometry.scale(scale,scale,scale)
   geometry.computeVertexNormals()
   mesh=new Mesh(geometry,new MeshStandardMaterial({color,roughness:.59,metalness:.04,side:DoubleSide}))
   scene.add(mesh)
   canvas.setAttribute('aria-label',page.querySelector('h1').textContent+'。拖动旋转，左右键转向，加减键缩放，零键复位。')
   holder.append(canvas)
   for(const button of tools.querySelectorAll('button'))button.onclick=()=>adjust(button.dataset.action)
   holder.hidden=tools.hidden=false
   message.hidden=true
   adjust('reset')
   observer.observe(holder)
   size()
 }catch{
   dispose()
   holder.hidden=tools.hidden=true
   message.hidden=false
 }
}
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 if(!holder)return
 const page=holder.closest('article')
 page.querySelector('.fallback').hidden=false
 page.querySelector('.objectControls').hidden=holder.hidden=true
})
canvas.addEventListener('webglcontextrestored',()=>requestAnimationFrame(load))
document.addEventListener('edition-page',load)
load()
