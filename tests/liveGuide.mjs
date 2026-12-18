import {preview} from './preview.mjs'
import {simulatedMic} from './simulatedMic.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const url='http://127.0.0.1:4209/'
await preview(async({p,ask,tap,wait,shot})=>{
 await tap('#openPocket')
 await ask('演示肺经')
 await tap('#playPlan')
 await tap('#projectNext')
 await tap('#turnLive')
 await p.waitForFunction(()=>window.sessionTest.node)
 const say=text=>p.evaluate(text=>window.sessionTest.speak(text,true),text)
 await say('这里为什么分开')
 assert.match(await p.innerText('#turnReply'),/腕后/)
 const progress=await p.inputValue('#projectSeek')
 await wait(700)
 assert.equal(await p.inputValue('#projectSeek'),progress)
 await shot('liveFork')
 await say('把手骨显示出来')
 assert.match(await p.innerText('#turnReply'),/手骨/)
 await say('继续')
 await wait(600)
 assert(+await p.inputValue('#projectSeek')>+progress)
 await tap('#projectStop')
 assert(await p.evaluate(()=>window.sessionTest.stopped))
},{init:simulatedMic,url,setup:async p=>{
 await p.route('**/*',async r=>{
   if(r.request().url()!==url)return r.abort()
   const html=await readFile('dist/index.html','utf8')
   await r.fulfill({contentType:'text/html',body:html.replace('<body>','<body data-models="test" data-dictation="mac">')})
 })
}})
