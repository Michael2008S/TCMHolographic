import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {comparePixels} from './pixels.mjs'

for(const [phone,viewport] of [[true,{width:390,height:664}],[true,{width:320,height:568}],[true,{width:844,height:390}],[false,{width:1440,height:900}]])await preview(async({p,tap,shot,wait})=>{
 const root='#handTour '
 const ready=()=>p.waitForSelector(root+'#saveHand:enabled')
 await tap('#handPreview')
 await ready()
 await p.locator(root+'#bar').fill('24.5')
 const canvas=await p.locator(root+'#art').boundingBox()
 const {x,y,width:w,height:h}=canvas
 await p.mouse.move(x+w*.62,y+h*.42)
 await p.mouse.down()
 await p.mouse.move(x+w*.72,y+h*.5,{steps:4})
 await p.mouse.up()
 await p.mouse.wheel(0,-90)
 await wait(460)
 // Compare the same area of the full screenshots kept as evidence.
 // A clipped screenshot can rerasterize gradients and shift pixel values.
 const left=Math.floor(x+w*.2),top=Math.floor(y+h*.22)
 const area={x:left,y:top,width:Math.ceil(x+w*.8)-left,height:Math.ceil(y+h*.61)-top}
 const before=await shot('handBefore'+viewport.width)
 const start=await p.locator(root+'#art').boundingBox()
 await tap(root+'#saveHand')
 assert.match(await p.innerText(root+'#handSaved'),/已保存/)
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.library.v1.visits')).saved[0].scene.exhibit)
 assert.equal(saved.time,24.5);assert.equal(saved.type,'hand')
 assert.notEqual(saved.zoom,1)
 await p.reload({timeout:90000})
 await p.waitForSelector('#loading',{state:'hidden'})
 await tap('#resumeVisit')
 await ready();await wait(670)
 assert.equal(await p.inputValue(root+'#bar'),'24.5')
 assert.equal(await p.innerText(root+'#start'),'继续演示')
 assert.equal(await p.getAttribute(root+'#voice','aria-pressed'),'false')
 const after=await shot('handRestored'+viewport.width)
 const diff=await comparePixels(p,before,after,area)
 console.log('手部短片重载像素差',diff)
 assert(diff.changed<w*h*.002)
 assert.deepEqual(await p.locator(root+'#art').boundingBox(),start)
 const overlaps=await p.locator(root+'main').evaluate(m=>{
   const controls=[...m.querySelectorAll('button,input')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height)
   return controls.filter((r,i)=>r.left<0||r.top<0||r.bottom>innerHeight+1||r.right>m.clientWidth+1||controls.slice(i+1).some(o=>r.left<o.right&&r.right>o.left&&r.top<o.bottom&&r.bottom>o.top)).length
 })
 assert.equal(overlaps,0)
 await tap(root+'#start');await wait(510)
 assert(+await p.inputValue(root+'#bar')>24.5)
 await tap(root+'#exit')
 await p.waitForSelector('#handPreview')
},{phone,viewport,init:()=>Object.defineProperty(window,'speechSynthesis',{value:null})})
