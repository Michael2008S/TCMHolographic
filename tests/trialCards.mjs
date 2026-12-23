import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {publicDestination} from '../src/receiverPolicy.js'
import {preview} from './preview.mjs'
import {courseForm} from './trialFixture.mjs'
import {decode} from './endpointReceiver.mjs'
import {describeShare,publicAtlas} from '../src/shareLink.js'

await preview(async ui=>{
 const {p,tap,shot}=ui
 for(const [a,b,ids,places] of [
   ['LI17','LI20',['G102','G99'],['LI/LI20/R','LI/LI17/L']],
   ['GV21','GV23',['G427','G425'],['GV/GV23/M','GV/GV21/M']],
   ['LU7','LU10',['G81','G78'],['LU/LU10/L','LU/LU7/L']]
 ]){
   const send=await courseForm(ui,a,b)
   await send()
   await tap('#trialRows button:has-text("本机试读")')
   await tap('#netReverse')
   await tap('#netReading summary')
   await p.selectOption('#netReading select','zh-Hant')
   await tap('#netCard')
   const f=p.frameLocator('#relationView')
   await f.locator('#play').waitFor()
   assert.match(await f.locator('.brand').innerText(),/本機試讀/)
   assert.deepEqual(await f.locator('nav button').allTextContents(),ids)
   await f.locator('#language').selectOption('en')
   assert.match(await f.locator('footer').innerText(),/not available by link/)
   assert((await f.locator('h1').innerText()).indexOf(b)<(await f.locator('h1').innerText()).indexOf(a))
   await f.locator('[data-go="1"]').click()
   assert((await f.locator('article:visible .start').innerText()).includes(a))
   if(a==='LI17')await shot('trial-card')
   const full=publicAtlas+describeShare({kind:'network',mode:'2d',root:b,end:a,side:a==='LI17'?'R':'L'}).hash
   // Cross-side networks require 4.2.1. A recent receiver receipt can
   // support the complete graph, even though the trial itself stays private.
   const r=publicDestination().receiver
   const complete=r&&(r.major>4||r.major===4&&(r.minor>2||r.minor===2&&r.patch>=1))
   const first=publicAtlas+'#scene/1/route/'+places[0]
   const expected=a==='LI17'&&!complete?first:full
   assert.equal(await p.inputValue('#sceneURL'),expected)
   assert.equal(await decode(p.locator('#shareQR')),expected)
   await p.selectOption('#shareReceiver','start')
   assert.equal(await p.inputValue('#sceneURL'),first)
   assert.equal(await decode(p.locator('#shareQR')),first)
   await p.selectOption('#shareReceiver','end')
   const links=places.map(s=>publicAtlas+'#scene/1/route/'+s).reverse()
   assert.equal(await p.inputValue('#sceneURL'),links[0])
   assert.equal(await decode(p.locator('#shareQR')),links[0])
   await f.locator('footer img').first().waitFor()
   assert.deepEqual(await f.locator('footer a').evaluateAll(links=>links.map(a=>a.href)),links)
   for(const [i,url] of links.entries())assert.equal(await decode(f.locator('footer img').nth(i)),url)
   const dl=p.waitForEvent('download')
   await tap('#relationFile')
   const file=await dl
   assert.match(file.suggestedFilename(),/本机试读-待复核/)
   const html=await readFile(await file.path(),'utf8')
   assert(!/feedback|synthetic.json|guanluo-study|guanluo-field-review/.test(html))
   assert(html.includes('不能开启试读')&&html.includes(new URL(full).hash))
   await tap('#closeShare')
   await tap('#netClose')
   await p.evaluate(hash=>location.hash=hash,new URL(full).hash)
   await tap('#shareNetwork')
   assert(!await p.isVisible('#relationMaker')&&!await p.isVisible('#shareCreator'))
   await tap('#closeShare');await tap('#netClose')
 }
},{viewport:{width:390,height:724}})
