import {createHash,randomUUID} from 'node:crypto'
import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {buildInfo} from '../tools/build-info.mjs'

const sha=data=>createHash('sha256').update(data).digest('hex')
export function cacheKey(commit,lock){
 if(!/^[a-f0-9]{40}$/.test(commit))throw Error('只缓存完整提交标识')
 return sha(JSON.stringify([1,commit,process.version,process.platform,process.arch,sha(lock)]))
}
export function sampleVersions(versions,published){
 const points=new Set([versions[0][0],versions.at(-1)[0],published,'4.0.0-preview.1','3.8.1-preview.1','4.2.0-preview.1',
   '4.13.0-preview.1','4.14.0-preview.1','4.15.0-preview.1'])
 return versions.filter(([version])=>points.has(version))
}
export async function cachedPage({dir,key,version,target,rebuild,disabled=false}){
 if(disabled){await rebuild();return false}
 if(!/^[a-f0-9]{64}$/.test(key))throw Error('无效缓存键')
 const file=join(dir,key)
 let page
 try{
   const bytes=await readFile(file)
   const data=bytes.subarray(65)
   if(bytes.subarray(0,65).toString()!==sha(data)+'\n')throw Error('校验失败')
   buildInfo(data.toString(),version)
   page=data
 }catch(e){
   if(e.code!=='ENOENT')console.warn('重新生成历史页面',version,e.message)
 }
 if(page){
   await writeFile(target,page)
   return true
 }
 await rebuild()
 const tmp=file+'.'+randomUUID()
 try{
   page=await readFile(target)
   buildInfo(page.toString(),version)
   await mkdir(dir,{recursive:true})
   await writeFile(tmp,Buffer.concat([Buffer.from(sha(page)+'\n'),page]),{flag:'wx'})
   await rename(tmp,file)
 }catch(e){console.warn('无法缓存历史页面',version,e.message)}
 finally{await rm(tmp,{force:true}).catch(()=>{})}
 return false
}

// Prepare only an empty isolated page while validating the preceding one.
// Never navigate two historical scenes concurrently.
export async function pipeline(items,create,visit){
 const open=()=>Promise.resolve().then(create).then(page=>({page}),error=>({error}))
 let pending=items.length?open():null
 try{
   for(const [index,item] of items.entries()){
     const result=await pending
     pending=null
     if(result.error)throw result.error
     if(index+1<items.length)pending=open()
     try{await visit(result.page,item,index)}
     finally{await result.page.close()}
   }
 }finally{
   if(pending)await (await pending).page?.close()
 }
}
