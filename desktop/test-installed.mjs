// Test the installed service through the bundled Electron runtime on the
// native CPU, including headless Intel VMs with no Metal device.
import {execFileSync,fork} from 'node:child_process'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {createHash,randomBytes} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {buildInfo} from '../tools/build-info.mjs'
import pkg from '../package.json' with {type:'json'}

const [contents,arch='x64']=process.argv.slice(2)
assert(['arm64','x64'].includes(arch))
const expected=await readFile('dist/index.html','utf8')
const info=buildInfo(expected,pkg.version)
if(contents==='--verify-transfer'){
 const meta=JSON.parse(await readFile('release/darwin-x64/darwin-x64.json'))
 assert.equal(meta.commit,process.env.GITHUB_SHA)
 assert.equal(meta.target,'darwin-x64')
 assert.equal(meta.file,'GuanLuo-'+info.version+'-mac-x64.pkg')
 assert.equal(meta.id,info.id)
 assert.equal(meta.version,info.version)
 const bytes=await readFile(join('release/darwin-x64',meta.file))
 assert.equal(bytes.length,meta.size)
 assert.equal(createHash('sha256').update(bytes).digest('hex'),meta.sha256)
 console.log('Verified original Intel installer',meta.sha256)
}else{
 const exe=resolve(contents,'MacOS','观络')
 const service=resolve(contents,'Resources','guanluo')
 const home=await mkdtemp(join(tmpdir(),'guanluo-check-'))
 const key=randomBytes(24).toString('hex')
 const origin='http://127.0.0.1:4194/'
 const env={ELECTRON_RUN_AS_NODE:'1',PATH:process.env.PATH,HOME:home,GUANLUO_HOME:home,GUANLUO_PORT:'4194',GUANLUO_SECRET:key}
 let child
 try{
   assert.equal(execFileSync(exe,['-p','process.arch'],{env,encoding:'utf8',timeout:120000}).trim(),arch)
   assert.deepEqual(JSON.parse(await readFile(join(service,'build-info.json'))),info)
   child=fork(join(service,'service-entry.cjs'),['--deepseek-only','--dictation'],{execPath:exe,execArgv:[],env,cwd:home,timeout:150000})
   const [ready]=await Promise.race([once(child,'message'),once(child,'exit').then(()=>{throw Error('安装包服务意外退出')})])
   assert.deepEqual(ready,{ready:true,...info})
   assert.equal((await fetch(origin)).status,403)
   const response=await fetch(origin,{headers:{'X-Desktop-Session':key}})
   assert.equal(response.status,200)
   const html=await response.text()
   assert(html.replace(/<body [^>]+>/,'<body>')===expected,'安装包与当前源码的页面不同')
   console.log('Verified installed runtime, service, session and page',arch,info.id)
 }finally{
   if(child&&child.exitCode===null&&!child.signalCode){
     const done=once(child,'exit')
     child.kill()
     await done
   }
   await rm(home,{recursive:true,force:true})
 }
}
