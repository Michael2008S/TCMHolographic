import * as T from 'three'
import {regions} from './explore.js'
import {channels} from './routes.js'
import {progressOf} from './atlasProgress.js'

// An independent, demand-rendered copy of the body. Rotating this map
// never changes the scene, speech or camera being saved by the journal.
export function mapMarkers({lung,marks},known){
 const rows=[]
 const add=(key,label,pos,seen,kind)=>rows.push({key,label,pos:new T.Vector3(...pos),seen,kind})
 for(const [id,name,,,position] of regions)add('area:'+id,name,position,known.areas.has(id),'area')
 for(const r of Object.values(channels)){
   const side=r.sides?.[0]
   const line=r.id==='LU'?lung:side.line
   add('route:'+r.id,r.name,line[Math.floor(line.length*.45)],known.routes.has(r.id),'route')
   for(const [i,p] of r.points.entries()){
     const position=r.id==='LU'?marks[i]:side.marks[i].position
     add('point:'+p.id,p.name+' '+p.id,position,known.points.has(p.id),'point')
   }
 }
 return rows
}
export function personalMap(root,value,getBody,openPlace){
 const $=id=>root.querySelector('#'+id)
 const canvas=$('mySkyCanvas'),scope=$('skyScope'),menu=$('skyItem'),info=$('skyStatus')
 if(!canvas)return
 const source=getBody?.()
 if(!source){root.hidden=true;return}
 const known=progressOf(value),rows=mapMarkers(source,known)
 const ink=document.documentElement.dataset.art==='ink'
 const gold=ink?0x993f24:0xffcf78,jade=ink?0x145e60:0x55dccc
 const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,10)
 const meshes=new T.Group(),dots=new T.Group()
 world.add(meshes,dots)
 const routes=[]
 let renderer
 try{
   renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 }catch{
   root.hidden=true
   return
 }
 renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{tone:{value:new T.Color(ink?0x226466:0x72d9e0)}},
   vertexShader:`varying vec3 n;
   void main(){
    n=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec3 n; uniform vec3 tone;
   void main(){
    vec3 v=normalize(n);
    float edge=pow(1.-abs(v.z),2.);
    float bright=.6+.4*max(0.,dot(v,normalize(vec3(-.4,.8,.6))));
    gl_FragColor=vec4(tone*bright,.24+.65*edge);
    #include <colorspace_fragment>
   }`
 })
 const skin=new T.Mesh(source.geometry,mat)
 meshes.add(skin)
 for(const r of Object.values(channels)){
   const seen=known.routes.has(r.id)
   const lineMat=new T.LineBasicMaterial({color:seen?gold:jade,transparent:true,depthWrite:false,opacity:seen?.98:.2})
   const paths=r.id==='LU'?[source.lung]:r.sides.flatMap(s=>s.branch?[s.line,s.branch]:[s.line])
   for(const points of paths){
     if(points.length<2)continue
     const line=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),lineMat)
     line.renderOrder=1
     line.userData.seen=seen
     meshes.add(line);routes.push(line)
   }
 }
 const orb=new T.SphereGeometry(1,12,8)
 const circle=new T.RingGeometry(.018,.024,32)
 const hot=new T.MeshBasicMaterial({color:ink?0x701c17:0xffffff,depthTest:false,transparent:true})
 const cursor=new T.Mesh(circle,hot)
 cursor.renderOrder=6
 world.add(cursor)
 const dotMaterial=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false})
 const materials=[dotMaterial(jade,.38),dotMaterial(jade,.87),dotMaterial(gold,1)]
 for(const row of rows){
   const d=new T.Mesh(orb,materials[row.seen?2:row.kind==='point'?0:1])
   d.position.copy(row.pos)
   d.scale.setScalar((row.kind==='area'?.021:row.kind==='route'?.014:row.seen?.009:.004))
   d.renderOrder=row.seen?4:row.kind==='point'?2:3
   dots.add(d);row.mesh=d
 }
 let yaw=0,pitch=0,zoom=1,down,frame,active,dead=false
 function render(){
   if(dead)return
   if(!root.isConnected)return dispose()
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const max=Math.max(1.02,.73*h/w)
   cam.left=-max*w/h;cam.right=max*w/h;cam.top=max;cam.bottom=-max
   cam.zoom=zoom
   const aim=active&&zoom>1.5?active.pos:new T.Vector3(0,-.045,0)
   cam.position.setFromSphericalCoords(3,Math.PI/2-pitch,yaw).add(aim)
   cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   cursor.quaternion.copy(cam.quaternion)
   cursor.scale.setScalar(Math.max(.7,1.4/zoom))
   renderer.render(world,cam)
 }
 function invalidate(){
   cancelAnimationFrame(frame);frame=requestAnimationFrame(render)
 }
 function resize(){
   if(dead)return
   renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
   invalidate()
 }
 function match(seen){return scope.value==='all'||(scope.value==='seen')===seen}
 function select(row){
   active=row;cursor.visible=!!row
   $('skyOpen').disabled=!row
   $('skyZoom').disabled=!row
   if(row){
     cursor.position.copy(row.pos);menu.value=row.key
     info.textContent=(row.seen?'已看':'待看')+' · '+row.label+'　位置示意，左右合计一次'
   }else info.textContent='此筛选下还没有标记。可先保存一个画面。'
   invalidate()
 }
 function filter(){
   const group=rows.filter(r=>match(r.seen))
   for(const item of routes)item.visible=match(item.userData.seen)
   for(const r of rows)r.mesh.visible=match(r.seen)
   menu.replaceChildren(...group.map(r=>new Option((r.seen?'✓ ':'')+r.label,r.key)))
   menu.disabled=!group.length
   zoom=1
   select(group.find(r=>r.seen&&r.kind==='point')||group.find(r=>r.seen)||group[0])
 }
 menu.onchange=()=>select(rows.find(row=>row.key===menu.value))
 scope.onchange=filter
 $('skyBack').onclick=()=>{yaw=Math.PI;pitch=0;zoom=1;invalidate()}
 $('skyFront').onclick=()=>{yaw=pitch=0;zoom=1;invalidate()}
 $('skyOpen').onclick=()=>{if(active)openPlace(active.key)}
 $('skyZoom').onclick=()=>{zoom=zoom===1?3:1;invalidate()}
 function turn(dx,dy){
   yaw-=dx;pitch=T.MathUtils.clamp(pitch+dy,-1.14,1.14);invalidate()
 }
 canvas.onpointerdown=e=>{
   if(!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId)
   down={x:e.clientX,y:e.clientY,id:e.pointerId,moved:0}
 }
 canvas.onpointermove=e=>{
   if(down?.id!==e.pointerId)return
   const dx=e.clientX-down.x,dy=e.clientY-down.y
   down.moved+=Math.hypot(dx,dy)
   down.x=e.clientX;down.y=e.clientY
   turn(dx*.015,dy*.012)
 }
 canvas.onpointercancel=()=>{down=null}
 canvas.onpointerup=e=>{
   if(down?.id!==e.pointerId)return
   const click=down.moved<7
   down=null
   if(!click)return
   const rect=canvas.getBoundingClientRect()
   let best=23,target
   for(const row of rows){
     if(!row.mesh.visible)continue
     const v=row.pos.clone().project(cam)
     const d=Math.hypot(rect.left+(v.x+1)*rect.width/2-e.clientX,rect.top+(1-v.y)*rect.height/2-e.clientY)
     const rank=d+(row.kind==='point'&&!row.seen?5:0)+v.z*4
     if(rank<best){best=rank;target=row}
   }
   if(target)select(target)
 }
 canvas.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault()
   turn(e.key==='ArrowLeft'?-.3:e.key==='ArrowRight'?.3:0,e.key==='ArrowUp'?.2:e.key==='ArrowDown'?-.2:0)
 }
 const observer=new ResizeObserver(resize)
 const dialog=root.closest('dialog')
 const changes=new MutationObserver(()=>{if(!root.isConnected)dispose()})
 function dispose(){
   if(dead)return
   dead=true
   dialog?.removeEventListener('close',dispose)
   observer.disconnect();changes.disconnect();cancelAnimationFrame(frame)
   // Geometry of the main body belongs to the atlas renderer.
   for(const r of routes){r.geometry.dispose();r.material.dispose()}
   for(const resource of [mat,orb,circle,hot,...materials])resource.dispose()
   renderer.dispose()
   renderer.forceContextLoss()
 }
 if(dialog){
   dialog.addEventListener('close',dispose)
   changes.observe(dialog,{subtree:true,childList:true})
 }
 canvas.addEventListener('webglcontextlost',()=>{if(!dead){root.hidden=true;dispose()}},{once:true})
 observer.observe(canvas)
 filter();resize()
 return dispose
}
