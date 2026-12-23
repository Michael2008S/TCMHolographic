import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {decode} from './endpointReceiver.mjs'
import {wristHash,wristTarget} from '../src/wristLink.js'
import {versePair} from '../src/verseCatalog.js'
import {courseKey} from '../src/coursePlaces.js'
import {verseKey} from '../src/versePlaces.js'

const place={side:'R',reverse:false,step:3},code=wristHash(place)
const clean=async page=>{
 for(const k of [courseKey,verseKey])assert.equal(await page.evaluate(k=>localStorage.getItem(k),k),null)
}
await preview(async({p,tap,shot})=>{
 const folder='.work/next/wrist'
 await mkdir(folder,{recursive:true})
 const browser=p.context().browser()
 const sheet=await browser.newPage({offline:true,viewport:{width:320,height:690}})
 const peer=await browser.newPage({offline:true,viewport:{width:1280,height:820}})
 const calls=[]
 for(const page of [p,sheet,peer]){
   page.on('request',r=>{if(/^https?:/.test(r.url()))calls.push(r.url())})
   page.on('pageerror',e=>calls.push(e.message))
 }
 await tap('#openVerses')
 await p.selectOption('#verseSet','0')
 await tap('[data-bridge=R]')
 await p.selectOption('#courseSelect','3')
 await tap('#askWrist summary')
 await p.fill('#askWrist input','PRIVATE')
 await tap('#shareWrist summary')
 assert.equal(await p.inputValue('#wristCode'),code)
 assert.equal(await p.inputValue('#wristTarget'),'step')
 await tap('#wristCopyCode')
 assert.equal(await p.evaluate(()=>window.copied),code)
 for(const mode of ['step','group','first','second']){
   await p.selectOption('#wristTarget',mode)
   const link=wristTarget(place,mode)
   assert.equal(await p.inputValue('#wristURL'),link)
   assert.equal(await decode(p.locator('#wristQR')),link)
   await tap('#wristCopy')
   assert.equal(await p.evaluate(()=>window.copied),link)
   await tap('#wristCopyAll')
   const full=await p.evaluate(()=>window.copied)
   assert(full.includes(code)&&full.includes(link)&&!full.includes('PRIVATE'))
   assert.match(await p.innerText('#wristPreview'),/公开链接/)
   await tap('#wristSend')
   const sent=await p.evaluate(()=>window.sent)
   assert.equal(sent.url,link)
   assert.match(sent.title,/右侧.*正读.*第 4 幅.*G31/)
   assert.equal(sent.text,full)
   assert(sent.text.includes(code))
   assert.doesNotMatch(JSON.stringify(sent),/PRIVATE|file:/)
   if(mode==='step'){
     assert.match(await p.innerText('#wristHint'),/直接打开这一幅/)
     assert.doesNotMatch(await p.innerText('#wristHint'),/未确认/)
   }
   if(mode==='group')assert.match(sent.text,/4.13.*4.14.*4.15/)
 }
 for(const [id,ext] of [['#wristPoster',/png$/],['#wristMovie',/mp4$|webm$/]]){
   const pending=p.waitForEvent('download',{timeout:45000})
   await tap(id)
   const download=await pending
   assert.match(download.suggestedFilename(),ext)
   const body=await readFile(await download.path())
   assert(body.length>10000)
   assert(!body.includes('PRIVATE'))
   await writeFile(folder+'/'+download.suggestedFilename(),body)
   if(id==='#wristPoster'){
     await sheet.evaluate(async data=>{
       const img=new Image()
       img.src='data:image/png;base64,'+data
       await img.decode()
       const canvas=document.createElement('canvas')
       canvas.width=canvas.height=252
       canvas.getContext('2d').drawImage(img,760,1295,252,252,0,0,252,252)
       document.body.append(canvas)
     },body.toString('base64'))
     assert.equal(await decode(sheet.locator('canvas')),wristTarget(place,'second'))
   }
 }
 await p.selectOption('#wristTarget','first')
 const file=p.waitForEvent('download')
 await tap('#wristSheet')
 const download=await file
 assert.equal(download.suggestedFilename(),'guanluo-wrist-R-read-4.html')
 const html=await readFile(await download.path(),'utf8')
 assert.doesNotMatch(html,/PRIVATE|<script|<iframe|file:|localStorage/)
 const saved=new URL('../'+folder+'/'+download.suggestedFilename(),import.meta.url)
 await writeFile(saved,html)
 await sheet.goto(saved.href)
 assert.equal(await sheet.innerText('code'),code)
 assert.match(await sheet.innerText('section'),/G31.*肺.*大肠/s)
 assert.deepEqual(await sheet.locator('blockquote').allTextContents(),versePair(0,'zh-CN').lines.map(l=>l.reading.line))
 assert.equal(await decode(sheet.locator('img')),wristTarget(place,'first'))
 assert(await sheet.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await sheet.screenshot({path:folder+'/card.png',fullPage:true})
 const book=p.waitForEvent('download')
 await tap('#wristBook')
 const fileBook=await book
 const raw=await readFile(await fileBook.path(),'utf8')
 assert.doesNotMatch(raw,/PRIVATE|localStorage|file:/)
 const bookURL=new URL('../'+folder+'/'+fileBook.suggestedFilename(),import.meta.url)
 await writeFile(bookURL,raw)
 await sheet.goto(bookURL.href)
 assert.equal(await sheet.locator('article:visible').count(),1)
 assert.equal(await decode(sheet.locator('img').first()),wristTarget(place,'step'))
 await sheet.locator('nav button').nth(2).click()
 assert.match(await sheet.innerText('article:visible h2'),/^5/)
 assert.equal(await sheet.innerText('article:visible samp'),wristHash({...place,step:4}))
 assert.equal(await sheet.innerText('code'),code)
 await sheet.locator('nav button').nth(0).click()
 assert.match(await sheet.innerText('article:visible h2'),/^4/)
 await sheet.locator('nav button').nth(1).click()
 assert.match(await sheet.innerText('nav'),/暂停/)
 await sheet.locator('nav button').nth(1).click()
 await sheet.locator('nav button').nth(3).click()
 assert.equal(await sheet.locator('article:visible').count(),6)
 await sheet.close()
 await p.selectOption('#courseSelect','4')
 assert.equal(await p.locator('#wristCode').count(),0)
 await tap('#shareWrist summary')
 assert.equal(await p.inputValue('#wristCode'),wristHash({...place,step:4}))
 await tap('#courseExit')
 await tap('#verseShare summary')
 await p.fill('#verseImport',code+'/extra')
 await tap('#openVerseCode')
 assert(!await p.isVisible('#courseRoom'))
 await p.fill('#verseImport',wristHash({side:'L',reverse:true,step:2}))
 await tap('#openVerseCode')
 assert.equal(await p.inputValue('#courseSelect'),'2')
 assert.match(await p.innerText('.lessonTop small'),/左腕.*反读/)
 await tap('#courseExit')
 assert.equal(await p.inputValue('#verseSet'),'0')
 await tap('#close')
 if(await p.isVisible('#shareScene'))await tap('#shareScene')
 else{await tap('#layerBtn');await tap('#shareLayer')}
 await tap('#importScene summary')
 await p.fill('#sceneText',code)
 await tap('#openScene button')
 await p.waitForSelector('#wristReceived')
 assert.equal(await p.inputValue('#courseSelect'),'3')
 await shot('wrist-card-received')
 await clean(p)
 await peer.goto(new URL('../dist/index.html',import.meta.url).href+code,{timeout:100000})
 await peer.waitForSelector('#wristReceived')
 assert.equal(await peer.inputValue('#courseSelect'),'3')
 assert.match(await peer.innerText('.lessonTop small'),/右腕.*正读/)
 await peer.click('#courseRefs summary')
 assert.match(await peer.innerText('#courseRefs'),/G31.*肺.*大肠/s)
 await clean(peer)
 await peer.close()
 assert.deepEqual(calls,[])
},{viewport:{width:360,height:720},init:()=>{
 localStorage.setItem('guanluo.creator.v1','PRIVATE')
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})
 Object.defineProperty(navigator,'share',{value:async details=>window.sent=details})
}})
