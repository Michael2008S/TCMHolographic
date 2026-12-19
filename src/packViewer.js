import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {catalog} from './structures.js'
import {validatePack} from './extensionPacks.js'

// Models use a bounded, text-only, indexed triangle representation.
// A separate renderer and camera isolate them from reviewed atlas positions.
export function openPackModel(pack,locate){
 const {vertices,triangles,color,anchor}=validatePack(pack).data
 const modal=document.createElement('dialog')
 modal.id='packModel';modal.setAttribute('aria-label','扩展模型 · 独立观察')
 modal.innerHTML='<div class="dialogHead"><h2></h2><button id="endPackModel">关闭</button></div><canvas tabindex="0" aria-label="拖动旋转扩展模型，滚动缩放"></canvas><article><strong>扩展模型 · 待复核 · 独立坐标</strong><p></p><div class="links"><button id="resetPackModel">回正</button><button id="viewAnchor"></button></div></article>'
 modal.querySelector('h2').textContent=pack.title
 modal.querySelector('p').textContent=[pack.author,pack.license,pack.source,vertices.length+' 个顶点',triangles.length+' 个面'].join(' · ')
 const canvas=modal.querySelector('canvas')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.01,30)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3))
 geometry.setIndex(triangles.flat())
 geometry.computeVertexNormals();geometry.center();geometry.computeBoundingSphere()
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.55,metalness:.1,side:T.DoubleSide}))
 mesh.scale.setScalar(1/geometry.boundingSphere.radius)
 const light=new T.DirectionalLight(0xfff4e3,2.4)
 light.position.set(3,4,1)
 scene.add(mesh,new T.HemisphereLight(0xefffff,0x9bafb6,2),light)
 camera.position.set(.7,.65,3.4)
 const orbit=new OrbitControls(camera,canvas)
 orbit.enablePan=false;orbit.minDistance=1.2;orbit.maxDistance=12;orbit.saveState()
 function render(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h||!modal.open)return
   camera.aspect=w/h;camera.updateProjectionMatrix()
   if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
   renderer.render(scene,camera)
 }
 const obs=new ResizeObserver(render)
 obs.observe(canvas)
 orbit.addEventListener('change',render)
 modal.querySelector('#resetPackModel').onclick=()=>{orbit.reset();render()}
 modal.querySelector('#endPackModel').onclick=()=>modal.close()
 const anchorButton=modal.querySelector('#viewAnchor')
 anchorButton.textContent='回图谱看'+catalog.find(r=>r[0]===anchor)[1]
 anchorButton.onclick=()=>{modal.close();locate(anchor)}
 modal.onclose=()=>{
   orbit.dispose();obs.disconnect()
   geometry.dispose();mesh.material.dispose()
   renderer.dispose();renderer.forceContextLoss()
   modal.remove()
 }
 document.body.append(modal);modal.showModal()
 render()
}
