// Send child output to disk directly, including large TAP and Playwright logs.
import {open,writeFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'

export async function logged(cwd,name,args,env,extra={}){
 const log='logs/'+name.replaceAll(':','-')+'.log'
 await mkdir(join(cwd,'logs'),{recursive:true})
 const fd=await open(join(cwd,log),'w')
 const start=Date.now()
 try{
   const child=spawn(process.execPath,args,{cwd,env,...extra,stdio:['ignore',fd.fd,fd.fd]})
   const [status,signal]=await once(child,'close')
   return {name,status,signal,ms:Date.now()-start,log}
 }catch(e){
   await fd.writeFile(String(e))
   return {name,status:1,signal:null,ms:Date.now()-start,log}
 }finally{await fd.close()}
}

export const save=(cwd,name,value)=>writeFile(join(cwd,name+'.json'),JSON.stringify(value,null,2)+'\n')
export function summarize({mode,ms,jobs,results,success}){
 const failed=jobs.filter(j=>j.status!==0).map(({name,signal,log})=>({name,signal,log}))
 const cases=results.flatMap(r=>r.failed.map(n=>r.group+'/'+n))
 return {mode,success,ms,jobs:jobs.length,groups:results.length,
   cases:results.reduce((n,r)=>n+r.total,0),failed,casesFailed:cases}
}
