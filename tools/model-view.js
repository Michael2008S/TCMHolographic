import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

const el=id=>document.getElementById(id)
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
export function versionPanel(versions,diff,legacy,inspection=[]){
 const [a,b]=versions
 const labels=diff.labels||[diff.external?'基线':'原始',diff.candidate?'全部候选预估':'当前快照']
 const samples=diff.tracks.flatMap(t=>(t.samples||[]).map(s=>({...s,id:t.id}))).sort((a,b)=>b.mm-a.mm)
 const internal=diff.anatomy
 const maxima=(internal?.groups||[]).flatMap(g=>(g.parts||[]).map(p=>({...p,id:g.id})))
 const summary='体表 '+(diff.body.compatible?diff.body.moved+' 个顶点变化，最大 '+diff.body.maxMm.toFixed(3)+' mm':'拓扑变化，跳过逐顶点计算')+
   ' · 穴位 '+diff.points.length+' · 轨迹 '+diff.tracks.length+' · 可对齐采样点变化 '+samples.length+' · 解剖组变化 '+diff.groups.length
 el('versionSummary').textContent=(legacy?'旧基线无几何快照，使用本版原始数据作空间对照。':'')+summary
 if(internal)el('versionSummary').textContent+=' · 内部可比顶点 '+internal.count+' · 位移顶点 '+internal.moved+' · 最大 '+(internal.count?internal.maxMm.toFixed(3)+' mm':'不可比')
 el('versionCaption').textContent=labels.map((label,i)=>label+' '+versions[i].id.slice(0,10)).join('  /  ')+(diff.score?' · 评分变化 '+diff.score.delta:' · 评分不可比')
 el('versionInfo').textContent=['资源指纹 '+(diff.files.join('、')||'无变化'),'解剖组 '+(diff.groups.join('、')||'无变化'),
   ...(internal?.groups||[]).map(g=>'内部 '+g.id+' '+(g.status==='可比'?g.moved+'/'+g.count+' 顶点变化，最大 '+g.maxMm.toFixed(3)+' mm，均方根 '+g.rmsMm.toFixed(3)+' mm':g.status)),
   ...maxima.map(p=>p.id+' '+p.name+' #'+p.at+' · '+p.maxMm.toFixed(3)+' mm'),
   ...diff.points.map(p=>p.id+' '+p.state+(p.mm===undefined?'':' '+p.mm.toFixed(3)+' mm')),
   ...diff.tracks.map(t=>t.id+' '+t.state+(t.samples?' '+t.samples.length+' 点，最大 '+t.maxMm.toFixed(3)+' mm':''))].join('\n')
 const dialog=el('versions')
 const focus=el('versionFocus')
 const targets=[...inspection]
 for(const p of maxima)targets.push({label:p.name+' #'+p.at+' · '+p.maxMm.toFixed(3)+' mm',point:p.after})
 for(const {id,at,mm} of samples)targets.push({label:id+' #'+at+' · '+mm.toFixed(3)+' mm',point:b.tracks[id].line[at]})
 for(const {id} of diff.points)targets.push({label:id,point:(b.points[id]||a.points[id]).surface})
 focus.replaceChildren(new Option('全身视图',''),...targets.map((t,i)=>new Option(t.label,i)))
 el('versionClose').onclick=()=>dialog.close()
 let show
 el('versionOpen').onclick=()=>{
   dialog.showModal()
   if(!show)show=makeViewer()
   show.open()
 }
 function makeViewer(){
   const canvas=el('versionCanvas')
   const renderer=new T.WebGLRenderer({canvas,antialias:true})
   renderer.setPixelRatio(Math.min(2,devicePixelRatio))
   const camera=new T.PerspectiveCamera(38,1,.001,20)
   const controls=new OrbitControls(camera,canvas)
   const scenes=versions.map((v,index)=>{
     const scene=new T.Scene()
     scene.background=new T.Color(index?0x123b39:0x1b303f)
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.BufferAttribute(new Float32Array(decode(v.geometry.positions)),3))
     geo.setIndex(new T.BufferAttribute(new Uint16Array(decode(v.geometry.indices)),1))
     geo.computeVertexNormals()
     const model=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xe4d4c0,transparent:true,opacity:.62,depthWrite:false}))
     const light=new T.DirectionalLight(0xfffaf0,2)
     light.position.set(1,2,4)
     scene.add(model,light,new T.HemisphereLight(0xffffff,0xb6b2ac,1.3))
     const set=new Set(diff.tracks.map(t=>t.id))
     for(const [id,t] of Object.entries(v.tracks)){
       const changed=set.has(id)
       const line=new T.Line(new T.BufferGeometry().setFromPoints(t.line.map(p=>new T.Vector3(...p))),
         new T.LineBasicMaterial({color:changed?(index?0x55fff2:0xffc369):0xc3d5d3,transparent:true,opacity:changed ? .95 : .18,depthTest:false}))
       line.renderOrder=2
       scene.add(line)
     }
     function dots(list,color,size){
       const points=new T.Points(new T.BufferGeometry().setFromPoints(list.map(p=>new T.Vector3(...p))),
         new T.PointsMaterial({color,size,sizeAttenuation:false,transparent:true,opacity:size>3?1:.52,depthTest:false}))
       points.material.onBeforeCompile=shader=>{
         shader.fragmentShader=shader.fragmentShader.replace('void main() {','void main() { if(distance(gl_PointCoord,vec2(0.5))>0.5) discard;')
       }
       points.renderOrder=size
       scene.add(points)
     }
     const spot=new T.Points(new T.BufferGeometry().setFromPoints([new T.Vector3()]),
       new T.PointsMaterial({color:0xff5374,size:12,sizeAttenuation:false,transparent:true,opacity:.9,depthTest:false}))
     spot.renderOrder=15;spot.visible=false
     scene.userData.spot=spot;scene.add(spot)
     dots(Object.values(v.points).map(p=>p.surface),0xffecba,3)
     dots([...samples.map(s=>v.tracks[s.id].line[s.at]),...diff.points.flatMap(p=>v.points[p.id]?[v.points[p.id].surface]:[])],index?0x03ffe8:0xff9145,9)
     if(maxima.length)dots(maxima.map(p=>index?p.after:p.before),0xff67c1,12)
     return scene
   })
   function render(){
     if(!dialog.open)return
     const w=canvas.clientWidth,h=canvas.clientHeight
     if(!w||!h)return
     renderer.setSize(w,h,false)
     camera.aspect=w/2/h
     camera.updateProjectionMatrix()
     renderer.setScissorTest(true)
     scenes.forEach((scene,i)=>{
       renderer.setViewport(i*w/2,0,w/2,h)
       renderer.setScissor(i*w/2,0,w/2,h)
       renderer.render(scene,camera)
     })
   }
   function reset(){
     const t=targets[focus.value]
     const center=t?new T.Vector3(...t.point):new T.Vector3()
     for(const scene of scenes){
       const spot=scene.userData.spot
       spot.visible=!!t&&inspection.includes(t)
       if(spot.visible)spot.position.copy(center)
     }
     const z=t?.point[2]<0?-1:1
     camera.position.copy(center).add(new T.Vector3(0,0,z*(t ? .2 : Math.max(3.1,2.5/camera.aspect))))
     controls.target.copy(center)
     controls.update()
     render()
   }
   controls.addEventListener('change',render)
   const observer=new ResizeObserver(render)
   observer.observe(canvas)
   focus.onchange=reset
   el('versionReset').onclick=()=>{focus.value='';reset()}
   return {open(){render();reset()},dispose(){
     observer.disconnect();controls.dispose()
     for(const scene of scenes)scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
     renderer.dispose()
   }}
 }
 return ()=>show?.dispose()
}
