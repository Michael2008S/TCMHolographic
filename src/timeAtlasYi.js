import {hours,setHour} from './timeAtlasCycles.js'
import {begin,change} from './timeAtlasYiLab.js'
import {bits,grid,forms,stamp,switchDirection,hourAt,indexAt,cycleAt,kin} from './timeAtlasYiModel.js'
import {lessonButtons} from './timeAtlasSixEntries.js'
import {lessons} from './timeAtlasYiFigures.js'

const choices=(key,labels,current)=>labels.map((label,i)=>
 `<button data-yi="${key}" data-n="${i}" aria-pressed="${current===i}">${label}</button>`).join('')

// Time Atlas owns the date, the view and all playback of the clock.
export function setupYi($,render,jump,compareShapes){
 let playback
 let s={section:0,track:begin(),playing:false,gua:0,layer:0,lens:0,dir:2,hold:1,scale:0,step:2,
   family:0,limb:0,rule:0,unit:0,phase:0,axis:0,
   flow:Number(!matchMedia('(prefers-reduced-motion: reduce)').matches),answers:[]}
 const ordinary=s
 // A card starts a separate demonstration. Leaving it restores any
 // unfinished drawing, history cursor and quiz in the original diagram.
 const back=document.createElement('button')
 back.type='button';back.hidden=true
 back.textContent='返回选读行'
 $('yiPlot').prepend(back)
 function leaveReading(){
   if(s===ordinary)return
   pause()
   s=ordinary
   back.hidden=true
   back.onclick=null
 }
 function fromReading(version,selection,returnRow){
   pause()
   s={...ordinary,section:version-7,answers:[],playing:false,track:begin()}
   if(version===8){
     const {dir,hold,lens}=selection
     Object.assign(s,{dir,hold,lens})
   }
   if(version===12)s.track=begin(selection.pattern.toString(2).padStart(6,'0'))
   back.hidden=false
   back.onclick=e=>{e.stopPropagation();pause();returnRow()}
 }
 const parts=['yiLessons','yiPlot','yiPanel']
 const cache=new Map()
 function fill(id,html){
   if(cache.get(id)===html)return
   $(id).innerHTML=html
   cache.set(id,html)
 }
 function answer(){
   const [q,options,correct,detail]=lessons[s.section].quiz
   const n=s.answers[s.section]
   fill('yiQuiz',`<small>试着判断</small><h3>${q}</h3><div class="yiRow">${choices('quiz',options,n)}</div>`)
   $('yiAnswer').textContent=n==null?'':(correct===n?'答对了。':'再想一步。')+detail
 }
 function update(time,active){
   $('screen').toggleAttribute('data-yi-active',active)
   $('cycleWheels').hidden=active
   for(const id of parts)$(id).hidden=!active
   if(!active){leaveReading();return}
   const {figure,intro,version}=lessons[s.section]
   const view=figure(s,time)
   fill('yiLessons',choices('section',lessons.map(l=>l.name),s.section))
   $('yiTopic').textContent=version+'　'+intro[0]
   $('yiQuestion').textContent=intro[1]
   $('yiLead').textContent=intro[2]
   $('yiTitle').textContent=view.fighead
   $('yiDiagram').toggleAttribute('data-flow-paused',!s.flow)
   fill('yiDiagram',view.diagram)
   fill('yiLegend',view.legend)
   $('yiTransport').hidden=!view.transport
   fill('yiTransport',view.transport||'')
   const carry=s.section===0||s.section===2?'<button id="yiCarry" data-yi="carry" data-n="0">带入卦象推演 →</button>':''
   // Only a normal drawing can be sent to the comparison. Teacher views
   // and the lab's editable history keep their own return paths.
   const message=s.section===1?'把所选三画重叠两组':s.section===5?'保留此刻的六画':''
   const link=message&&s===ordinary?'<button data-yi="compareShapes">'+message+'，对比两路操作 →</button>':''
   const entries=s.section===2&&!s.scale?
    '<div class="sixEntries"><button class="sixOpen" data-six-open="" aria-haspopup="dialog">六经时相对读</button>'+lessonButtons()+'</div>':
    s.section===3?lessonButtons(kin[s.family][0]):''
   fill('yiControls',entries+view.controls+carry+link)
   fill('yiRead',view.read)
   answer()
   $('legend').textContent=view.bodyhead+' · 仅作教学参照'
   $('termPoem').textContent='医易同观 · '+lessons[s.section].name
   $('summary').innerHTML=`<p>${view.under}</p>
     <small>课程材料 · 研读编号</small>
     <div id="yiSources">${view.refs}</div><small>传统取象与模型示意，不能据此诊断。</small>`
   return {lights:view.lights||[],routes:(view.routes||[]).map(id=>hours.findIndex(h=>h.id===id)),spot:view.spot}
 }
 function pause(){
   if(!s.playing)return false
   clearInterval(playback)
   s.playing=false
   fill('yiTransport',lessons[5].figure(s).transport)
   return true
 }
 function replay(){
   const last=s.track.trail.length-1
   if(!last)return
   if(s.track.cursor===last)s.track.cursor=0
   s.playing=true
   playback=setInterval(()=>{
     const focused=$('yiTransport').querySelector('[data-yi=replay]')?.matches(':focus')
     if(++s.track.cursor>=last)pause()
     render()
     if(focused)$('yiTransport').querySelector('[data-yi=replay]').focus({preventScroll:true})
   },1400)
 }
 function resetRails(){
   $('right').scrollTop=0
   $('left').scrollTop=0
 }
 function act(b,time){
   const key=b.dataset.yi,n=Number(b.dataset.n)
   const group=b.closest('#yiLessons,#yiDiagram,#yiControls,#yiQuiz,#yiRead,#yiTransport')
   if(key==='compareShapes'){
     if(s!==ordinary||![1,5].includes(s.section))return
     pause()
     const seq=s.section===1?bits[grid(s.lens)[s.dir]].repeat(2):s.track.trail[s.track.cursor].seq
     compareShapes(parseInt(seq,2))
     return
   }
   if(key==='quiz'){
     s.answers[s.section]=n
     answer()
   }else if(key==='carry'){
     const seq=s.section===0?forms[s.gua]:stamp(s.scale?s.step:indexAt(time))
     s.track=change(s.track,'carry',seq)
     s.section=5
     resetRails()
     render()
     $('yiLessons').querySelector('[aria-pressed=true]').focus({preventScroll:true})
     $('yiLessons').scrollIntoView({block:'nearest'})
     return
   }else if(s.section===5&&key!=='section'){
     if(key==='restart')s.track=begin()
     else if(key==='replay')replay()
     else if(key==='history'||key==='seek'){
       const to=key==='seek'?n:s.track.cursor+n
       if(to>=0&&to<s.track.trail.length)s.track.cursor=to
     }else s.track=change(s.track,key,n)
     render()
   }else{
     if(key==='section')resetRails()
     if(key==='lens')s.dir=switchDirection(s.dir,s.lens,n,s.hold)
     if(key==='scale'&&n===1&&s.scale===0)s.step=indexAt(time)
     if(key==='flow'||key==='nextAxis'){
       if(key==='flow')s.flow=1-s.flow
       else s.axis=s.axis%3+1
       render()
     }else if(key==='step'&&s.scale===0){
       jump(setHour(time,hourAt(n)),'消息卦选时')
     }else{
       if(!['gua','layer','lens','dir','hold','section','scale','step','family','limb','rule','axis','unit','phase'].includes(key))return
       s[key]=n
       render()
     }
   }
   group?.querySelector(`button[data-yi="${key}"][data-n="${n}"]`)?.focus({preventScroll:true})
 }
 function fromMotion(axis){
   if(axis===0){s.section=0;s.gua=0;s.layer=3}
   else{s.section=4;s.axis=axis}
 }
 function showReading({section,seq}){
   s.section=section
   if(section===5)s.track=change(s.track,'carry',seq)
   else{s.gua=0;s.layer=3}
 }
 function showDay(){
   s.section=2
   s.scale=0
 }
 function showFamily(name,options){
   const i=kin.findIndex(k=>k[0]===name)
   if(i<0)return
   s.section=3
   s.family=i
   s.rule=options?.rule??0
   if(options)s.limb=options.limb
 }
 return {update,act,fromMotion,fromReading,leaveReading,showDay,showFamily,showReading,pause,comparison:()=>s.section===2&&s.scale===0?['消息卦',cycleAt]:null}
}
