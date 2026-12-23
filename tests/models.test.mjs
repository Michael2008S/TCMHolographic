import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,readFile,rm,stat,copyFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
test('不完整或取消的下载不影响旧文件，加载失败保持离线，支持重试和释放内存',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'guanluo-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 process.env.GUANLUO_HOME=dir
 // The clean source tree has no optional inference installation. Exercise
 // both detection paths without touching the developer's runtime directory.
 for(const source of ['tools/models.mjs','runtime/weights.mjs']){
   await mkdir(join(dir,source.split('/')[0]),{recursive:true})
   await copyFile(new URL('../'+source,import.meta.url),join(dir,source))
 }
 const {manager}=await import(pathToFileURL(join(dir,'tools/models.mjs')))
 const bare=await manager()
 assert.equal((await bare.snapshot()).runtime,false)
 await bare.action('qwen')
 assert.equal(bare.provider,'offline')
 const fake=join(dir,'runtime/node_modules/node-llama-cpp')
 await mkdir(fake,{recursive:true})
 await writeFile(join(fake,'package.json'),'{}')
 const file=join(dir,'teacher.gguf')
 await writeFile(file,'old')
 let called=0,disposed=false
 const low=await manager({diskInfo:async()=>({bavail:1,bsize:4096}),request:async()=>{called++;throw Error('unexpected download')}})
 await low.action('download')
 assert.match((await low.snapshot()).error,/可用空间不足/)
 assert.equal(called,0)
 assert.equal(await readFile(file,'utf8'),'old')
 const m=await manager({diskInfo:async()=>({bavail:1048576,bsize:4096}),request:async(url,{signal})=>{
   assert.ok(url.startsWith('https://huggingface.co/Qwen/'))
   if(++called===2)return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))
   return {url,ok:true,body:[Buffer.from('corrupt')]}
 },load:async()=>{
   if(called<2)throw Error('invalid')
   return Object.assign(async()=>'',{dispose(){disposed=true}})
 }})
 await m.action('download')
 assert.match((await m.snapshot()).error,/校验失败/)
 await m.action('qwen')
 assert.equal(m.provider,'offline')
 const job=m.action('download')
 for(let retry=0;retry<500&&called<2;retry++)await new Promise(r=>setTimeout(r,5))
 assert.equal(called,2)
 await m.action('cancel')
 await job
 assert.match((await m.snapshot()).error,/取消/)
 assert.equal(await readFile(file,'utf8'),'old')
 await assert.rejects(stat(file+'.part'))
 await m.action('qwen')
 assert.equal(m.provider,'qwen')
 await m.action('offline')
 assert.equal(disposed,true)
})
