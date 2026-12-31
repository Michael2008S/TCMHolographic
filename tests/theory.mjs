import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
for(const phone of [true,false])await preview(async({p,tap,shot,wait})=>{
 const stage=expected=>p.waitForFunction(label=>document.querySelector('#symbolText')?.textContent===label,expected)
 await p.emulateMedia({reducedMotion:'reduce'})
 await tap('#journeys');await tap('[data-journey=illustrate]')
 await stage('肝木 生 心火')
 assert.equal(await p.innerText('#symbolPlay'),'播放')
 assert.match(await p.innerText('#symbolText'),/肝木 生 心火/)
 await shot('cycleAll'+Number(phone))
 for(const label of ['心火 生 脾土','脾土 生 肺金','肺金 生 肾水','肾水 生 肝木','肝木 克 脾土']){
   await tap('#symbolStep')
   await stage(label)
   assert.equal(await p.innerText('#symbolPlay'),'播放')
 }
 assert.match(await p.innerText('#symbolText'),/肝木 克 脾土/)
 await tap('#symbolPlay');await wait(400)
 const head=await p.screenshot()
 await wait(560)
 assert(!head.equals(await p.screenshot()))
 await tap('#symbolPlay')
 await tap('#symbolKey');assert.match(await p.innerText('#detail'),/艺术|创作/)
 await tap('#close')
 for(const style of ['duality','vitality','generate','restrain']){
   await tap('#layerBtn')
   await p.selectOption('#symbolLayer',style)
   await tap('#layerBtn');await wait(170)
   await shot(style+Number(phone))
 }
 await tap('#hideSymbol')
 await p.waitForSelector('#symbolBar',{state:'hidden'})
 await tap('#pins [data-region=chest]')
 await tap('#layerBtn');await tap('#xraySwitch')
 await p.selectOption('#symbolLayer','combined')
 await p.locator('#symbolPower').fill('51')
 await tap('#symbolFit')
 await stage('肝木 生 心火')
 assert.equal(await p.innerText('#symbolText'),'肝木 生 心火')
},{phone})
