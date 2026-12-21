import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {sources} from '../src/graph.js'

await preview(async({p,tap,ask,shot})=>{
 await tap('#startAsk')
 for(const [i,q] of ['右侧列缺与鱼际有什么关系','讲解右侧列缺和鱼际的关系'].entries()){
   await ask(q)
   assert.match(await p.innerText('#pocketAnswer'),/已找到 2 条依据，暂没有整段讲解/)
   assert(!await p.isVisible('#playPlan'))
   const panel=p.locator('#pocketAnswer .pathReview')
   assert.deepEqual(await panel.locator('p').evaluateAll(items=>items.map(p=>p.dataset.evidence)),['G78','G81'])
   assert.deepEqual(await panel.locator('a').evaluateAll(items=>items.map(a=>a.getAttribute('href'))),[sources.STD.url,sources.STD.url])
   if(!i){await panel.scrollIntoViewIfNeeded();await shot('available-evidence')}
   const point=i?'LU10':'LU7'
   await tap('[data-locate="'+point+'"]')
   await tap('#shareScene')
   assert((await p.inputValue('#sceneURL')).endsWith('/route/LU/'+point+'/R'))
   await tap('#closeShare')
   await tap('#openPocket')
 }
 await ask('讲解合谷和列缺的关系')
 await tap('.pathReview button:has-text("查看关系图")')
 await tap('#expandNet')
 assert(!await p.isVisible('#netCard')&&!await p.isVisible('#netCourse'))
 assert.equal(await p.locator('#netList [data-relation]').count(),5)
},{viewport:{width:390,height:664}})

await preview(async({p,tap})=>{
 await tap('#teacherBtn')
 await p.fill('#query','讲解右侧鱼际和列缺的关系')
 await p.press('#query','Enter')
 const review=p.locator('#transcript .pathReview').last()
 assert.deepEqual(await review.locator('[data-evidence]').evaluateAll(items=>items.map(p=>p.dataset.evidence)),['G81','G78'])
 await review.locator('[data-locate=LU10]').click()
 assert.match(await p.textContent('#content'),/右侧/)
},{phone:false})
