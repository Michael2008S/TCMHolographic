import {deviceCheck} from './deviceCheck.js'
export const profiles=[
 {id:'eco',label:'节能',ratio:.8,limit:1100000,trails:1,fps:30},
 {id:'smooth',label:'流畅',ratio:1.15,limit:2200000,trails:2,fps:45},
 {id:'high',label:'高清',ratio:1.5,limit:3800000,trails:3,fps:60},
 {id:'ultra',label:'极致',ratio:2,limit:6800000,trails:4,fps:60}
]
export const profileKey='guanluo.graphics.v1'
export function pixelRatio(profile,width,height,dpr,maxSize=8192){
 if(!(width>0&&height>0))return 1
 // The framebuffer is capped even if a large external display reports a high DPR.
 return Math.min(profile.ratio,Math.max(1,dpr||1),Math.sqrt(profile.limit/(width*height)),maxSize/Math.max(width,height))
}

export function qualityController({touch=false,preference='auto'}={}){
 const ceiling=touch?2:3
 let level,mode,last,elapsed,frames,slow,fast,measured
 function reset(){
  last=null;elapsed=frames=slow=fast=0
  measured=null
 }
 function select(choice){
  const i=profiles.findIndex(p=>p.id===choice)
  mode=i<0?'auto':choice
  level=i<0?ceiling:i
  reset()
 }
 select(preference)
 function sample(now){
  const interval=last==null?0:now-last
  last=now
  if(interval<=0||interval>450){elapsed=frames=slow=fast=0;return false}
  elapsed+=interval;frames++
  if(elapsed<1500||frames<6)return false
  measured=Math.round(1000*frames/elapsed)
  frames=elapsed=0
  if(mode!=='auto')return false
  // Ignore brief stalls and avoid oscillation. Only continuously drawn frames
  // count, with longer hysteresis when moving back towards high quality.
  slow=measured<22?slow+1:0
  fast=measured>=28?fast+1:0
  if(slow>=2&&level>0)level--
  else if(fast>=5&&level<ceiling)level++
  else return false
  reset()
  return true
 }
 return {sample,select,reset,get mode(){return mode},get profile(){return profiles[level]},get fps(){return measured}}
}

export function bindGraphics({renderer,touch,refresh}){
 let preference
 try{preference=localStorage.getItem(profileKey)}catch{}
 const state=qualityController({touch,preference}),canvas=renderer.domElement
 let label,lastPaint=0,lastDraw=0,nextDraw=0,showStats=false,lost=false
 const meter=document.getElementById('frameRate')
 const check=deviceCheck(state,refresh)
 function indicate(){
  const name=state.profile.label
  const rate=state.fps?state.fps+' 帧/秒':'等待连续画面'
  if(label?.isConnected)label.textContent=(state.mode==='auto'?'当前 '+name+' · ':'')+rate
  if(showStats)meter.textContent=name+' · '+rate
 }
 function apply(w=canvas.clientWidth,h=canvas.clientHeight){
  const ratio=pixelRatio(state.profile,w,h,devicePixelRatio,renderer.capabilities.maxTextureSize)
  if(!lost&&Math.abs(renderer.getPixelRatio()-ratio)>.001)renderer.setPixelRatio(ratio)
  canvas.dataset.quality=state.profile.id
  canvas.dataset.mode=state.mode
  indicate()
 }
 function menu(root){
  const group=document.createElement('div')
  group.className='graphics'
  group.innerHTML='<label for="renderMode">画面质量<select id="renderMode"><option value="auto">自动</option></select></label><label>显示帧率<input type="checkbox" id="showFrameRate"></label><small></small>'
  const select=group.querySelector('select'),stats=group.querySelector('input')
  for(const {label,id} of profiles)select.add(new Option(label,id))
  select.value=state.mode
  select.onchange=()=>{
   check.cancel()
   state.select(select.value)
   try{localStorage.setItem(profileKey,state.mode)}catch{}
   apply();refresh()
  }
  stats.checked=showStats
  stats.onchange=()=>{showStats=stats.checked;meter.hidden=!showStats;indicate()}
  label=group.querySelector('small')
  root.append(group);check.mount(group);indicate()
 }
 function beforeDraw(now){
  lastDraw=now
  const interval=1000/state.profile.fps
  nextDraw=(now-nextDraw>interval?now:nextDraw)+interval
  // Changing framebuffer size clears it. Resize before drawing this frame.
  if(state.sample(now))apply()
  if(now-lastPaint>500){indicate();lastPaint=now}
 }
 function canPaint(now){
  if(lost||document.hidden)return false
  if(now-lastDraw>900&&state.fps!=null){state.reset();indicate()}
  return now>=nextDraw-1
 }
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  check.cancel();lost=true;state.reset();indicate()
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  lost=false;state.reset();apply();refresh()
 })
 document.addEventListener('visibilitychange',()=>{state.reset();if(!document.hidden)refresh()})
 return {menu,apply,beforeDraw,canPaint,check,get manual(){return state.mode!=='auto'},get trails(){return state.profile.trails}}
}
