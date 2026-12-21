import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {versePair,pairCount} from '../src/versePairs.js'
import {readingLink} from '../src/readings.js'
for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 const fit=async()=>assert(await p.evaluate(()=>{
   const d=document.getElementById('dialog')
   return d.scrollWidth<=d.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth
 }))
 const home=()=>tap('#home')
 const visits=()=>p.evaluate(()=>localStorage.getItem('guanluo.library.v1.visits'))
 const before=await visits()
 for(const lang of phone?['zh-CN','zh-Hant','en']:['zh-CN','en']){
   if(lang!=='zh-CN'){
     await tap('#localeSwitch')
     await tap('[data-locale="'+lang+'"]')
   }
   await tap('#openVerses')
   await p.waitForSelector('#verseSet')
   assert.equal(await p.locator('#verseSet option').count(),pairCount)
   for(let i=0;i<pairCount;i++){
     const {lines,answer,question}=versePair(i,lang)
     await p.selectOption('#verseSet',String(i))
     assert.equal(await p.innerText('#verseAsk'),question)
     assert.equal(await p.locator('.versePlain:visible').count(),0)
     if(i===0){
       await p.locator('#dialog').evaluate(d=>d.scrollTop=0)
       await shot('verse-question-'+lang+'-'+phone)
     }
     assert.deepEqual(await p.locator('#verseCards blockquote').allTextContents(),lines.map(l=>l.reading.line))
     assert.deepEqual(await p.locator('#verseCards a').evaluateAll(links=>links.map(a=>a.href)),lines.map(l=>readingLink(l.reading)))
     await tap('[data-pick="'+(1-answer)+'"]')
     assert.equal(await p.getAttribute('#verseResult','data-correct'),'false')
     await tap('[data-pick="'+answer+'"]')
     assert.equal(await p.getAttribute('#verseResult','data-correct'),'true')
     assert.deepEqual(await p.locator('.versePlain:visible').allTextContents(),lines.map(l=>l.plain))
     await fit()
     if(i===0){
       await p.locator('#dialog').evaluate(d=>d.scrollTop=0)
       await wait(130);await shot('verse-sheet-'+lang+'-'+phone)
     }
     if(lang==='zh-CN'&&phone||i===6||i===0){
       for(const [n,l] of lines.entries()){
         await tap('[data-onbody="'+n+'"]')
         assert.equal(await p.innerText('#reading h3'),l.reading.line)
         if(l.reading.kind==='deep'){
           assert(await p.isHidden('#readingPath'))
           assert(await p.isVisible('#reading .witness'))
         }
         await tap('#returnPair')
         assert.equal(await p.inputValue('#verseSet'),String(i))
         assert.equal(await p.locator('.versePlain:visible').count(),2)
       }
     }
   }
   await tap('#verseNext')
   assert.equal(await p.inputValue('#verseSet'),'0')
   await tap('#close')
   await home()
   assert.equal(await visits(),before)
 }
},{phone,...(phone?{viewport:{width:320,height:626}}:{})})
