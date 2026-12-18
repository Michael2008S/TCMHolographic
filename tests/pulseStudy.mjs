import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {comparePixels,checkMotion} from './pixels.mjs'
import {profileKey} from '../src/renderQuality.js'

await preview(async({p,tap,shot,wait})=>{
 await tap('#layerBtn');await p.selectOption('#renderMode','high');await tap('#layerBtn')
 assert.equal(await p.evaluate(key=>localStorage.getItem(key),profileKey),'high')
 const goto=async id=>{
   await tap('#rhythmFocus')
   assert.match(await p.innerText('#rhythmGuide'),/传统意象/)
   await tap('[data-rhythm='+id+']')
   await wait(900)
   assert.equal(await p.innerText('#headline'),({chest:'心肺与胸廓',air:'气道与膈肌',pulse:'心脏与动脉'})[id])
   await shot('pulse-'+id)
 }
 await goto('chest')
 assert.equal(await p.getAttribute('[data-organ=ribs]','aria-pressed'),'true')
 await goto('air')
 await goto('pulse')
 assert.equal(await p.getAttribute('[data-organ=armFlow]','aria-pressed'),'true')
 const area={x:235,y:190,width:445,height:395}
 const sample=()=>p.screenshot({scale:'css'})
 const study=async (name,disable)=>{
   await p.fill('#query','查看'+name);await p.press('#query','Enter')
   await p.waitForSelector('#opacity')
   await p.locator('#opacity').fill('100')
   if(await p.getAttribute(disable,'aria-pressed')==='true')await tap(disable)
   await wait(900)
   assert.equal(await p.innerText('#headline'),name)
   assert.equal(await p.locator('[data-organ][aria-pressed=true]').count(),1)
   const start=await sample()
   let best={changed:0}
   for(let i=0;i<7;i++){
     await wait(190)
     const delta=await comparePixels(p,start,await sample(),area)
     if(delta.changed>best.changed)best=delta
     if(best.changed>260&&best.peak>36)break
   }
   console.log('透明体表 · 仅显示'+name,best)
   assert(best.changed>130&&best.peak>24)
   await shot('band-'+disable.slice(1))
   await tap('#pulse')
   await wait(350)
   const still=await sample()
   await wait(470)
   await checkMotion(p,name+'亮带暂停',area,still,await sample(),false)
   await tap(disable);await tap('#pulse')
 }
 await study('大动脉','#airToggle')
 await study('气道','#beatToggle')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForSelector('#pulse[aria-pressed=false]')
 await goto('chest')
 assert.equal(await p.getAttribute('#pulse','aria-pressed'),'false')
},{phone:false,viewport:{width:1280,height:800}})

await preview(async({p,tap,wait,shot})=>{
 for(const [width,height] of [[320,568],[375,680],[390,664],[568,320],[667,375],[844,390]]){
   await p.setViewportSize({width,height})
   await wait(350)
   assert.deepEqual(await p.evaluate(()=>['rhythmFocus','beatToggle','airToggle','layerBtn','pulse','shareScene'].filter(id=>{
     const element=document.getElementById(id),b=element.getBoundingClientRect()
     return (id!=='shareScene'||b.width>0)&&(!b.width||!element.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
   })),[],String(width))
   await tap('#rhythmFocus');await tap('#rhythmClose')
   if(width===320||width===568)await shot('pulse-home-'+width)
 }
 await tap('#rhythmFocus');await tap('[data-rhythm=chest]')
 await wait(810);await shot('pulse-wide')
 await p.setViewportSize({width:320,height:568});await wait(850)
 await shot('pulse-narrow')
 assert(await p.evaluate(()=>document.getElementById('headline').getBoundingClientRect().bottom<=document.getElementById('tools').getBoundingClientRect().top))
 await tap('#rhythmFocus')
 assert(await p.evaluate(()=>{const d=document.getElementById('rhythmGuide');return d.clientWidth>=d.scrollWidth-1}))
 await tap('[data-rhythm=air]');await tap('#pulse')
})
