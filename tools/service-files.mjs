import {build} from 'esbuild'
import {resolve,join} from 'node:path'
import {cp,readFile,writeFile} from 'node:fs/promises'
import {buildInfo} from './build-info.mjs'
import pkg from '../package.json' with {type:'json'}

// Use esbuild only to resolve relative imports. Keep the original modules
// and runtime file URLs intact. Native packages are staged per platform.
export async function serviceInputs(){
 const {metafile}=await build({
   entryPoints:['tools/serve.mjs','tools/check-provider.mjs','speech/engine.mjs'],
   bundle:true,platform:'node',format:'esm',packages:'external',
   outdir:resolve('.work/dependency-scan'),metafile:true,write:false
 })
 // All third-party modules must either ship with the staged service or be
 // explicit optional local engines. The browser's dependencies are absent.
 const external=new Set(['ws','node-llama-cpp','sherpa-onnx-node'])
 for(const [name,input] of Object.entries(metafile.inputs)){
   for(const dep of input.imports)if(dep.external&&!dep.path.startsWith('node:')&&!external.has(dep.path)){
     throw Error('服务依赖未配置打包方式 '+name+' → '+dep.path)
   }
 }
 const files=Object.keys(metafile.inputs).sort()
 for(const file of files)if(!/^(?:tools|speech|runtime|src|data)\/[\w-]+\.(?:m?js|json)$/.test(file)){
   throw Error('请核对服务依赖 '+file)
 }
 // Include the local references in THIRD_PARTY_NOTICES.md explicitly.
 // Never add arbitrary paths discovered in a contributor's Markdown.
 return [...new Set([...files,'dist/index.html','LICENSE','NOTICE','THIRD_PARTY_NOTICES.md',
   '课堂讲稿复核清单.md','病机与图谱复核清单.md','data/teaching-graph.json',
   'node_modules/ws','speech/package.json','speech/package-lock.json'])]
}

export async function stageService(dest){
 const from=buildInfo(await readFile('dist/index.html','utf8'),pkg.version)
 for(const file of await serviceInputs()){
   await cp(file,join(dest,file),{recursive:true,dereference:true})
 }
 const staged=buildInfo(await readFile(join(dest,'dist/index.html'),'utf8'),pkg.version)
 if(staged.id!==from.id)throw Error('构建中途页面已更新，请重新打包')
 await writeFile(join(dest,'build-info.json'),JSON.stringify(staged,null,2)+'\n')
 return staged
}
