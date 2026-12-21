import * as T from 'three'
import {filmWords,filmVoice,filmLabels} from './filmWords.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {bodyBytes} from '../../src/bodyModel.js'
import {skin,flow,spriteTexture,glow} from '../../src/materials.js'
import {refineSurface} from '../../src/surface.js'
import course from '../../data/course.json'
import book from '../../data/lung-knowledge.json'

export function mountTour(root,drawScene){
const $=id=>root.getElementById(id)
const segments=[...$('segments').children]
let lang=root.host?document.documentElement.lang:'zh-CN'
let copy=filmWords(lang),chapters=copy.chapters
let repaint=()=>{}
const clamp=t=>Math.max(0,Math.min(1,t))
const ease=t=>clamp(t)**2*(3-2*clamp(t))
const mix=T.MathUtils.lerp
let exportView,goTo,pauseTour=()=>{},refresh=()=>{},snapshot=()=>null,restore=()=>{}
const synth=window.speechSynthesis
let voice,read=false
function voices(){
  voice=filmVoice(synth?.getVoices()||[],lang)
  $('voice').disabled=!voice
  if(!voice)read=false
  $('voice').textContent=voice?(read?copy.voiceOn:copy.voiceOff):copy.noVoice
  $('voice').setAttribute('aria-pressed',String(read))
}
function speak(text){
  if(!voice||!read)return
  synth.cancel()
  const line=new SpeechSynthesisUtterance(text)
  line.voice=voice
  line.lang=voice.lang
  synth.speak(line)
}
function language(next){
  if(lang!==next){
    pauseTour()
    read=false
    lang=next;copy=filmWords(lang);chapters=copy.chapters
  }
  if(root.host)filmLabels(root,copy,lang)
  const descriptions=[
    'From Zhongfu on the chest, the surface path runs down the inner arm to the base and tip of the thumb. The diagram shows eleven points on each side.',
    'The branch leaves the wrist for the index finger. Compare its ending with the main path to the thumb. The dashed line and endpoint are schematic.'
  ]
  $('refs').textContent=[course.cards.main,course.cards.branch].map((c,i)=>c.edges.join(' / ')+'　'+copy.say(c.text,descriptions[i])).join('\n')
  voices()
  repaint()
}
language(lang)
synth?.addEventListener('voiceschanged',voices)
$('more').onclick=()=>{$('notes').showModal();$('notes').scrollTop=0}
$('noteExit').onclick=$('close').onclick=()=>$('notes').close()

async function init(){
  const canvas=$('art')
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,10)
  camera.position.z=3
  const controls=new OrbitControls(camera,canvas)
  const touch=matchMedia('(any-pointer: coarse)').matches
  controls.enablePan=touch
  if(touch)controls.rotateSpeed=.65
  controls.minZoom=.55
  controls.maxZoom=3
  const scene=new T.Scene()
  const glb=await bodyBytes()
  const model=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
  const body=model.scene.getObjectByName('Body')
  body.updateMatrixWorld()
  const mat=skin()
  mat.uniforms.full.value=1
  scene.add(new T.Mesh(refineSurface(body.geometry),mat))
  const clip=T.AnimationClip.findByName(model.animations,book.model.animation)
  const track=clip.tracks.find(t=>t.name.startsWith('LU_flow_L.'))
  const main=new T.CatmullRomCurve3(Array.from(track.times,(_,i)=>new T.Vector3().fromArray(track.values,i*3)))
  const tex=spriteTexture()
  const branch=flow('branch',tex,body).children[0].geometry.parameters.path
  const origin=branch.getPoint(0)
  const samples=main.getSpacedPoints(500)
  const wrist=samples.reduce((best,p,i)=>p.distanceTo(origin)<samples[best].distanceTo(origin)?i:best,0)/500

  function route(path,color,dashed){
    const rings=240
    const layers=[.00135,.0042].map((radius,i)=>{
      const geo=new T.TubeGeometry(path,rings,radius,8,false)
      // Eight quads per ring. Keep the reveal front aligned with the moving light.
      if(dashed)geo.setIndex(Array.from(geo.index.array).filter((_,k)=>Math.floor(k/48)%12<7))
      const material=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,opacity:i ? .12 : 1})
      const mesh=new T.Mesh(geo,material)
      mesh.renderOrder=i+3
      scene.add(mesh)
      return geo
    })
    const light=new T.Mesh(new T.SphereGeometry(.0034,20,12),new T.MeshBasicMaterial({color:0xfff9e1,transparent:true}))
    light.renderOrder=6
    glow(light,tex,color,.047)
    scene.add(light)
    return t=>{
      const n=Math.floor(t*rings)
      const count=dashed?Math.floor(n/12)*7+Math.min(n%12,7):n
      layers.forEach(geo=>geo.setDrawRange(0,count*48))
      light.visible=t>0
      light.position.copy(path.getPointAt(t))
    }
  }
  const primary=route(main,0xffc566,false)
  const secondary=route(branch,0x67ffe2,true)
  let w,h,playing=false,time=0,stage=-2,last=0,frame
  function label(el,p,visible){
    const v=p.project(camera)
    const x=(v.x+1)*w/2+9,y=(1-v.y)*h/2
    el.hidden=!visible||x<0||x>w||y<0||y>h
    if(el.hidden)return
    el.style.left=Math.min(x,w-el.offsetWidth-10)+'px'
    el.style.top=y+'px'
  }
  function render(){
    if(drawScene)drawScene(renderer,scene,camera)
    else renderer.render(scene,camera)
    label($('tip'),main.getPoint(1),!time||time>=20)
    label($('fork'),branch.getPoint(1),!time||time>=28)
  }
  function compose(){
    const close=!time?1:ease((time-6)/9)
    const narrow=w<=780
    const span=Math.max(narrow ? .45 : .52,.32*w/h)
    const width=mix(Math.max(1.27,1.02*w/h),span,close)
    const x=narrow ? .49 : .65,y=narrow ? .5 : .46
    const center=new T.Vector3(mix(.246,.552,close),mix(.342,.081,close),.05)
    Object.assign(camera,{left:-width*x,right:width*(1-x),top:width*h/w*y,bottom:-width*h/w*(1-y),zoom:1})
    camera.position.copy(center).add(new T.Vector3(0,0,3))
    controls.target.copy(center)
    camera.updateProjectionMatrix()
    controls.update()
  }
  function caption(){
    $('step').textContent=stage<0?copy.motto:copy.motto+'　/　0'+(stage+1)
    $('title').innerHTML=chapters[stage]?.[3]??copy.title
    $('words').textContent=chapters[stage]?.[4]??copy.words
  }
  function draw(){
    const index=time===0?-1:time<6?0:time<15?1:time<21?2:3
    if(stage!==index){
      stage=index
      caption()
      segments.forEach((el,i)=>el.setAttribute('aria-current',String(i===stage)))
      if(playing)speak($('words').textContent)
    }
    const progress=!time?1:time<=6?mix(.002,.16,time/6):time<=15?mix(.16,wrist,(time-6)/9):mix(wrist,1,clamp((time-15)/5))
    primary(progress)
    secondary(time?clamp((time-21)/7):1)
    $('clock').textContent='00:'+String(Math.floor(time)).padStart(2,'0')+' / 00:30'
    $('bar').value=time
    segments.forEach((el,i)=>{
      const [a,b]=chapters[i]
      el.style.setProperty('--fill',100*clamp((time-a)/(b-a))+'%')
    })
    compose()
    render()
  }
  function pause(){
    playing=false
    cancelAnimationFrame(frame)
    if(read)synth.cancel()
    $('start').textContent=time===30?copy.again:time?copy.resume:copy.start
    $('start').classList.remove('playing')
  }
  // Advancing the scrubber to the end is not a completed viewing.
  let fullRun=false
  function tick(now){
    time=Math.min(30,time+Math.max(0,now-last)/1000)
    last=now
    draw()
    if(time===30){
      pause()
      if(fullRun)root.dispatchEvent(new Event('guanluo:demo_complete',{composed:true,bubbles:true}))
      fullRun=false
    }
    else frame=requestAnimationFrame(tick)
  }
  $('start').onclick=()=>{
    if(playing)return pause()
    if(time===30){time=0;stage=-2}
    else if(time)speak($('words').textContent)
    if(time===0){
      fullRun=true
      root.dispatchEvent(new Event('guanluo:demo_start',{composed:true,bubbles:true}))
    }
    playing=true
    $('start').textContent=copy.pause
    $('start').classList.add('playing')
    last=performance.now()
    frame=requestAnimationFrame(tick)
  }
  function seek(t){
    fullRun=false
    time=t
    pause()
    draw()
  }
  $('voice').onclick=()=>{
    read=!read
    voices()
    if(read)speak($('words').textContent)
    else synth.cancel()
  }
  $('bar').oninput=e=>seek(+e.target.value)
  segments.forEach((el,i)=>el.onclick=()=>seek(chapters[i][2]))
  $('reset').onclick=()=>{compose();render()}
  $('more').addEventListener('click',pause)
  controls.addEventListener('start',pause)
  controls.addEventListener('change',render)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  function resize(){
    if(!canvas.clientWidth)return
    w=canvas.clientWidth
    h=canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,touch?1.5:2))
    renderer.setSize(w,h,false)
    draw()
  }
  exportView=()=>[renderer,scene,camera,controls.target]
  goTo=t=>{read=false;voices();seek(t)}
  pauseTour=pause
  repaint=()=>{
    const saved=snapshot()
    pause();caption();resize()
    if(saved&&canvas.clientWidth)restore(saved)
  }
  refresh=resize
  snapshot=()=>({type:'hand',time,eye:camera.position.toArray(),target:controls.target.toArray(),zoom:camera.zoom})
  restore=s=>{
    read=false;voices()
    seek(s.time)
    camera.position.fromArray(s.eye)
    controls.target.fromArray(s.target)
    camera.zoom=s.zoom
    camera.updateProjectionMatrix()
    controls.update()
    render()
  }
  window.addEventListener('resize',resize)
  resize()
  pause()
  $('start').disabled=false
}
const ready=init().catch(err=>{
  console.error(err)
  $('start').textContent=copy.say('无法载入三维模型','Cannot load the 3D model')
  $('words').textContent=copy.say('请使用支持 WebGL 2 的浏览器，并开启图形加速。','Use a WebGL 2 browser with graphics acceleration enabled.')
})
return {ready,language,view:()=>exportView?.(),seek:t=>goTo?.(t),pause:()=>pauseTour(),refresh:()=>refresh(),snapshot:()=>snapshot(),restore:s=>restore(s)}
}
