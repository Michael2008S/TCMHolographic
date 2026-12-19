import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {artKey} from '../src/ink.js'

// Preserve the buffer in this test only. Read GPU pixels before the DOM is
// composited so changing the background alone cannot satisfy the assertions.
function keepBuffer(){
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(kind,options){
   if(this.id==='atlas'&&kind==='webgl2')return get.call(this,kind,{...options,preserveDrawingBuffer:true})
   return get.call(this,kind,options)
 }
}
function fingerprint(){
 const canvas=document.querySelector('#atlas')
 const gl=canvas.getContext('webgl2')
 const {width:w,height:h}=canvas
 const image=new Uint8Array(w*h*4)
 gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,image)
 let left=0,right=0,sum=0
 for(let i=0;i<image.length;i+=4){
   if(image[i+3]<50)continue
   if(i/4%w<w/2)left++
   else right++
   sum+=image[i]+image[i+1]*2+image[i+2]
 }
 return {left,right,sum,w,h}
}
async function header(p){
 const bad=await p.evaluate(()=>{
   const items=[...document.querySelectorAll('header .brand,.primary>button,.headTools button,.stamp')]
    .map(el=>({id:el.id||el.className,r:el.getBoundingClientRect()})).filter(o=>o.r.width)
   const outside=items.filter(({r})=>r.x<-.5||r.right>innerWidth+.5).map(o=>o.id)
   const covered=items.filter(({id,r})=>items.some(b=>id!==b.id&&r.left<b.r.right-.5&&r.right>b.r.left+.5&&r.top<b.r.bottom-.5&&r.bottom>b.r.top+.5)).map(o=>o.id)
   const blocked=['home','topics','journeys','saved','inkToggle','findAtlas','models','help','fullscreen'].filter(id=>{
     const el=document.getElementById(id),r=el.getBoundingClientRect()
     return !r.width||!r.height||!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
   })
   return [...outside,...covered,...blocked]
 })
 assert.deepEqual(bad,[],JSON.stringify(p.viewportSize())+' header '+bad.join(' '))
}
for(const phone of [false,true])await preview(async({p,tap,wait,shot})=>{
 const get=()=>p.evaluate(key=>localStorage.getItem(key),artKey)
 const mode=()=>p.getAttribute('#inkToggle','aria-pressed')
 const find=async word=>{await tap('#findAtlas');await p.fill('#findInput',word);await tap('#findOption0');await wait(1050)}
 const view=()=>p.evaluate(()=>['headline','scale','viewSide'].map(id=>document.getElementById(id).textContent))
 const traffic=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))traffic.push(r.url())})
 assert.equal(await mode(),'false')
 await header(p)
 await find('手骨')
 await tap('#plus');await wait(700)
 const selected=await view(),before=await p.evaluate(fingerprint)
 assert(before.sum>50000)
 await tap('#inkToggle');await wait(720)
 assert.equal(await mode(),'true')
 assert.equal(await get(),'ink')
 assert.deepEqual(await view(),selected)
 assert(await p.locator('#inkMountains').evaluate(c=>c.width>0&&c.height>0))
 const ink=await p.evaluate(fingerprint)
 console.log('同镜头画布',JSON.stringify({before,ink}))
 assert(ink.sum>50000&&Math.abs(ink.sum-before.sum)>before.sum*.02)
 await shot('wash-hand-'+Number(phone))
 await tap('#inkToggle');await wait(600)
 assert.equal(await mode(),'false')
 assert.equal(await get(),null)
 assert.deepEqual(await view(),selected)
 const after=await p.evaluate(fingerprint)
 assert.deepEqual(after,before)
 assert(await p.locator('#inkMountains').evaluate(c=>!c.width&&!c.height))
 await tap('#inkToggle')
 await p.reload({timeout:80000})
 await p.waitForSelector('#loading',{state:'hidden'})
 await wait(1030)
 assert.equal(await mode(),'true')
 await shot('wash-home-'+Number(phone))
 await find('午时')
 await p.locator('#dayTime').fill('710')
 await tap('#inkToggle');await tap('#inkToggle')
 assert.equal(await p.inputValue('#dayTime'),'710')
 await tap('#compareTime');await shot('wash-compare-'+Number(phone));await tap('#close')
 await find('秋天')
 await tap('[data-stop-time="2"]')
 await wait(980)
 const t=await view()
 await tap('#inkToggle');await tap('#inkToggle')
 assert.deepEqual(await view(),t)
 assert.equal(await p.getAttribute('[data-stop-time][aria-pressed=true]','data-stop-time'),'2')
 await shot('wash-autumn-'+Number(phone))
 await tap('#journeys');await tap('[data-journey=lab]');await tap('[data-lab=heartCase]')
 await wait(1060)
 const duo=await p.evaluate(fingerprint)
 assert(duo.left>1200&&duo.right>1200,JSON.stringify(duo))
 await shot('wash-duo-'+Number(phone))
 await tap('#home')
 const sizes=phone?[[320,568],[375,667],[390,844],[412,915],[560,320],[568,320],[640,360],[740,375],[844,390],[768,1024],[1024,768]]:[[821,800],[936,790],[1080,820],[1101,790],[1151,780],[1160,785],[1250,740],[1311,750],[1440,900]]
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height});await wait(120)
   await header(p)
   if(width===568){
     await tap('#fullscreen')
     assert(await p.isVisible('#leaveFocus'))
     await tap('#leaveFocus')
     assert(!await p.isVisible('#leaveFocus'))
   }
 }
 assert.deepEqual(traffic,[])
 if(phone)return
 await find('眼球')
 const old=await view()
 assert(await p.evaluate(()=>{
   window.loss=document.getElementById('atlas').getContext('webgl2').getExtension('WEBGL_lose_context')
   if(!window.loss)return false
   window.loss.loseContext();return true
 }))
 await p.waitForSelector('#displayIssue[open]')
 await p.evaluate(()=>window.loss.restoreContext())
 await p.waitForSelector('#displayIssue',{state:'hidden'});await wait(1160)
 assert.deepEqual(await view(),old)
 assert((await p.evaluate(fingerprint)).sum>50000)
 assert.equal(await mode(),'true')
 await tap('#inkToggle')
 await p.reload({timeout:80000})
 await p.waitForSelector('#loading',{state:'hidden'})
 assert.equal(await mode(),'false')
},{phone,init:keepBuffer,viewport:phone?{width:320,height:640}:undefined})

await preview(async({p,tap})=>{
 await tap('#inkToggle')
 assert.equal(await p.getAttribute('html','data-art'),'ink')
 await tap('#inkToggle')
 assert.equal(await p.getAttribute('html','data-art'),null)
},{phone:true,init:()=>{
 Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled','SecurityError')}})
}})
