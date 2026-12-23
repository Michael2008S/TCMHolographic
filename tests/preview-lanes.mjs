import {constants as fileFlags} from 'node:fs'
import {cp,mkdir,readdir,symlink,rename,realpath,lstat} from 'node:fs/promises'
import {join,resolve,basename} from 'node:path'
import {scratch} from '../tools/workspace-cleanup.mjs'

async function preserve(source,target,conflicts){
 for(const entry of await readdir(source,{withFileTypes:true})){
   const from=join(source,entry.name),to=join(target,entry.name)
   const exists=await lstat(to).catch(e=>{if(e.code!=='ENOENT')throw e})
   if(!exists)await rename(from,to)
   else if(entry.isDirectory()&&exists.isDirectory())await preserve(from,to,join(conflicts,entry.name))
   else{
     await mkdir(conflicts,{recursive:true})
     await rename(from,join(conflicts,entry.name))
   }
 }
}

// Browser scripts resolve a mix of relative and import.meta.url paths. Give
// the second lane its own sources, build and output tree, including review data.
export async function withLane(run){
 if(!/^(validation|focus)-[a-zA-Z0-9]{6}$/.test(basename(process.cwd())))throw Error('并行仅供独立回归目录使用')
 await scratch(resolve('.work'),'lane-',async dir=>{
   for(const name of await readdir('.')){
     if(['.git','.work','node_modules','logs','progress.json'].includes(name))continue
     await cp(name,join(dir,name),{recursive:true,mode:fileFlags.COPYFILE_FICLONE})
   }
   await symlink(await realpath('node_modules'),join(dir,'node_modules'),process.platform==='win32'?'junction':'dir')
   const work=join(dir,'.work')
   await mkdir(join(work,'next'),{recursive:true})
   for(const file of await readdir('.work')){
     if(/^review[.]/.test(file))await cp(join('.work',file),join(work,file),{mode:fileFlags.COPYFILE_FICLONE})
   }
   try{await run(dir)}
   finally{await preserve(work,'.work','.work/duplicate-evidence')}
 })
}

import {pressure} from './metrics.mjs'
import {setTimeout as wait} from 'node:timers/promises'
export async function schedule(selected,lanes,execute,times={}){
 const queue=[],serial=[]
 for(const row of selected)(['site','film','workbench'].includes(row[0])?serial:queue).push(row)
 if(lanes.length>1)queue.sort(([a],[b])=>(times[b]||0)-(times[a]||0))
 async function worker(dir){
   while(queue.length){
     // Only pause admission on the secondary worker, never stall the main one.
     if(dir!==lanes[0]&&pressure()){
       await wait(1200)
       if(pressure()&&queue.length<2)return
     }
     if(queue.length)await execute(...queue.shift(),dir)
   }
 }
 const outcomes=await Promise.allSettled(lanes.map(worker))
 for(const result of outcomes)if(result.status==='rejected')throw result.reason
 for(const row of serial)await execute(...row,lanes[0])
}
