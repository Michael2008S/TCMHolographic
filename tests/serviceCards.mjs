// Exercise the actual desktop HTTP policy as well as the standalone file.
import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
const home=await mkdtemp(join(tmpdir(),'guanluo-cards-'))
const socket=createServer().listen(0,'127.0.0.1')
await once(socket,'listening')
const port=socket.address().port,url='http://127.0.0.1:'+port+'/'
await new Promise(resolve=>socket.close(resolve))
const server=fork('tools/serve.mjs',['--deepseek-only'],{env:{PATH:process.env.PATH,HOME:home,GUANLUO_HOME:home,GUANLUO_PORT:String(port)}})
try{
 assert((await once(server,'message',{signal:AbortSignal.timeout(20000)}))[0].ready)
 const response=await fetch(url,{method:'GET'})
 const policy=response.headers.get('content-security-policy')
 await response.body.cancel()
 const errors=[]
 await preview(async({p,tap,ask})=>{
   p.on('console',m=>{if(/content security policy/i.test(m.text()))errors.push(m.text().split('blob:')[0].slice(0,120))})
   await tap('#startAsk')
   await ask('用一分钟讲解右侧列缺')
   await tap('#playPlan')
   await tap('#projectNext')
   await tap('#shareScene')
   // scene.fly uses a 500 ms camera tween. Capture only after the renderer
   // has drawn the end pose, including when the sharing dialog opens early.
   await p.evaluate(()=>new Promise(done=>{
     const end=performance.now()+500
     function frame(now){
       if(now<end)requestAnimationFrame(frame)
       else requestAnimationFrame(()=>done())
     }
     requestAnimationFrame(frame)
   }))
   await tap('#makeBook')
   const frame=p.frameLocator('#bookView')
   await p.locator('#bookView').waitFor()
   await p.waitForTimeout(200)
   assert.deepEqual(errors,[])
   await frame.locator('#frame').fill('15')
   await frame.locator('#reset').click()
   assert.equal(await frame.locator('#frame').inputValue(),'9')
   await tap('#seriesOptions summary')
   await tap('#seriesChoices input[value="0"]')
   await tap('#seriesChoices input[value="5"]')
   await tap('#makeSeries')
   await frame.locator('#timeline').waitFor({timeout:60000})
   await frame.locator('#next').click()
   assert.equal(await frame.locator('#timeline').inputValue(),'25')
   assert(!((await p.getAttribute('#bookView','sandbox')).includes('allow-same-origin')))
   assert.deepEqual(errors,[])
   assert.match(policy,/frame-src blob:;/)
   assert.match(policy,/frame-ancestors 'none'/)
 },{phone:false,url})
}finally{
 if(server.exitCode===null&&server.signalCode===null){server.kill();await once(server,'exit')}
 await rm(home,{recursive:true,force:true})
}
