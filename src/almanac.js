import {calendarSource,currentTerm,positionSource,seasons,termDate,terms} from './solarTerms.js'
import {scenery} from './seasonArt.js'
import {catalog} from './structures.js'

const $=id=>document.getElementById(id)
const names=new Map(catalog.map(([k,n])=>[k,n]))
const link=(url,text)=>`<a href="${url}" target="_blank" rel="noreferrer">${text} ↗</a>`
const calendarLinks=`${link(calendarSource,'香港天文台 · 黄经')}　${link(positionSource,'USNO · 太阳位置')}`
export function solarPage(ms=Date.now()){
 const {year,index}=currentTerm(ms)
 const now=terms[index]
 return `<section id="solarPage">
   <button class="timeBanner" data-term="${index}" data-season="${now.season}">
    <small>此刻节气 · ${now.longitude}°</small><b>${now.name}　${now.poem}</b>
    <span>观察${now.title} →</span>
   </button>
   <p>从立春起，每隔 15° 看一处人体结构。按本机时区估算，交节前后以当地历书为准。</p>
   ${seasons.map((s,i)=>`<section class="termRow" data-season="${i}"><h3>${s} <small>${year}${i===3?' – '+(year+1):''}</small></h3>
     <div>${terms.slice(i*6,i*6+6).map(t=>`<button data-term="${t.index}" aria-current="${t.index===index}">
      <b>${t.name}</b><small>约 ${termDate(year,t.index)}</small></button>`).join('')}</div>
    </section>`).join('')}
   <p class="almanacNote">节令景物取自北半球的四时意象。景物与人体的配对用于观察形态，不代表某个节气影响某个器官。<br>${calendarLinks}</p>
 </section>`
}

export function createAlmanac({openAnatomy,show}){
 const panel=$('timeExhibit'),sky=$('seasonSky')
 let current=null,paused=false
 function leave(){
   if(!current)return
   const {headline,eyebrow}=current
   current=null
   $('headline').textContent=headline
   $('eyebrow').textContent=eyebrow
   panel.hidden=sky.hidden=true
   panel.replaceChildren();sky.replaceChildren()
   delete panel.dataset.season
   delete panel.dataset.topic
   $('viewer').classList.remove('inAlmanac')
 }
 function present({topic,scene,eyebrow,title,caption,navigation,extra='',references,step}){
   // openAnatomy performs normal scene teardown, including the previous card.
   openAnatomy([...scene.ids])
   current={headline:$('headline').textContent,eyebrow:$('eyebrow').textContent}
   $('headline').textContent=scene.title
   $('eyebrow').textContent=eyebrow
   $('viewer').classList.add('inAlmanac')
   panel.dataset.topic=topic
   if(scene.motif){
     panel.dataset.season=scene.season
     sky.innerHTML=scenery(scene)
     sky.classList.toggle('paused',paused)
     sky.hidden=false
   }
   panel.innerHTML=`<div class="timeHead"><small>${caption}</small><button id="leaveTimeExhibit">收起</button></div>
    <h3 tabindex="-1">${title}</h3>
    <div class="timeSteps"><button data-step-time="-1">上一${navigation}</button><button id="timeMenu">目录</button><button data-step-time="1">下一${navigation}</button></div>
    <p class="timeTask">${scene.prompt}</p>${extra}
    <p class="timeParts">图层　${scene.ids.map(id=>names.get(id)).join(' · ')}</p>
    ${scene.motif?'<button id="skyPause"></button>':''}
    <details><summary>设计与依据 · 待复核</summary>${references}<p>模型来源可在人体解剖面板查看。仅供科普，不能用于诊疗。</p></details>`
   panel.hidden=false
   $('info').scrollTop=0
   const sheet=$('info').parentElement
   if(sheet.scrollTop)sheet.scrollTop=0
   for(const b of panel.querySelectorAll('[data-step-time]'))b.onclick=e=>{
     step(+b.dataset.stepTime)
     if(e.detail===0)panel.querySelector('h3').focus({preventScroll:true})
   }
   $('timeMenu').onclick=()=>show(topic)
   $('leaveTimeExhibit').onclick=leave
   const toggle=$('skyPause')
   if(toggle){
     const paint=()=>{
       sky.classList.toggle('paused',paused)
       toggle.textContent=paused?'播放景物':'暂停景物'
     }
     paint()
     toggle.onclick=()=>{paused=!paused;paint()}
   }
 }
 function term(i){
   const t=terms[i]
   if(!t)return
   const {year}=currentTerm()
   present({
     topic:'terms',scene:t,navigation:'节气',step:delta=>term((i+delta+24)%24),
     eyebrow:seasons[t.season]+' · '+t.name+'　'+t.poem,
     title:t.name+' · '+t.title,
     caption:'节气 '+(i+1)+' / 24　'+t.longitude+'°',
     extra:`<p>约 ${termDate(year,i,true)} · 本机时区<br>${t.poem}是景物意象，人体为独立观察主题。</p>`,
     references:`<p>节气按太阳黄经划分，交节日期由本机近似计算。临近交节时可能有偏差。景物取自北半球四时印象，不预报当地天气，也不推断脏腑变化。</p>${calendarLinks}`
   })
 }
 return {term,leave}
}
