import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {motionKeys,motionLesson} from '../src/motionLesson.js'
import {bridgeLesson} from '../src/bridgeLesson.js'

await preview(async({p,tap,shot})=>{
 const search=async q=>{
   await tap('#findAtlas')
   await p.fill('#findInput',q)
 }
 for(const lang of ['zh-CN','zh-Hant','en']){
   if(lang!=='zh-CN'){await tap('#localeSwitch');await tap('[data-locale='+lang+']')}
   for(const id of motionKeys){
     const lesson=motionLesson(id,lang)
     await search(lesson.title)
     await p.press('#findInput','Enter')
     await p.waitForSelector('#courseRoom #atlas')
     assert.equal(await p.innerText('#courseTitle'),lesson.title)
     assert.equal(await p.innerText('#coursePart'),lesson.steps[0].part)
     await tap('#courseExit')
   }
   for(const reverse of [false,true]){
     const side=reverse?'L':'R'
     const lesson=bridgeLesson(side,lang,reverse)
     await search(lesson.title)
     await p.press('#findInput','Enter')
     assert(await p.isVisible('#finder'))
     assert.equal(await p.locator('#findList [aria-selected=true]').count(),0)
     await tap('#findOption'+(reverse?0:1))
     await p.waitForSelector('#courseRoom #atlas')
     assert.equal(await p.innerText('#courseTitle'),lesson.title)
     assert.equal(await p.innerText('#coursePart'),lesson.steps[0].part)
     await tap('#courseExit')
   }
 }
 await search('手腕为什么有两条线')
 await p.press('#findInput','Enter')
 await p.waitForSelector('#glossText')
 assert.equal(await p.getAttribute('[data-gloss="3"]','aria-pressed'),'true')
 await tap('#close')
 await search('这两句原文写了“列缺”吗？')
 await tap('#findOption1')
 await p.waitForSelector('#lookQuestion')
 assert.equal(await p.inputValue('#courseSelect'),'1')
 assert.equal(await p.textContent('#lookReply'),'')
 await tap('#courseExit')
 const longTitle=bridgeLesson('R','en')
 const query='Right side: '+longTitle.title
 await search(query)
 assert.equal(await p.inputValue('#findInput'),query)
 assert.equal(await p.locator('#findList [data-kind=course]').count(),1)
 await p.press('#findInput','Enter')
 await p.waitForSelector('#courseRoom #atlas')
 assert.equal(await p.innerText('#coursePart'),longTitle.steps[0].part)
 await tap('#courseExit')
 await search('表里')
 assert.equal(await p.locator('#findList [data-kind=network]').count(),6)
 for(const width of [320,390,535,560,360]){
   await p.setViewportSize({width,height:720})
   assert(await p.locator('#findTabs').evaluate(tabs=>tabs.scrollWidth<=tabs.clientWidth+1&&
     [...tabs.children].every(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1)),String(width))
 }
 assert.match(await p.innerText('.findFoot'),/Searches are never saved/)
 await shot('find-traditional-pairs')
 await p.setViewportSize({width:320,height:275})
 await p.waitForSelector('#finder.compact')
 await tap('#findTabs [data-section="知识"]')
 assert.equal(await p.locator('#findList [data-kind=network]').count(),6)
 assert.equal(await p.locator('#findList [data-kind=course]').count(),0)
 await p.setViewportSize({width:360,height:720})
 await tap('#closeFinder')
 await search(bridgeLesson('L','en').title)
 await p.press('#findInput','ArrowDown')
 await p.press('#findInput','ArrowDown')
 await p.press('#findInput','Enter')
 await p.waitForSelector('#courseRoom #atlas')
 assert.equal(await p.innerText('#coursePart'),bridgeLesson('R','en').steps[0].part)
 await tap('#courseExit')
 await search('腕后两句')
 await tap('#findOption0')
 assert.equal(await p.inputValue('#verseSet'),'0')
},{viewport:{width:360,height:720}})
