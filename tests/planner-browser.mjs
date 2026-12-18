import pkg from '../package.json' with {type:'json'}
import {fork} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {chromium,devices} from 'playwright'
import {resolve} from 'node:path'
const port=4197,origin='http://127.0.0.1:'+port
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const child=fork('tests/planner-server.mjs',[],{env:{...process.env,GUANLUO_PORT:String(port),GUANLUO_HOME:resolve('.work/planner-test'),GUANLUO_TEACHER:'0',GUANLUO_MODEL:'',GUANLUO_OLLAMA_MODEL:'demo',DEEPSEEK_API_KEY:'fake-server-secret',GUANLUO_DEEPSEEK_MODEL:'deepseek-flash'}})
try{
 await Promise.race([once(child,'message'),once(child,'exit').then(()=>{throw Error('启动失败')})])
 const p=await browser.newPage({...devices['iPhone 13'],deviceScaleFactor:1})
 const errors=[],sent=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.url().endsWith('/plan'))sent.push(r.postDataJSON())})
 await p.goto(origin)
 await p.waitForSelector('#loading',{state:'hidden'})
 assert(!(await p.content()).includes('fake-server-secret'))
 assert.equal((await fetch(origin+'/plan',{method:'POST',body:'{}'})).status,403)
 await p.tap('#help')
 assert.match(await p.innerText('#edition'),/本机服务 · 构建 [a-f0-9]{10}/)
 assert((await p.innerText('#edition')).includes(pkg.version))
 await p.tap('#close')
 await p.tap('#openPocket')
 await p.fill('#pocketQuery','先看肺部，再看剖面，最后沿肺经漫游')
 await p.tap('#pocketForm button')
 await p.tap('.planCard summary')
 assert.equal(sent.length,0)
 await p.getByText('同意并用 DeepSeek 编排',{exact:true}).tap()
 await p.getByText('DeepSeek 已编排',{exact:false}).waitFor()
 assert.deepEqual(sent[0],{provider:'deepseek',keys:['organ:lungs','slice:lungs','route:LU'],consent:true})
 assert.match(await p.innerText('.planCard'),/11秒/)
 await p.screenshot({path:'.work/phase-provider.png'})
 await p.getByText('恢复本机方案',{exact:true}).tap()
 assert.doesNotMatch(await p.innerText('.planCard'),/11秒/)
 await p.getByText('用 Ollama 编排',{exact:true}).tap()
 await p.getByText('Ollama 已编排',{exact:false}).waitFor()
 assert.match(await p.innerText('.planCard'),/矢状 8秒/)
 await p.screenshot({path:'.work/phase-ollama.png'})
 await p.route('**/plan',route=>route.fulfill({status:502}))
 await p.getByText('用 Ollama 编排',{exact:true}).tap()
 await p.getByText('已保留本机方案',{exact:false}).waitFor()
 assert.doesNotMatch(await p.innerText('.planCard'),/矢状 8秒/)
 await p.tap('#playPlan')
 await p.waitForSelector('#projection')
 assert.deepEqual(errors,[])
 console.log('真实本机服务与浏览器通过，外部模型使用模拟响应')
}finally{child.kill();await browser.close()}
