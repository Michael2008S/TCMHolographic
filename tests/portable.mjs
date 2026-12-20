import {packService} from '../tools/pack-service.mjs'
import {readFile,writeFile,mkdtemp,rm,readdir,rename} from 'node:fs/promises'
import {execFileSync,fork} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createServer} from 'node:net'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const temp=await mkdtemp(join(tmpdir(),'guanluo-portable-'))
let child
try{
 const root=await packService(temp)
 const {version,id}=JSON.parse(await readFile(join(root,'build-info.json')))
 const files=await readdir(root,{recursive:true})
 assert(!files.some(s=>/\.work|\.env|\.gguf|\.bin|\.pem|\.(p12|p8|key)$/.test(s)))
 for(const file of ['课堂讲稿复核清单.md','病机与图谱复核清单.md','data/teaching-graph.json']){
   assert((await readFile(join(root,file))).equals(await readFile(file)),file)
 }
 const guide=await readFile(join(root,'启动说明.md'),'utf8')
 assert(guide.includes('](docs/projection.md)'))
 assert(guide.includes(version)&&guide.includes(id))
 for(const name of ['docs/projection.md','docs/flash.md']){
   assert((await readFile(join(root,name))).equals(await readFile(name)),name)
 }
 const portServer=createServer().listen(0,'127.0.0.1')
 await once(portServer,'listening')
 const port=portServer.address().port
 await new Promise(r=>portServer.close(r))
 const env={PATH:process.env.PATH,HOME:temp,GUANLUO_HOME:join(temp,'config'),GUANLUO_PORT:String(port)}
 if(process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot
 const state=execFileSync(process.execPath,['tools/check-provider.mjs'],{cwd:root,env,encoding:'utf8'})
 assert.match(state,/未发送请求/)
 child=fork(join(root,'tools/serve.mjs'),[],{env,cwd:temp,silent:true})
 child.stderr.on('data',data=>process.stderr.write(data))
 const out=once(child.stdout,'data')
 const [ready]=await Promise.race([once(child,'message'),once(child,'exit').then(()=>{throw Error('便携服务未启动')})])
 assert.deepEqual(ready,{ready:true,version,id})
 const origin='http://127.0.0.1:'+port
 assert.equal((await out)[0].toString().trim(),origin)
 const pageFile=join(root,'dist/index.html')
 const page=await readFile(pageFile,'utf8')
 const refresh=async (html,status,expectedId)=>{
   if(html){
     await writeFile(pageFile+'.next',html)
     await rename(pageFile+'.next',pageFile)
   }
   const res=await fetch(origin)
   assert.equal(res.status,status)
   const content=await res.text()
   if(expectedId){
     assert.equal(res.headers.get('x-guanluo-build'),expectedId)
     assert.ok(content.includes('data-models=')&&content.includes(expectedId))
   }else assert(!content.includes('data-models='))
 }
 await refresh('',200,id)
 await refresh(page.replaceAll(version,'0.9.0'),503)
 const next=id==='0011001100'?'ffeeddccbb':'0011001100'
 await refresh(page.replaceAll(id,next),200,next)
 await refresh(page,200,id)
 console.log('独立目录启动、模型配置、拒绝旧版本、更新页面和重新加载通过',version,id)
}finally{
 if(child&&child.exitCode===null&&child.signalCode===null){const exit=once(child,'exit');child.kill();await exit}
 await rm(temp,{recursive:true,force:true})
}
