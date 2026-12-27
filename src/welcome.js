import {bindDictionary} from './dictionary.js'
const $=id=>document.getElementById(id)
const preference='guanluo.viewMode.v1'
const topics=[['anatomy','人体解剖'],['graph','知识图谱'],['formula','方剂配伍'],['pathways','症状推演']]
export function welcomePanel(regions,icon){
 return `<div class="welcome">
 <small>观络　/　身体地图</small>
 <h2>观察中医的<br>文化脉络</h2>
 <p></p>
 <button id="resumeManual" hidden></button><button id="resumeVisit" hidden></button><button id="compareVisit" aria-haspopup="dialog" hidden>昨日对照</button>
 <div class="entryActions">
   <details id="regionList"><summary>${icon('focus',18)}探索人体</summary>
   <div class="regions">${regions.map(([id,name,sub,,,,path])=>`<button data-region="${id}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg><span>${name}<small>${sub}</small></span></button>`).join('')}</div></details>
   <button id="beginWalk" hidden>${icon('meridian',18)}跟我漫游<span>初次探索 · 4 步 ${icon('arrow',16)}</span></button>
   <button id="startAsk" aria-haspopup="dialog" title="图谱问答与 DeepSeek Flash 对话">${icon('sparkle',17)}问问 AI</button>
 </div>
 <div class="observationEntry" role="group" aria-label="日常观察"><button id="openVerses" aria-haspopup="dialog">读原文</button><button id="openObservation">今日观察</button><button id="openRings">身体年轮</button><button id="openWeek">七天回顾</button><button id="openTimeAtlas" aria-haspopup="dialog">天人时序</button><button id="openStudyAtlas" aria-haspopup="dialog">医理研习</button></div>
 <div id="expertTopics" hidden>${topics.map(([id,name])=>`<button data-topic="${id}">${name}${icon('right',14)}</button>`).join('')}</div>
 <div class="miniDemos"><button id="handPreview" aria-label="30 秒短片，肺经为什么画到两指" aria-haspopup="dialog">${icon('play',13)}手部特写 · 30 秒</button>
 <button id="tourHome">${icon('play',13)}十二经巡览</button></div>
 <div class="homeChoices"><div role="group" aria-label="首页视图"><button id="openEasy">极简</button><button data-mode="public" aria-pressed="true">大众</button><button data-mode="expert" aria-pressed="false">专业</button></div>
 <button id="terms" aria-haspopup="dialog">${icon('book',16)}术语小辞典</button></div>
 <div class="creatorDoor"><button data-make-guide aria-haspopup="dialog">制作导览</button><button id="openCreator">创作与扩展</button><button id="localeSwitch" aria-label="界面语言 Language">中文 / EN</button></div>
 </div>`
}

export function bindWelcome(){
 const list=$('regionList'),choices=document.querySelector('.homeChoices')
 $('startAsk').onclick=()=>$('openPocket').click()
 function mode(next){
   const expert=next==='expert'
   $('expertTopics').hidden=!expert
   for(const button of choices.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===(expert?'expert':'public')))
   document.querySelector('#discover .welcome>p').innerHTML=expert?'按结构、关系或推演路径浏览。<br>科普内容待专业复核。':'跟着《灵枢》读一句，转动人体看两条线。<br>第一次来，试试四步漫游。'
 }
 try{mode(localStorage.getItem(preference))}catch{mode('public')}
 for(const b of choices.querySelectorAll('[data-mode]'))b.onclick=()=>{
   mode(b.dataset.mode)
   try{localStorage.setItem(preference,b.dataset.mode)}catch{}
 }
 list.addEventListener('toggle',()=>{
   if(list.open&&!matchMedia('(min-width:1160px) and (min-height:695px)').matches){
     list.scrollIntoView({block:'nearest'})
   }
 })
 bindDictionary()
 for(const b of document.querySelectorAll('#expertTopics button'))b.onclick=()=>{
   document.querySelector('#nav [data-go="'+b.dataset.topic+'"]')?.click()
 }
 document.addEventListener('click',e=>{if(list.open&&!list.contains(e.target))list.open=false})
 document.addEventListener('keydown',e=>{
   if(list.open&&e.key==='Escape'){
     list.open=false
     list.querySelector('summary').focus()
   }
 })
}
