import {preview} from './preview.mjs'
import {terms} from '../src/solarTerms.js'
import assert from 'node:assert/strict'

await preview(async({p,tap,ask,wait,shot})=>{
 const key='guanluo.library.v1.visits'
 const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 const restart=async()=>{
   await p.reload({timeout:95000})
   await p.waitForSelector('#loading',{state:'hidden'})
   await p.waitForSelector('#resumeVisit')
 }
 const map=async()=>{
   if(await p.isVisible('#myAtlas'))await tap('#myAtlas')
   else {await tap('#journeys');await tap('[data-journey=trail]')}
   await p.waitForSelector('#mySkyCanvas')
 }
 const askPlan=async name=>{
   await tap(await p.isVisible('#startAsk')?'#startAsk':'#openPocket')
   await ask('用一分钟讲解'+name)
   await tap('#playPlan')
   await p.locator('#projectSeek').fill('372')
   await wait(810)
 }
 p.on('dialog',d=>d.accept())
 for(const [i,{name}] of terms.entries()){
   await askPlan(name)
   if(!i)assert.equal(await saved(),null)
   await tap('#saveScene')
   await tap('#saveScene')
   const value=await saved()
   assert.equal(value.saved.length,i+1,name)
   assert.equal(value.recent.length,0)
   assert.equal(value.saved[0].scene.plan.steps[0].id,'term.'+i+'.0')
   await restart()
   assert((await p.innerText('#resumeVisit')).includes(name))
   await map()
   assert.equal(await p.innerText('#topicTotal'),i+1+' / 60',name)
   assert.equal(await p.locator('[data-atlas^="topic:term/"][data-seen=true]').count(),i+1)
   await tap('[data-series=term]')
   const item=p.locator('[data-atlas="topic:term/'+i+'/0"]')
   assert.match(await item.innerText(),/已看/)
   if(name==='秋分'||i===23){
     await item.scrollIntoViewIfNeeded()
     await shot('progress-term-'+i)
   }
   await tap('#atlasResume')
   assert((await p.innerText('#projectTitle')).includes(name))
   assert.equal(await p.inputValue('#projectSeek'),'372')
   await tap('#projectStop')
   console.log(name,i+1,'/ 24')
 }
 await tap('#saved');await tap('#clearVisits');await tap('#close')
 assert.equal(await saved(),null)
 await askPlan('右手食指远节指骨')
 await tap('#saveScene')
 await restart()
 await map()
 assert.equal(await p.innerText('#topicTotal'),'0 / 60')
 assert.equal(await p.innerText('[data-count=areas]'),'1 / 5')
 assert.equal(await p.getAttribute('[data-atlas="area:hand"]','data-seen'),'true')
 assert.equal(await p.evaluate(()=>localStorage.getItem('guanluo.library.v1.track')),null)
 await tap('#atlasResume')
 assert.match(await p.innerText('#projectTitle'),/右食指远节指骨/)
})
