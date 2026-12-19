import {preview} from './preview.mjs'
import {comparePixels} from './pixels.mjs'
import {stops} from '../src/inscriptions.js'
import {production} from '../src/sceneryNotes.js'
import assert from 'node:assert/strict'
const init=()=>{
 window.words=[]
 Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>[{name:'本机中文',voiceURI:'test:zh',lang:'zh-CN',localService:true}],addEventListener(){},
   speak(u){window.words.push(u.text);this.speaking=true;window.utterance=u},
   cancel(){this.speaking=false;window.utterance=null}
 }})
 window.SpeechSynthesisUtterance=class{constructor(s){this.text=s}}
}
const silent=()=>Object.defineProperty(window,'speechSynthesis',{value:null})
await preview(async({p,tap,wait,shot,phone})=>{
 await tap('#pins [data-region=chest]')
 await wait(680);await tap('#pulse')
 const box=await p.locator('#atlas').boundingBox()
 const crop=()=>p.screenshot({clip:{x:Math.round(box.x+box.width*.26),y:Math.round(box.y+box.height*.32),width:Math.floor(box.width*.48),height:Math.floor(box.height*.31)}})
 const pos=()=>Promise.all([p.textContent('#viewSide'),p.textContent('#scale')])
 const angles=[]
 for(const n of phone?[0]:[0,5,12]){
   for(let j=0;j<n;j++)await p.press('#atlas','ArrowRight')
   await tap('#plus')
   await wait(460)
   const before=await pos(),image=await crop()
   angles.push(before)
   await tap('#journeys');await tap('[data-journey=land]')
   await p.waitForSelector('#landLoad',{state:'hidden',timeout:38000})
   if(!n){
     await tap('#landListen')
     await p.waitForSelector('#landCaption')
     if(phone)assert.match(await p.textContent('#landCaption'),/仅字幕/)
     await tap('#landListen')
     assert.equal(await p.innerText('#landListen'),'继续解说')
     const sentence=await p.textContent('#landCaption')
     await tap('#landListen');assert.equal(await p.textContent('#landCaption'),sentence)
     for(let i=1;i<=stops.length;i++){
       await p.selectOption('#scenery',String(i))
       assert((await p.textContent('#verseNote')).includes(production[i-1]))
       assert((await p.textContent('#landCaption')).includes(stops[i-1][0]))
       if(i===15){await wait(1120);await shot('waterGuide'+Number(phone))}
     }
     if(!phone){
       await p.selectOption('#scenery','1')
       await tap('#landAuto')
       await p.waitForFunction(()=>{
         if(document.getElementById('scenery').value==='2')return true
         window.utterance?.onend?.()
         return false
       },null,{timeout:28000})
       await tap('#landStop')
       assert(!(await p.isVisible('#landCaption')))
     }
   }
   if(n===5)await p.keyboard.press('Escape')
   else await tap('#leaveLand')
   await wait(620)
   assert.deepEqual(await pos(),before)
   const diff=await comparePixels(p,image,await crop())
   assert(diff.peak<=1||diff.changed<8,JSON.stringify(diff))
 }
 console.log('原镜头回查',angles)
 assert.equal(new Set(angles.map(x=>x[0])).size,angles.length)
},[
 {phone:false,init},
 {phone:true,init:silent}
])
