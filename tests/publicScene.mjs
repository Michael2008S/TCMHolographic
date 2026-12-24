import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {parseScene} from '../src/shareLink.js'

for(const phone of [false,true])await preview(async({p,tap,wait,shot})=>{
 const output=async()=>{
   await p.waitForFunction(()=>!document.querySelector('#mediaOutput').hidden||document.querySelector('#cancelMedia').hidden,null,{timeout:45000})
   assert(await p.isVisible('#saveMedia'),await p.innerText('#mediaStatus'))
 }
 const read=async(kind)=>{
   const url=await p.inputValue('#sceneURL'),hash=new URL(url).hash
   assert.equal(parseScene(hash)?.kind,kind,url)
   await tap('#closeShare')
   return hash
 }
 const visit=async hash=>{
   await p.evaluate(h=>{location.hash=h},hash)
   await wait(1300)
 }
 const find=async word=>{await tap('#findAtlas');await p.fill('#findInput',word);await tap('#findOption0');await wait(1050)}
 await tap('#handPreview');await p.waitForSelector('#handTour #shareHand:enabled')
 await p.locator('#handTour #bar').fill('23.5');await tap('#handTour #shareHand')
 if(!phone){await tap('#makePoster');await output()}
 const hand=await read('hand')
 await tap('#handTour #exit');await visit(hand)
 assert.equal(await p.inputValue('#handTour #bar'),'23.5')
 await tap('#handTour #exit');await tap('#journeys')
 const landReady=()=>p.waitForSelector('#scrollView[open] #landShare:enabled',{timeout:50000})
 if(phone){
   // Choose in the same turn as opening, before the first render can reset the view.
   const early=await p.evaluate(()=>{
     document.querySelector('[data-journey=land]').click()
     const menu=document.getElementById('scenery')
     menu.value='15'
     menu.dispatchEvent(new Event('change',{bubbles:true}))
     return document.getElementById('scrollView').open&&document.getElementById('landShare').disabled
   })
   assert(early)
 }else{
   await tap('[data-journey=land]');await landReady()
   await p.selectOption('#scenery','15')
 }
 await landReady()
 assert.equal(await p.inputValue('#scenery'),'15')
 await wait(1050)
 await tap('#landShare');const land=await read('land')
 assert.equal(parseScene(land).index,15)
 await tap('#leaveLand');await wait(220);await visit(land);await landReady()
 assert.equal(await p.inputValue('#scenery'),'15');assert.equal(await p.innerText('#landPlay'),'播放')
 await tap('#leaveLand');await tap('#journeys');await tap('[data-journey=inside]')
 await tap('[data-tube=aorta]');await p.locator('#tubeTime').fill('520');await tap('#shareTube')
 if(!phone){await tap('#makePoster');await output()}
 const tube=await read('tube')
 await tap('#leaveInside');await wait(250);await visit(tube)
 assert.equal(await p.inputValue('#tubeTime'),'520')
 await tap('#leaveInside')
 await find('秋天');await tap('[data-stop-time="2"]');await wait(950)
 await tap('#shareScene')
 if(!phone){
   assert.equal(await p.locator('#bookView').count(),0)
   await tap('#makeBook');await output()
   assert.doesNotMatch(await p.getAttribute('#bookView','sandbox'),/allow-same-origin/)
   const page=p.frameLocator('#bookView')
   await page.locator('#frame').fill('17')
   await page.locator('#reset').click()
   assert.equal(await page.locator('#frame').inputValue(),'9')
   await shot('atlas-interactive-card')
   const save=async ext=>{
     const pending=p.waitForEvent('download')
     await tap('#saveMedia')
     const file='.work/next/public-card.'+ext
     await (await pending).saveAs(file)
     assert((await readFile(file)).length>10000)
   }
   await save('html')
   await tap('#makePortrait');await output()
   assert.equal(await p.locator('#bookView').count(),0)
   await p.waitForFunction(()=>document.getElementById('movieView').readyState>=2)
   assert.deepEqual(await p.locator('#movieView').evaluate(m=>[m.videoWidth,m.videoHeight]),[720,1280])
   await save('mp4')
 }
 const season=await read('season')
 await tap('#home');await visit(season)
 assert.equal(await p.getAttribute('[data-stop-time][aria-pressed=true]','data-stop-time'),'2')
 await find('青春期')
 if(phone)await tap('#sheetGrip')
 await tap('#lifeSwap');await tap('[data-answer-life="1"]')
 if(phone&&await p.locator('aside[data-level="2"] #sheetGrip').count())await tap('#sheetGrip')
 await tap('#shareScene')
 const life=await read('life')
 await tap('#home');await visit(life)
 assert.equal(await p.innerText('#headline'),'眼与眼外肌')
 assert.equal(await p.locator('[data-answer-life][aria-pressed=true]').count(),0)
},{phone})
