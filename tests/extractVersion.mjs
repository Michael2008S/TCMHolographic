import {execFileSync} from 'node:child_process'
import {mkdtemp,rm} from 'node:fs/promises'
import {join,resolve} from 'node:path'

// BSD tar may stop at the end-of-archive blocks while Node still has
// padding left to send on stdin. A real file avoids the resulting EPIPE.
// Both commands must still succeed. Only expand a pinned local revision.
export async function extractVersion(root,commit,cwd,paths){
 if(!/^[a-f0-9]{40}$/.test(commit)||!paths.length)throw Error('缺少固定的版本或目标文件')
 const tmp=await mkdtemp(resolve(cwd,'.source-'))
 const file=join(tmp,'version.tar')
 try{
   execFileSync('git',['-C',root,'archive','--format=tar','--output='+file,commit,'--',...paths])
   execFileSync('tar',['-xf',file],{cwd})
 }finally{await rm(tmp,{recursive:true,force:true})}
}
