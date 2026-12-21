import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

await preview(async({p,tap,wait,shot})=>{
 const packets=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))packets.push(r.url())})
 const open=async()=>{
   await tap('#fieldOpen')
   await tap('#fieldChat summary')
   await p.waitForSelector('#fieldReply:not([aria-busy])')
 }
 const ask=async(text,pattern,keyboard=false)=>{
   await p.fill('#fieldQuestion',text)
   if(keyboard)await p.press('#fieldQuestion','Enter')
   else await tap('#fieldAsk')
   await wait(220)
   await p.waitForSelector('#fieldReply:not([aria-busy])')
   const r=await p.innerText('#fieldReply')
   assert.match(r,pattern,text+' → '+r)
   return r
 }
 const snap=async id=>{
   await p.locator('#fieldReply').scrollIntoViewIfNeeded()
   assert(await p.evaluate(()=>['#dialog','.fieldMenu','#fieldChat'].every(s=>{
     const d=document.querySelector(s)
     return d.clientWidth+1>=d.scrollWidth
   })))
   await shot('field-chat-'+id)
 }
 await p.evaluate(()=>location.hash='#scene/1/study/wrist/L/0/0')
 await p.waitForSelector('#fieldOpen')
 const archive=()=>p.evaluate(()=>JSON.stringify(localStorage))
 const old=await archive()
 await open()
 await ask('右手腕',/右正中神经.*右月骨.*正面.*投影重叠.*不能据此/s,true)
 await ask('从右侧看',/右正中神经.*右月骨.*人体右侧/s)
 await ask('左边呢',/左正中神经.*左月骨.*人体右侧/s)
 await ask('从背面看，谁在前面',/背面.*镜头.*面 \d+/s)
 await snap('wrist')
 await ask('换侧，找不存在的器官',/未改变画面/)
 assert.equal(await p.innerText('#fieldName'),'左正中神经')
 await ask('换到右边，只看青色',/金色 · 右月骨.*单看/s)
 assert(!(await p.innerText('#fieldReply')).includes('正中神经'))
 await ask('现在呢',/右月骨/)
 await tap('#fieldUndo')
 await p.waitForFunction(()=>document.querySelector('#fieldReply').innerText.includes('左月骨'))
 await ask('换到右侧，只看这两个，从背面看',/右正中神经.*右月骨.*背面.*只看两项/s)
 await ask('右侧腰髋，正面',/右坐骨神经.*右梨状肌.*正面/s)
 await ask('它们有接触吗',/不能据此判断接触/)
 await tap('#fieldCheck summary')
 await p.waitForFunction(()=>document.querySelector('#fieldPlanes canvas').width===240)
 await p.locator('#fieldPlanes button').first().press('Enter')
 const pick=await p.innerText('#fieldMatch')
 const chosen=await ask('我点的是什么',/三视图十字/)
 assert(chosen.includes(pick.match(/ZA-\d+/)[0])&&chosen.includes(pick.match(/面 \d+/)[0]))
 await tap('#fieldDepth summary')
 await p.waitForSelector('#depthPick')
 await tap('#depthPick')
 const sample=await ask('白圈',/白圈处/)
 for(const face of (await p.innerText('#depthFaces')).match(/面 \d+/g))assert(sample.includes(face))
 await tap('#fieldOther')
 await p.waitForFunction(()=>/左坐骨神经/.test(document.querySelector('#fieldReply:not([aria-busy])')?.innerText))
 assert.doesNotMatch(await p.innerText('#fieldReply'),/三视图十字|右坐骨/)
 await ask('只看梨状肌',/左梨状肌.*单看/s)
 await ask('回退',/左坐骨神经.*左梨状肌/s)
 await ask('来源',/Z-Anatomy.*CC BY-SA.*待复核/s)
 await snap('source')
 await tap('#close')
 await p.waitForSelector('#fieldCanvas',{state:'detached'})
 assert.equal(await archive(),old)
 await open()
 assert(await p.isDisabled('#fieldUndo'))
 await ask('回退',/尚无/)
 assert.doesNotMatch(await p.innerText('#fieldName'),/梨状肌|坐骨神经/)
 await tap('#close')
 await tap('#brand')
 for(const lang of ['zh-Hant','en']){
   await tap('#localeSwitch');await tap('[data-locale='+lang+']')
   await tap('#startAsk')
   await p.fill('#pocketQuery',lang==='en'?'Body layers, right wrist':'全身分層，右手腕')
   await tap('#pocketForm button')
   await p.waitForSelector('#fieldReply:not([aria-busy])')
   assert(await p.isDisabled('#fieldUndo'))
   assert.match(await p.innerText('#fieldReply'),/Right Median nerve|右正中神經/i)
   if(lang==='en'){
     await ask('show the right hip',/Right Sciatic nerve.*Right Piriformis muscle.*back.*overlap/is)
     await ask('from the left',/Right Sciatic nerve.*subject’s left/is)
     await ask('swap sides, only teal',/Left Piriformis muscle.*Isolated/is)
     await ask('undo',/Right Sciatic nerve/i)
   }else{
     await ask('左手腕，從右側看',/左正中神經.*左月骨.*人體右側/s)
     await ask('換側，只看青色',/右月骨.*單看/s)
     await ask('回退',/左正中神經/)
   }
   for(let i=0;i<8;i++){
     await tap('#fieldPrompts button:nth-child('+(i+1)+')')
     await wait(210)
     assert.doesNotMatch(await p.innerText('#fieldReply'),/未改變|unchanged|undefined/)
   }
   await snap(lang)
   await tap('#close')
 }
 assert.deepEqual(packets,[])
},{viewport:{width:340,height:756}})
