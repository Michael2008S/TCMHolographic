import {word as w} from './timeWords.js'

// This counts completed main-scene draw calls, not requestAnimationFrame
// callbacks, offscreen exports, screen refreshes or GPU presentation.
export const duration=30000
export const grades=['eco','smooth','high','ultra']
export function drawTimings(frames){
 if(!frames.length||frames.some(ms=>!Number.isFinite(ms)||ms<=0||ms>1500))return null
 const sorted=frames.slice().sort((a,b)=>a-b)
 const percentile=p=>Math.round(sorted[Math.ceil(p*sorted.length)-1]*10)/10
 return {p50:percentile(.5),p95:percentile(.95),worst:percentile(1),intervals:frames.length}
}
export const deviceTasks=['offline','weakNetwork','restore','reopen','share','install','update','returnDay2','returnDay7']
export function fieldReport(build,platform,results,samples){
 if(!['iPhone','Android','Windows x64','Mac Apple Silicon'].includes(platform))throw Error('请选择实测设备')
 const cases=Object.fromEntries(deviceTasks.map(k=>[k,['pass','issue','unavailable'].includes(results[k])?results[k]:'untested']))
 return {format:'guanluo-field-432/1',build,platform,cases,draws:grades.map(key=>samples.get(key)?.timings??null)}
}
export function measurementSession(){
 const samples=new Map(),results={}
 let platform='',session=0
 return {samples,results,get platform(){return platform},
   change(next){
     if(next===platform)return
     samples.clear()
     for(const key of deviceTasks)delete results[key]
     platform=next
     session++
   },
   report(build,version){
     const report=fieldReport(build,platform,results,samples)
     const profiles=grades.map((grade,i)=>{
       const r=samples.get(grade)
       if(!r?.timings||r.frames!==r.timings.intervals||!Number.isInteger(r.ms)||r.ms<duration||r.ms>duration+1500){
         report.draws[i]=null
         return {grade,sample:null}
       }
       return {grade,sample:{ms:r.ms,intervals:r.frames,p50:r.timings.p50,p95:r.timings.p95,worst:r.timings.worst}}
     })
     return {...report,format:'guanluo-field-434/1',version,session,profiles,maxGapMs:1500}
   }}
}
export function intervalCheck(intervals){
 let first,last,frames=0
 return now=>{
   if(!Number.isFinite(now)||last!=null&&(now<=last||now-last>1500))return {stopped:true}
   if(first==null){first=last=now;return {remaining:30}}
   intervals?.push(now-last)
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
 const measurement=measurementSession(),{samples,results}=measurement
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
   if(!measurement.platform){
     $('fieldPlatform').parentElement.open=true
     $('fieldPlatform').focus()
     status=w('请先选择本次实测设备，切换会清空本组数据。','Select platform first. Switching resets this session.')
     return paint()
   }
   const intervals=[]
   const trial=active={profile:state.mode,intervals,tick:intervalCheck(intervals),last:performance.now(),seconds:0}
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
     const timings=drawTimings(active.intervals)
     samples.set(active.profile,{...r,timings})
     return stop(w('完成。','Done. ')+r.frames+w(' 帧间隔，',' intervals in ')+r.ms+' ms · '+r.fps+w(' 帧/秒',' fps')+' · P50 / P95 '+timings.p50+' / '+timings.p95+' ms')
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
   const field=document.createElement('details'),platform=document.createElement('select')
   field.innerHTML='<summary>'+w('真机与恢复验收','Device and recovery checks')+'</summary>'
   platform.add(new Option(w('选择设备','Select platform'),''))
   for(const name of ['iPhone','Android','Windows x64','Mac Apple Silicon'])platform.add(new Option(name,name))
   platform.id='fieldPlatform'
   platform.value=measurement.platform
   field.append(platform,w(' 切换设备将清空本组帧耗时和验收记录。',' Switching clears timings and checks.'))
   const labels=['断网重开','弱网首课','图形故障恢复','私人备份重开','跨机接收','安装','升级保留资料','次日续读','第七天重开']
   for(const [i,key] of deviceTasks.entries()){
     const line=document.createElement('label'),choice=document.createElement('select')
     line.style.display='block';line.textContent=w(labels[i],key)+' '
     for(const [v,title] of [['untested','未测'],['pass','通过'],['issue','有问题'],['unavailable','条件不足']])choice.add(new Option(w(title,v),v))
     choice.value=results[key]||'untested'
     choice.onchange=()=>{results[key]=choice.value}
     line.append(choice);field.append(line)
   }
   const file=document.createElement('button')
   file.textContent=w('导出本次验收与帧耗时','Export checks and frame timings')
   file.type='button';file.id='fieldReport';file.disabled=!platform.value
   platform.onchange=()=>{
     stop()
     measurement.change(platform.value)
     status=''
     paint()
     file.disabled=!platform.value
     for(const select of field.querySelectorAll('label select'))select.selectedIndex=0
   }
   file.onclick=()=>{
     const build=document.querySelector('meta[name=guanluo-build]').content
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([JSON.stringify(measurement.report(build,document.querySelector('meta[name=guanluo-version]').content),null,2)],{type:'application/json'}))
     a.download='guanluo-field-'+build+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }
   field.append(file);wrap.append(field)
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
