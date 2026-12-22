import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from './chrome.mjs'
import {verify,available} from '../speech/assets.mjs'

assert(available,'请先执行 npm run speech:setup')
await verify()
const port='4198',origin='http://127.0.0.1:'+port
const service=fork('tools/serve.mjs',[],{env:{...process.env,GUANLUO_MODEL:'',GUANLUO_TEACHER:'0',GUANLUO_PORT:port}})
let browser
try{
 await Promise.race([once(service,'message'),once(service,'exit').then(()=>{throw Error('启动失败')})])
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-networking','--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1280,height:820}})
 page.setDefaultTimeout(55000)
 const failures=[],responses=[]
 page.on('pageerror',e=>failures.push(e.message.slice(0,130)))
 page.on('response',r=>{if(r.url().endsWith('/speech/speak'))responses.push(r.status())})
 await page.route('**/*',r=>{
   if(r.request().url().startsWith(origin+'/'))return r.continue()
   failures.push('external request');return r.abort()
 })
 await page.addInitScript(()=>{
   window.clips=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     const data=this.buffer.getChannelData(0)
     const row={at:performance.now(),seconds:this.buffer.duration,rms:Math.sqrt(data.reduce((v,s)=>v+s*s,0)/data.length)}
     this.addEventListener('ended',()=>row.ended=performance.now())
     window.clips.push(row)
     return start.apply(this,args)
   }
 })
 await page.goto(origin)
 const click=id=>page.click('#'+id)
 const wait=fn=>page.waitForFunction(fn)
 await wait(()=>document.querySelector('#loading').hidden)
 await click('teacherBtn')
 assert.equal(await page.locator('#speaker option[value^=guanluo-kokoro]').count(),4)
 assert.equal((await fetch(origin+'/speech/speak',{method:'POST',headers:{origin}})).status,403)
 await page.evaluate(()=>document.querySelector('#voicePreview').addEventListener('click',()=>window.clickedAt=performance.now()))
 await click('voicePreview')
 await wait(()=>clips.length===2)
 await click('voiceStop')
 await wait(()=>!!clips[1].ended)
 const samples=await page.evaluate(()=>clips)
 console.log('试听',samples)
 console.log('点击到首段播放 ms',samples[0].at-await page.evaluate(()=>clickedAt))
 assert(samples.every(c=>c.rms>.008&&c.rms<.4&&c.seconds>1))
 assert(samples[0].ended<=samples[1].at)
 assert(samples[1].ended-samples[1].at<samples[1].seconds*1000)
 await page.selectOption('#speaker','guanluo-kokoro-60')
 await page.uncheck('#silent')
 await page.selectOption('#lectureList','LU')
 await click('lecturePlay')
 await wait(()=>!document.querySelector('#neuralState').hidden)
 await click('lecturePlay')
 assert.equal(await page.innerText('#lecturePlay'),'继续讲课')
 await page.waitForTimeout(450)
 assert.equal(await page.evaluate(()=>clips.length),2)
 await click('lecturePlay')
 await wait(()=>clips.length===3)
 const bookmark=await page.innerText('#lectureText .current')
 await click('interrupt')
 await wait(()=>!!clips[2].ended)
 await page.waitForTimeout(500)
 assert.equal(await page.evaluate(()=>clips.length),3)
 await page.fill('#query','继续讲课')
 const fetched=responses.filter(n=>n===200).length
 await page.press('#query','Enter')
 await wait(()=>clips.length===4)
 assert.equal(responses.filter(n=>n===200).length,fetched,'续讲应复用首句缓存')
 assert.equal(await page.innerText('#lectureText .current'),bookmark)
 await click('voiceStop')
 await page.reload()
 await click('teacherBtn')
 assert.equal(await page.inputValue('#speaker'),'guanluo-kokoro-60')
 await page.route('**/speech/speak',r=>r.fulfill({status:503}))
 await click('voicePreview')
 await wait(()=>document.querySelector('#voiceStatus').textContent.includes('系统音色')||document.querySelector('#voiceStatus').textContent.includes('切换到文字'))
 assert.deepEqual(failures,[])
 assert(responses.filter(n=>n===200).length>=3)
 console.log('本机神经朗读、取消合成、播放打断、续讲、音色记忆及故障回退通过')
}finally{
 await browser?.close()
 service.kill()
}
