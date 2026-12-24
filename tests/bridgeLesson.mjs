import {preview} from './preview.mjs'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {describeShare} from '../src/shareLink.js'
import assert from 'node:assert/strict'
for(const [phone,lang] of [[true,'zh-CN'],[false,'en'],[true,'zh-Hant']])await preview(async({p,tap,shot,wait})=>{
 const network=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 await p.emulateMedia({reducedMotion:'reduce'})
 if(lang!=='zh-CN'){
   await tap('#localeSwitch')
   await tap('[data-locale='+lang+']')
 }
 const enter=async()=>{
   await p.waitForSelector('#courseRoom #atlas')
   await p.waitForSelector('#meshStatus',{state:'hidden'})
   assert(await p.isHidden('#courseSlider'))
 }
 const step=async(s,i,reverse=false)=>{
   await p.waitForSelector('#meshStatus',{state:'hidden'})
   await wait(720)
   assert.equal(await p.innerText('#courseText'),s.text)
   assert.equal(await p.innerText('#coursePart'),s.part)
   assert.equal(await p.inputValue('#courseSelect'),String(i))
   assert.equal(await p.innerText('#courseTime'),s.label)
   if(s.quote)assert.equal(await p.innerText('#courseQuote'),s.quote)
   if(s.scene.kind==='route')assert.equal(await p.inputValue('#routePicker'),s.scene.id)
   const size=await p.evaluate(()=>['coursePage','coursePanel','courseRoom'].map(id=>{
     const el=document.getElementById(id)
     return [el.clientWidth,el.scrollWidth]
   }))
   assert(size.every(([a,b])=>a+1>=b),JSON.stringify(size))
   if(lang==='zh-CN'||!phone&&!i)await shot('bridge-'+lang+(reverse?'-reverse':'')+'-'+i)
   await tap('#courseRefs summary')
   assert.deepEqual(await p.locator('#courseRefs strong').allTextContents(),s.arrows)
   assert.equal(await p.locator('#courseRefs a').count(),s.sources.length)
 }
 await tap('#firstCourse')
 assert.ok(await p.locator('#firstWrist').evaluate(e=>e.open))
 await tap('#firstWrist button:text-is("G31")')
 assert.match(await p.innerText('#firstWrist [role=status]'),/G31/)
 assert.equal(await p.inputValue('#verseSet'),'0')
 assert.equal(await p.locator('#firstWrist [data-retell]').count(),3)
 await p.locator('#firstWrist [data-retell="digits"]').evaluate(b=>{
   b.parentElement.open=true;b.parentElement.parentElement.open=true
   b.parentElement.querySelector('button').click()
 })
 assert.ok((await p.innerText('#firstWrist [data-courses] [aria-live] >> nth=1')).length>0)
 await p.locator('#firstWrist').evaluate(e=>e.open=false)
 await tap('[data-verse-mode=source]')
 const before=await p.evaluate(()=>JSON.stringify(localStorage))
 const lesson=bridgeLesson('R',lang)
 if(phone){await tap('#firstWrist summary');await tap('#learnWrist')}
 else await tap('[data-bridge=R]')
 await enter()
 await tap('#coursePlay')
 await wait(250)
 await tap('#coursePlay')
 assert.equal(await p.inputValue('#courseSelect'),'0')
 assert.equal(await p.innerText('#courseTitle'),lesson.title)
 assert.equal(await p.innerText('#courseLimit'),lesson.limit)
 for(const [i,s] of lesson.steps.entries()){
   if(i)await tap('#courseNext')
   await step(s,i)
 }
 await tap('#courseFit')
 await tap('#coursePrev')
 await tap('#courseExit')
 await p.waitForSelector('#verseSet')
 assert.equal(await p.inputValue('#verseSet'),'0')
 assert.equal(await p.locator('#verseShelf .witness[open]').count(),2)
 assert.equal(await p.getAttribute('[data-verse-mode=source]','aria-pressed'),'true')
 assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),before)
 await tap('#close')
 const {hash}=describeShare({kind:'network',root:'LU7',end:'LI',side:'L',mode:'2d'})
 await p.evaluate(h=>location.hash=h,hash)
 await tap('#netReading summary')
 await p.selectOption('#netReading select',lang)
 await tap('#netReverse')
 await tap('#netBridge')
 await enter()
 assert.equal(await p.innerText('#courseTitle'),bridgeLesson('L',lang,true).title)
 await step(bridgeLesson('L',lang,true).steps[0],0,true)
 await p.selectOption('#courseSelect','5')
 await step(bridgeLesson('L',lang,true).steps.at(-1),5,true)
 await p.keyboard.press('Escape')
 await p.waitForSelector('#netBridge')
 await tap('#netReading summary')
 assert.equal(await p.inputValue('#netReading select'),lang)
 assert.match(await p.innerText('#netReading'),/G30.*G31.*G29.*G78/s)
 await tap('#netClose')
 assert.deepEqual(network,[])
},{phone,viewport:phone?{width:320,height:625}:{width:1340,height:824}})

// Returning from the model leaves the atlas active. Start this journey on its own home page.
await preview(async({p,tap,shot})=>{
   await p.emulateMedia({reducedMotion:'reduce'})
   await tap('#firstCourse')
   await tap('#firstWrist [data-courses] > summary')
   await tap('#firstWrist [data-courses] > details:first-of-type > summary')
   await tap('#firstWrist [data-courses] > details:first-of-type [data-study-stages] button:first-of-type')
   await tap('#markPause')
   await p.waitForFunction(()=>{
     const e=document.querySelector('#workSequence [data-study-stages] blockquote')
     if(!e||!e.textContent.includes('循魚際'))return false
     const rect=e.getBoundingClientRect()
     return rect.top>=0&&rect.bottom<=innerHeight&&document.activeElement===e.previousElementSibling
   })
   await shot('bridge-return-narrow')
   await tap('#close')
},{phone:true,viewport:{width:320,height:625}})
