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
// Publish intent before choosing a sequence number. Concurrent entrants can
// choose the same number, in which case their unique file names break ties.
export async function reserve(dir,info={}){
 await mkdir(dir,{recursive:true})
 const id=process.pid+'-'+randomUUID()
 const prefix=join(dir,id)
 const release=async()=>{for(const ext of ['.waiting','.ticket','.tmp'])await rm(prefix+ext,{force:true})}
 async function entries(){
   const list=[]
   for(const name of await readdir(dir)){
     if(!/^\d+-[a-f0-9-]+\.(waiting|ticket)$/.test(name)||name.startsWith(id+'.'))continue
     if(!alive(Number(name.split('-')[0]))){
       await rm(join(dir,name),{force:true})
       continue
     }
     if(name.endsWith('.waiting'))list.push({name,number:0})
     else try{
       list.push({name,number:JSON.parse(await readFile(join(dir,name),'utf8')).number})
     }catch(e){if(e.code!=='ENOENT')throw e}
   }
   return list
 }
 await writeFile(prefix+'.waiting','')
 try{
   const number=1+Math.max(0,...(await entries()).map(t=>t.number))
   await writeFile(prefix+'.tmp',JSON.stringify({...info,number}))
   await rename(prefix+'.tmp',prefix+'.ticket')
   await rm(prefix+'.waiting')
   while((await entries()).some(t=>t.number<number||t.number===number&&t.name<id+'.ticket'))await wait(500)
   return release
 }catch(e){await release();throw e}
}

// Older branches do not publish tickets. Only block on active log handles,
// never on a directory left behind by an interrupted run.
export async function legacyBusy(own,probe=hasOpenLogs){
 const paths=execFileSync('git',['worktree','list','--porcelain','-z'],{encoding:'utf8'}).split('\0')
 const logs=[]
 for(const row of paths.filter(p=>p.startsWith('worktree '))){
   const work=join(row.slice(9),'.work')
   for(const dir of await readdir(work).catch(()=>[])){
     if(!/^(validation|focus)-[a-zA-Z0-9]{6}$/.test(dir))continue
     const root=join(work,dir)
     if(root===own)continue
     if(await readFile(join(root,'results.json')).then(()=>true,()=>false))continue
     for(const name of await readdir(join(root,'logs')).catch(()=>[])){
       if(name.endsWith('.log'))logs.push(join(root,'logs',name))
     }
   }
 }
 return logs.length>0&&probe(logs)
}
function hasOpenLogs(logs){
 try{return !!execFileSync('lsof',['-nP','-t',...logs],{timeout:4000,stdio:['ignore','pipe','ignore']}).length}
 catch(e){return !!e.stdout?.length}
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


// Legacy runners do not know about the queue. Only gate this runner's
// next case, never signal a browser or suspend an in-flight assertion.
export function monitorLegacy(cwd,probe=legacyBusy,period=10000){
 const marker=join(cwd,'.work','yield-to-legacy')
 const overlaps=[]
 let running,paused=false
 async function update(){
   const busy=await probe(cwd)
   if(busy===paused)return
   if(busy){
     await writeFile(marker,'')
     overlaps.push({start:Date.now()})
   }else{
     await rm(marker,{force:true})
     overlaps.at(-1).end=Date.now()
   }
   paused=busy
 }
 let failure
 function poll(){
   if(!running)running=update().catch(async error=>{
     failure=error
     await rm(marker,{force:true}).catch(()=>{})
   }).finally(()=>{running=null})
   return running
 }
 const timer=setInterval(poll,period)
 timer.unref()
 return {poll,async stop(){
   clearInterval(timer)
   await running
   await rm(marker,{force:true})
   if(failure)throw failure
   return overlaps
 }}
}

import {access} from 'node:fs/promises'
export async function checkpoint(root=process.env.GUANLUO_TEST_OWNER){
 if(!root)return
 while(await access(join(root,'.work','yield-to-legacy')).then(()=>true,e=>{
   if(e.code!=='ENOENT')throw e
   return false
 }))await wait(500)
}
