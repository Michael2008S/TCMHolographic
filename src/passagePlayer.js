import {captureLens} from './captureLens.js'
import {modalInk} from './inkPass.js'
import * as T from 'three'
import {componentGeometry} from './disassembly.js'
import {passages,passageCurve,passageItems,passageWall} from './passages.js'
const {smoothstep,clamp}=T.MathUtils
const $=id=>document.getElementById(id)
const vector=(...args)=>new T.Vector3(...args)
const sample=(list,t)=>{
 const u=(list.length-1)*t,i=Math.floor(u)
 return list[i].clone().lerp(list[Math.min(i+1,list.length-1)],u-i).normalize()
}

function lining(g,d,span){
 // Depth lighting and rings are illustrative. No endoscope imagery is used.
 const shader=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,uniforms:{
     base:{value:new T.Color(d.color).convertLinearToSRGB()},span:{value:span},amount:{value:1}
   },
   vertexShader:`varying vec3 norm,pos;varying float u;
     void main(){
       vec4 q=modelViewMatrix*vec4(position,1.);
       norm=normalMatrix*normal;pos=q.xyz;u=uv.y;
       gl_Position=projectionMatrix*q;
     }`,
   fragmentShader:`varying vec3 norm,pos;varying float u;uniform float span,amount;uniform vec3 base;
     void main(){
       vec3 N=normalize(norm),V=normalize(-pos);
       if(dot(N,V)<0.)N=-N;
       float f=dot(N,V);
       float z=length(pos);
       float gloss=pow(max(0.,dot(N,normalize(V+vec3(-.42,.55,-.1)))),12.);
       float shade=.56+.26*dot(N,normalize(vec3(.2,.6,.45)))+.34*f;
       float scale=u*span;
       float ribs=.5+.5*cos(1010.*scale+17.*pos.y);
       float lamp=exp(-z*38.);
       float rim=pow(1.-f,3.);
       vec3 glint=mix(vec3(.14,.35,.39),vec3(.54,.23,.14),step(base.g,base.r));
       float stripe=pow(ribs,3.);
       float edge=1.-smoothstep(.0,max(.018,.6*fwidth(scale)*100.),abs(fract(scale*104.)-.5));
       vec3 tint=base*shade*(.72+.21*ribs)+gloss*vec3(.54,.46,.35)+edge*vec3(.45,.58,.62)+glint*(.36*stripe+.74*rim);
       gl_FragColor=vec4(mix(vec3(.014,.048,.073),tint,lamp),amount);
     }`
 })
 return new T.Mesh(g,shader)
}

