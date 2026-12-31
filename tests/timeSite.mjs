import assert from 'node:assert/strict'
import {once} from 'node:events'
import {serve} from '../tools/pwa-server.mjs'
import {preview} from './preview.mjs'

const server=process.argv[2]?null:serve(new URL('../release/pwa/',import.meta.url),0)
if(server)await once(server,'listening')
const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
try{
 await preview(async({p,tap,wait,shot})=>{
   const outside=[]
   p.on('request',req=>{
     if(/^https?:/.test(req.url())&&new URL(req.url()).origin!==new URL(url).origin)outside.push(req.url())
   })
   await p.waitForFunction(()=>document.querySelector('#cacheState')?.textContent.includes('离线就绪'),null,{timeout:160000})
   await tap('#inkToggle')
   await p.context().setOffline(true)
   assert((await p.reload()).fromServiceWorker())
   await p.waitForSelector('#loading',{state:'hidden'})
   assert.equal(await p.getAttribute('#inkToggle','aria-pressed'),'true')
   // Opening the first lesson requests its cross-links and all later
   // lessons in one import. The home screen should never execute it.
   const modules=()=>p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.initiatorType==='script'&&/seminar-/.test(r.name)).map(r=>r.workerStart))
   assert.deepEqual(await modules(),[])
   await tap('#openStudyAtlas')
   const atlas=p.locator('#timeAtlas')
   const choose=atlas.locator('#studyChoose')
   assert.equal(await choose.inputValue(),'13')
   await atlas.locator('#studyQuiz button').first().click()
   const feedback=await atlas.locator('#studyFeedback').innerText()
   assert.match(feedback,/答对了|再想一步/)
   await atlas.getByRole('button',{name:/读肺的七组材料/}).click()
   assert.equal(await choose.inputValue(),'72')
   const first=await modules()
   assert.equal(first.length,1)
   assert(first[0]>0)
   await atlas.locator('[data-study="back"]').click()
   assert.equal(await choose.inputValue(),'13')
   assert.equal(await atlas.locator('#studyFeedback').innerText(),feedback)
   await atlas.locator('#studyChoose').selectOption('25')
   await atlas.locator('#studyHeading').getByText(/曲泉 · 按本经/).waitFor()
   const scripts=await modules()
   assert.equal(scripts.length,1)
   assert(scripts[0]>0)
   assert.deepEqual(scripts,first)
   // The cached seminar chunk also provides the outline reader offline.
   await atlas.locator('[data-mode="0"]').click()
   await atlas.locator('#sixEntries [data-six-outline]').click()
   await atlas.locator('#olName1').click()
   await atlas.locator('#olTab2').click()
   await atlas.locator('#olExtra').click()
   assert.match(await atlas.locator('#olAdded').innerText(),/心烦/)
   await atlas.locator('#olBack').click()
   assert.deepEqual(await modules(),first)
   await atlas.locator('#leave').click()
   const find=async name=>{
     await tap('#findAtlas');await p.fill('#findInput',name);await tap('#findOption0')
     await wait(800);await p.waitForSelector('#meshStatus',{state:'hidden'})
   }
   await find('子时')
   assert((await p.innerText('#hourPlain')).length>6)
   await tap('#compareTime')
   assert(await p.isVisible('#dualColumns .modern'))
   await tap('#goCompare');await tap('#traceVerse');await tap('#returnHour')
   await find('寒露')
   assert.equal(await p.innerText('#headline'),'足内肌')
   await tap('#visitTour');await tap('[data-stop-time="1"]')
   await wait(980)
   assert.equal(await p.innerText('#headline'),'气道与双肺')
   await shot('offline-autumn')
   await find('儿童期')
   await tap('[data-answer-life="1"]')
   assert.match(await p.innerText('.lifeQuiz [role=status]'),/^答对了/)
   await tap('#lifeSwap')
   assert.equal(await p.innerText('#headline'),'前臂肌与长骨')
   await tap('#inkToggle')
   assert.equal(await p.getAttribute('#inkToggle','aria-pressed'),'false')
   assert.deepEqual(outside,[])
 },{url,phone:true})
}finally{server?.close()}
