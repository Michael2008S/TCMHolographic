import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {stages} from '../src/lifeStages.js'

for(const phone of [true,false])await preview(async({p,tap,shot,wait})=>{
 await tap('#journeys');await tap('[data-journey=seasons]');await tap('[data-tour="2"]')
 await tap('#timeMenu');await tap('[data-journey=life]')
 assert.equal(await p.locator('[data-life]').count(),6)
 assert.equal(await p.locator('#lifePage input').count(),0)
 assert.match(await p.innerText('#lifePage'),/成人参考模型/)
 assert(await p.locator('#detail').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
 await shot('life-list-'+Number(phone))
 await tap('[data-life="0"]')
 assert(!await p.isVisible('#seasonSky'))
 if(phone){
   // Make the sheet move before the browser could synthesize a mouse click
   // at the previous handle position. Nothing behind the handle should fire.
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.evaluate(()=>{
     window.straySheetClicks=[]
     window.checkSheetClick=e=>{
       if(!e.target.closest('#sheetGrip'))window.straySheetClicks.push(e.target.id||e.target.tagName)
     }
     document.addEventListener('click',window.checkSheetClick,true)
   })
   const level=async expected=>{
     assert.equal(await p.getAttribute('aside','data-level'),String(expected))
     assert(!await p.isVisible('#dialog'))
   }
   for(const expected of [2,1]){
     await tap('#sheetGrip')
     await level(expected)
   }
   await p.focus('#sheetGrip')
   await p.keyboard.press('Enter')
   await level(2)
   await p.keyboard.press('Space')
   await level(1)
   assert.deepEqual(await p.evaluate(()=>{
     document.removeEventListener('click',window.checkSheetClick,true)
     return window.straySheetClicks
   }),[])
   await p.emulateMedia({reducedMotion:'no-preference'})
 }
 const checked=()=>p.locator('[data-organ][aria-pressed=true]').evaluateAll(bs=>bs.map(b=>b.dataset.organ).sort())
 const score='.lifeQuiz [role=status]'
 for(const [i,s] of stages.entries()){
   assert.equal(await p.getAttribute('#timeExhibit','data-topic'),'life')
   assert.equal(await p.getAttribute('#timeExhibit','data-season'),null)
   assert.match(await p.innerText('#eyebrow'),/成人模型参照/)
   assert.equal(await p.innerText('#headline'),s.title)
   assert.deepEqual(await checked(),[...s.ids].sort())
   assert.equal(await p.innerText('.lifeText'),s.text)
   assert.equal(await p.getAttribute('#timeExhibit details a','href'),s.source[1])
   assert.equal(await p.textContent(score),'')
   assert(await p.locator('#timeExhibit').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   if(i===0||i===4){await wait(920);await shot('life-'+i+'-'+Number(phone))}
   if(phone)await tap('#sheetGrip')
   await tap(`[data-answer-life="${1-s.answer}"]`)
   assert.equal(await p.innerText(score),'再想一想。'+s.reason)
   await tap(`[data-answer-life="${s.answer}"]`)
   assert.equal(await p.innerText(score),'答对了。'+s.reason)
   if(i===1)await shot('life-quiz-'+Number(phone))
   await tap('#lifeSwap')
   assert.equal(await p.innerText('#headline'),s.other.title)
   assert.deepEqual(await checked(),[...s.other.ids].sort())
   assert.equal(await p.innerText(score),'答对了。'+s.reason)
   await tap('#lifeSwap')
   assert.deepEqual(await checked(),[...s.ids].sort())
   await tap('[data-step-time="1"]')
 }
 assert.match(await p.innerText('#timeExhibit h3'),/婴儿期/)
 await tap('[data-step-time="-1"]')
 assert.match(await p.innerText('#timeExhibit h3'),/老年期/)
 await tap('#findAtlas');await p.fill('#findInput','青少年');await tap('#findOption0')
 assert.match(await p.innerText('#timeExhibit h3'),/青春期/)
 await tap('#home')
 assert(!await p.isVisible('#timeExhibit'))
},{phone,viewport:phone?{width:320,height:640}:undefined})