export function makeRoute(d,parts){
 const scene=new T.Scene(),curve=passageCurve(d)
 const item=componentGeometry(parts[d.group].geometry,passageItems(d))
 const wall=passageWall(curve,item,d.group==='arteries')
 const inside=lining(wall.geometry,d,curve.getLength())
 const channel=new T.Mesh(item,new T.MeshPhongMaterial({color:d.color,shininess:58,transparent:true,side:T.DoubleSide,depthWrite:false}))
 const backing=new T.Mesh(parts[d.group].geometry.clone(),new T.MeshPhongMaterial({color:d.color,transparent:true,opacity:.24,depthWrite:false}))
 backing.renderOrder=-2
 channel.renderOrder=-1
 const light=new T.DirectionalLight(0xfffcf3,2.4)
 light.position.set(-2,2,3)
 const context=new T.Group()
 for(const id of d.group==='arteries'?['heart','ribs','kidneys']:['lungs','ribs']){
   const mesh=new T.Mesh(parts[id].geometry.clone(),new T.MeshPhongMaterial({color:0x9dd4f7,transparent:true,depthWrite:false}))
   mesh.renderOrder=-3;context.add(mesh)
 }
 const map=new T.OrthographicCamera(-1,1,1,-1,.01,5)
 const center=item.boundingBox.getCenter(vector()),size=item.boundingBox.getSize(vector())
 const radius=Math.max(size.y,size.x)*.64
 const marker=new T.Mesh(new T.SphereGeometry(radius*.048,20,16),new T.MeshBasicMaterial({color:0xffdb76,depthTest:false,transparent:true}))
 marker.renderOrder=4
 const path=new T.Mesh(new T.TubeGeometry(curve,140,radius*.006,6,false),new T.MeshBasicMaterial({color:0xffdc89,depthTest:false,transparent:true,opacity:.74}))
 path.renderOrder=3
 const cam=new T.PerspectiveCamera(80,1,.00016,4)
 const guide=new T.Group()
 const bead=new T.SphereGeometry(.000086,8,6)
 const gold=new T.MeshBasicMaterial({color:0xffdb8d})
 for(let i=0;i<65;i++)guide.add(new T.Mesh(bead,gold))
 scene.add(inside,channel,backing,context,path,marker,light,guide,new T.HemisphereLight(0xe4f5ff,0x587591,1.85))
 const start=curve.getPointAt(0),tangent=curve.getTangentAt(0)
 function outer(width,height,orbit=0,mini=false){
   const ar=width/height
   const h=mini?radius:Math.max(radius*1.3,Math.max(size.x,size.z)*.87/ar)
   map.left=-h*ar;map.right=h*ar;map.top=h;map.bottom=-h
   map.position.copy(center).add(vector(Math.sin(orbit),.09,Math.cos(orbit)))
   map.lookAt(center)
   map.updateProjectionMatrix()
   inside.visible=guide.visible=false;path.visible=marker.visible=channel.visible=backing.visible=true
   context.visible=!mini
   for(const m of context.children)m.material.opacity=.11
   channel.material.opacity=.86
   backing.material.opacity=mini?.22:.36
   return map
 }
 function render(width,height,progress,x,y,outside){
   const t=clamp((progress-.16)/.84,0,1)*.95
   const point=curve.getPointAt(t)
   marker.position.copy(point)
   if(outside)return outer(width,height,x*2+.45)
   const k=smoothstep(progress,0,.16),enter=smoothstep(progress,.08,.158)
   const orientation=vector(.45,.07,.95).lerp(tangent.clone().negate(),smoothstep(k,.02,.84)).normalize()
   const far=Math.max(.28,(size.y+.1)*.95,.24*height/width)
   const dist=far*(1-k)**2
   const fwd=curve.getTangentAt(Math.min(1,t+.017))
   const turn=sample(wall.frames.normals,t)
   cam.position.copy(point).addScaledVector(orientation,dist)
   const target=start.clone().lerp(center,(1-k)**2).lerp(point.clone().addScaledVector(fwd,.008),k)
   // Transport camera roll with the path, including the top of the arch.
   const worldUp=vector(0,1,0)
   if(wall.frames.normals[0].dot(worldUp)<-.4)turn.negate()
   cam.up.copy(worldUp).lerp(turn,k).normalize()
   cam.lookAt(target)
   cam.rotateY(x*.88);cam.rotateX(y*.76)
   cam.aspect=width/height;cam.updateProjectionMatrix()
   context.visible=k<.76
   for(const m of context.children)m.material.opacity=.15*(1-k)
   backing.visible=k<.81;backing.material.opacity=.29*(1-k)
   channel.visible=enter<.83;channel.material.opacity=.93*(1-smoothstep(enter,.01,.83))
   inside.visible=enter>0;inside.material.uniforms.amount.value=enter
   path.visible=marker.visible=k<.8
   guide.visible=enter>.8
   if(guide.visible)guide.children.forEach((m,i)=>{
     const f=i/guide.children.length,u=t+.009+f*.23
     m.visible=u<1
     if(!m.visible)return
     m.position.copy(curve.getPointAt(u)).addScaledVector(sample(wall.frames.normals,u),-.0023)
     m.scale.setScalar((.22+.75*(.5+.5*Math.sin((f-progress*1.35)*36)))*smoothstep(f,0,.09))
   })
   return cam
 }
 function dispose(){
   const resources=new Set()
   scene.traverse(m=>{if(m.isMesh){resources.add(m.geometry);resources.add(m.material)}})
   resources.forEach(r=>r.dispose())
 }
 return {render,outer,scene,dispose}
}

