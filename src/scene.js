import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {book,points,validateData} from './knowledge.js'
import {skin,anatomy,glow,flow,spriteTexture} from './materials.js'
import glb from '../data/lung-meridian.glb'

const V=(...p)=>new T.Vector3(...p)
const $=id=>document.getElementById(id)
const {clamp,lerp}=T.MathUtils
const sides=['L','R']
export async function createScene(pick){
  const canvas=$('atlas'),stage=$('surface')
  const gltf=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
  const scene=gltf.scene
  const node=id=>scene.getObjectByName(id)
  const paths=book.model.pathNodes.map(node)
  validateData(book,{id:scene.userData.modelId,nodes:scene.children.map(v=>v.name),paths:paths.map(p=>p.userData.points)})
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))
  const cam=new T.OrthographicCamera(-1,1,1,-1,.01,12)
  cam.position.set(0,.35,3)
  const control=new OrbitControls(cam,canvas)
  control.enableDamping=true;control.dampingFactor=.16;control.minZoom=.53;control.maxZoom=7.5
  control.minPolarAngle=.45;control.maxPolarAngle=Math.PI-.45
  control.autoRotateSpeed=1.4;control.zoomSpeed=1.05;control.target.set(0,.35,0)
  const body=node('Body')
  body.material=skin()
  const setAnatomy=anatomy(scene)
  const tex=spriteTexture()
  const flows=Object.fromEntries(['spread','sink','reverse','branch'].map(k=>[k,flow(k,tex,body)]))
  scene.add(...Object.values(flows))
  const clip=T.AnimationClip.findByName(gltf.animations,book.model.animation)
  const mixer=new T.AnimationMixer(scene)
  const action=mixer.clipAction(clip)
  action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
  const targets=sides.map(s=>node('LU_flow_'+s))
  const marks=[],progress=[]
  const markerMat=new T.MeshBasicMaterial({color:0xffecb0})
  const routeMat=new T.MeshBasicMaterial({color:0xffc16a})
  const coreMat=new T.MeshBasicMaterial({color:0xfff9db})
  const haloMat=new T.MeshBasicMaterial({color:0xffab38,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending})
  for(const [si,side] of sides.entries()){
    const path=paths[si]
    path.material=routeMat;path.renderOrder=5
    const track=clip.tracks.find(t=>t.name.startsWith(targets[si].name+'.'))
    const xyz=Array.from(track.times,(_,i)=>V().fromArray(track.values,i*3))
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
      const button=document.createElement('button')
      button.className='label';button.innerHTML=point.name+' <small>'+point.id+'</small>'
      button.setAttribute('aria-label',(si?'右':'左')+point.name+' '+point.id)
      button.onclick=()=>pick(i,side)
      $('labels').append(button)
      const leader=document.createElementNS('http://www.w3.org/2000/svg','path')
      $('leaders').append(leader)
      marks.push({i,m,side,button,leader,xy:null})
    }
  }
  const at=(i,side)=>marks.find(p=>p.i===i&&p.side===side)
  const ray=new T.Raycaster()
  const circle=new T.Mesh(new T.RingGeometry(.011,.0125,52),new T.MeshBasicMaterial({color:0xffcf80,side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false}))
  circle.renderOrder=10;scene.add(circle)
  let w,h,baseY,dirty=true,relabel=true,tween=null
  let mode='route',selection=null,layers={},time=0
  function need(layout=true){dirty=true;if(layout)relabel=true}
  function reset(){
    tween=null;control.autoRotate=false;cam.zoom=1;cam.position.set(0,baseY,3);control.target.set(0,baseY,0)
    cam.updateProjectionMatrix();control.update();need()
  }
  function resize(){
    w=stage.clientWidth;h=stage.clientHeight
    if(!w||!h)return
    renderer.setSize(w,h,false)
    const compact=w<590
    const top=compact?62:22,foot=compact?55:90
    const height=Math.max(h*(compact?1.50:1.51)/w,h*.88/Math.max(1,h-top-foot))
    baseY=.825-(h/2-top)*height/h+Math.max(0,(height*(h-top-foot)/h-.88)*.25)
    cam.left=-height/2*w/h;cam.right=-cam.left;cam.top=height/2;cam.bottom=-cam.top
    reset()
  }
  new ResizeObserver(resize).observe(stage);resize()
  function fly(target,zoom){
    control.autoRotate=false
    tween={at:performance.now(),eye:cam.position.clone(),origin:control.target.clone(),from:cam.zoom,zoom:clamp(zoom,.55,7),target}
    need()
  }
  function focusPoint(i,side){
    fly(at(i,side).m.position.clone(),Math.min(4,(cam.right-cam.left)/.43))
  }
  function setTime(value){
    time=value
    if(mode==='route'){
      action.paused=false;action.enabled=true
      mixer.setTime(clip.duration*Math.min(.999999,value))
      for(const beam of targets){beam.visible=!selection||Math.abs(progress[selection.i]-value)>.002;beam.scale.setScalar(.78)}
    }
    flows[mode]?.userData.tick(value)
    need(false)
  }
  function update(kind,index,side,options,resetView){
    mode=kind;layers=options
    selection=index===null?null:at(index,side)
    body.material.uniforms.alpha.value=options.skin
    setAnatomy(kind,options)
    for(const [key,obj] of Object.entries(flows))obj.visible=key===mode
    for(const path of paths)path.visible=['route','tropism'].includes(mode)
    for(const beam of targets)beam.visible=mode==='route'
    for(const item of marks){
      item.m.visible=mode==='route'
      item.m.scale.setScalar(selection===item?1.42:.91)
    }
    if(resetView){
      if(mode==='branch')fly(V(.555,.087,.02),Math.min(3.25,(cam.right-cam.left)/.37))
      else if(['airway','digestive','spread','sink','reverse'].includes(mode))fly(V(0,.395,.05),Math.min(mode==='spread'?(cam.right-cam.left)/.59:2.28,(cam.top-cam.bottom)/.485))
      else fly(V(0,baseY,0),1)
    }
    setTime(time);need()
  }
  function layout(){
    const mobile=w<600
    const safeTop=mobile?65:10
    const scale=w*cam.zoom/(cam.right-cam.left)
    const avoid=[]
    const rect=canvas.getBoundingClientRect()
    for(const id of ['motion','tools','layerBtn','headline']){
      const r=$(id).getBoundingClientRect()
      if(r.width)avoid.push([r.left-rect.left-4,r.top-rect.top-5,r.right-rect.left+4,r.bottom-rect.top+4])
    }
    circle.visible=false
    function draw(item,offset,primary=false){
      const {button,leader,xy}=item
      if(!xy||!layers.labels&&!primary)return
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
    for(const item of marks){
      const {button,leader,m}=item
      button.hidden=true;leader.removeAttribute('d');item.xy=null
      if(!m.visible)continue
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
    const display=mobile?[[0,'R',-1],[4,'L',-1],[10,'R',1]]:[[0,'R',-1],[4,'L',-1],[6,'R',1],[10,'L',-1],[2,'R',-1],[8,'L',1]]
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
    if(!hit||!selection||hit.point.x*(selection.side==='L'?1:-1)<0)return
    const {a,b,c}=hit.face,pos=body.geometry.attributes.position
    const triangle=new T.Triangle(...[a,b,c].map(i=>V().fromBufferAttribute(pos,i)))
    const weights=triangle.getBarycoord(hit.point,V()).toArray()
    proposed.position.copy(hit.point);proposed.quaternion.copy(cam.quaternion);proposed.visible=true;need()
    return {triangle:hit.faceIndex,weights,position:hit.point.toArray(),surfaceNode:'Body',review:'proposed'}
  }
  let down=null
  canvas.addEventListener('pointerdown',e=>{down=e.isPrimary?[e.clientX,e.clientY]:null})
  canvas.addEventListener('pointerup',e=>{
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
    const rect=canvas.getBoundingClientRect()
    const x=e.clientX-rect.left,y=e.clientY-rect.top
    if(onProposal){onProposal(surfaceHit(x,y));return}
    const dist=m=>Math.hypot(m.xy[0]-x,m.xy[1]-y)
    const nearest=marks.filter(m=>m.xy).sort((a,b)=>dist(a)-dist(b))[0]
    if(nearest&&dist(nearest)<(e.pointerType==='touch'?19:12))pick(nearest.i,nearest.side)
  })
  control.addEventListener('change',()=>need())
  control.addEventListener('start',()=>{tween=null;control.autoRotate=false})
  function render(now){
    if(tween){
      const t=clamp((now-tween.at)/500,0,1),k=1-(1-t)**3
      control.target.lerpVectors(tween.origin,tween.target,k)
      cam.position.lerpVectors(tween.eye,tween.target.clone().add(V(0,0,3)),k)
      cam.zoom=lerp(tween.from,tween.zoom,k);cam.updateProjectionMatrix();need()
      if(t===1)tween=null
    }
    control.update()
    if(dirty){
      cam.updateMatrixWorld();scene.updateMatrixWorld()
      if(relabel)layout()
      renderer.render(scene,cam)
      dirty=false;relabel=false
    }
    if($('spin').getAttribute('aria-pressed')!==String(control.autoRotate))$('spin').setAttribute('aria-pressed',String(control.autoRotate))
  }
  $('spin').onclick=()=>{tween=null;control.autoRotate=!control.autoRotate}
  function zoom(factor){
    tween=null;cam.zoom=clamp(cam.zoom*factor,.53,7.5)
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
  return {duration:clip.duration,propose,render,progress,setTime,update,reset,focusPoint,anchor:(i,s)=>at(i,s).m.userData}
}
