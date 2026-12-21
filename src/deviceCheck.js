import {word as w} from './timeWords.js'

// This counts completed main-scene draw calls, not requestAnimationFrame
// callbacks, offscreen exports, screen refreshes or GPU presentation.
export const duration=30000
export const grades=['eco','smooth','high','ultra']
export function intervalCheck(){
 let first,last,frames=0
 return now=>{
   if(!Number.isFinite(now)||last!=null&&(now<=last||now-last>1500))return {stopped:true}
   if(first==null){first=last=now;return {remaining:30}}
   frames++;last=now
   const ms=now-first
   if(ms<duration)return {remaining:Math.ceil((duration-ms)/1000)}
   return {fps:Math.round(1000*frames/ms),frames,ms:Math.round(ms)}
 }
}
const $=id=>document.getElementById(id)
const elapsed=()=>Math.max(1,Math.round(performance.now()))
export function deviceCheck(state,refresh){
 let first=null,wrist=null,status='',active
 const samples=new Map()
 let info,button,report,summary,clear
 const ready=()=>{
   const n=Number($('cacheState')?.dataset.readyAfter)
   return n&&n<=visibleUntil?n:null
 }
 let visibleUntil=document.hidden?0:Infinity
 const valid=n=>Number.isInteger(n)&&n>0&&n<=600000
 function paint(){
   if(!info?.isConnected)return
   const ms=n=>valid(n)?n+' ms':'—'
   const names=[w('节能','Eco'),w('流畅','Smooth'),w('高清','High'),w('极致','Ultra')]
   info.textContent=w('首帧 ','First draw ')+ms(first)+'\n'+w('腕后就绪 ','Wrist ')+ms(wrist)+'\n'+w('离线就绪 ','Offline ')+ms(ready())+'\n'+
    grades.map((key,i)=>names[i]+' '+(samples.get(key)?.fps??'—')).join(' · ')+w(' 帧/秒',' fps')
   button.textContent=active?w('停止本次测量','Stop'):w('测当前档 · 30 秒','Measure · 30 s')
   summary.textContent=status
   report.disabled=!!active||!samples.size&&![first,wrist,ready()].some(valid)
   clear.disabled=!samples.size||!!active
 }
 function stop(reason=''){
   if(!active)return
   clearInterval(active.timer)
   active=null
   status=reason
   paint()
 }
 const cancel=()=>stop(w('本次中止，保留旧值。请保持首页、画质和窗口不变，回到前台后重测。','Interrupted. Previous readings kept. Keep Home, quality, size and visibility unchanged and retry.'))
 const eligible=()=>document.body.classList.contains('home')&&!document.hidden&&!document.querySelector('dialog[open]')&&
   $('spin').getAttribute('aria-pressed')!=='true'&&$('pulse').getAttribute('aria-pressed')==='true'&&
   $('airToggle').getAttribute('aria-pressed')==='true'&&$('beatToggle').getAttribute('aria-pressed')==='true'&&
   $('slowPulse').getAttribute('aria-pressed')!=='true'
 function run(){
   if(active)return stop(w('已停止，未写入本次结果。','Stopped. No new result.'))
   if(!eligible()||state.mode==='auto'){
     status=w('请在首页开启正常速度的呼吸与心跳，关闭自转，选择手动画质。','Use normal breathing and heartbeat at Home, stop rotation and select a manual quality.')
     return paint()
   }
   const trial=active={profile:state.mode,tick:intervalCheck(),last:performance.now(),seconds:0}
   trial.timer=setInterval(()=>{
     if(trial===active&&(!eligible()||performance.now()-trial.last>1500))cancel()
   },400)
   status=w('准备测量，请保持前台。','Starting. Stay in the foreground.')
   paint()
   refresh()
 }
 function afterDraw(wristVisible,stable){
   if(document.hidden)return
   if(visibleUntil===Infinity){
     if(first===null){first=elapsed();paint()}
     if(wrist===null&&wristVisible){wrist=elapsed();paint()}
   }
   if(!active)return
   if(!stable||state.mode!==active.profile)return cancel()
   const now=performance.now(),r=active.tick(now)
   active.last=now
   if(r.stopped)return cancel()
   if(r.fps){
     samples.set(active.profile,r)
     return stop(w('完成。','Done. ')+r.frames+w(' 帧间隔，',' intervals in ')+r.ms+' ms · '+r.fps+w(' 帧/秒',' fps'))
   }
   if(active.seconds!==r.remaining){
     active.seconds=r.remaining
     status=w('还剩 ','Remaining ')+r.remaining+w(' 秒，请勿切换画面。',' s. Keep this view.')
     paint()
   }
 }
 function mount(group){
   const wrap=document.createElement('details')
   wrap.id='deviceCheck'
   wrap.innerHTML='<summary>'+w('本机体验检查','On-device check')+'</summary><output></output><button type="button" id="runDevice"></button><p role="status"></p>'+
    '<p>'+w('从打开页面到首帧、漫游第 2 步腕后镜头稳定、站点离线就绪。含操作等待，未见为 —。','Times since navigation, including your actions. Wrist needs step 2 of the tour. Missing values are shown as —.')+'</p>'+
    '<p>'+w('在首页依次手选画质，保持机位不动。统计主画布连续绘制，不测屏幕刷新。仅留在本页。','Select each manual quality at Home and keep the camera still. Counts main canvas draws, not display refreshes. Session only.')+'</p>'+
    '<button type="button" id="exportDevice">'+w('导出测量值','Export readings')+'</button><button type="button" id="clearDevice">'+w('清除帧率','Clear fps')+'</button>'
   group.append(wrap)
   info=wrap.querySelector('output')
   summary=wrap.querySelector('[role=status]')
   button=$('runDevice')
   button.onclick=run
   report=$('exportDevice')
   report.onclick=()=>{
     const meta=key=>document.querySelector('meta[name="guanluo-'+key+'"]').content
     // No wall time, device, user agent, questions, locations or saved views.
     const times=[first,wrist,ready()].map(n=>valid(n)?n:null)
     const rates=grades.map(key=>samples.get(key)?.fps??null)
     const row={format:'guanluo-draws/1',version:meta('version'),build:meta('build'),times,rates}
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([JSON.stringify(row)],{type:'application/json'}))
     a.download='guanluo-draws-'+row.build+'.json'
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }
   clear=$('clearDevice')
   clear.onclick=()=>{samples.clear();status='';paint()}
   wrap.ontoggle=paint
   wrap.open=!!active
   paint()
 }
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)visibleUntil=Math.min(visibleUntil,performance.now())
   cancel()
 })
 window.addEventListener('pagehide',cancel)
 window.addEventListener('resize',cancel)
 document.addEventListener('pointerdown',e=>{
   if(active&&!e.target.closest?.('#deviceCheck,#layerBtn'))cancel()
 },true)
 document.addEventListener('wheel',e=>{if(!e.target.closest?.('#layers'))cancel()},{passive:true})
 document.addEventListener('keydown',e=>{if(active&&!e.target.closest?.('#deviceCheck'))cancel()})
 const cache=$('cacheState')
 if(cache){
   const session=new MutationObserver(paint)
   session.observe(cache,{attributes:true,attributeFilter:['data-ready-after']})
 }
 return {afterDraw,mount,cancel,get active(){return !!active}}
}
