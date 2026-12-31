import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {nodes} from './graph.js'
import {nodeColor} from './networkModel.js'
import {spriteTexture} from './materials.js'

const V=(...v)=>new T.Vector3(...v)
const {clamp}=T.MathUtils
const front=[.05,.08,1]

// Reuse a single renderer while navigating. Draw on demand only. Node text
// remains keyboard accessible and screen-aligned when the camera orbits.
export function createNetworkSpace(host,select,unavailable){
 const ink=document.documentElement.dataset.art==='ink'
 const canvas=document.createElement('canvas')
 canvas.id='networkCanvas'
 const context=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!context)return null
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.08,80)
 const labelHost=document.createElement('div')
 labelHost.className='netLabels'
 canvas.tabIndex=0
 canvas.setAttribute('aria-label','三维知识网络。拖动或方向键旋转，滚轮、双指或加减键缩放，数字零复位。')
 host.replaceChildren(canvas,labelHost)
 camera.position.set(0,0,9)
 const controls=new OrbitControls(camera,canvas)
 controls.enablePan=false
 controls.rotateSpeed=.72;controls.zoomSpeed=.82
 controls.minPolarAngle=.26;controls.maxPolarAngle=Math.PI-.26
 const ambient=new T.AmbientLight(0xbfe6ff,1.12)
 const sun=new T.DirectionalLight(0xfff3db,2.6)
 sun.position.set(-4,5,4)
 const rim=new T.DirectionalLight(0x68e5ff,2)
 rim.position.set(2,-3,-3)
 const group=new T.Group()
 scene.add(ambient,sun,rim,group)
 const texture=spriteTexture()
 const balls=[],arcs=[],hits=[],ray=new T.Raycaster()
 let frame=0,width=0,height=0,distance=9,bounds,focus={},disposed=false,down
 const request=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(draw)}
 function clear(){
   const resources=new Set()
   group.traverse(o=>{
     if(o.geometry&&!o.isSprite)resources.add(o.geometry)
     if(o.material)resources.add(o.material)
   })
   for(const item of resources)item.dispose()
   group.clear();labelHost.replaceChildren()
   balls.length=arcs.length=hits.length=0
 }
 function button(text,style,key,id,level){
   const b=document.createElement('button')
   b.className=style+' level'+level
   b.textContent=text
   b.dataset[key]=id
   b.onclick=()=>select(key==='netPoint'?{node:id}:{edge:id})
   labelHost.append(b)
   return b
 }
 function objects(model){
   clear()
   const positions=new Map()
   bounds=V(2.28,1.58,0)
   const sphere=new T.SphereGeometry(1,28,20)
   for(const {id,level,xyz} of model.items){
     const n=nodes.get(id),tint=nodeColor(n.type),position=V(...xyz)
     positions.set(id,position)
     bounds.x=Math.max(bounds.x,Math.abs(position.x))
     bounds.y=Math.max(bounds.y,Math.abs(position.y))
     const radius=[.205,.14,.095][level]
     const ball=new T.Mesh(sphere,new T.MeshPhongMaterial({color:tint,emissive:tint,emissiveIntensity:.24,specular:0xe7fffc,shininess:24}))
     const aura=new T.Sprite(new T.SpriteMaterial({map:texture,color:tint,blending:T.AdditiveBlending,opacity:.76,transparent:true,depthWrite:false}))
     if(ink){
       ball.material.color.multiplyScalar(.38)
       ball.material.emissiveIntensity=.025
       aura.visible=false
     }
     ball.position.copy(position)
     aura.position.copy(position)
     ball.userData.pick={node:id}
     group.add(aura,ball);hits.push(ball)
     const tag=button(n.name,'netPoint','netPoint',id,level)
     tag.style.setProperty('--tint',tint)
     tag.setAttribute('aria-label',n.type+' '+n.name+(n.type==='经穴'?' '+id:''))
     balls.push({ball,aura,position,radius,level,id,tag})
   }
   const cone=new T.ConeGeometry(.057,.137,12)
   for(const {edge,level} of model.links){
     const start=positions.get(edge.from),end=positions.get(edge.to)
     const mid=start.clone().lerp(end,.5)
     const bend=V(end.y-start.y,start.x-end.x,0).normalize().multiplyScalar(.19)
     mid.add(bend);mid.z+=.31
     const curve=new T.QuadraticBezierCurve3(start,mid,end)
     const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
     const tube=new T.Mesh(new T.TubeGeometry(curve,20,level===1?.012:.008,6,false),mat)
     const arrow=new T.Mesh(cone,mat)
     arrow.position.copy(curve.getPoint(.7))
     arrow.quaternion.setFromUnitVectors(V(0,1,0),curve.getTangent(.7))
     const pick={edge:edge.id}
     tube.userData.pick=arrow.userData.pick=pick
     // A wider ray target keeps small edges usable without thickening the line.
     const area=new T.Mesh(new T.TubeGeometry(curve,14,.077,6,false),new T.MeshBasicMaterial({visible:false}))
     area.userData.pick=pick
     hits.push(area)
     group.add(tube,arrow,area)
     const tag=button(edge.relation,'netArc','netRelation',edge.id,level)
     tag.setAttribute('aria-label',nodes.get(edge.from).name+' '+edge.relation+' '+nodes.get(edge.to).name+'，查阅依据')
     arcs.push({tag,edge,level,mat,position:curve.getPoint(.43)})
   }
   const ring=new T.RingGeometry(1.003,1.01,128)
   for(const [i,r] of [1.55,2.99].entries()){
     const hoop=new T.Mesh(ring,new T.MeshBasicMaterial({color:0x66ded4,transparent:true,opacity:.095,side:T.DoubleSide,depthWrite:false}))
     hoop.scale.set(r,r*.82,1);hoop.position.z=-.46
     hoop.rotation.set(i?.18:-.14,i?.14:-.13,.08)
     group.add(hoop)
   }
 }
 function pose(){return {direction:camera.position.clone().normalize().toArray(),zoom:distance/camera.position.length()}}
 function fit(saved){
   width=host.clientWidth;height=host.clientHeight
   if(!width||!height||!bounds)return
   renderer.setSize(width,height,false)
   camera.aspect=width/height
   const tan=Math.tan(camera.fov*Math.PI/360)
   distance=Math.max(bounds.x/(camera.aspect*.78),bounds.y/.78)/tan+.65
   controls.minDistance=Math.max(3.75,distance*.46)
   controls.maxDistance=Math.min(55,distance*1.65)
   camera.position.fromArray(saved?.direction||front).normalize().multiplyScalar(distance/(saved?.zoom||1))
   camera.updateProjectionMatrix();controls.update();request()
 }
 function zoom(factor){
   camera.position.multiplyScalar(1/factor)
   controls.update();request()
 }
 function highlight(active){
   focus=active
   const link=arcs.find(r=>r.edge.id===focus.edge)?.edge
   for(const {ball,aura,id,radius,tag} of balls){
     const active=id===focus.node||link?.from===id||link?.to===id
     const size=radius*(active?1.26:1)
     ball.scale.setScalar(size);aura.scale.setScalar(size*(active?8:5.6))
     aura.material.opacity=active?1:.65
     tag.setAttribute('aria-pressed',String(active))
   }
   for(const {mat,edge,tag,level} of arcs){
     const active=focus.edge===edge.id
     mat.color.set(ink?(active?'#aa3822':level===1?'#236459':'#536664'):(active?'#ffd38b':level===1?'#69d5ca':'#70a7c0'))
     mat.opacity=active?1:level===1?.78:.51
     tag.setAttribute('aria-pressed',String(active))
   }
   request()
 }
 function draw(){
   frame=0
   // A queued frame can run after context loss but before webglcontextlost.
   // Let the loss handler dispose the renderer and restore the flat view.
   if(disposed||!width||!height||context.isContextLost())return
   renderer.render(scene,camera)
   const boxes=[]
   function project(item){
     const v=item.position.clone().project(camera)
     item.x=(1+v.x)*width/2;item.y=(1-v.y)*height/2
     item.tag.hidden=false
     if(item.ball){
       const r=item.ball.scale.x*height*camera.projectionMatrix.elements[5]/(2*item.position.distanceTo(camera.position))
       item.r=Math.ceil(r)+3
       boxes.push([item.x-r,item.y-r,item.x+r,item.y+r])
     }
   }
   balls.forEach(project);arcs.forEach(project)
   const score=i=>(i.tag.getAttribute('aria-pressed')==='true'?-5:0)+i.level+(i.ball?0:.5)
   const queue=[...balls,...arcs].sort((a,b)=>score(a)-score(b))
   for(const item of queue){
     const {x,y,r,tag,level}=item
     const w=tag.offsetWidth,h=tag.offsetHeight
     const places=item.ball?[[0,r+h/2],[0,-r-h/2],[r+w/2,0],[-r-w/2,0]]:[[0,0],[0,-12],[0,12]]
     let ok=false
     if(x>=-4&&x<width+4&&y>=-4&&y<height+4&&
       (item.ball||level===1||tag.getAttribute('aria-pressed')==='true'||width>=670)){
       for(const [dx,dy] of places){
         const left=clamp(x+dx-w/2,3,width-3-w),top=y+dy-h/2
         if(top<3||top+h>height-3||boxes.some(([l,t,right,b])=>left<right&&left+w>l&&top<b&&top+h>t))continue
         boxes.push([left-2,top-2,left+w+2,top+h+2])
         tag.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(top)+'px,0)'
         ok=true;break
       }
     }
     tag.hidden=!ok
   }
 }
 function turn(x,y){
   const s=new T.Spherical().setFromVector3(camera.position)
   s.theta+=x;s.phi=clamp(s.phi+y,controls.minPolarAngle,controls.maxPolarAngle)
   camera.position.setFromSpherical(s);controls.update();request()
 }
 canvas.onkeydown=e=>{
   const keys={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,-.18],ArrowDown:[0,.18]}
   if(Object.hasOwn(keys,e.key))turn(...keys[e.key])
   else if(e.key==='0')fit()
   else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.84:1.19)
   else return
   e.preventDefault();e.stopPropagation()
 }
 canvas.onpointerdown=e=>{down=e.isPrimary?{x:e.clientX,y:e.clientY}:null}
 canvas.onpointercancel=()=>{down=null}
 canvas.onpointerup=e=>{
   const start=down;down=null
   if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)return
   const box=canvas.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2(2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height),camera)
   const hit=ray.intersectObjects(hits,false)[0]
   if(hit)select(hit.object.userData.pick)
 }
 const resize=new ResizeObserver(()=>{if(!disposed&&bounds&&(width!==host.clientWidth||height!==host.clientHeight))fit(pose())})
 resize.observe(host)
 controls.addEventListener('change',request)
 function lost(){if(!disposed)unavailable()}
 canvas.addEventListener('webglcontextlost',lost)
 function dispose(){
   if(disposed)return
   disposed=true;cancelAnimationFrame(frame);resize.disconnect()
   canvas.removeEventListener('webglcontextlost',lost)
   controls.removeEventListener('change',request);controls.dispose()
   clear();texture.dispose();renderer.dispose()
   if(!context.isContextLost())renderer.forceContextLoss()
   host.replaceChildren()
 }
 return {
   set(model,active,view){objects(model);highlight(active);fit(view)},
   zoom,pose,highlight,reset:()=>fit(),dispose
 }
}
