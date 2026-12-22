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
