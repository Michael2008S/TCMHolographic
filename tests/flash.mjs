import {fork} from 'node:child_process'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import {chromium} from './chrome.mjs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
const live=process.argv.includes('--allow-billing')
const secret=randomBytes(24).toString('hex')
await mkdir('.work/v33',{recursive:true})
const child=fork('tests/flash-server.mjs',['--deepseek-only',...(live?['--allow-billing']:[])],{env:{
 HOME:process.env.HOME,PATH:process.env.PATH,GUANLUO_SECRET:secret,GUANLUO_PORT:'4399',
 ...(!live?{GUANLUO_HOME:resolve('.work/v33/test-profile'),DEEPSEEK_API_KEY:'mock-qa-key'}:{})
}})
let browser,p
const origin='http://127.0.0.1:4399'
try{
 assert((await once(child,'message',{signal:AbortSignal.timeout(20000)}))[0].ready)
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
 p=await browser.newPage({viewport:{width:1400,height:900}})
 p.setDefaultTimeout(10000)
 await p.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue({headers:{...route.request().headers(),'x-desktop-session':secret}}):route.abort())
 const errors=[],posts=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('request',r=>{if(r.method()==='POST')posts.push(new URL(r.url()).pathname)})
 await p.goto(origin)
 await p.waitForSelector('#loading',{state:'hidden'})
 const tap=s=>p.click('#'+s)
 const ask=async(id,q)=>{
  await p.fill('#'+id,q)
  await p.press('#'+id,'Enter')
 }
 const send=async(id,q,dest=id==='pocketQuery'?'#pocketAnswer':'#transcript')=>{
   const response=p.waitForResponse(r=>r.url().endsWith('/chat'),{timeout:32000})
   await ask(id,q)
   const r=await response
   assert.equal(r.status(),200)
   const a=await r.json()
   console.log('reply',a.scene,a.lines?.join(''),a.refs)
   assert(a.lines)
   await p.waitForFunction(([s,text])=>document.querySelector(s).textContent.includes(text),[dest,a.lines[0]])
   await p.waitForTimeout(650)
   console.log('3D',await p.textContent('#headline'))
   return a
 }
 await tap('startAsk')
 assert.equal(await p.getAttribute('#pocketCloud','data-on'),'true')
 assert.equal(await p.getAttribute('#teacherCloud','data-on'),'true')
 await p.click('#pocketCloud summary')
 await tap('pocketAgree')
 assert.equal(await p.getAttribute('#teacherCloud','data-on'),'false')
 await ask('pocketQuery','你好')
 assert.match(await p.innerText('#pocketAnswer'),/你好，我是观络/)
 await ask('pocketQuery','请介绍肺经的循行方向和穴位。')
 assert.deepEqual(posts,[])
 await tap('pocketClear')
 await tap('pocketClose')
 const sample='跨时区飞行为什么会有时差？'
 await ask('query',sample)
 await tap('retryFlash')
 assert.equal(await p.inputValue('#pocketQuery'),sample)
 assert.match(await p.innerText('#pocketAgree'),/发送/)
 assert.deepEqual(posts,[])
 await tap('pocketClear')
 await p.click('#pocketCloud summary')
 await tap('pocketAgree')
 for(const q of ['你好','我失眠吃什么药','我的电话是13800138000'])await ask('pocketQuery',q)
 assert.deepEqual(posts,[])
 await tap('pocketClose')
 await send('query','请介绍肺经的循行方向和穴位。','#pocketAnswer')
 assert.match(await p.textContent('#headline'),/肺经/)
 assert(await p.isVisible('#pocketAnswer .chatRefs'))
 await p.screenshot({path:'.work/v33/pocket.png'})
 await tap('pocketClose')
 await tap('teacherBtn')
 assert.equal(await p.getAttribute('#teacherCloud','data-on'),'true')
 await send('query','那它的主线止于哪里？')
 assert(await p.isVisible('#transcript .chatRefs'))
 await p.screenshot({path:'.work/v33/teacher.png'})
 await send('query','跨时区飞行为什么会有时差？')
 await tap('exitClass')
 await tap('openPocket')
 await send('pocketQuery','光线在调整这个节律时有什么作用？')
 await ask('pocketQuery','胃经有多少个穴位？')
 assert.match(await p.textContent('#pocketAnswer'),/45 个穴位/)
 await ask('pocketQuery','那它的第一个穴位是什么？')
 assert.match(await p.textContent('#pocketAnswer'),/承泣/)
 await tap('pocketClear')
 assert.equal(await p.getAttribute('#teacherCloud','data-on'),'true')
 assert.equal(await p.textContent('#transcript'),'')
 assert.deepEqual(posts,['/chat','/chat','/chat','/chat'])
 assert.deepEqual(errors,[])
 console.log('共享上下文、入口切换、三维定位和清空通过')
}catch(e){
 if(p)await p.screenshot({path:'.work/v33/failed.png'}).catch(()=>{})
 throw e
}finally{child.kill();await browser?.close()}
