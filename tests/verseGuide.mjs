import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {verseGuide} from '../src/verseGuide.js'
import {versePair} from '../src/versePairs.js'
import {readingLink} from '../src/readings.js'
await preview(async({p,tap,shot})=>{
 const select=mode=>tap('[data-verse-mode='+mode+']')
 const active=()=>p.getAttribute('#verseModes [aria-pressed=true]','data-verse-mode')
 for(const lang of ['zh-CN','zh-Hant','en']){
   if(lang!=='zh-CN'){await tap('#localeSwitch');await tap('[data-locale='+lang+']')}
   await tap('#openVerses')
   for(let i=0;i<7;i++){
     const pair=versePair(i,lang),notes=verseGuide(i,lang)
     await p.selectOption('#verseSet',String(i))
     assert.equal(await active(),'text')
     await select('plain')
     assert((await p.innerText('#verseGuide')).includes(notes.words))
     await select('diagram')
     assert((await p.innerText('#verseGuide')).includes(notes.drawing))
     assert.equal(await p.locator('.verseDiagram:visible').count(),2)
     assert(await p.locator('#dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
     if(!i){
       await p.locator('#dialog').evaluate(d=>d.scrollTop=0)
       await shot('verse-guide-'+lang)
     }
     if([1,3,4,5,6].includes(i)){
       await tap('#digitLesson summary')
       await tap('[data-digit="1"]')
       assert.equal(await p.innerText('#digitLesson mark >> nth=1'),({1:'兩指',3:'銳眥',4:'入',5:'足跗',6:'中焦'})[i])
     }
     if(i===2){
       await tap('#digitLesson summary')
       for(const [n,part] of ['足','手','手'].entries()){
         await tap('[data-digit="'+n+'"]')
         assert.equal(await p.innerText('#digitLesson mark >> nth=0'),part)
       }
       await tap('[data-digit-answer="足"]')
       assert.equal(await p.locator('#digitLesson [data-correct]').getAttribute('data-correct'),'false')
       await tap('[data-digit-answer="手"]')
       assert.equal(await p.locator('#digitLesson [data-correct]').getAttribute('data-correct'),'true')
       await tap('#digitPeer')
       assert.equal(await p.getAttribute('[data-digit="0"]','aria-pressed'),'true')
       await tap('#digitPeer')
       if(lang==='zh-CN'){
         for(const [q,n] of [['对照另一幅',0],['下一句',1],['回到刚才',0],['同字对照',2]]){
           await p.fill('#digitLesson input',q)
           await p.press('#digitLesson input','Enter')
           assert.equal(await p.getAttribute('[data-digit="'+n+'"]','aria-pressed'),'true')
         }
         for(const q of ['原文是什么','图上加了什么','换幅','回到刚才']){
           await p.fill('#digitLesson input',q)
           await p.press('#digitLesson input','Enter')
         }
         assert.equal(await p.getAttribute('[data-digit="2"]','aria-pressed'),'true')
         await tap('#digitLesson button:not([data-digit]) >> nth=0')
         assert.match(await p.innerText('#reading h3'),/循魚際/)
         await tap('#returnPair')
         assert.equal(await p.getAttribute('[data-digit="2"]','aria-pressed'),'true')
       }
     }
     if(i===6&&lang==='zh-CN'){
       await tap('[data-onbody="1"]')
       assert(await p.isHidden('#readingPath'))
       await tap('#returnPair')
       assert.equal(await active(),'diagram')
       await tap('#verseMark')
       await p.locator('#verseStatus:not([aria-busy])').filter({hasText:/^(已保存|未保存)/}).waitFor()
       await tap('#close')
       await tap('#home')
       await tap('#openVerses')
       assert.equal(await active(),'diagram')
     }
     await select('source')
     assert.equal(await p.locator('#verseCards .witness[open]').count(),2)
     assert.deepEqual(await p.locator('#verseCards a').evaluateAll(links=>links.map(l=>l.href)),pair.lines.map(l=>readingLink(l.reading)))
     await select('text')
     assert(await p.isHidden('#verseGuide'))
     assert.deepEqual(await p.locator('#verseCards blockquote').allTextContents(),pair.lines.map(l=>l.reading.line))
   }
   await tap('#close')
 }
},{viewport:{width:320,height:640}})
