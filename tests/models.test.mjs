import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,readFile,rm,stat} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
test('不完整或取消的下载不影响旧文件，加载失败保持离线，支持重试和释放内存',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'guanluo-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 process.env.GUANLUO_HOME=dir
 const {manager}=await import('../tools/models.mjs')
 const file=join(dir,'teacher.gguf')
 await writeFile(file,'old')
 let called=0,disposed=false
 const m=await manager({request:async(url,{signal})=>{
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
 while(called<2)await new Promise(r=>setTimeout(r,5))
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
