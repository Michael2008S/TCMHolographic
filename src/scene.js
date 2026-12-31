import {studyText} from './studyLanguages.js'
import {motionCue} from './motionCue.js'
import {guideText} from './guideLanguages.js'
import {bodyMarkers} from './bodyMarkers.js'
import {spatialQuery} from './spatial.js'
import {studyCallout} from './detailPanel.js'
import {valvePhase,explainPhase} from './valveCycle.js'
import {studyRhythm} from './studyMotion.js'
import {studyZoom} from './detailAtlas.js'
import {ankleBands} from './ankle-bands.js'
import {inkPass} from './inkPass.js'
import {deckImages} from './deckImages.js'
import {captureLens} from './captureLens.js'
import {bindGraphics} from './renderQuality.js'
import {limbFor} from './limbs.js'
import {routeLayers} from './transparency.js'
import {filmObstacles,safeFilmPoint} from './film.js'
import {symbols} from './symbols.js'
import {validView} from './viewState.js'
import {rhythmTitle} from './structures.js'
import {rhythmicStructure} from './organSurface.js'
import {rhythm} from './rhythm.js'
import {herbPhase} from './herbs.js'
import {createSimulation} from './simulation.js'
import {skinDetail} from './surface.js'
import {particleStream} from './particles.js'
import {channels,colors} from './routes.js'
import {createTraces} from './traces.js'
import {createOrgans} from './organs.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {book,points,validateData} from './knowledge.js'
import {skin,anatomy,glow,flow,spriteTexture} from './materials.js'
import {openGeometry} from './meshData.js'

