// node tools/build.mjs --web && node tools/guide-page.mjs --v2-plus && node tests/guide-popup.mjs
import {chromium} from './chrome.mjs'
import {devices} from 'playwright'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {scanGuide} from './guideQr.mjs'
import {importGuide,rapidGuide} from '../src/guideDelivery.js'
const root=new URL('../release/guide-v2-plus/',import.meta.url)
const code=new URL((await readFile(new URL('fixtures/guide-v1/flash-guide.url',import.meta.url),'utf8')).trim()).hash
const draft=importGuide(code)
const requests=[],errors=[]
let corrupt=true,badAudio
const server=createServer(async(req,res)=>{
 const name=req.url.slice(1)||'index.html'
 if(!/^(?:index\.html|(?:mesh-[a-z]+|atlas)-[a-f0-9]{16}\.bin|tts-[a-f0-9]{16}\.mp3)$/.test(name))return res.writeHead(404).end()
 try{
   const data=await readFile(new URL(name,root))
   requests.push(name)
   if(name.endsWith('.mp3')&&!badAudio){badAudio=name;data[0]^=1}
   res.writeHead(200,{'Cache-Control':'no-store','Content-Type':name.endsWith('html')?'text/html;charset=utf-8':name.endsWith('mp3')?'audio/mpeg':'application/octet-stream'})
   if(name.endsWith('.bin')){
     if(name.startsWith('atlas-')&&corrupt){corrupt=false;data[0]^=1}
     const split=Math.floor(data.length/3)
     res.write(data.subarray(0,split))
     setTimeout(()=>res.end(data.subarray(split)),1200)
   }else res.end(data)
 }catch{res.destroy()}
})
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader','--disable-background-networking']})
try{
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const page=await browser.newPage({...devices['Pixel 7'],deviceScaleFactor:1})
 page.setDefaultTimeout(18000)
 page.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/'+code
 await page.addInitScript(()=>{
   window.starts=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     if(this.buffer?.duration>.1)window.starts.push(this.buffer.duration)
     return start.apply(this,args)
   }
   Object.defineProperty(window,'speechSynthesis',{value:undefined})
 })
 await page.goto(url)
 await page.waitForFunction(()=>document.querySelector('#guideMaker[open] progress')?.value===33)
 const box=await page.locator('#guideMaker').boundingBox()
 assert.ok(box.height<page.viewportSize().height*.9&&box.y>0)
 await page.tap('#guideMaker summary')
 assert.match(await page.innerText('#guideMaker'),/循魚際/)
 await page.screenshot({path:'.work/popup.png'})
 await page.waitForSelector('#retry')
 assert.deepEqual(requests.map(name=>name.split('-')[0]),['index.html','atlas'])
 await page.tap('#retry')
 await page.waitForSelector('#guideMaker[open] #guideShots')
 await page.waitForFunction(()=>document.querySelector('#guideMaker[open] progress')?.value>0)
 assert.ok(await page.isDisabled('#guideListen'))
 await page.screenshot({path:'.work/models.png'})
 await page.waitForSelector('#loading',{state:'hidden'})
 await page.waitForSelector('#guideDownload',{state:'hidden'})
 await page.screenshot({path:'.work/ready.png'})
 for(const [index,row] of draft.rows.entries()){
   const text=await page.textContent('[data-guide-shot="'+index+'"]')
   assert.ok(text.includes(row.title))
   if(row.citationData)assert.ok(text.includes(row.citationData.quote))
 }
 assert.deepEqual(requests.filter(n=>n.startsWith('mesh-')).map(n=>n.split('-')[1]),['body'])
 await page.waitForFunction(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.mp3')).length>=4)
 assert.equal(requests.filter(n=>n===badAudio).length,2)
 await page.tap('#guideExport summary')
 const scanned=await scanGuide(page)
 assert.equal(scanned,'https://michael2008s.github.io/TCMHolographic/guide-v2-plus/'+code)
 await page.selectOption('#guideQr .guideReceiverChoice','fast')
 assert.equal(await scanGuide(page,rapidGuide),rapidGuide+code)
 await page.selectOption('#guideQr .guideReceiverChoice','popup')
 assert.equal(await scanGuide(page),scanned)
 await page.tap('#guideClose')
 await page.waitForSelector('#guideMaker',{state:'hidden'})
 await page.waitForSelector('#atlas')
 await page.screenshot({path:'.work/atlas.png'})
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('mesh-chest-')))
 await page.waitForSelector('#meshStatus',{state:'hidden'})
 requests.length=0
 await page.goto('about:blank')
 await page.goto(url.split('#')[0]+new URL(scanned).hash)
 await page.waitForSelector('#guideShots')
 await page.waitForSelector('#loading',{state:'hidden'})
 assert.deepEqual(requests,['index.html'])
 await page.evaluate(async()=>{
   const cache=await caches.open((await caches.keys()).find(name=>name.startsWith('guanluo-mobile-mesh:')))
   const body=(await cache.keys()).find(req=>req.url.includes('mesh-body-'))
   await cache.put(body,new Response('corrupt'))
 })
 requests.length=0
 await page.reload()
 await page.waitForSelector('#guideShots')
 await page.waitForSelector('#loading',{state:'hidden'})
 assert.equal(requests.filter(n=>n.startsWith('mesh-body-')).length,1)
 async function playAudio(label){
   await page.waitForSelector('#guideListen:enabled')
   assert.equal(await page.innerText('#guideListen'),label)
   assert.deepEqual(await page.evaluate(()=>window.starts),[])
   await page.tap('#guideListen')
   await page.waitForFunction(()=>window.starts.length>0)
   assert.equal(await page.getAttribute('#projectSound','aria-pressed'),'true')
   await page.tap('#projectSound')
   assert.equal(await page.getAttribute('#projectSound','aria-pressed'),'false')
 }
 await playAudio('Play with audio')
 const zh='#guide/2/1/wrist/zh-CN/visitor/contrast/s1-100000001101/0/route%3ALU%3AR,13,-,-,-/point%3ALU10%3AR,13,-,-,w0/point%3ALU11%3AR,14,-,-,w0/fork%3ALU.hands%3AR,20,-,-,w1'
 await page.goto('about:blank')
 await page.goto(url.split('#')[0]+zh)
 await page.waitForSelector('#guideListen:enabled')
 await page.screenshot({path:'.work/v2-zh.png'})
 await playAudio('开始有声导览')
 await page.reload()
 await page.tap('#guidePlay:enabled')
 await page.waitForSelector('#projectSound')
 assert.equal(await page.getAttribute('#projectSound','aria-pressed'),'false')
 assert.deepEqual(await page.evaluate(()=>window.starts),[])
 assert.deepEqual(errors,[])
 console.log('V2 popup passed',requests)
}finally{await browser.close();server.close()}
