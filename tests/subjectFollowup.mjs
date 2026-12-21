import {preview} from './preview.mjs'
import assert from 'node:assert/strict'

await preview(async({p,tap,ask,shot})=>{
 const out=p.locator('#pocketAnswer')
 const choices=out.locator('.lessonChoices button')
 const read=async q=>{await ask(q);return out.innerText()}
 const pair='右侧列缺和太渊有什么关系'
 const reply=async(first,next)=>{
   await tap('#pocketClear')
   await ask(first)
   return read(next)
 }
 await p.evaluate(()=>location.hash='#scene/1/route/ST/ST3/L')
 await p.waitForFunction(()=>document.querySelector('#content')?.textContent.includes('ST3'))
 await tap('#openPocket')
 for(const q of ['它和肺经有什么关系','它属于哪条经','它是什么穴位','用25秒讲解它','当前画面是什么']){
   const text=await reply('右侧中府属于哪条经',q)
   if(q==='当前画面是什么')assert.match(text,/左侧巨髎/)
   else{
     assert.match(text,/中府/)
     assert.doesNotMatch(text,/巨髎|胃经/)
     if(q.startsWith('用')){
       assert.match(await out.locator('.planCard').innerText(),/右侧中府.*25 秒/s)
       await shot('followup-named-lesson')
     }
   }
   assert((await p.textContent('#content')).includes('ST3'))
 }
 for(const first of [pair,'右侧太渊和列缺有什么关系','讲解右侧列缺和太渊的关系']){
   await reply(first,'它和肺经有什么关系')
   const reverse=first.includes('太渊和列缺')
   assert.deepEqual(await choices.allTextContents(),reverse?['右侧太渊','右侧列缺']:['右侧列缺','右侧太渊'])
   await shot(reverse?'followup-reverse':'followup-points')
   await choices.nth(1).tap()
   assert.match(await out.innerText(),reverse?/列缺 · 归属/:/太渊 · 归属/)
   await ask('用25秒讲解它')
   assert.match(await out.locator('.planCard').innerText(),reverse?/定位右侧列缺/:/定位右侧太渊/)
 }
 assert.match(await reply(pair,'后者和肺经有什么关系'),/太渊 · 归属/)
 assert.match(await reply(pair,'用25秒讲解后者和肺经的关系'),/右侧太渊.*G80.*25 秒/s)
 assert.match(await reply('看看右侧中府','它属于哪条经'),/右侧中府.*属于手太阴肺经/)
 await reply('看看右侧列缺','它属于哪条经脉')
 await ask('它和肺有什么关系')
 assert.deepEqual(await choices.allTextContents(),['右侧列缺','右侧手太阴肺经'])
},{viewport:{width:390,height:700}})
