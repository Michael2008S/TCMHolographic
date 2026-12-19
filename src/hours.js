import {routes} from './routes.js'
import {readings,sourceCard,readingLink} from './readings.js'
import {compareClocks} from './circadian.js'
const $=id=>document.getElementById(id)
const names='寅卯辰巳午未申酉戌亥子丑'
const wrap=(n,size)=>((n%size)+size)%size
const digits=n=>String(n).padStart(2,'0')
export const minuteText=m=>digits(Math.floor(wrap(m,1440)/60))+':'+digits(wrap(m,60))
export const period=h=>Math.floor(wrap(h-3,24)/2)
// The classical passage describes a route. The hour assignment has a
// different source. Join by stable channel id, never by verse position.
export const hourReading=id=>readings.find(r=>r.id===id&&r.kind==='surface')
const guides=[
 '从胸前跟到大拇指，再读腕后向食指分出的支脉。下一段从手指看起。',
 '从食指沿手背向上观察，留意路线最后怎样靠近鼻旁。转到侧面更容易看清手背。',
 '从鼻旁转向躯干，顺着腿部看到足背。换段时光点短暂消失，模型没有在缺口补画连线。',
 '先找大脚趾，再从足内侧往上看。和寅时肺经对照，两条摘句中的“大指”所指不同。',
 '从腋下到手的小指，观察手臂内侧的路线。转动模型，再和下一时辰的手外侧对照。',
 '从小指外侧沿手臂走向肩背。试着把视角转到背面，找出肩部曲折的一段。',
 '从内眼角起，转到背面，看脊背两行体表标记。两列换行按标注次序展示。',
 '先转到足底，再从腿的内侧向上看。对照前一时辰的背面路线。',
 '看胸前的标记如何经过肘部走向中指。可以停在肘部，对读古籍里的短句。',
 '从无名指一端向手背观察，再沿前臂看向耳旁。转动头部所在的画面，可看见绕行。',
 '子时跨越午夜。把时间从 23 点移到次日 0 点，留意仍是同一条路线，从外眼角看向身体外侧。',
 '从足背往上找腿内侧的标记。再往后一个时辰，会回到以胸前为观察起点的肺经。'
]
export const hours=routes.slice(0,12).map((r,i)=>{
 const start=wrap(180+120*i,1440)
 return {id:r.id,label:names[i]+'时',name:r.name,start,span:minuteText(start)+'–'+minuteText(start+120),guide:guides[i]}
})
export function moment(m){
 const minute=wrap(Math.floor(m),1440),index=period(minute/60),item=hours[index]
 return {minute,index,item,phase:wrap(minute-item.start,1440)/120,daylight:(1-Math.cos(minute*Math.PI/720))/2}
}
const source='https://www.bucm.edu.cn/kxyj/9e6db65cac31466f9fbe1b5a19a9597a.htm'
const nowMinute=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()}
export function clockPage(){
 const {minute,index,item}=moment(nowMinute())
 return `<h3>十二时辰 · 经脉流注</h3>
 <p>本机 ${minuteText(minute)}，${item.label}。选时辰，读《灵枢》原句与白话，或拖动全天时间轴。采用当地钟表时间，不计算真太阳时。</p>
 <button class="almanacAction" id="compareFromList">传统时辰与现代昼夜节律 · 分栏对读</button>
 <div id="dial">${hours.map((h,i)=>`<button data-hour="${i}" aria-current="${index===i}"><small>${h.span}</small><b>${h.label}</b>${h.name}</button>`).join('')}</div>
 <button class="atlasLink related" id="nowClock">随本机时间切换</button>
 <p><a target="_blank" rel="noreferrer" href="${source}">北京中医药大学 · 时辰与经脉的配属</a>。仅作传统文化介绍，不代表器官活动峰值，不推断疾病或安排用药。</p>`
}

