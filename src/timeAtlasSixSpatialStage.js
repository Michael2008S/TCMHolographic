// Prompt: prompts/six-spatial.prompt.md

import {localGuide} from './timeAtlasSixSpatialSpeech.js'
import {routes} from './timeAtlasSixSpatial.js'

// The centre of a band across BOTH posterior paths is a regional aid.
// It stays put when the hand path replaces the foot path.
export function neckRegion(paths){
 const sides=paths.find(p=>p.id==='BL')?.sides
 if(sides?.length!==2)return
 const centres=sides.map(({line})=>{
   const band=line.filter(([,y,z])=>y>.53&&y<.60&&z<0)
   if(band.length)return [0,1,2].map(i=>band.reduce((n,p)=>n+p[i],0)/band.length)
 })
 if(centres.every(Boolean))return [centres[0].map((n,i)=>(n+centres[1][i])/2),.056]
}

// The existing anchors were laid out for a front view. Fit their depth
// inside the actual silhouette before turning, without changing x or y.
export function fitRegion(region,body,Ray,vector){
 if(!region)return
 const [[x,y,z],radius]=region,direction=Math.sign(z)
 const ray=new Ray(vector([x,y,direction]),vector([0,0,-direction]))
 const hit=ray.intersectObject(body,false)[0]
 if(!hit||Math.abs(hit.point.z-z)>radius)return
 const depth=Math.min(direction*z,direction*hit.point.z-radius*.25)
 return [[x,y,direction*depth],radius]
}

function annotate(host,x,y,r,side,face){
 const {clientWidth:w,clientHeight:h}=host
 const label=host.querySelector('#spRegion'),ellipse=host.querySelector('ellipse')
 const left=side?!face:x>w*.54,below=y<h*.42,dx=left?-1:1,dy=below?1:-1
 const rx=Math.max(8,r*(side ? .75 : 1)),ry=Math.max(7,r*.72)
 for(const [k,v] of Object.entries({cx:x,cy:y,rx,ry}))ellipse.setAttribute(k,v)
 const start=left?14:w-14-label.offsetWidth
 const base=Math.max(32,Math.min(h-10,y+dy*(ry+24)))
 label.style.left=start+'px'
 label.style.right='auto'
 label.style.top=base-label.offsetHeight-2+'px'
 const end=left?start+label.offsetWidth:start
 host.querySelector('path').setAttribute('d',`M${x+dx*rx*.866} ${y+dy*ry*.5} L${end-dx*6} ${base} H${end+dx*label.offsetWidth}`)
}

function createStudy({source,routes:paths,regions,routeLayer,vector,finish,Renderer,Scene,Group,Camera,Mesh,Ray},lost){
 if(!source?.geometry)return
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!context)return
 const view=new Renderer({canvas,context,alpha:true,antialias:true})
 const root=new Group(),scene=new Scene(),camera=new Camera(-1,1,1,-1,.1,12)
 // Write depth so the eyes and mouth cannot show through the back of the head.
 const body=new Mesh(source.geometry,finish(1,'#58b4af',1))
 body.material.transparent=false
 body.material.depthWrite=true
 root.add(body)
 scene.add(root)
 camera.position.z=3
 const show=routeLayer(root,source,true)
 const [neck,...face]=[neckRegion(paths),...regions].map(r=>fitRegion(r,body,Ray,vector))
 canvas.addEventListener('webglcontextlost',lost)
 function draw(host,s){
   const index=s.mode?-1:paths.findIndex(p=>p.id===routes[s.route].id)
   const region=s.mode?face[s.spot]:neck
   if(!region||!s.mode&&(!paths[index]?.sides.length||paths[index].sides.some(side=>!side.line.length)))return false
   const w=host.clientWidth,h=host.clientHeight
   if(!w||!h||context.isContextLost())return false
   if(canvas.parentNode!==host)host.prepend(canvas)
   const ratio=Math.min(2,devicePixelRatio||1)
   if(view.getPixelRatio()!==ratio)view.setPixelRatio(ratio)
   if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))view.setSize(w,h,false)
   // A separate camera leaves the time diagram's pose, zoom and selection alone.
   const unit=s.wide?Math.min(w/1.36,h/1.78):s.mode?Math.min(w/.39,h/.39):Math.min(w/.53,h/.49)
   const cx=s.side&&!s.wide&&s.mode ? .09 : 0
   const cy=s.wide ? 0 : s.mode ? .64 : .60
   camera.left=cx-w/(2*unit);camera.right=cx+w/(2*unit)
   camera.top=cy+h/(2*unit);camera.bottom=cy-h/(2*unit)
   camera.updateProjectionMatrix()
   root.rotation.y=s.side?Math.PI/2:s.mode?0:Math.PI
   show(index<0?[]:[index])
   view.render(scene,camera)
   const [point,radius]=region
   const p=root.localToWorld(vector(point)).project(camera)
   annotate(host,(p.x+1)*w/2,(1-p.y)*h/2,radius*unit,s.side,s.mode===1)
   return true
 }
 function dispose(){
   canvas.removeEventListener('webglcontextlost',lost)
   canvas.remove()
   // Never release the atlas's shared position buffers here.
   root.traverse(obj=>{
     if(obj.geometry!==source.geometry)obj.geometry?.dispose()
     obj.material?.dispose()
   })
   view.dispose()
 }
 return {draw,dispose}
}


export function bindSpatial($,scene){
 const panel=$('sixPanel'),guide=localGuide()
 let study,host,state
 function unavailable(){
   if(!host)return
   host.querySelector('canvas')?.remove()
   host.querySelector('svg').style.visibility='hidden'
   $('spRegion').removeAttribute('style')
   $('spFallback').hidden=false
 }
 function release(){
   study?.dispose()
   study=undefined
 }
 function paint(){
   if(!host||!host.isConnected||!panel.open||!host.clientWidth)return
   try{
     study??=createStudy(scene(),()=>{unavailable();release()})||null
     // The fallback stretches the label across the frame. Restore its
     // intrinsic width before measuring it on the first recovered draw.
     $('spFallback').hidden=true
     if(study?.draw(host,state)){
       host.querySelector('svg').style.visibility=''
       return
     }
   }catch{release()}
   unavailable()
 }
 const observer=new ResizeObserver(paint)
 function showVoice(active,failed=false){
   const button=$('spListen')
   if(!button)return
   button.setAttribute('aria-pressed',String(active))
   button.textContent=active?'停止朗读':'本机朗读'
   $('spVoice').textContent=failed?'本机语音不可用，请看文字讲解':''
 }
 function update(lesson,id){
   // A camera move redraws the controls, but the current sentence and
   // evidence are unchanged. Keep that utterance, without replaying it.
   if(id!=='spTurn'&&id!=='spScale')guide.stop()
   observer.disconnect()
   state=lesson?.kind==='sp'?lesson:null
   host=state&&$('spScene')
   if(host){
     observer.observe(host)
     paint()
   }
   const button=state&&$('spListen')
   if(!button)return
   if(guide.active)showVoice(true)
   button.onclick=()=>{
     if(!panel.open||button!==$('spListen')||document.hidden)return
     const line=$('spLine').textContent,caption=$('spMapLine')?.textContent
     guide.listen(window,caption?line+'图示，'+caption+'。':line,showVoice)
   }
 }
 panel.addEventListener('close',()=>{
   if(panel.open)return
   update()
   if($('spMode0')){
     $('outlineView').replaceChildren()
     $('sixAnnounce').textContent=''
   }
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)guide.stop()})
 window.addEventListener('pagehide',event=>{
   guide.stop()
   if(!event.persisted)release()
 })
 return update
}
