import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
for(const width of [390,320])await preview(async({p,tap,wait,shot})=>{
 const open=async hash=>{
   await p.evaluate(h=>location.hash=h,hash)
   await p.waitForSelector('#studyLabel')
   await wait(590)
 }
 const share=async()=>{
   if(await p.isVisible('#shareScene'))await tap('#shareScene')
   else{await tap('#layerBtn');await tap('#shareLayer')}
   return new URL(await p.inputValue('#sceneURL')).hash
 }
 const hit=()=>p.locator('#studyCompareBar button').evaluateAll(bs=>bs.every(b=>{
   const r=b.getBoundingClientRect()
   return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>=43&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
 }))
 const stem='#scene/1/study/cage/L/0/0~hold.'
 await open(stem+'inhale')
 assert.equal(await share(),stem+'inhale')
 await tap('#compareStudy')
 assert.match(await p.innerText('#compareTitle'),/胸骨柄 · 吸气末/)
 await tap('#compareSources summary')
 assert.match(await p.innerText('#compareSources'),/FMA7486/)
 assert((await p.locator('#compareSources a').count())>=2)
 await wait(320)
 await shot('study-evidence-'+width)
 await tap('#compareOptions [data-view="1"]')
 await wait(550)
 assert(await hit())
 assert.match(await p.innerText('#compareBack'),/2 \/ 2.*呼气末/)
 assert.equal(await share(),stem+'exhale')
 await tap('#closeShare')
 await tap('#comparePrev')
 assert.equal(await share(),stem+'inhale')
 await tap('#closeShare');await tap('#compareNext')
 await wait(400)
 await shot('study-swap-'+width)
 await tap('#compareBack')
 assert.match(await p.innerText('#compareTitle'),/呼气末/)
 await tap('#close')
 const model='#scene/1/study/wrist/R/0/1'
 await open(model)
 assert.equal(await share(),model)
 await tap('#compareStudy');await tap('#compareOptions [data-view="1"]')
 await wait(510)
 assert(await hit())
 assert.match(await p.innerText('#compareBack'),/左手舟骨 · 单看/)
 assert.equal(await share(),model.replace('/R/','/L/'))
 await tap('#closeShare')
 await tap('#compareEnd')
 assert(!await p.isVisible('#studyCompareBar'))
},{viewport:{width,height:width===320?568:720}})
