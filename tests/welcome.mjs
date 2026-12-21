import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

for(const phone of [true,false])await preview(async({p,tap,wait,shot,ask})=>{
 const sizes=phone?[[320,568],[375,620],[360,640],[568,320],[390,664],[768,1024]]:[[1440,900],[1160,695],[900,618]]
 const visible=async selectors=>{
   const problems=await p.evaluate(s=>s.filter(key=>{
     const el=document.querySelector(key),r=el.getBoundingClientRect()
     return r.height<40||r.bottom>innerHeight||r.left<0||r.right>innerWidth||
       !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
   }),selectors)
   assert.deepEqual(problems,[],JSON.stringify([p.viewportSize(),problems]))
 }
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('#info').scrollTop=0;document.querySelector('aside').scrollTop=0})
   await wait(300)
   await shot('welcome-'+width)
   await visible(['#regionList summary','#beginWalk','#startAsk'])
   if(phone&&width<height){
     await visible(['#openVerses','#openObservation','#openRings','#openWeek'])
     assert(await p.isVisible('.welcome h2'))
     const hiddenPins=await p.locator('#pins button').evaluateAll(list=>list.filter(b=>{
       const r=b.getBoundingClientRect()
       return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
     }).map(b=>b.dataset.region))
     assert.deepEqual(hiddenPins,[],String(width))
   }
   await tap('#regionList summary')
   await wait(100)
   assert(await p.isVisible('#regionList[open] [data-region=foot]'))
   if(width<1160)await visible(['#regionList summary','#startAsk'])
   if([568,390].includes(width))await shot('welcome-open-'+width)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.keyboard.press('Escape')
   assert.equal(await p.locator('#regionList').evaluate(d=>d.open),false)
   if(width>=1160){
     await tap('[data-mode=expert]')
     await visible(['#expertTopics button','#terms','#beginWalk','#pulse','#tools button'])
     await tap('[data-mode=public]')
   }
 }
 await tap('#regionList summary')
 await tap('#regionList [data-region=hand]')
 await p.waitForSelector('.atlasTabs')
 await tap('#home')
 await tap('#startAsk')
 await ask('中府属于哪条经')
 await p.waitForSelector('#pocketAnswer .pocketReply')
 assert.match(await p.innerText('#pocketAnswer'),/肺经/)
 await tap('#pocketClose')
 await tap('#terms')
 assert.equal(await p.locator('#glossary dt').count(),6)
 await tap('#glossary [data-topic=anatomy]')
 await p.waitForSelector('.atlasTabs')
 await tap('#home')
 await tap('.homeChoices [data-mode=expert]')
 await p.reload({timeout:70000})
 await p.waitForSelector('#expertTopics')
 assert.equal(await p.getAttribute('[data-mode=expert]','aria-pressed'),'true')
 await tap('#expertTopics [data-topic=graph]')
 await p.waitForSelector('#graphMap:not([hidden])')
 await tap('#home')
 await tap('[data-mode=public]')
 assert(await p.isHidden('#expertTopics'))
 await tap('#beginWalk')
 await p.waitForSelector('#walkPanel')
 await tap('#walkExit')
 assert.equal(await p.evaluate(()=>window.recordings),0)
},{phone,init:()=>{
 window.recordings=0
 if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.recordings++;throw Error('Unexpected microphone')}
}})
