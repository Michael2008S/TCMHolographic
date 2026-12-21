import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {preview} from './preview.mjs'
import {decode} from './endpointReceiver.mjs'
import {allViews,deckHash,deckTargets} from '../src/deckLink.js'
import {publicAtlas} from '../src/shareLink.js'

await preview(async({p,tap,wait,shot})=>{
 await p.evaluate(()=>localStorage.setItem('guanluo.creator.v1','PRIVATE'))
 const folder=resolve('.work/next')
 const sheet=await p.context().browser().newPage({offline:true})
 const outside=[]
 sheet.on('request',r=>{if(r.url().startsWith('http'))outside.push(r.url())})
 await sheet.setViewportSize({width:900,height:900})
 for(const id of ['cardiac/L/4/1~hold.eject','wrist/R/54/1','pulmonary/L/25/0~hold.inhale','ankle/R/1/0','cage/L/0/0~hold.inhale']){
   const deck=allViews('#scene/1/study/'+id)
   const group=id.split('/')[0]
   const mode=group==='cardiac'?'legacy':group==='wrist'?'exact':'group'
   const hash=deckHash(deck)
   await p.evaluate(h=>location.hash=h,hash)
   await tap('#groupSender summary')
   await p.selectOption('#groupMode',mode)
   if(mode==='exact')await tap('[data-link-view="1"]')
   const picked=await p.inputValue('#groupURL')
   const pending=p.waitForEvent('download',{timeout:35000})
   await tap('#groupSheet')
   const file=await pending
   assert.equal(file.suggestedFilename(),'guanluo-comparison.html')
   const html=await readFile(await file.path(),'utf8')
   assert.doesNotMatch(html,/PRIVATE|<script|<iframe|file:\/\//)
   const path=resolve(folder,'sheet-'+group+'.html')
   await writeFile(path,html)
   await sheet.goto(pathToFileURL(path).href)
   const photos=sheet.locator('img.photo')
   assert.equal(await photos.count(),deck.views.length)
   const list=await photos.evaluateAll(async images=>Promise.all(images.map(async img=>{
     await img.decode()
     const c=document.createElement('canvas')
     c.width=img.naturalWidth;c.height=img.naturalHeight
     const ctx=c.getContext('2d')
     ctx.drawImage(img,0,0)
     const data=ctx.getImageData(0,0,c.width,c.height).data
     let pixels=0,gold=0
     for(let i=0;i<data.length;i+=4){
       if(data[i]!==16||data[i+1]!==36||data[i+2]!==44)pixels++
       if(data[i]>100&&data[i]>data[i+2]*1.25)gold++
     }
     return {width:c.width,height:c.height,pixels,gold}
   })))
   console.log(group,list)
   assert(list.every(o=>o.width===640&&o.height===480&&o.pixels>100&&o.gold>=10))
   const unique=await photos.evaluateAll(images=>new Set(images.map(i=>i.src)).size)
   assert(unique>=2,'所有视图在导出时都变成了同一幅 '+group)
   assert.equal(await decode(sheet.locator('header .qr')),picked)
   if(mode==='group')assert.equal(picked,publicAtlas+hash)
   else assert(!html.includes('href="'+publicAtlas+hash+'"'))
   const expected=deckTargets(deck,mode==='group'?'exact':mode)
   assert.deepEqual(await sheet.locator('article aside a').evaluateAll(a=>a.map(t=>t.href)),expected.map(t=>t.url))
   if(group==='cardiac')for(const [i,target] of expected.entries())assert.equal(await decode(sheet.locator('article .qr').nth(i)),target.url)
   await sheet.screenshot({path:resolve(folder,'sheet-'+group+'.png'),fullPage:true})
   if(group==='cardiac'||group==='wrist'){
     await sheet.pdf({path:resolve(folder,'sheet-'+group+'.pdf'),printBackground:true,preferCSSPageSize:true})
     await sheet.emulateMedia({media:'print'})
     assert(await photos.evaluateAll(ims=>ims.every(img=>Math.abs(img.width/img.height-4/3)<.02)))
     await sheet.emulateMedia({media:'screen'})
   }
   if(group==='wrist'){
     await sheet.setViewportSize({width:320,height:620})
     assert(await sheet.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     await sheet.setViewportSize({width:900,height:900})
   }
   await tap('#groupPlay')
   await p.waitForSelector('#studyLabel')
   await wait(230)
   assert.equal(await p.locator('#studyCompareBar:visible').count(),1)
   await tap('#compareEnd')
 }
 assert.deepEqual(outside,[])
 await sheet.close()
 await shot('sheet-live-model')
},{viewport:{width:375,height:730}})
