import assert from 'node:assert/strict'
import {comparePixels} from './pixels.mjs'
import {preview} from './preview.mjs'
await preview(async({p,tap,wait,shot})=>{
 const original='#scene/1/study/pulmonary/L/19/1~hold.inhale'
 const target='#scene/1/study/cage/L/31/1~hold.inhale'
 const link=async()=>new URL(await p.inputValue('#sceneURL')).hash
 const share=async()=>{
   if(await p.isVisible('#shareScene'))await tap('#shareScene')
   else{await tap('#layerBtn');await tap('#shareLayer')}
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 const picture=async hash=>{
   if(hash)await p.evaluate(h=>location.hash=h,hash)
   await p.waitForSelector('#meshStatus',{state:'hidden'})
   await wait(1100)
   return p.locator('#atlas').screenshot()
 }
 const inhale=await picture(original)
 const still=await picture()
 const exhale=await picture(original.replace('inhale','exhale'))
 const reset=await picture(original)
 const delta=await comparePixels(p,inhale,exhale)
 assert(delta.changed>40&&delta.peak>2,JSON.stringify(delta))
 for(const image of [still,reset])assert((await comparePixels(p,inhale,image)).changed<delta.changed*.2)
 await share()
 assert.equal(await link(),original)
 await tap('#switchPeer')
 assert.equal(await link(),target)
 assert.match(await p.innerText('#shareChanges'),/保留当前定格/)
 await tap('#closeShare')
 assert.match(await p.innerText('#airPhase'),/吸气末/)
 assert.equal(await p.getAttribute('#studySolo','aria-pressed'),'true')
 await share()
 await tap('#switchPeer')
 assert.equal(await link(),original)
 assert.match(await p.innerText('#shareChanges'),/保留当前定格/)
 await shot('diaphragm-peer')
 await tap('#switchPeer')
 await tap('#shareCreator')
 await tap('#workSequenceStart')
 assert.equal(await p.evaluate(()=>localStorage.getItem('guanluo.creator.v1')),null)
 await tap('#workSave')
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.creator.v1')))
 assert.deepEqual(saved.data.scenes.map(s=>s.key),['frame:cage.31.inhale.solo','frame:pulmonary.19.inhale.solo'])
 assert.match(await p.innerText('#workCompatibility'),/4\.20/)
},{viewport:{width:350,height:650}})
