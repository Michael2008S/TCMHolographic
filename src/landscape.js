import {captureLens} from './captureLens.js'
import {modalInk} from './inkPass.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {createWorld,mineralGrain} from './mountains.js'
import {splitSpeech} from './voice.js'
import {production,sceneText} from './sceneryNotes.js'
import {stops,chapter} from './inscriptions.js'
const $=id=>document.getElementById(id)
// Use system fonts. The original scroll outline file is not distributed.
function scrolls(world){
 for(const [id,cols] of Object.entries({12:['自家田','中宮土','上谷泉'],19:['鐵牛耕地','種金錢'],20:['光緒丙戌','劉誠印']})){
   const canvas=document.createElement('canvas')
   canvas.width=256;canvas.height=340
   const ink=canvas.getContext('2d')
   ink.font='bold 62px "Songti SC",serif'
   ink.fillStyle='#321e12'
   cols.forEach((s,i)=>Array.from(s).forEach((ch,j)=>ink.fillText(ch,192-i*80,66+j*77)))
   const face=new T.Mesh(new T.PlaneGeometry(.42,.55),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}))
   face.position.fromArray(world.anchors[id]);face.userData.spot=+id
   world.root.add(face)
 }
}
export function landscape({voice,capture,restore,save,share}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const el=document.createElement('dialog')
 el.id='scrollView'
 el.setAttribute('aria-label','内经图 · 三维山水')
 el.innerHTML=`<div id="land"><canvas aria-label="拖动旋转，滚轮缩放，点选景物"></canvas><button id="leaveLand">← 返回人体</button><button id="landShare" disabled>分享</button><button id="landSave">保存此景</button><output id="landSaved" role="status"></output><div id="landCaption" hidden></div><div id="landLoad">正在绘制山水…</div></div>
 <section><small>传统文化意象　/　艺术演绎</small><h2>内经图</h2>
 <p>道教内丹图像中的山水、星辰与人物。图中位置和动态均为象征性表达，不作解剖定位或练习指导。</p>
 <label>寻景<select id="scenery"><option value="0">全卷</option>${stops.map(([name],i)=>`<option value="${i+1}">${i+1} · ${name}</option>`).join('')}</select></label>
 <div id="landVoice"><button id="landListen">听二十景</button><button id="landStop" hidden>停读</button><label><input type="checkbox" id="landAuto"> 连播</label></div>
 <div class="landBtns"><button id="landPrev">上一景</button><button id="landPlay"></button><button id="landNext">下一景</button></div>
 <div id="verseNote" aria-live="polite"></div>
 <label>水车动力<input id="drive" type="range" min="0" max="160" value="100"></label>
 <label>山泉流动<input id="river" type="range" min="0" max="160" value="100"></label>
 <p>改编自本地《内经图》三维复绘。试着调低水车动力，观察轮轴和水花。<a href="https://bowuguan.bucm.edu.cn/kpzl/ysmt/33957.htm" target="_blank" rel="noreferrer">读图资料 ↗</a></p></section>`
 document.body.append(el)
 const canvas=el.querySelector('canvas')
 let dirty=true
 let viewer,id=0,frame,playing=!reduced.matches,time=0,prev=0,tween,held
 let state='idle',sentence=0,ticket=0,savedView,ready=false,hideSaved
 const listen=$('landListen'),caption=$('landCaption')
 function updateAudio(){
   listen.textContent=state==='active'?'暂停解说':state==='paused'?'继续解说':id?'听这一景':'从首景听'
   listen.setAttribute('aria-pressed',state==='active')
   $('landStop').hidden=state==='idle'
 }
 function stop(paused=false){
   ticket++
   if(state!=='idle')voice.stop()
   state=paused?'paused':'idle'
   if(!paused){sentence=0;caption.hidden=true}
   updateAudio()
 }
 function narrate(){
   if(!id)select(1,false)
   const current=++ticket
   state='active'
   updateAudio()
   voice.speak(sceneText(id),{
     start:sentence,
     caption(text,i,silent){
       if(ticket!==current||!el.open)return
       sentence=i
       caption.hidden=false
       caption.textContent=(silent?'仅字幕 · ':'')+text
     },
     done(){
       if(ticket!==current||!el.open)return
       const advance=$('landAuto').checked&&id<stops.length
       stop()
       if(advance)select(id+1,true)
     }
   })
 }
 listen.onclick=()=>state==='active'?stop(true):narrate()
 $('landStop').onclick=()=>stop()
 document.addEventListener('visibilitychange',()=>{if(el.open&&document.hidden&&state==='active')stop(true)})
 function select(next,read=state==='active'){
   stop()
   id=(next+stops.length+1)%(stops.length+1)
   updateAudio()
   $('scenery').value=id
   const item=stops[id-1]
   $('verseNote').innerHTML=id?`<small>${chapter(id)}</small><h3>${item[0]}</h3><blockquote>${item[1]}</blockquote><h4>图中寓意</h4><p>${item[2]}</p><details><summary>展开解读</summary><p>${item[3]}</p></details><h4>三维创作说明</h4><p>${production[id-1]}</p>`:'<h3>从阴阳水车看起</h3><p>点选画中景物，或在上方选择 15 · 阴阳水车。选择全卷可以回到远景。</p>'
   if(id&&read)narrate()
   if(ready)focusSelection()
 }
 function focusSelection(){
   const {controls,camera,world}=viewer
   const aim=id?new T.Vector3(...world.anchors[id]):new T.Vector3(0,8.17,0)
   held=null
   tween={from:controls.target.clone(),aim,zoom:camera.zoom,to:stops[id-1]?.[5]||1,at:performance.now(),ms:820}
 }
 function remaining(){
   return tween?T.MathUtils.clamp(tween.ms-(prev-tween.at),0,tween.ms):held?.ms||0
 }
 function play(value){
   if(!value&&tween){
     held={aim:tween.aim,to:tween.to,ms:remaining()}
     tween=null
   }else if(value&&held){
     const {controls,camera}=viewer
     tween={...held,from:controls.target.clone(),zoom:camera.zoom,at:performance.now()}
     held=null
   }
   playing=value
   $('landPlay').textContent=playing?'暂停':'播放'
 }
 function init(){
   const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
   renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
   const scene=new T.Scene(),world=createWorld()
   mineralGrain(world.root)
   scrolls(world)
   const sun=new T.DirectionalLight(0xffebd2,2.5),rim=new T.DirectionalLight(0xe3f8ff,1.9)
   sun.position.set(-7,15,8);rim.position.set(6,8,-6)
   scene.add(world.root,sun,rim,new T.HemisphereLight(0xfffaee,0xe9d3b7,1.83))
   const camera=new T.OrthographicCamera(-10,10,10,-10,.1,125)
   camera.position.set(3,14,39)
   const controls=new OrbitControls(camera,canvas)
   controls.target.set(0,8.17,0);controls.minZoom=.65;controls.maxZoom=7;controls.update()
   controls.addEventListener('start',()=>{tween=held=null})
   controls.addEventListener('change',()=>{dirty=true})
   let down
   canvas.onpointerdown=e=>{down=[e.clientX,e.clientY]}
   canvas.onpointerup=e=>{
     if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
     const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
     ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera)
     for(const hit of ray.intersectObject(world.root,true)){
       let m=hit.object
       while(m&&!m.userData.spot)m=m.parent
       if(m&&stops[m.userData.spot-1]){select(m.userData.spot);break}
     }
   }
   $('drive').oninput=e=>world.run.drive=e.target.value/100
   $('river').oninput=e=>world.run.flow=e.target.value/100
   $('landLoad').hidden=true
   return {renderer,world,scene,camera,controls}
 }
 function draw(now){
   if(!el.open)return
   const {world,camera,controls,renderer,scene}=viewer
   const dt=Math.min(.12,(now-prev)/1000)
   prev=now
   if(playing){time+=dt;world.time(time,dt)}
   const w=canvas.clientWidth,h=canvas.clientHeight,span=Math.max(18.3,11*h/w)
   if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())){
     dirty=true
     renderer.setSize(w,h,false)
     Object.assign(camera,{top:span/2,bottom:-span/2,right:span*w/h/2,left:-span*w/h/2})
   }
   if(!playing&&!dirty&&!tween){frame=requestAnimationFrame(draw);return}
   dirty=false
   if(tween){
     const k=reduced.matches||!playing||tween.ms<=0?1:1-(1-T.MathUtils.clamp((now-tween.at)/tween.ms,0,1))**3
     camera.position.sub(controls.target)
     controls.target.lerpVectors(tween.from,tween.aim,k)
     camera.position.add(controls.target)
     camera.zoom=T.MathUtils.lerp(tween.zoom,tween.to,k)
     if(k===1)tween=null
   }
   camera.updateProjectionMatrix()
   controls.update()
   if(viewer.wash)viewer.wash.draw(()=>renderer.render(scene,camera))
   else renderer.render(scene,camera)
   frame=requestAnimationFrame(draw)
 }
 function snapshot(){
   if(!ready||!el.open||!viewer)return null
   const {camera,controls,world}=viewer
   return {type:'land',id,eye:camera.position.toArray(),target:controls.target.toArray(),zoom:camera.zoom,
     time,flight:remaining(),water:world.snapshot(),sentence:state==='idle'?null:sentence}
 }
 function resume(saved){
   const {camera,controls,world}=viewer
   held=saved.flight?{aim:tween.aim,to:tween.to,ms:saved.flight}:null
   tween=null
   time=saved.time
   camera.position.fromArray(saved.eye)
   controls.target.fromArray(saved.target)
   camera.zoom=saved.zoom
   camera.updateProjectionMatrix()
   controls.update()
   world.restore(saved.water)
   world.time(time,0)
   $('drive').value=Math.round(saved.water.drive*100)
   $('river').value=Math.round(saved.water.flow*100)
   $('landAuto').checked=false
   if(saved.sentence!==null){
     sentence=saved.sentence
     state='paused'
     caption.textContent='已暂停 · '+splitSpeech(sceneText(id))[sentence]
     caption.hidden=false
     updateAudio()
   }
   dirty=true
 }
 $('landShare').onclick=()=>{if(ready){stop(true);play(false);share()}}
 function lens(w,h){
   const {renderer,scene,camera,controls,wash}=viewer
   return captureLens(renderer,scene,camera,controls.target,w,h,!!wash,null,true)
 }
 $('landSave').onclick=()=>{
   if(!ready)return
   clearTimeout(hideSaved)
   save($('landSaved'))
   hideSaved=setTimeout(()=>$('landSaved').textContent='',3300)
 }
 $('landPlay').onclick=()=>play(!playing)
 $('landPrev').onclick=()=>select(id-1)
 $('landNext').onclick=()=>select(id+1)
 $('leaveLand').onclick=()=>el.close()
 $('scenery').onchange=e=>select(+e.target.value)
 reduced.addEventListener('change',e=>{if(e.matches)play(false)})
 el.onclose=()=>{
   cancelAnimationFrame(frame)
   if(viewer){viewer.wash?.dispose();viewer.wash=null}
   clearTimeout(hideSaved);$('landSaved').textContent='';ready=false
   tween=held=null
   stop();restore(savedView);savedView=null
   $('journeys').focus({preventScroll:true})
 }
 return {snapshot,lens,get active(){return el.open},open(saved,spot=id,paused=false){
   ready=false;$('landShare').disabled=$('landSave').disabled=true
   savedView=capture()
   const opening=!el.open
   // The chooser is interactive before WebGL starts. Only defer the camera work.
   select(saved?saved.id:spot,false)
   const initialTicket=ticket
   el.showModal()
   if(opening)window.dispatchEvent(new Event('guanluo:neijing_open'))
   play(saved||paused?false:playing)
   frame=requestAnimationFrame(()=>{
     try{
       if(!el.open)return
       viewer??=init()
       viewer.wash=modalInk(viewer.renderer,true)
       focusSelection()
       if(saved&&ticket===initialTicket)resume(saved)
       ready=true;$('landShare').disabled=$('landSave').disabled=false
       prev=performance.now()
       draw(prev)
     }catch(error){
       $('landLoad').hidden=false
       $('landLoad').textContent='山水未载入，请检查图形加速设置。'
       console.error(error)
     }
   })
 }}
}
