import {chromium} from './chrome.mjs'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
const home=await mkdtemp(resolve('.work/model-test-'))
const port=4186,origin='http://127.0.0.1:'+port
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
let child
async function start(){
 child=fork('tools/serve.mjs',[],{env:{...process.env,GUANLUO_PORT:String(port),GUANLUO_HOME:home,GUANLUO_TEACHER:'0',GUANLUO_MODEL:''}})
 await Promise.race([once(child,'message'),once(child,'exit').then(()=>{throw Error('启动失败')})])
}
async function stop(){const exit=once(child,'exit');child.kill();await exit}
try{
 await start()
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,220)))
 p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,160))})
 p.setDefaultTimeout(35000)
 // The response already names the provider before the 3D scene and
 // model controls have been initialized. Wait for both after each reload.
 const ready=async provider=>{
   await p.waitForSelector('body[data-teacher='+provider+'] #loading[hidden]',{state:'attached'})
 }
 await p.goto(origin)
 await ready('offline')
 const click=s=>p.locator(s).click()
 assert.equal((await fetch(origin+'/models/delete',{method:'POST',headers:{origin}})).status,403)
 await click('#models')
 await p.setInputFiles('#modelFile','.work/teacher.gguf')
 await p.waitForSelector('[data-op=qwen]')
 await p.screenshot({path:'.work/models.png'})
 const checked=p.waitForResponse(r=>r.url()===origin+'/models/check'&&r.status()===200)
 await click('[data-op=check]')
 assert.equal((await (await checked).json()).verified,true)
 await p.waitForFunction(()=>document.querySelector('#modelStatus').innerText.includes('通过'))
 await click('[data-op=qwen]')
 await ready('qwen')
 const reply=await p.evaluate(async()=>await (await fetch('/teach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:'甘草归哪些经',previous:[]})})).json())
 console.log(reply.mode,reply.text.slice(0,90))
 assert.equal(reply.mode,'generated')
 await stop()
 await start()
 await p.reload()
 await ready('qwen')
 await click('#models')
 await click('[data-op=offline]')
 await ready('offline')
 await click('#models')
 p.once('dialog',d=>d.accept())
 await click('[data-op=delete]')
 await p.waitForFunction(()=>document.querySelector('#modelStatus').innerText.includes('尚未安装'))
 await assert.rejects(readFile(home+'/teacher.gguf'),{code:'ENOENT'})
 assert.deepEqual(errors,[])
 console.log('真实 GGUF 导入、校验、生成、重启、停用和删除均通过')
}finally{
 await browser.close()
 if(child?.exitCode===null&&!child.signalCode)await stop()
 await rm(home,{recursive:true,force:true})
}