function verseCard(id){
 const item=hourReading(id)
 if(!item)return '<p>此经暂无对读摘句。</p>'
 return `<small>《灵枢 · 经脉》　原文与白话</small>
  <blockquote lang="zh-Hant">${item.line}</blockquote>
  <p id="hourPlain">${item.plain}</p>
  <button id="traceVerse">在人体上看这一段 →</button>
  ${sourceCard(item)}`
}
export function clockView(go,show,clip,reader,dialog){
 let timer,active=false,changing=false,minute=-1,index=-1,mode='manual',last
 const panel=$('reading'),viewer=$('viewer')
 function stop(){clearInterval(timer);timer=null;mode='manual'}
 function leave(){
   stop();active=false;index=minute=-1
   viewer.classList.remove('showTime')
   delete $('eyebrow').dataset.hour
   for(const key of ['--glow','--sunX','--sunY'])viewer.style.removeProperty(key)
 }
 function mount(){
   panel.hidden=false
   viewer.classList.add('showTime')
   panel.innerHTML=`<section id="timeCard">
     <div class="dayHeading"><small id="clockMode"></small><time id="wallTime"></time><small id="rangeTime"></small></div>
     <h3 id="hourName"></h3>
     <input id="dayTime" aria-label="全天时间轴，按分钟" type="range" min="0" max="1439" step="1">
     <div class="dayTicks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24 时</span></div>
     <div><button id="earlier">上一时辰</button><button id="hoursList">全天</button><button id="later">下一时辰</button></div>
     <div><button id="timeFlow"></button><button id="followNow">本机此刻</button><button id="closeTime">收起</button></div>
     <button id="compareTime">传统时辰与现代昼夜节律 ↗</button>
     <article id="hourVerse"></article>
     <p id="hourGuide"></p>
     <p><a href="${source}" target="_blank" rel="noreferrer">时辰配属出处 ↗</a>　原句描述循行，时辰配属另有来源。光点表示阅读进度，不代表生理节律。</p></section>`
   $('dayTime').oninput=e=>{stop();update(+e.target.value)}
   $('earlier').onclick=()=>{stop();update(minute-120)}
   $('later').onclick=()=>{stop();update(minute+120)}
   $('timeFlow').onclick=()=>{
     if(mode==='day'){stop();update(minute)}
     else start('day',minute)
   }
   $('compareTime').onclick=compare
   $('hoursList').onclick=()=>show('clock')
   $('followNow').onclick=now
   $('closeTime').onclick=()=>{leave();panel.hidden=true}
 }
 function update(value){
   const data=moment(value),{item,phase,daylight}=data
   const fresh=!active
   if(fresh||index!==data.index){
     const savedMode=mode
     changing=!fresh
     try{go(item.id)}finally{changing=false}
     mode=savedMode;active=true;index=data.index
     if(fresh)mount()
     $('hourName').textContent=item.label+' · '+item.name
     $('rangeTime').textContent=item.span
     $('hourGuide').textContent=item.guide
     const verse=$('hourVerse')
     verse.innerHTML=verseCard(item.id)
     const trace=$('traceVerse')
     if(trace)trace.onclick=()=>{
       const saved=minute
       reader.select(hourReading(item.id).index,'sketch',{label:'返回'+item.label+' '+minuteText(saved),run:()=>start('manual',saved)})
     }
     const witness=verse.querySelector('details')
     if(witness)witness.ontoggle=()=>{
       if(witness.open&&witness.isConnected&&mode!=='manual'){stop();update(minute)}
     }
   }
   minute=data.minute
   clip.play(false)
   clip.seek(phase)
   const stamp=minuteText(minute)
   $('dayTime').value=minute
   $('dayTime').setAttribute('aria-valuetext',stamp+' '+item.label+' '+item.name)
   $('clockMode').textContent=mode==='live'?'本机此刻':mode==='day'?'全天巡览':'时辰漫游'
   $('wallTime').textContent=stamp
   $('eyebrow').dataset.hour=item.label+'　'+stamp+'　·　传统配属'
   $('timeFlow').textContent=mode==='day'?'暂停巡览':'巡览一天'
   $('followNow').setAttribute('aria-pressed',mode==='live')
   viewer.style.setProperty('--glow',(.09+.29*daylight).toFixed(3))
   viewer.style.setProperty('--sunY',(83-daylight*68).toFixed(2)+'%')
   viewer.style.setProperty('--sunX',(50+42*Math.sin(minute*Math.PI/720-Math.PI)).toFixed(2)+'%')
 }
 function start(next,value){
   stop()
   $('dialog').close()
   mode=next
   update(value)
   if(next==='manual')return
   last=performance.now()
   timer=setInterval(()=>{
     const t=performance.now(),dt=t-last;last=t
     if(document.hidden||document.querySelector('dialog[open]'))return
     const n=mode==='live'?nowMinute():minute+Math.min(15,Math.round(dt/30))
     if(n!==minute)update(n)
   },mode==='live'?1000:180)
 }
 function compare(){
   if(active){stop();update(minute)}
   compareClocks({dialog,hours,minute:active?minute:nowMinute(),moment,source,
     reading:id=>{const item=hourReading(id);return {...item,url:readingLink(item)}},
     open:m=>start('manual',m)})
 }
 function select(i){start('manual',hours[i].start)}
 function now(){start('live',nowMinute())}
 return {select,leave,now,compare,get changing(){return changing},get active(){return active},
    snapshot:()=>active?minute:null,restore:m=>start('manual',m)}
}
