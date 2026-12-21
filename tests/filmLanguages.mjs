import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {filmWords} from '../examples/hand-tour/filmWords.js'
import {wristLines} from '../src/wristQuiz.js'

const init=()=>{
 const voices=[['en-AU',false],['zh-CN',true],['en-GB',true],['zh-TW',true]]
  .map(([lang,localService])=>({lang,name:lang,localService,voiceURI:lang}))
 window.filmAudio=[]
 Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}})
 const synth=new EventTarget()
 Object.assign(synth,{getVoices:()=>voices,cancel:()=>window.filmAudio.push('stop'),
   speak:u=>window.filmAudio.push({text:u.text,lang:u.lang,local:u.voice.localService})})
 Object.defineProperty(window,'speechSynthesis',{value:synth})
}
for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 const root='#handTour '
 const change=async lang=>{
   await p.evaluate(lang=>{
     const key='guanluo.language.v1'
     localStorage.setItem(key,lang)
     window.dispatchEvent(new StorageEvent('storage',{key,newValue:lang}))
   },lang)
   await p.waitForFunction(lang=>document.documentElement.lang===lang,lang)
   await wait(180)
 }
 await change('en')
 await tap('#handPreview')
 await p.waitForSelector(root+'#saveHand:enabled')
 const checkFit=async()=>{
   const issue=await p.locator(root+'main').evaluate(main=>{
     const list=[...main.querySelectorAll('header button,header .brand,.line button,#segments button,.tag,#start')].filter(e=>e.offsetWidth)
     const bad=[]
     for(const [i,el] of list.entries()){
       const r=el.getBoundingClientRect()
       if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+1)bad.push([el.id||el.innerText,r.left,r.top,r.right,r.bottom,el.scrollWidth-el.clientWidth])
       for(const next of list.slice(i+1)){
         const t=next.getBoundingClientRect()
         if(Math.min(r.right,t.right)>Math.max(r.left,t.left)+1&&Math.min(r.bottom,t.bottom)>Math.max(r.top,t.top)+1)bad.push([el.id,next.id])
       }
     }
     if(main.scrollWidth>main.clientWidth+1||main.scrollHeight>main.clientHeight+1)bad.push(['main',main.scrollHeight-main.clientHeight])
     const time=main.querySelector('#clock')
     if(time.offsetHeight>parseFloat(getComputedStyle(time).lineHeight)+1)bad.push('clock')
     if(main.querySelector('canvas').clientHeight<100)bad.push('canvas')
     return bad
   })
   assert.deepEqual(issue,[],JSON.stringify([p.viewportSize(),issue]))
 }
 for(const [lang,voice] of [['en','en-GB'],['zh-Hant','zh-TW'],['zh-CN','zh-CN']]){
   await change(lang)
   const copy=filmWords(lang)
   assert.equal(await p.getAttribute(root+'#voice','aria-pressed'),'false')
   assert.equal(await p.innerText(root+'#more'),copy.say('读原文','Texts'))
   assert((await p.innerText(root+'#step')).includes(copy.motto))
   for(const [i,row] of copy.chapters.entries()){
     await tap(root+'#segments button:nth-child('+(i+1)+')')
     assert.equal(await p.innerText(root+'#words'),row[4])
     assert.equal(await p.inputValue(root+'#bar'),String(row[2]))
     await checkFit()
   }
   await shot('hand-words-'+lang+'-'+phone)
   await tap(root+'#voice')
   assert.deepEqual(await p.evaluate(()=>window.filmAudio.at(-1)),{text:copy.chapters[3][4],lang:voice,local:true})
   await tap(root+'#more')
   assert.equal(await p.evaluate(()=>window.filmAudio.at(-1)),'stop')
   assert.deepEqual(await p.locator(root+'#handReadings span').allTextContents(),wristLines.map(r=>r.line))
   if(lang==='en')assert.doesNotMatch(await p.innerText(root+'#refs'),/[一-龥]/)
   await tap(root+'#noteExit')
   assert.equal(await p.inputValue(root+'#bar'),'29')
 }
 if(phone){
   await change('en')
   for(const [width,height] of [[390,664],[568,320],[727,393],[844,390]]){
     await p.setViewportSize({width,height})
     await wait(330)
     for(let i=1;i<=4;i++){
       await tap(root+'#segments button:nth-child('+i+')')
       await checkFit()
     }
     await shot('hand-words-en-'+width)
   }
 }
},{phone,init,viewport:phone?{width:320,height:568}:undefined})
