import assert from 'node:assert/strict'
import {destinations} from '../src/help.js'
import {preview} from './preview.mjs'
for(const [width,height] of [[320,568],[1440,900]])await preview(async({p,tap,wait,shot})=>{
 const open=async()=>{
   await tap('#help')
   await p.waitForSelector('#manual')
   assert.match(await p.innerText('#edition'),/离线单文件 · 构建 [a-f0-9]{10}/)
   assert.equal(await p.locator('#manual [data-guide]').count(),destinations.length)
   assert.equal(await p.getAttribute('#guideChatState','data-mode'),'static')
   assert.equal(await p.getAttribute('#pocketMode','data-mode'),'static')
   assert(await p.evaluate(()=>['manual','dialog','detail'].every(id=>{
     const e=document.getElementById(id)
     return e.scrollWidth<=e.clientWidth+1
   })))
 }
 await open()
 assert.equal(await p.locator('#edition span').evaluate(s=>s.getClientRects().length),1)
 const button=await p.locator('#tryGuide').boundingBox()
 assert(button.y+button.height<height)
 await shot('guide'+width)
 await tap('#manual summary')
 assert(await p.isVisible('#manual details[open] p'))
 await tap('#tryGuide')
 assert(!await p.isVisible('#dialog'))
 assert.match(await p.innerText('#projectTitle'),/定位中府/)
 assert.equal(await p.getAttribute('#projectSound','aria-pressed'),'false')
 await tap('#projectNext');await tap('#turnAsk')
 await tap('#turnExamples button:first-child')
 assert.match(await p.innerText('#turnReply'),/腕后分出/)
 await tap('#turnExamples button:last-child')
 await p.check('#turnKeep input')
 await tap('#projectPause')
 assert(!await p.isVisible('#turnPanel'))
 await tap('#saveScene')
 await tap('#projectStop')
 assert.equal(await p.evaluate(()=>window.requestsForAudio),0)
 await p.reload({timeout:70000})
 await p.waitForSelector('#loading',{state:'hidden'})
 await tap('#resumeVisit')
 await p.waitForSelector('#projectPause')
 assert.match(await p.innerText('#projectTitle'),/肺经联动/)
 assert.equal(await p.innerText('#projectPause'),'继续')
 await tap('#projectStop')
 for(const key of ['classic','collection','lab','clock','terms','seasons','life','trail','inside','land','illustrate']){
   await open()
   await tap('[data-guide="'+key+'"]')
   if(key==='land'){
     await p.waitForSelector('#landSave:enabled',{timeout:50000})
     await tap('#leaveLand')
   }else if(key==='inside'){
     await p.waitForSelector('#passage[open]')
     await tap('#leaveInside')
   }else if(key==='illustrate'){
     await p.waitForSelector('#symbolBar')
     await tap('#hideSymbol')
   }else{
     assert(await p.isVisible('[data-journey="'+key+'"][aria-pressed=true]'))
     if(key==='trail'){
       assert.equal(await p.getAttribute('#trackVisits','aria-pressed'),'false')
       assert.equal(await p.locator('[data-visit=saved]').count(),1)
     }
     await tap('#close')
   }
   await wait(200)
 }
 assert.equal(await p.evaluate(()=>window.requestsForAudio),0)
},{phone:width<800,viewport:{width,height},init:()=>{
 window.requestsForAudio=0
 if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.requestsForAudio++;throw Error('指南不得启动麦克风')}
}})
