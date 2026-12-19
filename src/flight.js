import * as T from 'three'
import {flightScene} from './flightScene.js'
import {channels} from './routes.js'
import {passages} from './passages.js'
import {captureLens} from './captureLens.js'
import {modalInk} from './inkPass.js'
import {appendReference,shotEvidence} from './shotEvidence.js'
import {addReview} from './reviewPanel.js'
const {clamp}=T.MathUtils
const $=id=>document.getElementById(id)

export function setupFlight({body,pause,save,share,voice}){
 const dialog=document.createElement('dialog')
 dialog.id='flight';dialog.setAttribute('aria-label','沉浸漫游')
 dialog.innerHTML=`<div class="flyTop"><select id="flyRoute" aria-label="选择漫游路线"></select><button id="flyShare">分享</button><button id="flyExit">返回</button></div>
 <div id="flyStage"><canvas tabindex="0" aria-label="拖动环顾，按左右键调整进度"></canvas>
   <div class="flyActions"><button id="flyFar" aria-pressed="false">全景</button><button id="flyReset">回正</button><button id="flySave">保存</button></div>
   <output id="flySaved" role="status"></output>
   <div id="flyRead"><small>拖动环顾 · 待复核</small><strong></strong><p></p></div>
 </div>
 <div class="flyBar">
  <div id="flyStops"></div>
  <div class="flyButtons"><button id="flyToggle"></button>
    <input aria-label="沉浸漫游进度" type="range" id="flyTime" min="0" max="1000">
    <select id="flySpeed" aria-label="漫游速度"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option></select>
    <button id="flyVoice" aria-pressed="false">朗读</button><button id="flyEvidence">依据</button>
  </div>
 </div>`
 document.body.append(dialog)
 const host=$('flyStage'),canvas=host.querySelector('canvas'),select=$('flyRoute'),time=$('flyTime'),play=$('flyToggle')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 for(const id of ['left','right'])select.add(new Option('跟随呼吸 · '+passages[id].title,id))
 for(const r of Object.values(channels))select.add(new Option('循行 · '+r.name,r.id))
 const evidence=document.createElement('dialog')
 evidence.setAttribute('aria-label','漫游依据');evidence.id='flySource'
 evidence.innerHTML='<div class="dialogHead"><h2>漫游依据</h2><button>关闭</button></div><article></article>'
 evidence.querySelector('button').onclick=()=>evidence.close()
 document.body.append(evidence)
 let renderer,wash,scene,id,playing=false,sound=false,last=0,t=0,x=0,y=0,outside=false
 let frame,drag,stage=-1,dirty=true,stageText='',timer
 function toggle(value){
   playing=value;last=0
   if(!value)voice.stop()
   play.textContent=value?'暂停':t===1?'重播':t?'继续':'出发'
   play.setAttribute('aria-pressed',String(value))
 }
 function seek(value){
   t=clamp(value,0,1);dirty=true
   time.value=Math.round(t*1000)
   time.setAttribute('aria-valuetext',Math.round(t*100)+'%')
   if(t===1||!playing)toggle(false)
 }
 function far(value){
   outside=value;dirty=true
   $('flyFar').textContent=value?'跟随':'全景'
   $('flyFar').setAttribute('aria-pressed',String(value))
 }
 function narrate(){
   if(sound&&stageText)voice.speak(stageText,{caption(){},done(){}})
 }
 function draw(now){
   if(!dialog.open||!scene)return
   if(playing&&!document.hidden&&last)seek(t+clamp(now-last,0,100)*Number($('flySpeed').value)/scene.seconds/1000)
   last=now
   const w=host.clientWidth,h=host.clientHeight
   if(w&&h&&dirty){
     dirty=false
     const size=renderer.getSize(new T.Vector2())
     if(size.width!==w||size.height!==h)renderer.setSize(w,h,false)
     const info=scene.frame(w,h,t,x,y,outside)
     const render=()=>renderer.render(scene.scene,info.camera)
     if(wash)wash.draw(render);else render()
     const title=$('flyRead').querySelector('strong')
     if(title.textContent!==info.label)title.textContent=info.label
     if(stage!==info.stage||stageText!==info.hint){
       const change=stage!==info.stage
       stage=info.stage
       stageText=info.hint
       $('flyRead').querySelector('p').textContent=stageText
       for(const [i,b] of [...$('flyStops').children].entries())b.setAttribute('aria-current',i===stage?'step':'false')
       if(change&&playing)narrate()
     }
     $('flyRead').style.setProperty('--amount',Math.round(info.phase*100)+'%')
   }
   frame=requestAnimationFrame(draw)
 }
 function load(key,saved){
   voice.stop();scene?.dispose()
   id=key;select.value=id;stage=-1
   scene=flightScene(id,body())
   const tube=Object.hasOwn(passages,id)
   const labels=tube?['胸廓','进入','返回','外侧']:['起点','第一段','第二段','终点']
   $('flyRead').querySelector('small').textContent=tube?'呼吸方向的慢速示意 · 内壁为插值 · 待复核':'传统循行 · 沿体表观察 · 位置待复核'
   $('flyStops').replaceChildren(...scene.stops.map((at,i)=>{
     const b=document.createElement('button')
     b.textContent=labels[i]
     b.onclick=()=>{toggle(false);x=y=0;seek(at)}
     return b
   }))
   $('flySaved').textContent=''
   x=saved?.x||0;y=saved?.y||0
   far(!!saved?.outside)
   seek(saved?.time||0);toggle(!saved&&!reduce.matches)
 }
 $('flyEvidence').onclick=()=>{
   toggle(false)
   const panel=evidence.querySelector('article'),tube=Object.hasOwn(passages,id)
   panel.replaceChildren()
   const entries=[{id:'flight/'+id,name:scene.title}]
   if(tube){
     entries.push({id:'passage/'+id,name:'截面插值'})
     appendReference(panel,{type:'模型出处',label:'BodyParts3D 4.0 · '+passages[id].ids.join(' / ')+' · CC BY 4.0',url:'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html'})
     appendReference(panel,{type:'创意演示',label:'一次往返是放慢的摄像机行程。内壁采用截面插值，光点不模拟真实气流，不能用来测量或训练操作。'})
   }else{
     entries.push({id:'route/'+id,name:channels[id].name})
     for(const ref of shotEvidence({kind:'route',id}))appendReference(panel,ref)
   }
   addReview(panel,{entries})
   evidence.showModal();evidence.scrollTop=0
 }
 $('flyExit').onclick=()=>dialog.close()
 $('flyVoice').onclick=()=>{
   sound=!sound;$('flyVoice').setAttribute('aria-pressed',String(sound))
   if(sound)narrate();else voice.stop()
 }
 $('flyFar').onclick=()=>far(!outside)
 $('flyReset').onclick=()=>{x=y=0;dirty=true}
 $('flySave').onclick=()=>{
   toggle(false);clearTimeout(timer);save($('flySaved'))
   timer=setTimeout(()=>$('flySaved').textContent='',3300)
 }
 $('flyShare').onclick=()=>{toggle(false);share()}
 select.onchange=()=>load(select.value)
 time.oninput=()=>{toggle(false);seek(+time.value/1000)}
 play.onclick=()=>{if(t===1){stage=-1;seek(0)}toggle(!playing);if(playing&&stage>=0)narrate()}
 canvas.onpointerdown=e=>{
   if(!e.isPrimary)return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:x,pitch:y}
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>5)toggle(false)
   x=clamp(drag.yaw+(e.clientX-drag.x)/150,-1.5,1.5)
   y=clamp(drag.pitch+(e.clientY-drag.y)/210,-1,1);dirty=true
 }
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onkeydown=e=>{
   if(e.key===' '){e.preventDefault();play.click()}
   if(['ArrowRight','ArrowLeft'].includes(e.key)){
     e.preventDefault();toggle(false);seek(t+(e.key==='ArrowRight'?.02:-.02))
   }
 }
 new ResizeObserver(()=>{dirty=true}).observe(host)
 reduce.addEventListener('change',()=>{if(dialog.open&&reduce.matches)toggle(false)})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)toggle(false)})
 dialog.onclose=()=>{
   // A close event is queued. A new hash may already have reopened this
   // same dialog and replaced the flight before that event is delivered.
   if(dialog.open)return
   clearTimeout(timer);cancelAnimationFrame(frame);toggle(false)
   scene?.dispose();scene=null;wash?.dispose();wash=null;renderer?.clear()
   $('journeys').focus({preventScroll:true})
 }
 return {get active(){return dialog.open},open(key='left',saved){
    if(!body())return
    pause()
    cancelAnimationFrame(frame)
    clearTimeout(timer);drag=null
    wash?.dispose();wash=null
    renderer??=new T.WebGLRenderer({canvas,antialias:true})
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8))
    renderer.setClearColor(0x071520)
    wash=modalInk(renderer)
    sound=false;$('flyVoice').setAttribute('aria-pressed','false')
    load(key,saved)
    dialog.showModal()
    frame=requestAnimationFrame(draw)
   },
   snapshot:()=>dialog.open?{type:'flight',id,time:t,x,y,outside}:null,
   lens(w,h){
     const eye=angle=>scene.frame(w,h,t,x+angle,y,outside).camera
     const cap=captureLens(renderer,scene.scene,eye(0),new T.Vector3(),w,h,!!wash,eye)
     return {...cap,dispose(){cap.dispose();dirty=true}}
   }}
}
