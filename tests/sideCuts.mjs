import {preview} from './preview.mjs'
import {comparePixels} from './pixels.mjs'
import assert from 'node:assert/strict'

await preview(async({p,tap,wait,shot})=>{
 const sample=async depth=>{
   await p.locator('#sliceDepth').fill(String(depth))
   await wait(180)
   return p.screenshot()
 }
 for(const place of ['hand','foot']){
   await tap('#pins [data-region='+place+']')
   await tap('#sliceBtn')
   await p.selectOption('#sliceAxis','x')
   for(const side of [0,1]){
     if(side)await tap('#changeSide')
     await wait(1050)
     const a=await sample(35),b=await sample(50),c=await sample(65)
     await shot(place+'Cut'+side)
     for(const [from,to] of [[a,b],[b,c]]){
       const delta=await comparePixels(p,from,to,{x:180,y:170,width:535,height:495})
       console.log(place,side,delta.changed)
       assert(delta.changed>800,'左右切面拖动时，所看的一侧应有连续可见的变化')
     }
   }
   await tap('#home')
 }
},{phone:false,viewport:{width:1280,height:800}})
