import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
await preview(async({p,tap,wait,shot})=>{
 const original='#scene/1/study/pulmonary/L/19/1~hold.inhale'
 const target='#scene/1/study/cage/L/31/1~hold.inhale'
 const link=async()=>new URL(await p.inputValue('#sceneURL')).hash
 const share=async()=>{
   if(await p.isVisible('#shareScene'))await tap('#shareScene')
   else{await tap('#layerBtn');await tap('#shareLayer')}
 }
 await p.evaluate(hash=>location.hash=hash,original)
 await wait(900)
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
 assert.match(await p.innerText('#shareChanges'),/省略/)
 await shot('diaphragm-peer')
 await tap('#switchPeer')
 await tap('#shareCreator')
 await tap('#workStart')
 assert.equal(await p.evaluate(()=>localStorage.getItem('guanluo.creator.v1')),null)
 await tap('#workSave')
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.creator.v1')))
 assert.equal(saved.data.scenes[0].key,'frame:cage.31.inhale.solo')
},{viewport:{width:350,height:650}})
