// Compare capability notices with actual importers, not just counts. Use
// pinned local history only and do not execute any extension code.
import {execFileSync} from 'node:child_process'
import {mkdir,mkdtemp,rm,symlink,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {availableShots,shotKey} from '../src/shotOptions.js'
import {shotMinimum} from '../src/packCatalog.js'
import {validatePack} from '../src/extensionPacks.js'
import {receivers,supports} from './compatCatalog.mjs'
import samples from '../data/addon-samples.json' with {type:'json'}
import pkg from '../package.json' with {type:'json'}
const versions=[
 ['3.0.0-preview.1','cce1ee66b1b1d6b70e266a9f2a8cd958797a15b1',399],
 ['3.4.0-preview.1','9ffcc26b923322213c3fa4ad1bf11bfe7e63c0a7',1698],
 ['3.5.0-preview.1','64c6764e13abb8d2487eeed155b3edd7214383d3',1698],
 ...receivers
].sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true}))
const keys=availableShots().map(shotKey)
const root=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim()
const report=[]
await mkdir('.work/next',{recursive:true})
function check(version,commit,count,validate){
 const base=samples.find(p=>p.kind==='story')
 let accepted=0
 for(const key of keys){
   const data={scenes:[{key,seconds:8}]}
   let ok=false
   try{validate({...base,data});ok=true}catch{}
   assert.equal(ok,supports(version,shotMinimum(key)),version+' '+key)
   if(ok)accepted++
 }
 assert.equal(accepted,count,version)
 report.push({version,commit,accepted,checked:keys.length})
 console.log(version,'目录匹配',keys.length,'可导入',accepted)
}
for(const [version,commit,count] of versions){
 const dir=await mkdtemp(resolve('.work','pack-catalog-'))
 try{
   const maxBuffer=64*1024*1024
   const input=execFileSync('git',['-C',root,'archive','--format=tar',commit,'src','data','package.json'],{maxBuffer})
   execFileSync('tar',['-xf','-'],{cwd:dir,input,maxBuffer})
   await symlink(resolve('node_modules'),join(dir,'node_modules'),process.platform==='win32'?'junction':'dir')
   // The 4.9 entry module initializes the public scene catalogue before
   // the isolated importer. Starting inside that release's dependency cycle
   // would call checkedPlan before the vocabulary exists.
   if(version.startsWith('4.9.'))await import(pathToFileURL(join(dir,'src/shareLink.js')))
   const importer=await import(pathToFileURL(join(dir,'src/extensionPacks.js')))
   check(version,commit,count,importer.validatePack)
 }finally{await rm(dir,{recursive:true,force:true})}
}
check(pkg.version,null,keys.length,validatePack)
await writeFile('.work/next/catalog-versions.json',JSON.stringify(report,null,2)+'\n')
