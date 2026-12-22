import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {wristGlosses} from '../src/wristGuide.js'

await preview(async({p,tap,shot})=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   if(lang!=='zh-CN'){await tap('#localeSwitch');await tap('[data-locale='+lang+']')}
   await tap('#openVerses')
   await p.selectOption('#verseSet','0')
   await tap('#wristGuide summary')
   const rows=wristGlosses(lang)
   for(const [i,g] of rows.entries()){
     await tap('[data-gloss="'+i+'"]')
     const selected=p.locator('#wristGuide [data-gloss][aria-pressed=true]')
     assert.equal(await selected.count(),1)
     assert.equal(await selected.getAttribute('data-gloss'),String(i))
     assert.equal(await selected.getAttribute('aria-controls'),'glossText')
     assert.equal(await selected.evaluate(b=>getComputedStyle(b).transitionDuration),'0s')
     assert.equal(await p.innerText('#wristGuide h4'),g.question)
     assert.equal(await p.getAttribute('#wristGuide a','href'),g.source.url)
     assert(await p.locator('#dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
     if(g.reading){
       assert.equal(await p.textContent('#wristGuide blockquote'),g.reading.line)
       assert.equal(await p.textContent('#wristGuide mark'),g.term)
       if(i===2)await shot('wrist-words-'+lang)
       if(lang==='zh-CN'&&[0,1,6].includes(i)){
         await tap('[data-gloss-open]')
         assert.equal(await p.innerText('#reading h3'),g.reading.line)
         if(i===6)assert(await p.isHidden('#readingPath'))
         await tap('#returnPair')
         assert.equal(await p.getAttribute('[data-gloss="'+i+'"]','aria-pressed'),'true')
         assert(await p.isVisible('#wristGuide section'))
       }
     }else{
       assert.equal(await p.locator('#wristGuide blockquote').count(),0)
       if(lang==='zh-CN'){
         await tap('[data-gloss-side=R]')
         assert.equal(await p.inputValue('#courseSelect'),String(g.step))
         await tap('#courseRefs summary')
         assert((await p.innerText('#courseRefs')).includes(g.source.label))
         await tap('#courseExit')
         assert.equal(await p.getAttribute('[data-gloss="'+i+'"]','aria-pressed'),'true')
       }
     }
   }
   await p.focus('#wristGuide [data-gloss="6"]')
   for(const [key,i] of [['ArrowRight',0],['ArrowLeft',6],['Home',0],['ArrowRight',1],['End',6]]){
     await p.keyboard.press(key)
     assert.equal(await p.getAttribute('#wristGuide button:focus[aria-pressed=true]','data-gloss'),String(i))
     assert.equal(await p.innerText('#glossText h4'),rows[i].question)
   }
   await p.selectOption('#verseSet','1')
   assert.equal(await p.locator('#wristGuide').count(),0)
   await tap('#close')
   await tap('#home')
 }
},{viewport:{width:320,height:655}})
