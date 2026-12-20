import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {mkdtemp,rm,copyFile,writeFile,readFile,mkdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import startup from '../desktop/startup.cjs'
import {stageService} from '../tools/service-files.mjs'
const {issue,waitForService}=startup
const folder=await mkdtemp(join(tmpdir(),'guanluo-recovery-')),user=join(folder,'profile')
const service=join(folder,'service'),file=join(service,'service-entry.cjs')
const busy=createServer()
let child
try{
 await mkdir(user)
 await writeFile(join(user,'untouched.txt'),'fictional profile')
 const {id,version}=await stageService(service)
 await copyFile('desktop/service-entry.cjs',file)
 await copyFile('package.json',join(service,'package.json'))
 busy.listen(0,'127.0.0.1')
 await once(busy,'listening')
 const port=busy.address().port,url='http://127.0.0.1:'+port+'/'
 const losses=[]
 const launch=async()=>{
   child=fork(file,['--deepseek-only'],{cwd:user,execArgv:[],env:{PATH:process.env.PATH,HOME:user,GUANLUO_HOME:user,GUANLUO_SECRET:'temporary',GUANLUO_PORT:String(port)}})
   await waitForService(child,{version,guanluoBuild:id},e=>losses.push(issue(e).code),15000)
 }
 const exited=async()=>{if(child.exitCode===null&&!child.signalCode)await once(child,'exit',{signal:AbortSignal.timeout(5000)})}
 await assert.rejects(launch(),e=>issue(e).code==='PORT')
 await exited()
 await new Promise(resolve=>busy.close(resolve))
 await launch()
 assert.equal((await fetch(url)).status,403)
 const ok=await fetch(url,{headers:{'X-Desktop-Session':'temporary'}})
 assert.equal(ok.headers.get('X-Guanluo-Build'),id)
 await ok.body.cancel()
 child.kill()
 await exited()
 assert.deepEqual(losses,['EXIT'])
 await writeFile(join(service,'dist/index.html'),'<html></html>')
 await assert.rejects(launch(),e=>issue(e).code==='VERSION')
 await exited()
 await rm(join(service,'dist/index.html'))
 await assert.rejects(launch(),e=>issue(e).code==='MISSING')
 await exited()
 assert.deepEqual(losses,['EXIT'])
 assert.equal(await readFile(join(user,'untouched.txt'),'utf8'),'fictional profile')
 console.log('通过 桌面服务冲突、原址重试、会话隔离、异常退出、版本和缺失文件')
}finally{
 if(busy.listening)busy.close()
 if(child&&child.exitCode===null&&!child.signalCode)child.kill()
 await rm(folder,{recursive:true,force:true})
}
