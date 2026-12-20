import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
for(const phone of [true,false])await preview(async({p,tap,ask,wait,shot})=>{
 const change=lang=>p.evaluate(lang=>{
   const key='guanluo.language.v1'
   localStorage.setItem(key,lang)
   window.dispatchEvent(new StorageEvent('storage',{key,newValue:lang}))
 },lang)
 const voice=async wanted=>{
   await p.waitForFunction(wanted=>window.spoken.at(-1)?.voice===wanted,wanted,{timeout:5000})
   assert.equal(await p.evaluate(()=>window.spoken.some(v=>v.voice==='remote')),false)
 }
 await tap('#openPocket')
 await ask('用一分钟讲解二尖瓣的开合')
 await tap('#voicePlan')
 await voice('local:en')
 await tap('#projectPause')
 await tap('#projectNext')
 await tap('#projectNext')
 await p.locator('#projectSeek').fill('670')
 assert.match(await p.innerText('#projectTitle'),/Mitral valve · Ejection/)
 assert.match(await p.innerText('#projectLine'),/AV valves closed/)
 assert.match(await p.textContent('#projectNote'),/No pressure/)
 const usable=()=>p.evaluate(()=>{
   const r=document.querySelector('#projection').getBoundingClientRect()
   const children=[...document.querySelectorAll('#projection button:not([hidden]),#projectLine')]
   return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&children.every(el=>{
     const b=el.getBoundingClientRect()
     return !b.width||b.left>=r.left&&b.right<=r.right+1&&el.scrollWidth<=el.clientWidth+1
   })
 })
 assert.equal(await p.innerText('#projectSound'),'Mute')
 assert.equal(await p.getAttribute('#projectTitle','title'),'Transcript and sources')
 await wait(250)
 assert(await usable())
 await shot('english-script-'+Number(phone))
 await change('zh-Hant')
 assert.equal(await p.inputValue('#projectSeek'),'670')
 assert.equal(await p.innerText('#projectSound'),'關講解')
 assert(await usable())
 assert.match(await p.innerText('#projectLine'),/房室瓣關，動脈瓣開/)
 assert.match(await p.textContent('#projectNote'),/教學開合/)
 await tap('#projectPause')
 await voice('local:tw')
 await change('en')
 await voice('local:en')
 await tap('#projectTitle')
 await p.waitForSelector('#projectEvidence details[open] .originalScript')
 const selected=p.locator('#projectEvidence details[open]')
 assert.match(await selected.innerText(),/Pending review/)
 assert.match(await selected.innerText(),/The mitral valve is closed/)
 assert.match(await selected.innerText(),/原文 · 定格在射血阶段/)
 assert.match(await selected.innerText(),/Review ID · shot\/frame\/cardiac.4.eject/)
 assert(await selected.locator('a[href^="https://"]').count()>0)
 await shot('dual-script-'+Number(phone))
},{phone,...(phone?{viewport:{width:320,height:568}}:{}),init:()=>{
 localStorage.setItem('guanluo.language.v1','en')
 window.spoken=[]
 Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>[['remote','en-US'],['local:en','en-GB'],['local:cn','zh-CN'],['local:tw','zh-TW']].map(([voiceURI,lang])=>({name:voiceURI,lang,voiceURI,localService:voiceURI!=='remote'})),
   addEventListener(){},
   speak(u){window.spoken.push({voice:u.voice?.voiceURI,lang:u.lang,text:u.text});this.speaking=true},
   cancel(){this.speaking=false}
 }})
 window.SpeechSynthesisUtterance=class{constructor(s){this.text=s}}
}})
