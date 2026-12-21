import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {studyView} from '../src/studyViews.js'
import {frameFor} from '../src/teachingFrames.js'

// A viewing link has no authored phase. Switching to it from a paused
// respiratory or valve frame must not promote a resting clock to a hold.
for(const motion of ['reduce','no-preference'])await preview(async({p,tap})=>{
 await p.emulateMedia({reducedMotion:motion})
 async function go(hash){
   await p.evaluate(h=>new Promise(resolve=>{
     window.addEventListener('hashchange',()=>resolve(),{once:true})
     location.hash=h
   }),hash)
   await p.waitForSelector('#studyLabel')
 }
 async function share(hash){
   await tap('#shareScene')
   assert.equal(await p.inputValue('#exactScene'),hash)
   await tap('#closeShare')
 }
 for(const [from,to,id] of [
   ['pulmonary/L/13/0','cage/L/8/0','exhale'],
   ['cage/L/0/0','pulmonary/L/25/0','inhale'],
   ['cardiac/L/4/1','cardiac/L/5/1','eject']
 ]){
   const start='#scene/1/study/'+from+'~hold.'+id
   const hash='#scene/1/study/'+to
   const view=studyView(hash)
   const phase=frameFor(view.scene,id)
   await go(start)
   await share(start)
   await go(hash)
   await share(hash)
   await tap('#shareScene');await tap('#compareStudy')
   assert.equal(await p.innerText('#compareTitle'),view.label)
   await tap('#compareEdit');await tap('#deckPlay')
   await share(hash)
   await tap('#compareNext')
   await share(view.comparisons[0].hash)
   await tap('#comparePrev')
   await tap('#compareEnd')
   await tap((phase.group==='air'?'[data-respire="':'[data-valve-time="')+phase.time+'"]')
   await share(hash+'~hold.'+id)
 }
},{viewport:{width:390,height:736}})