const V=(...p)=>new T.Vector3(...p)
const $=id=>document.getElementById(id)
const {clamp,lerp}=T.MathUtils
const sides=['L','R']
export async function createScene(pick,pickOrgan,pickRoute,pickPart){
  const canvas=$('atlas'),stage=$('surface')
  const showStudy=studyCallout(stage)
  const store=await openGeometry()
  const {glb}=store
  const gltf=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
  const scene=gltf.scene
  const node=id=>scene.getObjectByName(id)
  const paths=book.model.pathNodes.map(node)
  validateData(book,{id:scene.userData.modelId,nodes:scene.children.map(v=>v.name),paths:paths.map(p=>p.userData.points)})
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  const touch=matchMedia('(any-pointer: coarse)').matches
  let ink=null
  function setInk(enabled){
    if(enabled===!!ink)return
    if(enabled)ink=inkPass(renderer)
    else{ink.dispose();ink=null}
    need(false)
  }
  const graphics=bindGraphics({renderer,touch,refresh:()=>need()})
  const cam=new T.OrthographicCamera(-1,1,1,-1,.01,12)
  cam.position.set(0,.35,3)
  const control=new OrbitControls(cam,canvas)
  control.enableDamping=true;control.dampingFactor=.16;control.minZoom=.28;control.maxZoom=13
  control.minPolarAngle=.45;control.maxPolarAngle=Math.PI-.45
  if(touch){control.rotateSpeed=.65;control.dampingFactor=.24;control.zoomToCursor=true}
  control.autoRotateSpeed=1.4;control.zoomSpeed=1.05;control.target.set(0,.35,0)
  const body=node('Body')
  body.material=skin()
  const surface=new T.Mesh(skinDetail(body.geometry),body.material)
  scene.add(surface)
  body.visible=false
  const organs=createOrgans(scene,store)
  const setAnatomy=anatomy(scene,organs.parts)
  const markLinked=bodyMarkers(stage,organs.parts)
  body.material.uniforms.section.value=organs.plane
  const tex=spriteTexture()
  const simulate=createSimulation(scene,tex)
  const flows=Object.fromEntries(['spread','sink','reverse','branch'].map(k=>[k,flow(k,tex,body)]))
  scene.add(...Object.values(flows))
  const clip=T.AnimationClip.findByName(gltf.animations,book.model.animation)
  const mixer=new T.AnimationMixer(scene)
  const action=mixer.clipAction(clip)
  action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
  const targets=sides.map(s=>node('LU_flow_'+s))
  const particles=particleStream(scene,tex),lungTracks=[]
  const lungMarks=[],lungProgress=[]
  let marks=lungMarks,progress=lungProgress,channel='LU'
  const markerMat=new T.MeshBasicMaterial({color:0xffecb0})
  const routeMat=new T.MeshBasicMaterial({color:0xffc16a})
  const coreMat=new T.MeshBasicMaterial({color:0xfff9db})
  const haloMat=new T.MeshBasicMaterial({color:0xffab38,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending})
  for(const [si,side] of sides.entries()){
    const path=paths[si]
    path.material=routeMat;path.renderOrder=5
    const track=clip.tracks.find(t=>t.name.startsWith(targets[si].name+'.'))
    const sample=track.createInterpolant()
    lungTracks.push((time,v)=>v.fromArray(sample.evaluate(time*clip.duration)))
    const xyz=Array.from(track.times,(_,i)=>V().fromArray(track.values,i*3))
    path.userData.samples=xyz.map(v=>v.toArray())
    const halo=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(xyz),190,.0062,7,false),haloMat)
    halo.renderOrder=4;path.add(halo)
    const beam=targets[si];beam.material=coreMat;beam.renderOrder=8
    glow(beam,tex,0xffaf47,.092)
    for(const [i,point] of points.entries()){
      const m=node(point.nodes[si])
      const idx=xyz.findIndex(v=>v.distanceTo(m.position)<.0001)
      if(idx<0)throw Error(point.id+' 动画坐标异常')
      if(!si)progress.push(track.times[idx]/clip.duration)
      m.material=markerMat;m.renderOrder=6;glow(m,tex,0xffa126,.052)
      marks.push(makeMarker(m,i,side,point))
    }
  }
  function makeMarker(m,i,side,point){
      const si=side==='R'
      const button=document.createElement('button')
      button.hidden=true
      button.className='label';button.innerHTML=point.name+' <small>'+point.id+'</small>'
      button.setAttribute('aria-label',(side==='M'?'正中':si?'右':'左')+point.name+' '+point.id)
      button.onclick=()=>pick(i,side)
      $('labels').append(button)
      const leader=document.createElementNS('http://www.w3.org/2000/svg','path')
      $('leaders').append(leader)
      return {i,m,side,button,leader,xy:null}
  }
  const imagery=symbols(scene,surface.geometry,organs.bounds,tex)
  const traces=createTraces(scene,tex,makeMarker)
  function hideMark(item){
    item.xy=null;item.button.hidden=true;item.leader.removeAttribute('d')
    if(item.leader.classList.contains('active')){
      item.button.classList.remove('active');item.leader.classList.remove('active')
    }
  }
  function activate(code){
    if(channel!==code){
      for(const item of marks){
        hideMark(item);item.m.visible=false
      }
    }
    channel=code
    marks=traces[code]?.marks||lungMarks
    progress=traces[code]?.progress||lungProgress
    $('ticks').innerHTML=progress.map(t=>'<i style="left:'+100*t+'%"></i>').join('')
  }
  const at=(i,side)=>marks.find(p=>p.i===i&&p.side===side)
  const ray=new T.Raycaster()
  const circle=new T.Mesh(new T.RingGeometry(.011,.0125,52),new T.MeshBasicMaterial({color:0xffcf80,side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false}))
  circle.renderOrder=10;scene.add(circle)
  let visibleRoutes=[]
  let plateBox=null
  let w,h,baseY,dirty=true,relabel=true,tween=null
  let mode='route',selection=null,layers={},time=0,routeHand='L'
  function need(layout=true){dirty=true;if(layout)relabel=true}
  function frameBox(box,rear=false){
    const size=box.getSize(V()),target=box.getCenter(V())
    const mobile=w<590
    const exploded=mode==='anatomy'&&plateBox
    const theater=mode==='all'&&!$('symbolBar').hidden
    const study=mode==='anatomy'&&!exploded&&(rhythmTitle(layers.selected)||layers.networkLabels)
    // Fit the front projection into the uncovered rectangle, leaving two
    // caption lines in reserve before narration has painted its first cue.
    const diagram=mode==='all'&&layers.xray?.symbol==='qi'
    if((diagram||mode==='anatomy'&&(exploded||layers.networkLabels))&&document.body.classList.contains('projecting')){
      const tray=trayWidth(),top=mobile?64:48
      const bottom=tray?22:Math.max($('projection').offsetHeight+32,mobile?222:206)
      const available=Math.max(110,h-top-bottom)
      const scale=Math.min((w-tray)*.79/Math.max(.014,size.x),available*.9/Math.max(.018,size.y))
      const zoom=clamp(scale*(cam.top-cam.bottom)/h,.28,control.maxZoom)
      const unit=(cam.top-cam.bottom)/h/zoom
      target.y+=(top-bottom)*unit/2
      target.x+=tray*unit/2
      fly(target,zoom)
      tween.rear=rear
      return
    }
    const margin=study?clamp(1-154/h,.43,.73):theater?Math.max(.48,Math.min(.83,1-144/h)):exploded?(mobile?(studyCycle?.49:.53):Math.min(.69,1-204/h)):mode==='all'?(mobile?.74:.86):mobile?.625:Math.min(.74,1-194/h)
    const wings=mode==='all'&&document.body.classList.contains('home')&&w>=1160&&h>=620
    const close=exploded&&(layers.plate?.study||layers.plate?.pieces[layers.plate.solo]?.base)
    const z=Math.min((cam.right-cam.left)*(wings?.438:exploded?.73:.84)/Math.max(close?.014:.1,size.x),(cam.top-cam.bottom)*margin/Math.max(close?.018:.12,size.y))
    target.y+=(study?-Math.min(.08,30/h):theater?-.012:exploded?(mobile?.078:.035):mobile?(mode==='route'?-.01:.025):['all','anatomy'].includes(mode)?0:-.041)*(cam.top-cam.bottom)/z
    fly(target,z)
    tween.rear=rear
  }
  function showAnatomy(){
    if(plateBox){
      frameBox(plateBox)
      const p=layers.plate
      if(p?.study==='ankle'&&p.solo<0){
        tween.pitch=p.pieces[p.focus].id==='sole'?-.94:.96
        tween.theta=(layers.closeSide==='L'?1:-1)*.28
      }
      return
    }
    const detail={chest:[.423,.41,.4],abdomen:[.187,.425,.415],face:[.704,.245,.29]}[layers.closeup]
    if(detail){
      const [y,width,height]=detail
      frameBox(new T.Box3().setFromCenterAndSize(V(0,y,.018),V(width,height,.28)))
      return
    }
    const bounds=new T.Box3()
    for(const id of layers.selected)bounds.union(organs.bounds(id))
    const limb=limbFor(layers.selected)
    if(limb){
      const foot=limb==='foot'
      const x=(foot?.185:.566)*(layers.closeSide==='R'?-1:1)
      const center=V(x,foot?-.774:.052,foot?.065:.045)
      frameBox(new T.Box3().setFromCenterAndSize(center,V(.225,foot?.27:.23,.24)))
      if(foot)tween.pitch=1.03
      return
    }
    if(!bounds.isEmpty())frameBox(bounds,layers.selected.length===1&&['kidneys','spine'].includes(layers.selected[0]))
  }
  function reset(){
    if(mode==='branch')return fly(V(routeHand==='R'?-.555:.555,.087,.02),Math.min(3.25,(cam.right-cam.left)/.37))
    if(mode==='tropism'){
      const bounds=new T.Box3()
      for(const id of layers.codes){
        if(id==='LU')bounds.union(new T.Box3(V(-.65,-.025,-.06),V(.65,.53,.14)))
        else bounds.union(traces[id].bounds)
      }
      return frameBox(bounds)
    }
    if(mode==='simulation'){
      if(layers.diagrams)return frameBox(new T.Box3(V(-.35,.085,-.12),V(.35,.651,.18)))
      const y={heartSpleen:.34,heartCase:.32,liverCase:.3,reverse:.409,fireCase:.384,yangCase:.245,stomachCase:.367}[layers.caseId]
      return frameBox(new T.Box3(V(-.225,y-.249,-.1),V(.225,y+.249,.2)))
    }
    if(mode==='relations')return frameBox(new T.Box3(V(-.24,-.02,-.1),V(.24,.57,.2)))
    if(mode==='anatomy')return showAnatomy()
    if(mode==='all')return frameBox(new T.Box3(V(-.68,-.84,-.1),V(.68,.83,.2)))
    if(mode==='route'&&traces[channel])return frameBox(layers.overlay?traces[channel].bounds.clone().union(organs.bounds(layers.overlay)):traces[channel].bounds,['BL','SI','TE','LI','GV'].includes(channel))
    tween=null;control.autoRotate=false;cam.zoom=1;cam.position.set(0,baseY,3);control.target.set(0,baseY,0)
    cam.updateProjectionMatrix();control.update();need()
  }
  function resize(reframe=true){
    if(w&&w===stage.clientWidth&&h===stage.clientHeight)return
    const preserve=touch&&w===stage.clientWidth&&h&&Math.abs(h-stage.clientHeight)<100
    w=stage.clientWidth;h=stage.clientHeight
    if(!w||!h)return
    graphics.apply(w,h)
    renderer.setSize(w,h,false)
    const compact=w<590
    const top=compact?62:22,foot=compact?55:90
    const height=Math.max(h*(compact?1.50:1.51)/w,h*.88/Math.max(1,h-top-foot))
    baseY=.825-(h/2-top)*height/h+Math.max(0,(height*(h-top-foot)/h-.88)*.25)
    cam.left=-height/2*w/h;cam.right=-cam.left;cam.top=height/2;cam.bottom=-cam.top
    if(preserve||!reframe){cam.updateProjectionMatrix();need();return}
    // Keep the selected close-up through both sheet layout and later rotation.
    // A manual reset or a new selection should still show the route as a whole.
    const closeUp=tween?tween.point:selection&&control.target.distanceToSquared(selection.m.position)<1e-10
    reset()
    // The expanded homepage collapses to a viewer plus sidebar. Preserve a
    // selected excerpt's close-up through that first ResizeObserver callback.
    if(mode==='route'&&layers.fork)return wrist()
    if(mode==='route'&&selection&&(closeUp||!$('reading').hidden||document.body.classList.contains('projecting')))focusPoint(selection.i,selection.side)
  }
  new ResizeObserver(resize).observe(stage);resize()
  // A toolbar or FPS readout can change size while the camera is still.
  const changedControl=new ResizeObserver(()=>need())
  for(const id of ['frameRate','meshStatus','shareScene','cinema','toast'])changedControl.observe($(id))
  function fly(target,zoom){
    control.autoRotate=false
    tween={at:performance.now(),eye:cam.position.clone(),origin:control.target.clone(),from:cam.zoom,zoom:clamp(zoom,.28,control.maxZoom),target}
    need()
  }
  function focusPoint(i,side){
    // Opening the detail column changes the canvas size before the observer
    // runs. Measure now so its callback cannot replace this close-up.
    resize(false)
    const m=at(i,side).m
    const target=m.position.clone(),zoom=Math.min(5,(cam.right-cam.left)/.34)
    if($('projection').classList.contains('firstWalk'))target.x+=trayWidth()*(cam.right-cam.left)/w/(2*zoom)
    fly(target,zoom)
    tween.point=true
    if(channel!=='LU'){
      const [x,y,z]=m.userData.overlayOffset
      tween.theta=Math.atan2(x,z)
      tween.pitch=Math.max(-1.05,Math.min(1.05,Math.asin(T.MathUtils.clamp(y/.0034,-1,1))))
    }
  }
  function approach(i,side,open){
    const previous=view()
    const id=channel
    const current=()=>channel===id&&mode==='route'&&selection?.m===at(i,side).m
    function enter(){
      if(!current())return
      open(()=>{if(current())restoreView(previous)})
    }
    if(reduced.matches){tween=null;enter();return}
    focusPoint(i,side)
    tween.zoom=clamp(Math.min(cam.right-cam.left,cam.top-cam.bottom)/.125,5,13)
    tween.duration=900
    tween.complete=enter
  }
  const changeLabel=$('filmChange')
  function indicateTransfer(trace,value){
    const index=selection&&marks.indexOf(selection)>=progress.length?1:0
    const segment=trace?.changes[index]?.find(s=>s.start<value&&value<=s.end)
    if(segment&&visibleRoutes.includes(channel)){
      const label='图谱换段 · '+segment.label
      if(changeLabel.textContent!==label)changeLabel.textContent=label
      if(changeLabel.hidden)changeLabel.hidden=false
    }else if(!changeLabel.hidden)changeLabel.hidden=true
  }
  function setTime(value){
    time=value
    simulate(mode,layers,time)
    if(mode==='route'&&layers.overlay&&!layers.xray){
      const phase=reduced.matches?.5:(value*5)%1
      const intensity=Math.sin(phase*Math.PI)**2
      const mat=channel==='LU'?routeMat:traces[channel].mat
      mat.color.copy(mat.userData.base).multiplyScalar(1+.65*intensity)
      organs.illuminate(layers.overlay,colors[channels[channel].index],phase,intensity)
    }
    if(mode==='tropism'){
      const {active,pulse}=herbPhase(layers.codes,time)
      for(const id of layers.codes){
        const mat=id==='LU'?routeMat:traces[id].mat
        mat.opacity=layers.unison?.92:id===active?.78+.22*pulse:.19
        mat.color.copy(mat.userData.base).multiplyScalar(!layers.unison&&id===active?1+.65*pulse:1)
      }
      haloMat.opacity=layers.unison?.15:active==='LU'?.12+.2*pulse:.03
    }
    if(mode==='route'&&traces[channel])traces[channel].tick(value)
    else if(mode==='route'){
      action.paused=false;action.enabled=true
      mixer.setTime(clip.duration*Math.min(.999999,value))
      for(const beam of targets){beam.visible=!(layers.forkTime>=.5)&&visibleRoutes.includes('LU')&&(!selection||Math.abs(progress[selection.i]-value)>.002);beam.scale.setScalar(.78)}
    }
    particles(mode==='route'&&layers.forkTime==null&&visibleRoutes.includes(channel)&&layers.particles?(traces[channel]?.tracks||lungTracks):null,value,colors[channels[channel].index],graphics.trails)
    if(mode==='branch'||layers.fork)flows.branch.userData.tick(layers.forkTime)
    else flows[mode]?.userData.tick(value)
    need(false)
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let pulseTime=0,lastPulse=0,paused=reduced.matches,live=false,studyCycle=''
  const pulse=$('pulse'),slow=$('slowPulse'),air=$('airPhase'),heart=$('heartPhase')
  const cycles={breathing:true,beating:true}
  let rate=1
  slow.onclick=()=>{
    rate=rate===1?.5:1
    slow.textContent=rate===1?'1×':'½×'
    slow.setAttribute('aria-pressed',String(rate===.5))
  }
  function pose(){
    const {breath,beat,cardiac,inhaling}=rhythm(pulseTime,cycles)
    body.material.uniforms.breath.value=live?breath:0
    organs.motion(live?breath:0,live?beat:0,live&&cycles.breathing?breath:-1,live&&cycles.beating?cardiac:-1)
    if(!live)return
    const part=layers.plate?.pieces?.[layers.plate.focus]
    const lang=document.documentElement.lang
    if(studyCycle==='heart'){
      const {label}=valvePhase(cycles.beating?cardiac:-1)
      const phase=$('valvePhase'),explanation=$('valveExplanation')
      const shown=studyText(label)
      if(phase.textContent!==shown)phase.textContent=shown
      if(explanation&&explanation.dataset.phase!==shown){
        explanation.dataset.phase=shown
        explanation.textContent=shown+' · '+studyText(explainPhase(label))+' '+motionCue(part,label,lang)
      }
    }
    const endpoint=studyCycle&&paused&&(breath===1||breath===0)
    const phase=endpoint?(breath===1?'吸气末':'呼气末'):inhaling?'吸气':'呼气'
    const label=endpoint&&cycles.breathing?studyText(phase):guideText(!cycles.breathing?'呼吸':phase,document.documentElement.lang)
    const cue=studyCycle&&$('airExplanation')
    if(cue&&cue.dataset.phase!==label){
      cue.dataset.phase=label
      cue.textContent=cycles.breathing?label+' · '+motionCue(part,phase,lang):''
    }
    if(air.textContent!==label)air.textContent=label
    air.style.setProperty('--fill',Math.round(100*breath)+'%')
    heart.style.transform='scale('+(.8+.55*beat)+')'
    heart.style.opacity=.54+.46*beat
  }
  function setPulse(stop){
    paused=stop
    lastPulse=0
    const action=stop?'播放':'暂停'
    pulse.textContent=guideText(action,document.documentElement.lang)
    pulse.setAttribute('aria-label',guideText(action+'呼吸与心跳示意',document.documentElement.lang))
    pulse.setAttribute('aria-pressed',String(!stop))
  }
  function cycleSwitch(id,key){
    const btn=$(id)
    btn.onclick=()=>{
      cycles[key]=!cycles[key]
      btn.setAttribute('aria-pressed',String(cycles[key]))
      if(!enabledCycle())setPulse(true)
      pose();need(!!studyCycle)
    }
  }
  function restorePose(state){
    setPulse(state.paused??true)
    pulseTime=state.time
    if(rate!==state.rate)slow.click()
    for(const [id,key] of [['airToggle','breathing'],['beatToggle','beating']]){
      cycles[key]=state[key];$(id).setAttribute('aria-pressed',String(cycles[key]))
    }
    pose();need()
  }
  cycleSwitch('airToggle','breathing')
  cycleSwitch('beatToggle','beating')
  setPulse(paused)
  document.addEventListener('guanluo:language',()=>{setPulse(paused);pose();need()})
  function enabledCycle(){
    return cycles.breathing&&studyCycle!=='heart'||cycles.beating&&studyCycle!=='air'
  }
  pulse.onclick=()=>{
    if(paused&&!enabledCycle()){
      if(!$('airToggle').hidden)$('airToggle').click()
      if(!$('beatToggle').hidden)$('beatToggle').click()
    }
    setPulse(!paused);pose();need(!!studyCycle)
  }
  reduced.addEventListener('change',e=>{if(e.matches)setPulse(true)})
  // A slow download must never reset the camera or restore a stale selection.
  let meshRevision=0,waiting=''
  const status=$('meshStatus')
  function prepareGeometry(kind,options){
    const missing=organs.missing(kind,options)
    const key=missing.join(',')
    if(key===waiting&&kind===status.dataset.mode)return
    status.dataset.mode=kind
    waiting=key
    const revision=++meshRevision
    status.hidden=!key
    if(!key)return
    status.firstElementChild.textContent='正在载入局部结构…'
    status.lastElementChild.hidden=true
    organs.load(missing).then(()=>{
      if(revision!==meshRevision)return
      waiting=''
      status.hidden=true
      organs.update(kind,layers)
      setAnatomy(kind,layers)
      if(kind==='anatomy'&&layers.plate){
        plateBox=organs.plate.update(layers.plate,reduced.matches)
        surface.visible=!plateBox
        showAnatomy()
      }
      pose();setTime(time);need()
    }).catch(()=>{
      if(revision!==meshRevision)return
      status.firstElementChild.textContent='局部结构未载入，请检查网络或修复离线缓存。'
      status.lastElementChild.hidden=false
      status.lastElementChild.onclick=()=>{waiting='';prepareGeometry(kind,options)}
    })
  }
  function restoreHome(){
    if(mode==='all'&&document.body.classList.contains('home'))prepareGeometry('vitals',layers)
  }
  const bands={}
  function update(kind,index,side,options,resetView){
    const scope=options.xray?.scope
    const active=scope?.region==='踝部'?scope.side:null
    if(active&&!bands[active]){
      const group=bands[active]=new T.Group()
      group.scale.setScalar(.001)
      group.add(...ankleBands(active))
      scene.add(group)
    }
    for(const [key,group] of Object.entries(bands))group.visible=key===active
    mode=kind;layers=options;routeHand=side
    control.maxZoom=kind==='anatomy'&&(options.plate?.study||options.plate?.pieces[options.plate.solo]?.base)?studyZoom:13
    if(cam.zoom>control.maxZoom){cam.zoom=control.maxZoom;cam.updateProjectionMatrix()}
    routeMat.transparent=true;routeMat.opacity=1;haloMat.opacity=.14
    for(const mat of [routeMat,...Object.values(traces).map(t=>t.mat)]){
      mat.userData.base??=mat.color.clone()
      mat.color.copy(mat.userData.base)
    }
    // The detail panel changes before the camera moves. Retire the old
    // marker now, even if frame limiting postpones the next projection.
    const nextSelection=index===null?null:at(index,side)
    if(selection&&selection!==nextSelection)hideMark(selection)
    selection=nextSelection
    const dissect=['anatomy','relations','simulation'].includes(mode),all=mode==='all',herbal=mode==='tropism'
    const home=all&&document.body.classList.contains('home')
    if(home){routeMat.opacity=.92;haloMat.opacity=.18}
    imagery.set(options.xray)
    visibleRoutes=routeLayers(options.xray?.meridian,mode,channel,layers,home)
    const added=mode==='route'&&channel!=='LU'
    for(const [id,t] of Object.entries(traces)){
      const selected=added&&id===channel
      t.group.visible=visibleRoutes.includes(id)
      t.mat.opacity=all?.9:1
      if(!selected){
        for(const a of t.marks)a.m.visible=false
        t.tick(0)
      }
    }
    const comparing=!!options.extra?.length
    body.material.uniforms.full.value=dissect||added||all||herbal||comparing?1:0
    // Temporary overlays from an interruption are drawn behind the skin.
    // Use the same opacity ceiling as a close-up without changing preferences.
    body.material.uniforms.alpha.value=['relations','simulation'].includes(mode)?.23:dissect?options.opacity:comparing?Math.min(.24,options.skin,options.opacity):options.overlay?options.skin*.36:herbal?.55:all?options.skin*.69:options.skin
    studyCycle=mode==='anatomy'?studyRhythm(options.plate):''
    live=options.xray?.symbol!=='qi'&&(home||!!studyCycle||mode==='anatomy'&&!options.plate&&options.selected.some(rhythmicStructure))
    $('vitals').hidden=!live
    $('vitals').toggleAttribute('data-study-motion',!!studyCycle)
    $('valvePhase').hidden=studyCycle!=='heart'
    $('beatToggle').hidden=studyCycle==='air'
    $('airToggle').hidden=studyCycle==='heart'
    if(live&&!enabledCycle())setPulse(true)
    lastPulse=0
    body.material.uniforms.glass.value=home?1:0
    if(options.xray){
      body.material.uniforms.full.value=1
      body.material.uniforms.alpha.value=options.xray.skin
    }
    const organMode=home?'vitals':kind
    // Behind the receipt dialog the home organs are obscured. Load them
    // only if the visitor actually returns to the home view.
    const receipt=home&&document.documentElement.hasAttribute('data-guide-popup')&&
      document.querySelector('#guideMaker[data-reading][open]')
    if(receipt){
      receipt.addEventListener('close',restoreHome,{once:true})
    }else prepareGeometry(organMode,options)
    organs.update(organMode,options)
    const oldBox=plateBox
    if(!options.plate?.study||waiting)showStudy(null)
    plateBox=organs.plate.update(kind==='anatomy'&&!waiting&&options.plate,reduced.matches)
    if(plateBox&&oldBox&&options.plate?.study&&!oldBox.equals(plateBox))resetView=true
    surface.visible=!plateBox
    pose()
    setAnatomy(organMode,options)
    for(const [key,obj] of Object.entries(flows))obj.visible=key===mode||(!!options.fork&&key==='branch')
    for(const path of paths)path.visible=visibleRoutes.includes('LU')
    for(const beam of targets)beam.visible=mode==='route'&&!added
    for(const item of marks){
      item.m.visible=mode==='route'&&visibleRoutes.includes(channel)
      item.m.scale.setScalar(selection===item?1.42:.91)
    }
    if(resetView){
      if(all||added||dissect||herbal||mode==='branch')reset()
      else if(['airway','digestive','spread','sink','reverse'].includes(mode))fly(V(0,.395,.05),Math.min(mode==='spread'?(cam.right-cam.left)/.59:2.28,(cam.top-cam.bottom)/.485))
      else fly(V(0,baseY,0),1)
    }
    setTime(time);need()
  }
  function layout(){
    if(document.body.classList.contains('home')){
      for(const pin of $('pins').children){
        const v=V(...pin.dataset.xyz.split(',').map(Number)).project(cam)
        const x=(v.x+1)*w/2,y=(1-v.y)*h/2
        pin.hidden=x<18||x>w-18||y<22||y>h-20
        pin.style.left=x+'px';pin.style.top=y+'px'
        pin.classList.toggle('west',x>w-125||(w>=1160&&x>w*.62)||(x>120&&pin.dataset.west==='true'))
      }
    }
    const mobile=w<600
    const safeTop=mobile?65:22
    const scale=w*cam.zoom/(cam.right-cam.left)
    const avoid=filmObstacles(canvas)
    locateFilm(avoid)
    showStudy(layers.plate,layers.closeSide,organs.plate.anchor()?.project(cam),w,h,avoid)
    markLinked(mode==='anatomy'&&!waiting&&!layers.plate&&!layers.xray&&!layers.slice?layers.networkLabels:null,cam,w,h,avoid,layers.closeSide)
    circle.visible=false
    function draw(item,offset,primary=false){
      const {button,leader,xy}=item
      if(!xy||layers.forkTime!=null||!layers.labels&&!primary)return
      const [x,y]=xy
      const sign=x>w/2?1:-1
      const width=mobile?56:78
      const dy=(mobile?31:w>820?56:43)*offset
      const dx=sign*(mobile?15:w>820?32:22)
      for(const [a,b] of [[dx,dy],[-dx,-dy],[-dx,dy],[dx,-dy],[dx,dy*1.55],[-dx,-dy*1.55],[0,dy*1.8]]){
        const left=x+a-(a<0?width:0)
        if(left<9||left+width>w-9)continue
        const cy=y+b
        if(cy<safeTop||cy>h-(mobile?45:60))continue
        if(avoid.some(([x1,y1,x2,y2])=>left<x2&&left+width>x1&&cy-15<y2&&cy+15>y1))continue
        avoid.push([left-6,cy-17,left+width+6,cy+17])
        button.style.transform='translate('+Math.round(left)+'px,'+Math.round(cy-14)+'px)'
        button.classList.toggle('active',primary);button.hidden=false
        const end=a<0?left+width:left
        leader.setAttribute('d','M'+x+' '+y+' L'+(x+a*.58)+' '+cy+' H'+end)
        leader.classList.toggle('active',primary)
        return
      }
    }
    const tracking=mode==='route'&&$('follow').getAttribute('aria-pressed')==='true'
    for(const item of marks){
      const {m}=item
      hideMark(item)
      if(!m.visible||tracking&&selection&&(item.side!==selection.side||Math.abs(item.i-selection.i)>1))continue
      const v=m.position.clone().project(cam)
      if(Math.abs(v.x)>1||Math.abs(v.y)>1)continue
      ray.setFromCamera(v,cam)
      const first=ray.intersectObject(body,false)[0]
      if(first&&first.distance+.004<ray.ray.origin.distanceTo(m.position))continue
      item.xy=[(v.x+1)*w/2,(1-v.y)*h/2]
      const [x,y]=item.xy
      avoid.push([x-12,y-12,x+12,y+12])
      m.scale.setScalar((selection===item?1.23:.9)*clamp(1.18/Math.sqrt(cam.zoom),.63,1.2))
    }
    if(selection?.xy){
      circle.visible=true;circle.position.copy(selection.m.position);circle.quaternion.copy(cam.quaternion)
      circle.scale.setScalar(clamp(950/scale,1.05,3))
      draw(selection,-1,true)
    }
    const display=channels[channel].midline?[0,Math.floor(marks.length*.24),Math.floor(marks.length*.5),Math.floor(marks.length*.75),marks.length-1].map((n,i)=>[n,'M',i%2?-1:1]):channel!=='LU'?Array.from(new Set([0,Math.floor(marks.length/4),marks.length/2-1,Math.floor(marks.length/8),Math.floor(marks.length*3/8)]),(n,i)=>[n,i%2?'L':'R',i%2?1:-1]):mobile?[[0,'R',-1],[4,'L',-1],[10,'R',1]]:[[0,'R',-1],[4,'L',-1],[6,'R',1],[10,'L',-1],[2,'R',-1],[8,'L',1]]
    for(const [n,s,o] of display)if(selection?.i!==n)draw(at(n,s),o)
    if(cam.zoom>1.5)for(const m of marks)if(m!==selection&&m.button.hidden)draw(m,m.i%2?-1:1)
    $('viewSide').textContent=['正面','左前','左侧','左后','背面','右后','右侧','右前'][Math.round(control.getAzimuthalAngle()/Math.PI*4+8)%8]
    $('scale').textContent=Math.round(cam.zoom*100)+'%'
  }
  // Proposals live separately from the course. Never mutate the path or the original point.
  const proposed=new T.Mesh(new T.RingGeometry(.004,.0058,36),new T.MeshBasicMaterial({color:0x85ffe5,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide}))
  proposed.visible=false;proposed.renderOrder=12;scene.add(proposed)
  let onProposal=null
  function propose(cb){
    onProposal=cb;proposed.visible=false;control.autoRotate=false
    canvas.classList.toggle('picking',Boolean(cb));need()
  }
  function surfaceHit(x,y){
    ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},cam)
    const hit=ray.intersectObject(body,false)[0]
    if(!hit||!selection||(selection.side==='M'?Math.abs(hit.point.x)>.012:hit.point.x*(selection.side==='L'?1:-1)<0))return
    const {a,b,c}=hit.face,pos=body.geometry.attributes.position
    const triangle=new T.Triangle(...[a,b,c].map(i=>V().fromBufferAttribute(pos,i)))
    const weights=triangle.getBarycoord(hit.point,V()).toArray()
    proposed.position.copy(hit.point);proposed.quaternion.copy(cam.quaternion);proposed.visible=true;need()
    return {triangle:hit.faceIndex,weights,position:hit.point.toArray(),surfaceNode:'Body',review:'proposed'}
  }
  let down=null
  const clearTouch=()=>{down=null}
  canvas.addEventListener('pointercancel',clearTouch)
  canvas.addEventListener('pointerdown',e=>{
    down=e.isPrimary?[e.clientX,e.clientY]:null
  })
  canvas.addEventListener('pointermove',e=>{
    if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>(e.pointerType==='touch'?9:5))clearTouch()
  })
  canvas.addEventListener('pointerup',e=>{
    if($('courseRoom')?.open){down=null;return}
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>(e.pointerType==='touch'?9:5))return
    down=null
    const rect=canvas.getBoundingClientRect()
    const x=e.clientX-rect.left,y=e.clientY-rect.top
    if(mode==='all'){
      const nearest={distance:e.pointerType==='touch'?22:13}
      for(const id in channels){
        if(!visibleRoutes.includes(id))continue
        const lines=id==='LU'?paths.map(p=>p.userData.samples):channels[id].sides.flatMap(s=>[s.line,...(s.branch?[s.branch]:[])])
        for(const line of lines)for(const p of line){
          const v=V(...p).project(cam)
          const d=Math.hypot((v.x+1)*w/2-x,(1-v.y)*h/2-y)
          if(d<nearest.distance){
            ray.setFromCamera(v,cam)
            const hit=ray.intersectObject(body,false)[0]
            if(hit&&hit.distance+.005<ray.ray.origin.distanceTo(V(...p)))continue
            nearest.distance=d;nearest.id=id
          }
        }
      }
      if(nearest.id)pickRoute(nearest.id)
      return
    }
    if(mode==='anatomy'){
      ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},cam)
      if(plateBox){
        const i=organs.plate.hit(ray)
        if(i!=null)pickPart(i)
        return
      }
      const hit=organs.hit(ray)
      if(hit)pickOrgan(hit.object.name,hit.faceIndex)
      return
    }
    if(onProposal){onProposal(surfaceHit(x,y));return}
    const dist=m=>Math.hypot(m.xy[0]-x,m.xy[1]-y)
    const nearest=marks.filter(m=>m.xy).sort((a,b)=>dist(a)-dist(b))[0]
    if(nearest&&dist(nearest)<(e.pointerType==='touch'?24:12))pick(nearest.i,nearest.side)
  })
  control.addEventListener('change',()=>need())
  control.addEventListener('start',()=>{tween=null;control.autoRotate=false})
  // Track the actual moving light, using the smoothed surface normal to orbit
  // between front, side and back. Never draw a chord across a missing segment.
  let lastFollow=0,frameTarget=null,trackingFrame=false
  const filmSpot=$('filmSpot')
  function locateFilm(avoid){
    filmSpot.hidden=true
    if(!trackingFrame||!frameTarget||mode!=='route'||!visibleRoutes.includes(channel)||$('follow').getAttribute('aria-pressed')!=='true')return
    trackingFrame=false
    const pos=frameTarget.position.clone().project(cam)
    const x=(pos.x+1)*w/2,y=(1-pos.y)*h/2
    const [sx,sy]=safeFilmPoint(w,h,avoid,x,y)
    if(Math.abs(x-sx)+Math.abs(y-sy)>.001){
      const px=(cam.right-cam.left)/w/cam.zoom
      const shift=V((x-sx)*px,(sy-y)*px,0).applyQuaternion(cam.quaternion)
      cam.position.add(shift);control.target.add(shift)
      cam.updateMatrixWorld()
    }
    if(frameTarget.gap)return
    const q=frameTarget.position.clone().project(cam)
    ray.setFromCamera(q,cam)
    const hit=ray.intersectObject(body,false)[0]
    const behind=hit&&hit.distance+.004<ray.ray.origin.distanceTo(frameTarget.position)
    const u=(q.x+1)*w/2,v=(1-q.y)*h/2
    filmSpot.style.transform=`translate(${u-10}px,${v-10}px)`
    filmSpot.dataset.surface=behind?'far':'near'
    filmSpot.hidden=false
    avoid.push([u-16,v-16,u+16,v+16])
  }
  function follow(now,jump=false){
    if(mode!=='route'||reduced.matches)return
    const dt=Math.min(.08,Math.max(.01,(now-lastFollow)/1000))
    lastFollow=now
    const i=selection?.i||0
    const offset=selection&&marks.indexOf(selection)>=progress.length?progress.length:0
    const mark=marks[i+offset].m
    const light=traces[channel]?.lights[offset?1:0]||targets[offset?1:0]
    const focus=light.visible?light.position:mark.position
    const gap=!!traces[channel]&&!light.visible&&time>0&&time<1
    frameTarget={position:focus,gap};trackingFrame=true
    const normal=V()
    for(let j=Math.max(0,i-1);j<=Math.min(progress.length-1,i+1);j++){
      const vector=marks[j+offset].m.userData.overlayOffset
      if(vector)normal.add(V(...vector).normalize().multiplyScalar(i===j?2:1))
    }
    if(normal.lengthSq()<.001)normal.set(0,0,1)
    normal.normalize()
    const k=jump?1:1-Math.exp(-dt*6.6)
    const eye=cam.position.clone().sub(control.target)
    const yaw=Math.atan2(eye.x,eye.z)
    const angle=Math.atan2(normal.x,normal.z)-yaw
    const theta=jump?yaw+angle:yaw+clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-dt*2.35,dt*2.35)
    const pitch=lerp(Math.asin(clamp(eye.y/3,-1,1)),clamp(Math.asin(normal.y),-.92,.92),k)
    tween=null
    control.autoRotate=false
    control.target.lerp(focus,k)
    cam.position.copy(control.target).add(V(Math.sin(theta)*Math.cos(pitch),Math.sin(pitch),Math.cos(theta)*Math.cos(pitch)).multiplyScalar(3))
    const span=.55+.23*Math.abs(Math.sin(time*Math.PI))
    cam.zoom=lerp(cam.zoom,Math.min((cam.top-cam.bottom)/span,(cam.right-cam.left)/.51),k)
    cam.updateProjectionMatrix()
    need()
  }
  // Render straight into two clipped viewports. Both eyes derive from the
  // same orbit controller, in the same reference frame and at equal scale.
  const half=cam.clone()
  function compare(){
    const mid=Math.floor(w/2)
    half.copy(cam)
    half.left=cam.left/2;half.right=cam.right/2
    half.updateProjectionMatrix()
    renderer.setScissorTest(true)
    try{
      for(const [i,diagram] of layers.diagrams.entries()){
        const x=i?mid:0,width=i?w-mid:mid
        renderer.setScissor(x,0,width,h);renderer.setViewport(x,0,width,h)
        organs.update('simulation',diagram)
        simulate('simulation',diagram,time)
        renderer.render(scene,half)
      }
    }finally{
      renderer.setScissorTest(false)
      renderer.setViewport(0,0,w,h)
      organs.update('simulation',layers)
      simulate('simulation',layers,time)
    }
  }
  function paint(){
    if(mode==='simulation'&&layers.diagrams)compare()
    else renderer.render(scene,cam)
  }
  function render(now,hold=false){
    if(!graphics.canPaint(now))return
    if(plateBox&&organs.plate.tick(now))need(false)
    if(live&&!hold&&!paused&&!document.hidden&&!$('sceneShare').open&&(graphics.manual||now-lastPulse>=32)){
      if(lastPulse)pulseTime+=Math.min(120,now-lastPulse)*rate/1000
      lastPulse=now
      pose()
      need(!!layers.networkLabels||!!studyCycle)
    }
    if(tween){
      const t=reduced.matches&&layers.plate?.study?1:clamp((now-tween.at)/(tween.duration||500),0,1),k=1-(1-t)**3
      control.target.lerpVectors(tween.origin,tween.target,k)
      const from=tween.eye.clone().sub(tween.origin)
      const angle=Math.atan2(from.x,from.z)
      let to=tween.theta??(tween.rear?Math.PI:0)
      if(to-angle>Math.PI)to-=2*Math.PI
      if(to-angle< -Math.PI)to+=2*Math.PI
      const theta=lerp(angle,to,k)
      const pitch=lerp(Math.asin(clamp(from.y/3,-1,1)),tween.pitch||0,k)
      cam.position.copy(control.target).add(V(3*Math.sin(theta)*Math.cos(pitch),3*Math.sin(pitch),3*Math.cos(theta)*Math.cos(pitch)))
      cam.zoom=tween.complete?tween.from*(tween.zoom/tween.from)**k:lerp(tween.from,tween.zoom,k);cam.updateProjectionMatrix();need()
      if(t===1){
        const done=tween.complete
        tween=null
        if(done)done()
      }
    }
    control.update()
    if(imagery.tick(now,cam,h,dirty,hold))need(false)
    if(dirty){
      graphics.beforeDraw(now)
      cam.updateMatrixWorld();scene.updateMatrixWorld()
      // The timeline can advance while the frame limiter holds the previous
      // projection. Commit the caption with the spot, before measuring labels.
      indicateTransfer(mode==='route'?traces[channel]:null,time)
      if(relabel)layout()
      if(ink)ink.draw(paint)
      else paint()
      if(!waiting)graphics.check.afterDraw(!tween&&!$('walkPanel').hidden&&$('walkPanel').dataset.step==='2',
        mode==='all'&&live&&!paused&&!tween&&!control.autoRotate&&!hold)
      dirty=false;relabel=false
    }
    if($('spin').getAttribute('aria-pressed')!==String(control.autoRotate))$('spin').setAttribute('aria-pressed',String(control.autoRotate))
  }
  $('spin').onclick=()=>{tween=null;control.autoRotate=!control.autoRotate}
  function zoom(factor){
    tween=null;cam.zoom=clamp(cam.zoom*factor,.28,control.maxZoom)
    cam.updateProjectionMatrix();need()
  }
  $('plus').onclick=()=>zoom(1.28)
  $('minus').onclick=()=>zoom(1/1.28)
  $('reset').onclick=reset
  canvas.onkeydown=e=>{
    const d={ArrowLeft:-1,ArrowRight:1}[e.key]
    if(d){tween=null;cam.position.sub(control.target).applyAxisAngle(V(0,1,0),d*.18).add(control.target);control.update()}
    if(e.key==='0')reset()
    if(['ArrowUp','ArrowDown','+','-'].includes(e.key))zoom(['ArrowUp','+'].includes(e.key)?1.2:1/1.2)
    if(d||['ArrowUp','ArrowDown'].includes(e.key))e.preventDefault()
  }
  function oblique(){
    if(tween)tween.theta=.58
  }
  function face(rear){
    fly(control.target.clone(),cam.zoom)
    tween.rear=rear
  }
  function portrait(view){
    const center=tween?.target||control.target
    fly(center.clone(),tween?.zoom??cam.zoom)
    tween.theta=({front:0,side:Math.PI/2,rear:Math.PI})[view]??0
  }
  function view(){
    return {eye:cam.position.toArray(),target:control.target.toArray(),zoom:cam.zoom}
  }
  function restoreView(v){
    if(!validView(v,control.maxZoom))return false
    resize()
    tween=null;control.autoRotate=false
    // Discard drag inertia from the interrupted view before positioning the eye.
    control.enableDamping=false;control.update()
    control.target.fromArray(v.target);cam.position.fromArray(v.eye)
    cam.zoom=v.zoom;cam.updateProjectionMatrix();control.update()
    control.enableDamping=true
    need()
    return true
  }
  function trayWidth(){
    const left=$('projection').getBoundingClientRect().left-stage.getBoundingClientRect().left
    return left>=w/2?w-left+10:0
  }
  function wrist(){
    // A short landscape viewport uses a side panel. Fit the same wrist to
    // the uncovered area, including after orientation changes and restores.
    const tray=trayWidth()
    const available=tray?h-48:Math.max(145,h-$('projection').offsetHeight-20)
    const zoom=Math.min(4.5,(cam.right-cam.left)/.37*(w-tray)/w,(cam.top-cam.bottom)/.24*available/h)
    const scale=(cam.top-cam.bottom)/h/zoom
    const lift=(h-available-(tray?32:80))/2*scale
    fly(V((routeHand==='R'?-.555:.555)+tray*scale/2,.085-lift,.02),zoom)
  }
  function lens(width,height){
    if(waiting)throw Error('局部模型尚未就绪，请先完成下载或修复缓存。')
    if(tween)throw Error('镜头正在移动，请稍后重试。')
    if(renderer.getContext().isContextLost())throw Error('三维画面已中断，请恢复后重试。')
    return captureLens(renderer,scene,cam,control.target,width,height,!!ink)
  }
  function spatial(query){
    return spatialQuery({...query,camera:cam,waiting,parts:organs.parts,plate:layers.plate,meshes:organs.plate.meshes,marks})
  }
  function mapData(){
    return {
      geometry:body.geometry,lung:paths[0].userData.samples,
      lungSides:paths.map((path,i)=>({lines:[path.userData.samples],points:points.map(p=>node(p.nodes[i]).position.toArray())})),
      marks:points.map(p=>node(p.nodes[0]).position.toArray()),
      parts:organs.parts,
      async geometryFor(id){
        if(!organs.parts[id].geometry.index)await organs.load([id])
        return organs.parts[id].geometry
      },
      journey:id=>id==='LU'?{progress:lungProgress,sample:(t,v)=>{lungTracks[0](t,v);return true}}:
        {progress:traces[id].progress,sample:traces[id].tracks[0]}
    }
  }
  function captureReady(){
    if(renderer.getContext().isContextLost())throw Error('三维画面已中断，请先恢复。')
    if(waiting&&!status.lastElementChild.hidden)throw Error('局部结构未载入，请检查网络或修复缓存。')
    return !waiting&&!tween
  }
  const studyMeshes=()=>({waiting,plate:layers.plate,side:layers.closeSide,meshes:organs.plate.meshes})
  return {mapData,studyMeshes,deckPictures:(views,active)=>deckImages(renderer,organs,views,active),setInk,graphics,lens,captureReady,spatial,approach,detailSource:body.geometry,centerOf:id=>organs.bounds(id)?.getCenter(V()).toArray(),passage:organs.passage,wrist,view,restoreView,restorePose,pose:()=>({...cycles,rate,time:pulseTime}),activate,portrait,face,oblique,follow,get duration(){return traces[channel]?Math.max(11,marks.length*.22):clip.duration},propose,render,get progress(){return progress},setTime,update,reset,focusPoint,anchor:(i,s)=>({...at(i,s).m.userData,position:at(i,s).m.position.toArray()})}
}
