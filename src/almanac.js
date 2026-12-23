import {sharePassage} from './culturePosition.js'
import {pinPosition} from './libraryPositions.js'
import {seasonPlace,checkedSeason,topicPassage} from './seasonPlaces.js'
import {structureNames} from './atlasNames.js'
import {word as w,timeLang} from './timeWords.js'
import {culturePanel,bindCulture,termWords,seasonWords,localTermDate} from './seasonCulture.js'
import {calendarSource,currentTerm,positionSource,seasons,terms} from './solarTerms.js'
import {stages,lifeWords,lifeLesson,bindLifeQuiz} from './lifeStages.js'
import {tours} from './seasonTours.js'
import {flora} from './flora.js'
import {scenery} from './seasonArt.js'
import {catalog} from './structures.js'

const $=id=>document.getElementById(id)
const names=new Map(catalog.map(([k,n])=>[k,n]))
const link=(url,text)=>`<a href="${url}" target="_blank" rel="noreferrer">${text} ↗</a>`
const calendarLinks=()=>link(calendarSource,w('香港天文台 · 黄经','HKO · Solar longitude'))+'　'+link(positionSource,w('USNO · 太阳位置','USNO · Solar position'))
export function solarPage(ms=Date.now()){
 const {year,index}=currentTerm(ms)
 const now=termWords(index)
 return `<section id="solarPage">
   <button class="timeBanner" data-term="${index}" data-season="${now.season}">
    <small>${w("此刻节气","Current solar term")} · ${now.longitude}°</small><b>${now.name}　${now.poem}</b>
    <span>${w("观察","Explore ")}${now.title} →</span>
   </button>
   <p>${w("从立春起，每隔 15° 看一处人体结构。按本机时区估算，交节前后以当地历书为准。","Explore a different body structure every 15 degrees from the Start of Spring. Dates are local estimates. Check a local almanac near a transition.")}</p>
   ${seasons.map((s,i)=>`<section class="termRow" data-season="${i}"><h3>${seasonWords(i).label} <small>${year}${i===3?' – '+(year+1):''}</small></h3>
     <div>${terms.slice(i*6,i*6+6).map(t=>`<button data-term="${t.index}" aria-current="${t.index===index}">
      <b>${termWords(t.index).name}</b><small>${w("约 ","~ ")}${localTermDate(year,t.index)}</small></button>`).join('')}</div>
    </section>`).join('')}
   <p class="almanacNote">${w("节令景物取自北半球的四时意象。景物与人体的配对用于观察形态，不代表某个节气影响某个器官。","Scenery evokes Northern Hemisphere seasons. Each model is a separate observation. These pairings do not imply an effect on organs.")}<br>${calendarLinks()}</p>
 </section>`
}

export function seasonPage(){
 const active=terms[currentTerm().index].season
 return `<section id="seasonPage">
   <p>${w("从《素问》读四个词，选一幅小景，在三站间切换人体视角。","Read four expressions from the Suwen. Pick a scene and explore the model at three stops.")}</p>
   <div class="seasonCards">${tours.map((_,i)=>seasonWords(i)).map(t=>`<button data-tour="${t.season}" data-season="${t.season}" aria-current="${t.season===active}">
    ${flora(t.season)}<small>${t.label} · ${t.poem}${t.season===active?w('　当季',' · Current'):''}</small>
    <b><i lang="zh-Hant">${t.line}</i> · ${t.name}</b><span>${t.lead}</span>
    <span>${t.stops.map(s=>s.label).join(' → ')}</span>
   </button>`).join('')}</div>
   <p class="almanacNote">${w("四时以北半球节令为参照。每季的景物与人体主题都是创作编排，不能用于判断身体状况。","Northern Hemisphere seasons. Scenery and model topics are editorial choices. They do not assess health.")}</p>
  </section>`
}

