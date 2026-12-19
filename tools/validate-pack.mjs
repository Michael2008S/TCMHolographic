import {readFile,stat} from 'node:fs/promises'
import {parsePack,limit,validatePack} from '../src/extensionPacks.js'
import samples from '../data/addon-samples.json' with {type:'json'}

const files=process.argv.slice(2)
try{
 const packs=files.length?await Promise.all(files.map(async path=>{
   if((await stat(path)).size>limit)throw Error('文件超出 512 KiB')
   return parsePack(await readFile(path,'utf-8'))
 })):samples.map(validatePack)
 for(const p of packs)console.log('%s　%s v%s　%s　%s',p.id,p.kind,p.version,p.license,p.title)
 console.log('格式与绑定通过。署名、来源、权利与内容需另行核对。')
}catch(error){
 console.error(error.message);process.exitCode=1
}
