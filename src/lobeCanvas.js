import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

const decode=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer
const vector=coords=>new T.Vector3(...coords)
export function lobeCanvas(canvas,issue,select){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,3000)
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}
 catch{issue.hidden=false;return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const controls=new OrbitControls(cam,canvas)
 controls.minZoom=.4;controls.maxZoom=16
 const light=new T.DirectionalLight(0xfff4db,2.1)
 light.position.set(100,200,120)
 scene.add(new T.HemisphereLight(0xffffff,0x94b4db,1.65),light)
 const group=new T.Group(),tree=new T.Group()
 scene.add(group)
 const materials={
   shell:new T.MeshPhongMaterial({color:0x4ec5b4,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),
   active:new T.MeshStandardMaterial({color:0xffc565,roughness:.55,side:T.DoubleSide}),
   branch:new T.MeshPhongMaterial({color:0x6999bd,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),
   ghost:new T.MeshBasicMaterial({color:0xf0f6ff,transparent:true,opacity:.46,wireframe:true,depthWrite:false}),
   line:new T.LineBasicMaterial({color:0xff785f,depthTest:false,transparent:true}),
   end:new T.MeshBasicMaterial({color:0xff785f,depthTest:false,transparent:true})
 }
 const pointer=new T.Raycaster()
 let current,bounds,box,body,selected,ghost,line,dot,origin
 const draw=()=>renderer.render(scene,cam)
 const resize=()=>{
   if(!bounds||!canvas.clientHeight)return
   const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h,size=bounds.getSize(new T.Vector3())
   const span=Math.max(size.y,Math.max(size.x,size.z)/aspect,size.z,size.y/aspect)*.68
   Object.assign(cam,{left:-span*aspect,right:span*aspect,top:span,bottom:-span})
   cam.updateProjectionMatrix()
   renderer.setSize(w,h,false)
   draw()
 }
 const side=axis=>{
   const center=bounds.getCenter(new T.Vector3())
   const dir={z:[0,0,1],'-z':[0,0,-1],x:[1,0,0],y:[0,1,0]}[axis]
   cam.up.set(0,axis==='y'?0:1,axis==='y'?-1:0)
   cam.position.copy(center).addScaledVector(vector(dir),600)
   controls.target.copy(center)
   cam.zoom=1;cam.updateProjectionMatrix();controls.update();draw()
 }
 function mesh(item,material){
   const g=new T.BufferGeometry()
   const coords=Float32Array.from(new Int16Array(decode(item.xyz)),n=>n/32)
   g.setAttribute('position',new T.BufferAttribute(coords,3))
   g.setIndex(new T.BufferAttribute(new Uint16Array(decode(item.faces)),1))
   g.computeVertexNormals();g.computeBoundingBox()
   const obj=new T.Mesh(g,material)
   obj.name=item.source
   return obj
 }
 function mount(lobe){
   if(current===lobe)return
   current=lobe
   const geometries=new Set()
   group.traverse(m=>{if(m.geometry)geometries.add(m.geometry)})
   for(const g of geometries)g.dispose()
   box?.material.dispose()
   group.clear();tree.clear()
   body=mesh(lobe.shell,materials.shell)
   body.renderOrder=3
   bounds=body.geometry.boundingBox
   box=new T.Box3Helper(bounds,0x4a8997)
   for(const b of lobe.branches)tree.add(mesh(b,materials.branch))
   ghost=new T.Mesh(body.geometry,materials.ghost)
   line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),materials.line)
   dot=new T.Mesh(new T.SphereGeometry(1.35,16,12),materials.end)
   line.renderOrder=dot.renderOrder=7
   group.add(body,box,tree,ghost,line,dot)
   resize();side('z')
 }
 function show(lobe,shift,row,options){
   mount(lobe)
   body.visible=options.surface;box.visible=options.box
   tree.position.copy(vector(shift))
   selected=tree.children.find(m=>m.name===row?.source)
   for(const m of tree.children){
     m.material=m===selected?materials.active:materials.branch
     m.visible=m===selected||options.context
   }
   ghost.visible=!!(selected&&options.ghost&&shift.some(Boolean))
   if(selected)ghost.geometry=selected.geometry
   const sample=row?.changed.worst
   line.visible=dot.visible=!!sample?.mm
   if(line.visible){
     const p=line.geometry.attributes.position
     p.setXYZ(0,...sample.start);p.setXYZ(1,...sample.end);p.needsUpdate=true
     line.geometry.computeBoundingSphere()
     dot.position.copy(vector(sample.start))
   }
   draw()
 }
 const zoom=()=>{
   if(!selected)return
   const b=selected.geometry.boundingBox,center=b.getCenter(new T.Vector3()).add(tree.position)
   const offset=cam.position.clone().sub(controls.target)
   controls.target.copy(center)
   cam.position.copy(center).add(offset)
   cam.zoom=Math.min(12,Math.min(cam.right-cam.left,cam.top-cam.bottom)*.72/Math.max(b.getSize(new T.Vector3()).length(),2))
   cam.updateProjectionMatrix();controls.update();draw()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 controls.addEventListener('change',draw)
 canvas.addEventListener('pointerdown',e=>{origin=[e.clientX,e.clientY]})
 canvas.addEventListener('click',e=>{
   if(!origin||Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>4)return
   const rect=canvas.getBoundingClientRect()
   const p=new T.Vector2((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height)
   pointer.setFromCamera(p,cam)
   const hit=pointer.intersectObjects(tree.children.filter(m=>m.visible),false)[0]
   if(hit)select(hit.object.name)
 })
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();issue.hidden=false})
 canvas.addEventListener('webglcontextrestored',()=>{issue.hidden=true;resize()})
 return {show,side,zoom}
}