export function createAlmanac({openAnatomy,show,creator}){
 const panel=$('timeExhibit'),sky=$('seasonSky')
 let current=null,paused=false,position=null,relabel=false,refresh
 document.addEventListener('guanluo:language',()=>{
   if(!current||!refresh)return
   const selected=panel.querySelector('details[open] [data-read-passage][aria-pressed=true]')
   const pairOpen=$('seasonPair')?.open
   const previous=$('seasonPeer')?.open,peer=panel.querySelector('[data-peer-season][aria-pressed=true]')?.dataset.peerSeason
   relabel=true
   try{refresh()}finally{relabel=false}
   if(selected)focusPassage(selected.dataset.section,+selected.dataset.readPassage)
   if(pairOpen&&$('seasonPair'))$('seasonPair').open=true
   if(previous&&$('seasonPeer')){
     $('seasonPeer').open=true
     panel.querySelector('[data-peer-season="'+peer+'"]')?.click()
   }
 })
 function leave(){
   if(!current)return
   const {headline,eyebrow}=current
   current=null;position=refresh=null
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
   if(!relabel){
     openAnatomy([...scene.ids])
     current={headline:$('headline').textContent,eyebrow:$('eyebrow').textContent}
   }
   const lang=timeLang()
   const say=(cn,en)=>w(cn,en,lang)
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
   panel.innerHTML=`<div class="timeHead"><small>${caption}</small><button id="leaveTimeExhibit">${say("收起","Close")}</button></div>
    <h3 tabindex="-1">${title}</h3>
    <div class="timeSteps"><button data-step-time="-1">${say("上一"+navigation,"Previous")}</button><button id="timeMenu">${say("目录","Menu")}</button><button data-step-time="1">${say("下一"+navigation,"Next")}</button></div>
    <p class="timeTask">${scene.prompt}</p>${extra}
    <p class="timeParts">${say('图层　','Layers · ')}${scene.ids.map(id=>say(names.get(id),structureNames[id])).join(' · ')}</p>
    ${scene.motif?'<button id="skyPause"></button>':''}
    <details><summary>${say("设计与依据 · 待复核","Sources · Pending review")}</summary>${references}<p>${say("模型来源可在人体解剖面板查看。仅供科普，不能用于诊疗。","See Anatomy for model sources. For education only.")}</p></details>`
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
       toggle.textContent=paused?say('播放景物','Play scenery'):say('暂停景物','Pause scenery')
     }
     paint()
     toggle.onclick=()=>{paused=!paused;paint()}
   }
 }
 function term(i,stop=0,peer){
   if(!terms[i])return
   const t=termWords(i),season=seasonWords(t.season)
   const {year}=currentTerm()
   present({
     topic:'terms',scene:t,navigation:'节气',step:delta=>term((i+delta+24)%24),
     eyebrow:season.label+' · '+t.name+'　'+t.poem,
     title:t.name+' · '+t.title,
     caption:w('节气 ','Term ')+(i+1)+' / 24　'+t.longitude+'°',
     extra:`<p>${w('约 ','~ ')}${localTermDate(year,i,true)} · ${w('本机时区','Local time')}<br>${w(t.poem+'是景物意象，人体为独立观察主题。',t.poem+' is a visual theme. The anatomy is a separate activity.')}</p>
      <button id="visitTour">${w('看'+season.label+'景 · ','See '+season.label+' · ')}${season.name} →</button>${culturePanel(t.season,timeLang(),peer)}`,
     references:`<p>${w("节气按太阳黄经划分，交节日期由本机近似计算。临近交节时可能有偏差。景物取自北半球四时印象，不预报当地天气，也不推断脏腑变化。","Solar longitude sets the terms. Dates are local estimates. Northern Hemisphere imagery does not forecast weather or changes in the body.")}</p>${calendarLinks()}`
   })
   position={kind:'term',index:i,step:0}
   refresh=()=>term(i,stop,peer)
   bindPassages(t.season,stop,i,undefined,peer)
   bindCulture(t.season,(other,at=stop)=>tour(other,at),n=>term(i,stop,n),peer,()=>position.passage)
   $('visitTour').onclick=()=>tour(t.season,stop,i,peer)
 }
 function tour(i,stop=0,origin,peer){
   if(!tours[i])return
   const t=seasonWords(i),scene=t.stops[stop]
   if(!scene)return
   const previous=t.terms.find(term=>term.index===origin)
   present({
     topic:'seasons',scene,navigation:'季',step:delta=>tour((i+delta+tours.length)%tours.length),
     eyebrow:`${t.label} · ${t.poem}　${t.name}`,
     title:`${t.label} · ${t.name}`,
     caption:`${w('四季　','Seasons · ')}${t.poem}　${stop+1} / ${t.stops.length}`,
     extra:`<div class="seasonStops" role="group" aria-label="${w('选择观察位置','Stop')}">
       ${t.stops.map((s,j)=>`<button data-stop-time="${j}" aria-pressed="${j===stop}">${s.label}</button>`).join('')}
     </div>
     <p>${w(t.label+'季六节气','Six terms · '+t.label)}${previous?w(' · 可返回',' · Return to ')+previous.name:''}</p>
     <div class="tourTerms">${t.terms.map(r=>`<button data-solar="${r.index}" aria-label="${r===previous?w('返回','Return to '):w('看','Open ')}${r.name}">${r===previous?'↩ ':''}${r.name}</button>`).join('')}</div>${culturePanel(i,timeLang(),peer)}`,
     references:`<p>${w("依北半球四时取景，三站连成一条观察路线。创作主题不代表哪个器官在当季发生特定变化。呼吸、心跳均沿用图谱原有的演示速度。","Three activities follow a Northern Hemisphere landscape. There is no claim of seasonal effects. Breathing and heartbeat keep the atlas demonstration speed.")}</p>${calendarLinks()}`
   })
   position={kind:'season',index:i,step:stop}
   refresh=()=>tour(i,stop,origin,peer)
   bindPassages(i,stop,null,previous?.index,peer)
   bindCulture(i,(other,at=stop)=>tour(other,at),n=>tour(i,stop,origin,n),peer,()=>position.passage)
   for(const b of panel.querySelectorAll('[data-stop-time]'))b.onclick=e=>{
     tour(i,+b.dataset.stopTime,origin,peer)
     if(e.detail===0)panel.querySelector('[aria-pressed=true]').focus({preventScroll:true})
   }
   for(const b of panel.querySelectorAll('[data-solar]'))b.onclick=()=>term(+b.dataset.solar,stop,peer)
 }
 function life(i,alt=false,selected){
   const s=lifeWords(i)
   if(!s)return
   const [label,url]=s.source
   present({
     topic:'life',navigation:'阶段',step:delta=>life((i+delta+stages.length)%stages.length),
     scene:{...(alt?s.other:s),prompt:s.question},
     eyebrow:s.stage+w(' · 成人模型参照',' · Adult reference'),
     title:s.stage+' · '+s.topic,
     caption:`${w('人生阶段','Life stages')} ${i+1} / ${stages.length}　${w('科普待审','Pending review')}`,
     extra:lifeLesson(s,alt),
     references:`<p>${link(url,label)}</p><p>${w('阶段根据阅读主题划分，不是个人的发育或健康评估。不同年龄共用同一成人参考模型，未按年龄变形。','Stages group topics for reading only. The same adult model is used at every age. It cannot assess an individual.')}</p>`
   })
   position={kind:'life',index:i,step:+alt}
   refresh=()=>life(i,alt,Number(panel.querySelector('[data-answer-life][aria-pressed=true]')?.dataset.answerLife))
   bindLifeQuiz(panel,s,selected)
   $('lifeSwap').onclick=e=>{
     const choice=panel.querySelector('[data-answer-life][aria-pressed=true]')?.dataset.answerLife
     life(i,!alt,Number(choice))
     if(e.detail===0)$('lifeSwap').focus({preventScroll:true})
   }
 }
 function focusPassage(section,at){
   const p=position.passage
   position.passage=seasonPlace(p.season,section,at,p.step,p.term,p.via,section==='opening'?position.pairSeason:undefined)
   position.focused=true
   for(const button of panel.querySelectorAll('[data-read-passage][aria-pressed=true]')){
     button.setAttribute('aria-pressed','false')
     button.closest('article').querySelector('[data-pin-passage]').hidden=true
   }
   const box=$(section==='shape'?'shapeReading':'seasonPair')
   box.open=true
   const articles=box.querySelectorAll('article')
   articles.forEach((a,n)=>{
     a.querySelector('[data-read-passage]').setAttribute('aria-pressed',String(n===at))
     a.querySelector('[data-pin-passage]').hidden=n!==at
   })
   const target=articles[at]
   target.querySelector('a').focus({preventScroll:true})
   target.scrollIntoView({block:'nearest'})
 }
 function bindPassages(season,step,term,via,peer){
   position.passage=seasonPlace(season,'opening',0,step,term,via,peer)
   if(peer!=null)position.pairSeason=peer
   for(const section of ['opening','shape']){
     const box=$(section==='shape'?'shapeReading':'seasonPair')
     if(!box)continue
     box.querySelectorAll('article').forEach((a,at)=>{
       const select=document.createElement('button'),save=document.createElement('button')
       select.textContent=w('定位本句','Focus here')
       select.dataset.section=section;select.dataset.readPassage=at
       select.setAttribute('aria-pressed','false')
       select.onclick=()=>focusPassage(section,at)
       save.hidden=true;save.dataset.pinPassage=at
       save.textContent=w('收藏本句','Pin passage')
       save.onclick=async()=>{
         try{
           await pinPosition(localStorage,seasonPlace(season,section,at,step,term,via,section==='opening'?peer:undefined))
           save.textContent=w('已收藏','Pinned')
         }catch{save.textContent=w('未保存，检查容量后重试','Storage full? Retry')}
       }
       const otherLine=document.createElement('button')
       otherLine.textContent=at?w('回到前句','Back to first'):w('读另一句','Read the other')
       otherLine.onclick=()=>focusPassage(section,1-at)
       a.append(select,save,otherLine)
       if(creator){
         const make=document.createElement('button')
         make.type='button';make.textContent=w('从本句编排','Compose from this line')
         make.onclick=()=>{focusPassage(section,at);creator({topic:{...position}})}
         a.append(make)
       }
       sharePassage(a,()=>seasonPlace(season,section,at,step,term,via,section==='opening'?peer:undefined))
     })
   }
 }
 function readPlace(item){
   const p=checkedSeason(item)
   if(p.term===null)tour(p.season,p.step,p.via,p.peer)
   else term(p.term,p.step,p.peer)
   focusPassage(p.section,p.at)
 }
 function restore(t){
   const p=topicPassage(t)
   if(p){
     if(p.term===null)tour(p.season,p.step,p.via,t.pairSeason??p.peer)
     else term(p.term,p.step,t.pairSeason??p.peer)
     if(t.focused)focusPassage(p.section,p.at)
     return
   }
   if(t.kind==='term')term(t.index)
   if(t.kind==='season')tour(t.index,t.step)
   if(t.kind==='life')life(t.index,!!t.step)
 }
 return {term,tour,readPlace,life,leave,restore,snapshot:()=>position?{...position}:null}
}
