import {mkdir,readdir,readFile,writeFile,rename,rm} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'

export function shared(){
 return join(execFileSync('git',['rev-parse','--path-format=absolute','--git-common-dir'],{encoding:'utf8'}).trim(),'guanluo-tests')
}
export function alive(pid){
 try{process.kill(pid,0);return true}catch(e){return e.code!=='ESRCH'}
}
// Atomic publication, unique filenames, FIFO. A dead owner never blocks a later run.
export async function reserve(dir,info={}){
 await mkdir(dir,{recursive:true})
 const id=Date.now()+'-'+process.pid+'-'+randomUUID()+'.json'
 const file=join(dir,id)
 await writeFile(file+'.tmp',JSON.stringify(info))
 await rename(file+'.tmp',file)
 const release=()=>rm(file,{force:true})
 try{
   for(;;){
     let busy=false
     for(const name of await readdir(dir)){
       if(name>=id||!/^\d+-\d+-[a-f0-9-]+\.json$/.test(name))continue
       if(!alive(Number(name.split('-')[1]))){
         await rm(join(dir,name),{force:true})
         continue
       }
       busy=true
     }
     if(!busy)return release
     await wait(500)
   }
 }catch(e){await release();throw e}
}

import {createHash} from 'node:crypto'
import {realpath} from 'node:fs/promises'
export async function signature(cwd,files,options){
 const hash=createHash('sha256')
 hash.update(JSON.stringify([process.execPath,process.version,process.arch,process.platform,
   await realpath(join(cwd,'node_modules')),options]))
 for(const file of [...files].sort()){
   const bytes=await readFile(join(cwd,file)).catch(e=>{if(e.code!=='ENOENT')throw e})
   hash.update(JSON.stringify([file,bytes?.length??null]))
   if(bytes)hash.update(bytes)
 }
 return hash.digest('hex')
}
export async function concurrentSuccess(path,started,key){
 try{
   const ref=JSON.parse(await readFile(path,'utf8'))
   if(ref.key!==key||ref.end<started||ref.start>started)return
   const report=JSON.parse(await readFile(join(ref.cwd,'results.json'),'utf8'))
   if(report.success&&report.signature===key&&report.mode!=='full')return ref.cwd
 }catch{/* Missing or incomplete receipts always require execution. */}
}
