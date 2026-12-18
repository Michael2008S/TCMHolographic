import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const server=spawn(process.execPath,['tools/serve.mjs'],{env:{...process.env,GUANLUO_MODEL:'apple-local'},stdio:['ignore','pipe','inherit']})
let browser
try{
 const url=await new Promise((resolve,reject)=>{
   server.once('error',reject)
   server.once('exit',()=>reject(new Error('服务未启动')))
   server.stdout.once('data',data=>resolve(data.toString().trim()))
 })
 assert.equal(url,'http://127.0.0.1:4176')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader']})
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const requests=[],errors=[]
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message.slice(0,200)))
 p.on('request',r=>{if(r.method()==='POST')requests.push(r.url())})
 await p.goto(url)
 await p.waitForFunction(()=>document.querySelector('#loading').hidden)
 const ask=async(q,expected,target='#content')=>{
   await p.fill('#query',q)
   await p.press('#query','Enter')
   await p.waitForFunction(([s,t])=>document.querySelector(s).textContent.includes(t),[target,expected])
   console.log(q,'→',expected)
 }
 assert.equal(await p.isChecked('#ai'),false)
 await ask('运动时有哪些肌群','暂无对应资料')
 assert.equal(requests.length,0)
 await p.check('#ai')
 await ask('运动时有哪些肌群','肌肉 · 分层观察','#headline')
 await ask('胸腹前面的中线','任脉','#headline')
 await ask('晚上很难入睡','本机语义匹配')
 assert.match(await p.innerText('.hub'),/失眠/)
 await p.fill('#gQuery','入睡困难')
 await p.press('#gQuery','Enter')
 await p.locator('#gResults [data-graph=sleepless]').waitFor()
 assert.equal(await p.locator('#gResults button').count(),1)
 await p.fill('#gQuery','怎么学习编程')
 await p.press('#gQuery','Enter')
 await p.getByText('暂无对应节点').waitFor()
 await ask('怎么学习编程','暂无对应资料')
 await ask('合谷进针多深','仅支持教学查询')
 await ask('谁克肝','肝木','#caption')
 assert.deepEqual(requests,['intent','intent','intent','nodes','nodes','intent'].map(k=>url+'/'+k))
 assert.deepEqual(errors,[])
}finally{
 server.kill()
 await browser?.close()
}
