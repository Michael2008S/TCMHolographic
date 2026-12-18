import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

for(const phone of [false,true])await preview(async({p,tap,wait,shot})=>{
 for(const [region,start,end] of [['hand','左','右'],['foot','右','左']]){
   await tap('#pins [data-region="'+region+'"]')
   const check=async side=>assert.match(await p.innerText('#changeSide'),new RegExp('人体'+side+'侧'))
   await check(start)
   await tap('#sliceBtn')
   await p.selectOption('#sliceAxis','y')
   await p.locator('#sliceDepth').fill('61')
   await tap('#changeSide')
   await check(end)
   assert.equal(await p.inputValue('#sliceDepth'),'61')
   assert.equal(await p.inputValue('#sliceAxis'),'y')
   await wait(1100)
   await shot('side-'+region+'-'+Number(phone))
   await tap('#saved');await tap('#saveVisit')
   const value=await p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.library.v1.visits')).saved[0].scene)
   assert.equal(value.anatomy.closeSide,end==='右'?'R':'L')
   assert((end==='右'?-1:1)*value.camera.target[0]>.15,'镜头应对准人体所选一侧')
   const first='[data-visit="saved"][data-index="0"]'
   assert((await p.innerText(first)).includes(end+'侧'))
   await tap('#close');await tap('#changeSide');await check(start)
   await tap('#saved');await tap(first);await check(end)
   assert.equal(await p.inputValue('#sliceDepth'),'61')
   await tap('#home')
 }
},{phone})
