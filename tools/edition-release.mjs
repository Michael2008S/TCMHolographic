import {mkdir,readFile,readdir,writeFile,mkdtemp,rename,rm,lstat} from 'node:fs/promises'
import {join} from 'node:path'
import {makePlan,blankRecord,authorize,sha256,hashObject} from './edition-approval.mjs'
import {textEntry,selectKeys,dependencies} from './edition-content.mjs'
import {modelChoices,extractModels} from './edition-models.mjs'
import {readerAssets,readerHtml} from './edition-html.mjs'

const placeholder='0'.repeat(64)
const fileHash=(entries,assets,version)=>sha256(readerHtml(entries,assets,version,placeholder,false))
export async function prepareEdition(report,selection,version){
 const keys=selectKeys(selection,modelChoices)
 const rows=[...report.rows],index=new Map(rows.map(r=>[r.key,r]))
 const models=new Map(),entries=[],extract=extractModels()
 for(const key of keys){
   if(!key.startsWith('mesh/'))entries.push(textEntry(key,index))
   else{
     const {entry,row,refs}=await extract(key)
     rows.push(row)
     models.set(key,refs)
     entries.push(entry)
   }
 }
 const assets=await readerAssets(models.size>0)
 const renderHash=fileHash(entries,assets,version)
 const plan=makePlan({...report,rows},keys,entries,key=>models.get(key)??dependencies(key),renderHash,version)
 return {entries,plan,assets}
}
function render(prepared,draft){
 const {plan,entries,assets}=prepared
 const {version,edition,renderHash,keys,subjects,digest,content}=plan
 if(edition!==hashObject({version,keys,content,renderHash,subjects,digest})||
    hashObject(entries)!==content||fileHash(entries,assets,version)!==renderHash)throw Error('读本内容或渲染文件改变，请重新核对')
 return readerHtml(entries,assets,version,edition,draft)
}
const json=v=>JSON.stringify(v,null,2)+'\n'
export function candidateFiles(prepared){
 const html=render(prepared,true)
 const {plan}=prepared
 return new Map([['review.html',html],['scope.json',json(plan)],['blank.json',json(blankRecord(plan))]])
}
export async function writeCandidate(dir,prepared){
 const files=candidateFiles(prepared)
 await mkdir(dir,{recursive:true})
 // Never write decisions.json, including when re-running a draft.
 for(const [name,data] of files){
   const path=join(dir,name)
   try{await writeFile(path,data,{flag:'wx'})}
   catch(e){
     if(e.code!=='EEXIST'||await readFile(path,'utf8')!==data)throw Error('已有不同文件，请保留原始材料并另存后重试 '+name)
   }
 }
}
export async function issueEdition(parent,prepared,raw,registry){
 const {plan}=prepared
 authorize(plan,raw,registry)
 const html=render(prepared,false)
 const expected=new Map([['index.html',html],['SHA256SUMS.txt',sha256(html)+'  index.html\n']])
 await mkdir(parent,{recursive:true})
 const dest=join(parent,plan.edition)
 async function verify(dir){
   if(!(await lstat(dir)).isDirectory())throw Error('输出目录必须独立')
   const files=await readdir(dir,{withFileTypes:true})
   if(files.length!==expected.size||files.some(d=>!d.isFile()||!expected.has(d.name)))throw Error('输出目录存在未登记的文件')
   for(const [name,data] of expected)if(await readFile(join(dir,name),'utf8')!==data)throw Error('输出校验失败 '+name)
 }
 let exists=true
 try{await lstat(dest)}catch(e){if(e.code!=='ENOENT')throw e;exists=false}
 if(exists){await verify(dest);return dest}
 const tmp=await mkdtemp(join(parent,'.building-'))
 try{
   for(const [name,data] of expected)await writeFile(join(tmp,name),data,{flag:'wx'})
   await verify(tmp)
   await rename(tmp,dest)
 }finally{await rm(tmp,{recursive:true,force:true})}
 await verify(dest)
 return dest
}
