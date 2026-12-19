import assert from 'node:assert/strict'
import {comparePixels} from './pixels.mjs'
import {preview} from './preview.mjs'
const init=()=>{
 window.drawCalls=0
 for(const key of ['drawElements','drawArrays']){
   const original=WebGL2RenderingContext.prototype[key]
   WebGL2RenderingContext.prototype[key]=function(...args){
     if(this.canvas.id==='atlas')window.drawCalls++
     return original.apply(this,args)
   }
 }
}
await preview(async({p,tap,shot,wait,phone})=>{
 await tap('#journeys');await tap('[data-journey=lab]');await tap('[data-lab=heartCase]')
 await wait(700)
 await shot('twins'+Number(phone))
 const box=await p.locator('#atlas').boundingBox()
 const sample=async right=>p.screenshot({clip:{x:Math.floor(box.x+(.122+(right?.5:0))*box.width),y:Math.floor(box.y+.29*box.height),width:Math.floor(box.width*.26),height:Math.floor(box.height*.38)}})
 const a=await sample(false),b=await sample(true)
 assert(!a.equals(b))
 const drawn=await p.evaluate(()=>window.drawCalls)
 assert(drawn>0)
 await tap('[data-viewcase="1"]')
 await wait(260)
 const A=await comparePixels(p,a,await sample(false))
 const B=await comparePixels(p,b,await sample(true))
 const extra=await p.evaluate(()=>window.drawCalls)-drawn
 console.log('解读切换新增绘制次数',extra,'像素最大色阶偏差',A.peak,B.peak)
 assert.equal(extra,0)
 // Chrome can round a composited transparent region by one 8-bit value.
 assert(A.peak<=1&&B.peak<=1)
 await tap('#plus');await wait(450)
 assert(!a.equals(await sample(false)))
 assert(!b.equals(await sample(true)))
 await tap('#reset');await wait(710)
 await p.locator('#labTime').fill('93')
 await p.selectOption('#otherCase','stomachCase')
 await wait(240)
 assert.equal(await p.inputValue('#labTime'),'93')
 await shot('stomachSide'+Number(phone))
 for(const i of [0,1]){
   await tap('[data-reference="'+i+'"]')
   assert((await p.locator('#detail article a').count())>=1)
   await tap('#close')
 }
 await tap('#leaveLab')
 assert(!(await p.isVisible('#labViews')))
 await tap('#home')
 await p.waitForSelector('#tourHome')
},[{phone:true,init},{phone:false,init}])
