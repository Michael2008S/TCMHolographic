import {preview} from './preview.mjs'
import {decode} from './endpointReceiver.mjs'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {verseHash,verseTarget} from '../src/verseLink.js'
import {verseKey} from '../src/versePlaces.js'
import {versePair} from '../src/verseCatalog.js'
import assert from 'node:assert/strict'

await preview(async({p,tap,shot})=>{
 const folder='.work/next/readers'
 await mkdir(folder,{recursive:true})
 const sheet=await p.context().browser().newPage({offline:true,viewport:{width:320,height:675}})
 const calls=[]
 for(const page of [p,sheet])page.on('request',r=>{if(/^https?:/.test(r.url()))calls.push(r.url())})
 await tap('#openVerses')
 for(let i=0;i<7;i++){
   await p.selectOption('#verseSet',String(i))
   const {question}=versePair(i,'zh-CN')
   await tap('[data-pick="0"]')
   await tap('#verseShare summary')
   await p.waitForSelector('#verseCode')
   const code=verseHash(i)
   assert.equal(await p.inputValue('#verseCode'),code)
   assert.equal(await p.inputValue('#verseTarget'),'group')
   await tap('#verseCopyCode')
   assert.equal(await p.evaluate(()=>window.copied),code)
   for(const mode of ['first','second','group']){
     await p.selectOption('#verseTarget',mode)
     assert.equal(await p.inputValue('#verseURL'),verseTarget(i,mode))
     if(!i||i===6)assert.equal(await decode(p.locator('#verseQR')),verseTarget(i,mode))
   }
   await tap('#verseSend')
   assert.equal(await p.evaluate(()=>window.sent),verseTarget(i,'group'))
   if(i===2){
     await tap('#digitLesson summary')
     await tap('[data-digit="2"]')
     const pending=p.waitForEvent('download')
     await tap('[data-digit-sheet="all"]')
     const doc=await readFile(await (await pending).path(),'utf8')
     assert.equal(doc.match(/<article>/g).length,3)
     assert.match(doc.split('</article>')[0],/lu-thumb/)
   }
   await p.selectOption('#verseTarget','first')
   const wait=p.waitForEvent('download')
   await tap('#verseSheet')
   const file=await wait
   const html=await readFile(await file.path(),'utf8')
   assert.doesNotMatch(html,/PRIVATE|<script|<iframe|file:|找对了|第三次/)
   const url=new URL('../'+folder+'/'+file.suggestedFilename(),import.meta.url)
   await writeFile(url,html)
   await sheet.goto(url.href)
   assert.equal(await sheet.innerText('h2'),question)
   assert.equal(await sheet.innerText('code'),code)
   assert.equal(await sheet.locator('article').count(),2)
   assert(await sheet.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(!i){
     await sheet.screenshot({path:folder+'/phone.png',fullPage:true})
     await sheet.setViewportSize({width:960,height:840})
     await sheet.screenshot({path:folder+'/large.png',fullPage:true})
     await sheet.pdf({path:folder+'/pair.pdf',printBackground:true,preferCSSPageSize:true})
   }
   for(const [n,key] of ['first','second'].entries())assert.equal(await decode(sheet.locator('figure img').nth(n)),verseTarget(i,key))
 }
 await sheet.close()
 await p.fill('#verseImport',verseHash(2)+'?x')
 await tap('#openVerseCode')
 assert.equal(await p.inputValue('#verseSet'),'6')
 await p.fill('#verseImport',verseHash(2))
 await tap('#openVerseCode')
 assert.equal(await p.inputValue('#verseSet'),'2')
 await tap('#close')
 if(await p.isVisible('#shareScene'))await tap('#shareScene')
 else{await tap('#layerBtn');await tap('#shareLayer')}
 await tap('#importScene summary')
 await p.fill('#sceneText',verseHash(0))
 await tap('#openScene button')
 await p.waitForSelector('#verseSet')
 assert.equal(await p.inputValue('#verseSet'),'0')
 assert.match(await p.innerText('#verseShelf'),/收到的对读/)
 await tap('#close')
 await p.evaluate(h=>location.hash=h,verseHash(6))
 await p.waitForSelector('#verseSet')
 assert.equal(await p.inputValue('#verseSet'),'6')
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),verseKey),null)
 assert.equal(await p.innerText('#verseResult'),'')
 assert.deepEqual(calls,[])
 await shot('verse-share-received')
 const peer=await p.context().browser().newPage({offline:true,viewport:{width:1440,height:800}})
 await peer.goto(new URL('../dist/index.html',import.meta.url).href+verseHash(3))
 await peer.waitForSelector('#verseSet')
 assert.equal(await peer.inputValue('#verseSet'),'3')
 assert.equal(await peer.evaluate(k=>localStorage.getItem(k),verseKey),null)
 await peer.close()
},{viewport:{width:360,height:697},init:()=>{
 localStorage.setItem('guanluo.creator.v1','PRIVATE')
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})
 Object.defineProperty(navigator,'share',{value:async o=>window.sent=o.url})
}})
