import {catalogHint,catalogRequirement} from '../src/packCatalog.js'
import {readFile,stat} from 'node:fs/promises'
import {parsePack,limit,validatePack} from '../src/extensionPacks.js'
import {checkReport,checks} from '../src/packReview.js'
import samples from '../data/addon-samples.json' with {type:'json'}
import pkg from '../package.json' with {type:'json'}

// Only established releases and the local build are valid targets.
// Patch releases inherit the catalogue of their minor release.
const minor=Number(pkg.version.split('.')[1])
const versions=new Set([...Array.from({length:10},(_,i)=>'3.'+i),'3.8.1',
 ...Array.from({length:minor+1},(_,i)=>'4.'+i),'4.0.1','4.2.1','4.4.1','4.6.1','4.8.1','4.10.1'])
const files=process.argv.slice(2)
try{
 const target=files[0]?.startsWith('--target=')?files.shift().slice(9):null
 if(target!==null&&!versions.has(target))throw Error('目标版本可选 '+[...versions].join('、'))
 const review=files[0]==='--review'
 let report
 if(review){
   if(files.length!==3)throw Error('用法为 npm run pack:check -- --review 核对单.json 扩展包.json')
   files.shift()
   const path=files.shift()
   if((await stat(path)).size>8192)throw Error('核对单超过 8 KiB')
   report=JSON.parse(await readFile(path,'utf8'))
 }
 const packs=files.length?await Promise.all(files.map(async path=>{
   if((await stat(path)).size>limit)throw Error('文件超出 512 KiB')
   return parsePack(await readFile(path,'utf-8'))
 })):samples.map(validatePack)
 for(const p of packs){
   console.log('%s　%s v%s　%s　%s',p.id,p.kind,p.version,p.license,p.title)
   const info=catalogRequirement(p)
   if(info){
     console.log(catalogHint(p))
     if(target&&info.version.localeCompare(target,'en',{numeric:true})>0)throw Error('目标图谱 '+target+' 没有全部所需镜头。')
   }
 }
 if(review){
   const pending=await checkReport(packs[0],report)
   console.log('核对单与文件一致。仅供本机参考，不能作为签核。')
   for(const k of pending)console.log(report.items[k]==='issue'?'有疑问':'待核对',checks[k])
 }
 console.log('格式与绑定通过。署名、来源、权利与内容需另行核对。')
}catch(error){
 console.error(error.message);process.exitCode=1
}
