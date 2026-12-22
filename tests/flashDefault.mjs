// A fresh browser profile and a server with intercepted fetch. Never use the
// real keychain, upstream credentials or a running desktop application's port.
import {chromium} from './chrome.mjs'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const home=await mkdtemp(join(tmpdir(),'guanluo-default-'))
const origin='http://127.0.0.1:4395'
const server=fork('tests/sleep-server.mjs',['--deepseek-only'],{env:{
 PATH:process.env.PATH,HOME:home,GUANLUO_HOME:home,GUANLUO_PORT:'4395',DEEPSEEK_API_KEY:'fake-sleep-key'
}})
let browser
try{
 assert((await once(server,'message',{signal:AbortSignal.timeout(15000)}))[0].ready)
 const calls=[],errors=[]
 async function start(){
   browser=await chromium.launchPersistentContext(join(home,'profile'),{channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio'],viewport:{width:1400,height:900}})
   const p=browser.pages()[0]
   p.setDefaultTimeout(15000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{
     if(r.method()==='POST'&&!r.url().endsWith('/settings/deepseek'))calls.push([new URL(r.url()).pathname,r.postDataJSON().history?.length])
   })
   await p.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
   await p.goto(origin)
   await p.waitForSelector('#loading',{state:'hidden'})
   return p
 }
 let p=await start()
 const tap=id=>p.click('#'+id)
 const check=async (on,mode=on?'on':'off')=>{
   for(const id of ['queryMode','pocketMode'])assert.equal(await p.getAttribute('#'+id,'data-mode'),mode,id)
   if(await p.isVisible('#dsStatus'))assert.equal(await p.getAttribute('#dsStatus','data-mode'),mode)
   for(const id of ['pocketCloud','teacherCloud'])assert.equal(await p.getAttribute('#'+id,'data-on'),String(on),id)
 }
 async function ask(id){
   await p.fill('#'+id,'怎么倒时差？')
   await p.press('#'+id,'Enter')
   await p.waitForFunction(s=>document.querySelector(s).textContent.includes('原有的作息'),'#pocketAnswer')
 }
 await check(true)
 const language=lang=>p.evaluate(lang=>{
   const key='guanluo.language.v1'
   localStorage.setItem(key,lang)
   window.dispatchEvent(new StorageEvent('storage',{key,newValue:lang}))
 },lang)
 await language('en')
 await tap('openPocket')
 await check(true)
 assert.match(await p.innerText('#pocketMode'),/may incur charges/)
 await p.click('#pocketCloud summary')
 assert.match(await p.innerText('#pocketCloud'),/last three turns.*DeepSeek.*cannot be recalled/s)
 await p.click('#pocketCloud summary')
 for(const text of ['Show the mitral valve','Hold at ejection','Is it open?','Show the heart and liver']){
   await p.fill('#pocketQuery',text)
   await p.press('#pocketQuery','Enter')
 }
 assert.match(await p.innerText('#pocketAnswer'),/Only supported/)
 await tap('pocketClear')
 await check(true)
 assert.deepEqual(calls,[])
 await tap('pocketClose')
 await language('zh-CN')
 await p.evaluate(()=>{location.hash='#scene/1/reading/LU-fork/plain'})
 await tap('askVerse')
 await check(true)
 await p.click('#pocketAnswer button:has-text("和另一句对读")')
 assert.match(await p.innerText('#pocketAnswer'),/從腕後.*循魚際/s)
 assert.equal(await p.locator('#pocketAnswer a').count(),2)
 assert.deepEqual(calls,[])
 await tap('pocketClear')
 await tap('pocketClose')
 await tap('home')
 await tap('help')
 await p.click('#guideFlash summary')
 assert.match(await p.innerText('#guideChatState'),/Flash 已开启.*计费/)
 assert.match(await p.innerText('#guideChatInfo'),/最近三轮问答.*保留开关/)
 await tap('close')
 await tap('openPocket')
 await check(true)
 await p.fill('#pocketQuery','用一分钟讲解心脏和肺的关系')
 await p.press('#pocketQuery','Enter')
 await p.waitForSelector('.lessonChoices')
 assert.match(await p.innerText('#pocketMode'),/联网计费/)
 await p.click('#pocketCloud summary')
 await tap('pocketErase')
 await check(true)
 assert.equal(await p.textContent('#pocketAnswer'),'')
 assert.deepEqual(calls,[])
 await ask('pocketQuery')
 await p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:true})
   document.dispatchEvent(new Event('visibilitychange'))
   delete document.hidden
   document.dispatchEvent(new Event('visibilitychange'))
 })
 await check(true)
 assert.equal(await p.textContent('#pocketAnswer'),'')
 await tap('pocketClose')
 await ask('query')
 await tap('pocketClear')
 await check(true)
 await ask('pocketQuery')
 await tap('pocketClose')
 await tap('teacherBtn')
 await tap('clearClass')
 await check(true)
 await tap('exitClass')
 await ask('query')
 assert.deepEqual(calls,[['/chat',0],['/chat',0],['/chat',0],['/chat',0]])
 await p.click('#pocketCloud summary')
 await tap('pocketAgree')
 await check(false)
 await browser.close()
 p=await start()
 await check(false)
 await tap('openPocket')
 await check(false)
 await p.fill('#pocketQuery','跨时区飞行为什么会有时差？')
 await p.press('#pocketQuery','Enter')
 await p.waitForSelector('#retryFlash')
 assert.equal(calls.length,4)
 await p.click('#pocketCloud summary')
 await tap('pocketAgree')
 await check(true)
 await browser.close()
 p=await start()
 await check(true)
 assert.equal(await p.textContent('#pocketAnswer'),'')
 await tap('models')
 await tap('dsChat')
 await check(false)
 await tap('dsChat')
 await check(true)
 await tap('close')
 // Intercept writes, so these transitions never store even a fake credential.
 await p.route('**/settings/deepseek',route=>{
   const {action,model}=route.request().postDataJSON()
   return route.fulfill({json:{source:action==='clear'?'none':'device',model:model||'deepseek-flash',providers:action==='clear'?[]:['deepseek'],storage:'mock'}})
 })
 await tap('models')
 await p.waitForSelector('#dsChat')
 for(const [model,on] of [['deepseek-v4-pro',false],['deepseek-flash',true]]){
   await p.selectOption('#dsModel',model)
   await tap('dsSave')
   await p.waitForSelector('#teacherCloud[data-on="'+on+'"]',{state:'attached'})
   await check(on,on?'on':'pro')
 }
 p.once('dialog',d=>d.accept())
 await tap('dsClear')
 await p.waitForSelector('#teacherCloud[data-on="false"]',{state:'attached'})
 await check(false,'missing')
 assert.equal(await p.isVisible('#dsChat'),false)
 assert.equal(calls.length,4)
 assert.deepEqual(errors,[])
 console.log('通过 · 默认开启、后台清理、图谱与课堂清空、两次完整重启、问答和设置同步、Pro 与删除配置停用')
}finally{
 server.kill()
 await browser?.close()
 await rm(home,{recursive:true,force:true})
}
