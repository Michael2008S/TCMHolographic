import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
for(const phone of [false,true])await preview(async({p,tap,shot,wait})=>{
 const type=async(q,count)=>{
   await tap('#findAtlas')
   await p.fill('#findInput',q)
   if(count)assert.equal(await p.locator('#findList [data-result]').count(),count)
   assert(await p.evaluate(()=>document.querySelector('#findList').scrollWidth<=document.querySelector('#findList').clientWidth+1))
 }
 const inBoth=async q=>{
   await type(q,2)
   assert.equal(await p.getAttribute('#findOption0','data-kind'),'study')
   assert.equal(await p.getAttribute('#findOption1','data-kind'),'field')
   assert.match(await p.innerText('#findOption1'),/Body layers.*ZA-\d+/)
 }
 await inBoth('右正中神經')
 assert.equal(await p.innerText('#findOption0 strong'),'Right median nerve')
 await p.keyboard.press('Enter')
 await p.waitForFunction(()=>document.querySelector('#headline').textContent==='Right median nerve')
 assert.equal(await p.getAttribute('[data-detail="54"]','aria-pressed'),'true')
 await type('FMA7333',4)
 await wait(300);await shot('find-lobes-'+Number(phone))
 await tap('#findOption3')
 await p.waitForFunction(()=>document.querySelector('#headline').textContent==='Right upper lobe')
 await type('Left heel',1)
 await tap('#findTabs button:nth-child(2)')
 assert.equal(await p.getAttribute('#findTabs button:nth-child(2)','aria-pressed'),'true')
 await tap('#findOption0')
 await p.waitForFunction(()=>document.querySelector('#headline').textContent==='Left calcaneus')
 await inBoth('右侧的腓骨')
 await p.evaluate(()=>{
   const key='guanluo.language.v1'
   localStorage.setItem(key,'zh-Hant')
   window.dispatchEvent(new StorageEvent('storage',{key,newValue:'zh-Hant'}))
 })
 assert.equal(await p.inputValue('#findInput'),'右侧的腓骨')
 assert.equal(await p.innerText('#findOption0 strong'),'右腓骨')
 await tap('#findOption0')
 await p.waitForFunction(()=>document.querySelector('#headline').textContent==='右腓骨')
},{phone,...(phone?{viewport:{width:320,height:568}}:{}),init:()=>{localStorage.setItem('guanluo.language.v1','en')}})
