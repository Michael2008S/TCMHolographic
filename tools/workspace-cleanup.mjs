// Only the test runner registers finished copies. A name, age or
// results.json by itself never grants permission to delete a directory.
import {createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {lstat,mkdir,mkdtemp,readFile,readdir,readlink,rm,writeFile} from 'node:fs/promises'
import {basename,dirname,join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const valid=/^validation-[A-Za-z0-9]{6}$/
const history='validation-history'
const limit=5*1024**3
async function directory(path,create=false){
 if(create)await mkdir(path,{recursive:true})
 const s=await lstat(path).catch(e=>{if(e.code!=='ENOENT')throw e})
 if(s&&!s.isDirectory())throw Error('跳过非普通目录 '+path)
 return !!s
}
export async function scratch(work,prefix,callback){
 if(!/^[a-z0-9-]+-$/.test(prefix))throw Error('临时目录前缀无效')
 await directory(work,true)
 const dir=await mkdtemp(join(work,prefix))
 try{return await callback(dir)}
 finally{await rm(dir,{recursive:true,force:true,maxRetries:3})}
}

// A later edit or an added file protects the whole copy. Do not traverse
// node_modules junctions or accept nested checkouts, device files or links.
async function fingerprint(dir){
 const hash=createHash('sha256')
 let bytes=0
 async function visit(path){
   const s=await lstat(path)
   const key=path.slice(dir.length)
   hash.update(JSON.stringify([key,s.size,s.mtimeMs,s.ino]))
   if(s.isSymbolicLink()&&path===join(dir,'node_modules')){
     hash.update(await readlink(path))
   }else if(s.isDirectory()){
     if(basename(path)==='.git')throw Error('包含独立仓库')
     for(const name of (await readdir(path)).sort())await visit(join(path,name))
   }else if(s.isFile()){
     if(/^\.git$|^\.env($|\.)|\.(gguf|safetensors|p12|pem|key)$/i.test(basename(path)))throw Error('包含需保留的文件')
     bytes+=s.size
     if(s.size>1024**2){
       for await(const chunk of createReadStream(path))hash.update(chunk)
     }else hash.update(await readFile(path))
   }else throw Error('包含未知链接或特殊文件')
 }
 await visit(dir)
 return {bytes,digest:hash.digest('hex')}
}

export async function recordRun(work,dir){
 const name=basename(dir)
 if(!valid.test(name)||resolve(dirname(dir))!==resolve(work))throw Error('回归目录无效')
 await directory(work,true)
 await directory(join(work,history),true)
 await directory(dir)
 const file=join(dir,'results.json')
 if(!(await lstat(file)).isFile())throw Error('缺少回归结果')
 const report=JSON.parse(await readFile(file,'utf8'))
 if(!report.jobs?.length||!Array.isArray(report.results)||typeof report.success!=='boolean')throw Error('回归未完成')
 const snapshot=await fingerprint(dir)
 const entry={schema:1,name,finished:Date.now(),...snapshot,report}
 await writeFile(join(work,history,name+'.json'),JSON.stringify(entry,null,2)+'\n',{flag:'wx'})
}

// Only register after the runner has closed all child processes and written
// the final reports. Keep reports at their original paths for retry and compare.
const focusName=/^focus-[A-Za-z0-9]{6}$/
const focusHistory='incremental-history'
const transient=['src','tests','tools','data','desktop','runtime','speech','examples',
 'dist','release','deck.pdf','cover.jpg','node_modules']

export async function recordFocus(work,dir){
 const name=basename(dir)
 if(!focusName.test(name)||resolve(dirname(dir))!==resolve(work))throw Error('增量目录无效')
 await directory(work)
 await directory(dir)
 const ledger=join(work,focusHistory)
 await directory(ledger,true)
 for(const file of ['results.json','summary.json','report.md']){
   if(!(await lstat(join(dir,file))).isFile())throw Error('缺少增量报告')
 }
 const json=async file=>JSON.parse(await readFile(join(dir,file),'utf8'))
 const report=await json('results.json'),summary=await json('summary.json')
 if(!Array.isArray(report.jobs)||!report.jobs.length||!Array.isArray(report.results)||
    typeof report.success!=='boolean'||summary.success!==report.success||
    summary.jobs!==report.jobs.length||report.mode==='full')throw Error('增量未完成')
 const entry={schema:1,name,finished:Date.now(),success:report.success,...await fingerprint(dir)}
 await writeFile(join(ledger,name+'.json'),JSON.stringify(entry)+'\n',{flag:'wx'})
}

export async function rotateFocus(work,{apply=false,log=console.log}={}){
 const ledger=join(work,focusHistory)
 if(!await directory(work)||!await directory(ledger))return []
 const records=[],targets=[]
 for(const file of await readdir(ledger)){
   if(!/^focus-[a-zA-Z0-9]{6}\.json$/.test(file))continue
   try{
     const path=join(ledger,file)
     if(!(await lstat(path)).isFile())continue
     const r=JSON.parse(await readFile(path,'utf8'))
     if(r.schema===1&&r.name===file.slice(0,-5)&&Number.isSafeInteger(r.finished)&&
        typeof r.success==='boolean'&&/^[a-f0-9]{64}$/.test(r.digest)&&
        await directory(join(work,r.name)))records.push(r)
   }catch{log('跳过异常增量登记',file)}
 }
 records.sort((a,b)=>b.finished-a.finished||b.name.localeCompare(a.name))
 const failure=records.find(r=>!r.success)
 for(const r of records.slice(5)){
   if(r===failure)continue
   const dir=join(work,r.name)
   try{
     if((await fingerprint(dir)).digest!==r.digest){
       log('保留已变动的增量副本',r.name)
       continue
     }
     if(apply){
       // Do not follow the dependency symlink. Preserve all root reports,
       // logs and .work evidence, including browser results and screenshots.
       for(const name of transient)await rm(join(dir,name),{recursive:true,force:true,maxRetries:2})
       await rm(join(ledger,r.name+'.json'))
     }
     targets.push(r.name)
     log(apply?'已精简增量副本':'预计精简增量副本',r.name)
   }catch(e){log('跳过增量副本',r.name,e.message)}
 }
 return targets
}

async function size(path){
 const stat=await lstat(path)
 if(stat.isFile())return stat.size
 if(!stat.isDirectory()||stat.isSymbolicLink())return 0
 let total=0
 for(const child of await readdir(path)){
   try{total+=await size(join(path,child))}
   catch(e){if(e.code!=='ENOENT')throw e}
 }
 return total
}
export async function cleanup(work,{apply=false,log=console.log}={}){
 if(!await directory(work)){log('暂无临时工作目录');return []}
 const ledger=join(work,history)
 const registered=await directory(ledger)
 const completed=[],targets=[]
 for(const name of await readdir(work)){
   if(!valid.test(name))continue
   const file=join(ledger,name+'.json')
   try{
     if(!registered||!await directory(join(work,name))||!(await lstat(file)).isFile())throw Error()
     const record=JSON.parse(await readFile(file,'utf8'))
     if(record.schema!==1||record.name!==name||!Number.isSafeInteger(record.finished)||
        !/^[a-f0-9]{64}$/.test(record.digest)||!Array.isArray(record.report?.jobs)||!record.report.jobs.length||
        !Array.isArray(record.report.results)||typeof record.report.success!=='boolean')throw Error()
     completed.push(record)
   }catch{log('保留未登记或未结束的副本',name)}
 }
 completed.sort((a,b)=>b.finished-a.finished||b.name.localeCompare(a.name))
 for(const item of completed.slice(0,2))log('保留最近回归',item.name)
 for(const {name,digest} of completed.slice(2)){
   const dir=join(work,name)
   try{
     const current=await fingerprint(dir)
     if(current.digest!==digest){log('保留已变动副本',name);continue}
     if(apply)await rm(dir,{recursive:true,maxRetries:3})
     log(apply?'已清理':'预计清理',name,Math.ceil(current.bytes/1024**2)+' MiB')
     targets.push(name)
   }catch(e){log('未清理',name,e.message)}
 }
 const bytes=await size(work)
 log('.work 文件合计',(bytes/1024**3).toFixed(2),'GiB')
 if(bytes>limit)log('超过 5 GiB。请检查旧构建和缓存，运行 npm run clean:preview 查看可清理项。')
 return targets
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const args=process.argv.slice(2)
 if(args.length!==1||!['--apply','--preview'].includes(args[0]))throw Error('请使用 npm run clean:preview 或 npm run clean')
 await rotateFocus(resolve('.work'),{apply:args[0]==='--apply'})
 await cleanup(resolve('.work'),{apply:args[0]==='--apply'})
}
