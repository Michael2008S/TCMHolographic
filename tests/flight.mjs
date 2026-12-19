import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {parseScene} from '../src/shareLink.js'

for(const phone of [true,false])await preview(async({p,tap,shot,wait})=>{
 await tap('#journeys')
 await tap('[data-journey=flight]')
 const seek=async n=>{await p.locator('#flyTime').fill(String(n));await wait(250)}
 await seek(320)
 assert.match(await p.innerText('#flyRead'),/吸气/)
 await shot('flight-in-'+phone)
 await seek(640)
 assert.match(await p.innerText('#flyRead'),/呼气/)
 await shot('flight-out-'+phone)
 await tap('#flyEvidence')
 assert.match(await p.innerText('#flySource'),/截面插值/)
 await tap('#flySource button')
 const options=await p.locator('#flyRoute option').evaluateAll(l=>l.map(o=>o.value))
 assert.equal(options.length,16)
 for(const id of phone?['right','LU','BL','GV']:options){
   await p.selectOption('#flyRoute',id)
   await seek(415)
   assert((await p.innerText('#flyRead strong')).length>1)
 }
 await p.selectOption('#flyRoute','LU')
 await seek(320)
 await shot('flight-route-'+phone)
 await tap('#flyFar')
 await tap('#flySave')
 assert.match(await p.innerText('#flySaved'),/已保存/)
 await tap('#flyShare')
 const hash=new URL(await p.inputValue('#sceneURL')).hash
 assert.equal(parseScene(hash).kind,'flight')
 await tap('#closeShare')
 await tap('#flyExit')
 await p.evaluate(h=>{location.hash=h},hash)
 await p.waitForSelector('#flight[open]')
 assert.equal(await p.getAttribute('#flyToggle','aria-pressed'),'false')
 assert.equal(await p.getAttribute('#flyVoice','aria-pressed'),'false')
 assert.equal(await p.inputValue('#flyTime'),'320')
 await tap('#flyExit')
},{phone})
