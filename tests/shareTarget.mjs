import assert from 'node:assert/strict'
import jsQR from 'jsqr'
import {preview} from './preview.mjs'
import {publicAtlas} from '../src/shareLink.js'

const blocked=[]
await preview(async({p,tap,ask,shot})=>{
 await tap('#startAsk');await ask('用一分钟讲解右侧列缺')
 await tap('#playPlan');await p.locator('#projectSeek').fill('342')
 await tap('#shareScene')
 const exact='#scene/1/shot/point/LU7/R/342'
 const legacy='#scene/1/route/LU/LU7/R'
 assert.equal(await p.inputValue('#sceneURL'),publicAtlas+exact)
 for(const [mode,base,hash] of [['legacy',publicAtlas,legacy],['exact',publicAtlas,exact],['here','https://teaching.example.org/class/atlas.html',exact]]){
   await p.selectOption('#shareReceiver',mode)
   assert.equal(await p.inputValue('#sceneURL'),base+hash)
   assert.equal(await p.isVisible('#sameVersion'),mode==='legacy')
   if(mode==='legacy'){
     assert.match(await p.innerText('#shareScope'),/仅打开右侧.*不保留/)
     await tap('#sameVersion summary')
     assert.equal(await p.inputValue('#exactScene'),exact)
     await tap('#sameVersion summary')
   }else assert.match(await p.innerText('#shareScope'),/完整场景/)
   assert(await p.evaluate(()=>{const d=document.querySelector('#sceneShare');return d.scrollWidth<=d.clientWidth+1}))
   await shot('receive-'+mode)
   await tap('#copyScene');await tap('#sendScene')
   assert.equal(await p.evaluate(()=>window.copied),base+hash)
   assert.equal(await p.evaluate(()=>window.sent.url),base+hash)
   assert.equal(await p.isHidden('#mediaOutput'),true)
   await tap('#makePoster')
   await p.waitForSelector('#posterView:visible')
   const pixels=await p.evaluate(async()=>{
     const image=document.getElementById('posterView')
     await image.decode()
     const c=document.createElement('canvas');c.width=c.height=248
     const ctx=c.getContext('2d')
     ctx.drawImage(image,783,1072,248,248,0,0,248,248)
     return Array.from(ctx.getImageData(0,0,248,248).data)
   })
   assert.equal(jsQR(Uint8ClampedArray.from(pixels),248,248)?.data,base+hash)
 }
 await tap('#closeShare')
 assert.equal(await p.inputValue('#projectSeek'),'342')
 assert.deepEqual(blocked,[])
},{viewport:{width:320,height:568},url:'https://teaching.example.org/class/atlas.html?token=secret',offline:true,
 init:()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.copied=url}}})
   Object.defineProperty(navigator,'share',{value:async data=>{window.sent=data}})
 },setup:async p=>p.route(/^https?:/,r=>{
   if(r.request().isNavigationRequest()&&r.request().url()==='https://teaching.example.org/class/atlas.html?token=secret')return r.fulfill({path:'dist/index.html',contentType:'text/html'})
   blocked.push(r.request().url());return r.abort()
 })})