export function passagePlayer(parts,prepare){
 let revision=0
 const dialog=document.createElement('dialog')
 dialog.id='passage';dialog.setAttribute('aria-label','人体内部漫游')
 dialog.innerHTML=`<div class="insideBar"><div><small>INSIDE　/　截面重建示意</small><strong>人体内部漫游</strong></div>
   <div>${Object.entries(passages).map(([id,d])=>`<button data-tube="${id}">${d.title}</button>`).join('')}</div>
   <button id="leaveInside">返回人体</button></div>
   <div id="tubeView"><canvas aria-label="内部漫游，拖动环顾，使用下方时间条移动"></canvas>
   <div id="tubeStatus" role="status" hidden><p></p><button id="retryTube" hidden>重试载入</button></div>
   <button id="saveTube">保存此处</button><button id="shareTube">分享</button><output id="tubeSaved" role="status"></output>
   <button id="tubeMap" aria-pressed="false" title="切换内外视角"><span>外侧定位 ↗</span></button>
   <div id="tubeHint">拖动环顾　·　双击回正</div></div>
   <div id="tubeControl">
   <div id="tubeNow"><strong></strong><span></span></div>
   <div class="tubeLine"><button id="tubePlay"></button>
   <input id="tubeTime" type="range" min="0" max="1000" aria-label="漫游进度"><output></output>
   <button id="tubeFace">回正</button></div>
   <div id="tubeStops"></div>
   <details id="tubeInfo"><summary>依据与限制 · 内壁为截面插值，非实拍</summary><div></div></details></div>`
 document.body.append(dialog)
 const host=$('tubeView'),canvas=host.querySelector('canvas'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const range=$('tubeTime'),play=$('tubePlay'),swap=$('tubeMap')
 let renderer,wash,route,d,id,save,hideSaved,progress=0,playing=false,outside=false,drag,x=0,y=0,frame,last,dirty=true,station
 function toggle(value){
   playing=value;last=0
   play.setAttribute('aria-pressed',value)
   play.textContent=value?'暂停':progress===1?'重播':progress?'继续':'出发'
 }
 function reset(){x=y=0;dirty=true}
 function seek(t){
   progress=clamp(t,0,1);dirty=true
   range.value=Math.round(1000*progress)
   range.nextElementSibling.textContent=Math.round(progress*100)+'%'
   const i=d.stops.filter(([f])=>f<=progress).length-1
   if(i!==station){
     station=i
     const [,name,hint]=d.stops[i]
     $('tubeNow').firstElementChild.textContent=name
     $('tubeNow').lastElementChild.textContent=hint
     ;[...$('tubeStops').children].forEach((b,j)=>b.setAttribute('aria-current',i===j?'step':'false'))
   }
   if(progress===1||!playing)toggle(false)
 }
 function load(key){
   const next=passages[key]
   if(!next)return
   const same=d?.group===next.group&&dialog.open
   const prev=same?progress:0
   const auto=same?playing:!reduced.matches
   route?.dispose();d=next;id=key;reset()
   route=makeRoute(d,parts);station=null
   $('tubeStops').innerHTML=d.stops.map(([t,label])=>`<button data-station="${t}">${label}</button>`).join('')
   $('tubeInfo').lastElementChild.innerHTML=`<p>外侧定位图显示已有配准部件，内侧视角沿估算中心线取横截面并插值。连接面、光纹和金色引导点为导览创作。分支开口未完整重建，无法用于诊断、定位或操作训练。模型待复核。</p>
    <p>BodyParts3D · © The Database Center for Life Science · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> · <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" target="_blank" rel="noreferrer">数据集</a></p>
    ${passageItems(d).map(m=>`<p>${m.source} · ${m.fma} · ${m.name}</p>`).join('')}`
   dialog.querySelectorAll('[data-tube]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tube===key))
   seek(prev);toggle(auto)
 }
 function paint(now){
   if(!dialog.open)return
   if(playing&&!document.hidden&&last)seek(progress+clamp(now-last,0,100)/1000/d.seconds)
   last=now
   const w=host.clientWidth,h=host.clientHeight
   if(w&&h&&dirty){
     const size=renderer.getSize(new T.Vector2())
     if(size.width!==w||size.height!==h)renderer.setSize(w,h,false)
     if(wash)wash.draw(()=>drawPassage(w,h))
     else drawPassage(w,h)
     dirty=false
   }
   frame=requestAnimationFrame(paint)
 }
 function drawPassage(w,h){
   renderer.setViewport(0,0,w,h)
   renderer.setClearColor(wash?0xf9f6f0:0x071925,1)
   const eye=route.render(w,h,progress,x,y,outside)
   renderer.render(route.scene,eye)
   if(!outside){
     const s=swap.clientWidth,t=swap.clientHeight-24,left=swap.offsetLeft+1,bottom=h-swap.offsetTop-t-1
     renderer.setScissor(left,bottom,s,t);renderer.setScissorTest(true)
     renderer.setViewport(left,bottom,s,t)
     renderer.setClearColor(wash?0xe3e2d5:0x0d2934,1)
     renderer.render(route.scene,route.outer(s,t,0,true))
     renderer.setScissorTest(false)
     renderer.setViewport(0,0,w,h)
   }
 }
 function changeView(value){
   outside=value;reset()
   swap.setAttribute('aria-pressed',outside)
   swap.firstElementChild.textContent=outside?'回到内侧 ↙':'外侧定位 ↗'
 }
 swap.onclick=()=>changeView(!outside)
 range.oninput=()=>{toggle(false);reset();seek(+range.value/1000)}
 play.onclick=()=>{if(progress===1){reset();seek(0)}toggle(!playing)}
 $('saveTube').onclick=()=>{
   clearTimeout(hideSaved)
   save?.($('tubeSaved'))
   hideSaved=setTimeout(()=>$('tubeSaved').textContent='',3300)
 }
 $('tubeFace').onclick=reset
 $('tubeInfo').ontoggle=()=>{if($('tubeInfo').open)toggle(false)}
 $('leaveInside').onclick=()=>dialog.close()
 dialog.onclick=e=>{
   const el=e.target.closest('button')
   if(!el)return
   if(el.dataset.tube)select(el.dataset.tube)
   if(el.dataset.station!==undefined){toggle(false);reset();seek(+el.dataset.station)}
 }
 canvas.onpointerdown=e=>{
   if(!e.isPrimary)return
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw:x,pitch:y}
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(Math.abs(dx)+Math.abs(dy)>5)toggle(false)
   x=clamp(drag.yaw+dx/220,-1.5,1.5);y=clamp(drag.pitch+dy/180,-1,1)
   dirty=true
 }
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.ondblclick=reset
 new ResizeObserver(()=>{dirty=true}).observe(host)
 reduced.addEventListener('change',()=>{if(reduced.matches)toggle(false)})
 document.addEventListener('visibilitychange',()=>{if(dialog.open&&document.hidden)toggle(false)})
 dialog.onclose=()=>{
   if(dialog.open)return
   revision++
   $('retryTube').onclick=null
   clearTimeout(hideSaved);$('tubeSaved').textContent=''
   cancelAnimationFrame(frame);route?.dispose();route=null;d=null;drag=null
   toggle(false);$('tubeInfo').open=false
   wash?.dispose();wash=null
   renderer?.clear()
   $('journeys').focus({preventScroll:true})
 }
 function select(key,saved,paused=false){
   const next=passages[key]
   if(!next)return
   const token=++revision
   const status=$('tubeStatus'),retry=$('retryTube')
   const current=()=>dialog.open&&token===revision
   const activate=()=>{
     if(!current())return
     status.hidden=true
     dialog.removeAttribute('data-loading')
     retry.onclick=null
     load(key)
     if(paused||saved||document.hidden)toggle(false)
     if(saved){
       seek(saved.time)
       x=saved.x;y=saved.y
     }
     cancelAnimationFrame(frame)
     frame=requestAnimationFrame(paint)
   }
   const wait=prepare?.(next.group==='arteries'?['arteries','heart','ribs','kidneys']:['airway','lungs','ribs'])
   if(!wait)return activate()
   // A switch, retry or close can supersede this request without cancelling
   // downloads still used by the main model. Never start a stale camera.
   cancelAnimationFrame(frame)
   toggle(false)
   dialog.dataset.loading='true'
   status.hidden=false
   status.firstElementChild.textContent='正在载入'+next.title+'的参照结构…'
   retry.hidden=true
   dialog.querySelectorAll('[data-tube]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tube===key))
   retry.onclick=()=>select(key,saved,paused)
   wait.then(activate,()=>{
     if(!current())return
     status.firstElementChild.textContent=next.title+'的参照结构未载入。请检查网络或修复离线缓存。'
     retry.hidden=false
   })
 }
 return {
  get active(){return dialog.open},
  onSave(handler,share){save=handler;$('shareTube').onclick=()=>{toggle(false);share()}},
  lens(w,h){
    const eye=angle=>route.render(w,h,progress,x+angle,y,outside)
    const result=captureLens(renderer,route.scene,eye(0),vector(0,0,0),w,h,!!wash,eye)
    return {...result,dispose(){result.dispose();dirty=true}}
  },
  snapshot(){return dialog.open&&!dialog.dataset.loading&&route?{type:'tube',id,time:progress,x,y,outside}:null},
  open(key='left',saved,paused=false){
   renderer??=new T.WebGLRenderer({canvas,antialias:true})
   wash?.dispose()
   wash=modalInk(renderer)
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
   changeView(saved?.outside??false)
   if(!dialog.open)dialog.showModal()
   select(key,saved,paused)
 }}
}
