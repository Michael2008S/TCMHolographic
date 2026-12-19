import {calendarSource,currentTerm,positionSource,seasons,termDate,terms} from './solarTerms.js'
import {stages,lifeLesson,bindLifeQuiz} from './lifeStages.js'
import {tours} from './seasonTours.js'
import {flora} from './flora.js'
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

export function seasonPage(){
 const active=terms[currentTerm().index].season
 return `<section id="seasonPage">
   <p>花开、荷动、叶落、雪覆。选一幅小景，在三站间切换人体视角。</p>
   <div class="seasonCards">${tours.map(t=>`<button data-tour="${t.season}" data-season="${t.season}" aria-current="${t.season===active}">
    ${flora(t.season)}<small>${t.label} · ${t.poem}${t.season===active?'　当季':''}</small>
    <b>${t.name}</b><span>${t.lead}</span>
    <span>${t.stops.map(s=>s.label).join(' → ')}</span>
   </button>`).join('')}</div>
   <p class="almanacNote">四时以北半球节令为参照。每季的景物与人体主题都是创作编排，不能用于判断身体状况。</p>
  </section>`
}

export function createAlmanac({openAnatomy,show}){
 const panel=$('timeExhibit'),sky=$('seasonSky')
 let current=null,paused=false,position=null
 function leave(){
   if(!current)return
   const {headline,eyebrow}=current
   current=null;position=null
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
     sky.innerHTML=scenery(scene,topic==='seasons')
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
 function term(i,stop=0){
   const t=terms[i]
   if(!t)return
   const {year}=currentTerm()
   present({
     topic:'terms',scene:t,navigation:'节气',step:delta=>term((i+delta+24)%24),
     eyebrow:seasons[t.season]+' · '+t.name+'　'+t.poem,
     title:t.name+' · '+t.title,
     caption:'节气 '+(i+1)+' / 24　'+t.longitude+'°',
     extra:`<p>约 ${termDate(year,i,true)} · 本机时区<br>${t.poem}是景物意象，人体为独立观察主题。</p>
      <button id="visitTour">看${seasons[t.season]}景 · ${tours[t.season].name} →</button>`,
     references:`<p>节气按太阳黄经划分，交节日期由本机近似计算。临近交节时可能有偏差。景物取自北半球四时印象，不预报当地天气，也不推断脏腑变化。</p>${calendarLinks}`
   })
   position={kind:'term',index:i,step:0}
   $('visitTour').onclick=()=>tour(t.season,stop,i)
 }
 function tour(i,stop=0,origin){
   const t=tours[i],scene=t?.stops[stop]
   if(!scene)return
   const previous=t.terms.find(term=>term.index===origin)
   present({
     topic:'seasons',scene,navigation:'季',step:delta=>tour((i+delta+tours.length)%tours.length),
     eyebrow:`${t.label} · ${t.poem}　${t.name}`,
     title:`${t.label} · ${t.name}`,
     caption:`四季　${t.poem}　${stop+1} / ${t.stops.length}`,
     extra:`<div class="seasonStops" role="group" aria-label="选择观察位置">
       ${t.stops.map((s,j)=>`<button data-stop-time="${j}" aria-pressed="${j===stop}">${s.label}</button>`).join('')}
     </div>
     <p>${t.label}季六节气${previous?' · 可返回'+previous.name:''}</p>
     <div class="tourTerms">${t.terms.map(r=>`<button data-solar="${r.index}" aria-label="${r===previous?'返回':'看'}${r.name}">${r===previous?'↩ ':''}${r.name}</button>`).join('')}</div>`,
     references:`<p>依北半球四时取景，三站连成一条观察路线。创作主题不代表哪个器官在当季发生特定变化。呼吸、心跳均沿用图谱原有的演示速度。</p>${calendarLinks}`
   })
   position={kind:'season',index:i,step:stop}
   for(const b of panel.querySelectorAll('[data-stop-time]'))b.onclick=e=>{
     tour(i,+b.dataset.stopTime,origin)
     if(e.detail===0)panel.querySelector('[aria-pressed=true]').focus({preventScroll:true})
   }
   for(const b of panel.querySelectorAll('[data-solar]'))b.onclick=()=>term(+b.dataset.solar,stop)
 }
 function life(i,alt=false,selected){
   const s=stages[i]
   if(!s)return
   const [label,url]=s.source
   present({
     topic:'life',navigation:'阶段',step:delta=>life((i+delta+stages.length)%stages.length),
     scene:{...(alt?s.other:s),prompt:s.question},
     eyebrow:s.stage+' · 成人模型参照',
     title:s.stage+' · '+s.topic,
     caption:`人生阶段 ${i+1} / ${stages.length}　科普待审`,
     extra:lifeLesson(s,alt),
     references:`<p>${link(url,label)}</p><p>阶段根据阅读主题划分，不是个人的发育或健康评估。不同年龄共用同一成人参考模型，未按年龄变形。</p>`
   })
   position={kind:'life',index:i,step:+alt}
   bindLifeQuiz(panel,s,selected)
   $('lifeSwap').onclick=e=>{
     const choice=panel.querySelector('[data-answer-life][aria-pressed=true]')?.dataset.answerLife
     life(i,!alt,Number(choice))
     if(e.detail===0)$('lifeSwap').focus({preventScroll:true})
   }
 }
 function restore(t){
   if(t.kind==='term')term(t.index)
   if(t.kind==='season')tour(t.index,t.step)
   if(t.kind==='life')life(t.index,!!t.step)
 }
 return {term,tour,life,leave,restore,snapshot:()=>position?{...position}:null}
}
