import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {checkMotion,comparePixels} from './pixels.mjs'
await preview(async({p,tap,wait,shot})=>{
 const crop={x:559,y:221,width:162,height:112}
 const sample=()=>p.screenshot({scale:'css'})
 const fields=()=>p.evaluate(()=>[document.querySelector('#airPhase').style.cssText,document.querySelector('#heartPhase').style.cssText])
 for(const [btn,n] of [['#airToggle',0],['#beatToggle',1]]){
   await tap(btn);await wait(400)
   const initial=await sample()
   const phases=[await fields()]
   let different=false
   for(let j=0;j<4;j++){
     await wait(270);phases.push(await fields())
     const delta=await comparePixels(p,initial,await sample(),crop)
     if(delta.changed>40&&delta.peak>2)different=true
   }
   assert(different,'胸腔固定画面应保留另一运动')
   assert.equal(new Set(phases.map(x=>x[n])).size,1)
   assert(new Set(phases.map(x=>x[1-n])).size>1)
   await shot('cycle'+n)
   await tap(btn)
 }
 await tap('#airToggle')
 await tap('#beatToggle')
 await wait(600)
 const still=await sample();await wait(600);await checkMotion(p,'独立开关均暂停',crop,still,await sample(),false)
 await tap('#pulse')
 assert.equal(await p.getAttribute('#beatToggle','aria-pressed'),'true')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForSelector('#pulse[aria-pressed=false]')
},{phone:false,viewport:{width:1280,height:800}})
