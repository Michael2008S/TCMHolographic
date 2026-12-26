import assert from 'node:assert/strict'
import jsQR from 'jsqr'
import {publicGuide,rapidGuide} from '../src/guideDelivery.js'

export async function scanGuide(p,base){
 const code=await p.inputValue('#guideExport textarea')
 const canvas=p.locator('#guideQr canvas')
 await canvas.scrollIntoViewIfNeeded()
 const [w,data]=await canvas.evaluate(c=>{
   const w=c.clientWidth
   const tmp=document.createElement('canvas')
   tmp.width=tmp.height=w
   const ctx=tmp.getContext('2d')
   ctx.imageSmoothingEnabled=false
   ctx.drawImage(c,0,0,w,w)
   return [w,Array.from(ctx.getImageData(0,0,w,w).data)]
 })
 const url=jsQR(Uint8ClampedArray.from(data),w,w)?.data
 assert.equal(url,(base??(code.startsWith('#guide/3/1/')?rapidGuide:publicGuide))+code)
 assert.equal(await p.getAttribute('#guideQr a','href'),url)
 return url
}
