import {mkdir,mkdtemp,writeFile,readFile,copyFile,rm} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {stageService} from './service-files.mjs'
import pkg from '../package.json' with {type:'json'}

export async function packService(base=resolve('release')){
 await mkdir(base,{recursive:true})
 // Always use a new directory. A previously unpacked service may hold a
 // local model or credentials that must never be copied into a new bundle.
 const dest=await mkdtemp(join(base,'guanluo-service-'+pkg.version+'-'))
 try{
   const info=await stageService(dest)
   const {version,license,engines}=pkg
   const meta={name:'guanluo-service',private:true,version,license,engines,type:'module',
     scripts:{start:pkg.scripts.start,'check:provider':pkg.scripts['check:provider']},
     dependencies:{ws:pkg.dependencies.ws}}
   await writeFile(join(dest,'package.json'),JSON.stringify(meta,null,2)+'\n')
   await mkdir(join(dest,'docs'))
   for(const file of ['projection.md','flash.md'])await copyFile(join('docs',file),join(dest,'docs',file))
   // This one guide moves from docs/ to the root of the standalone service.
   const intro=(await readFile('docs/portable.md','utf8')).replace('](projection.md)','](docs/projection.md)')
   await writeFile(join(dest,'启动说明.md'),'# 观络 v'+version+' · 构建 '+info.id+' · 待审预览\n\n'+intro)
   return dest
 }catch(e){await rm(dest,{force:true,recursive:true});throw e}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const location=await packService()
 console.log('本机服务已生成，进入目录后执行 npm start。')
 console.log(location)
}
