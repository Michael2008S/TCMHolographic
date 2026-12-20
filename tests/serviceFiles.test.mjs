import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {serviceInputs} from '../tools/service-files.mjs'

test('桌面和便携服务从入口收集模型、分镜、图谱及子进程依赖，排除机密、权重、源码构建器和缓存',async()=>{
 const files=await serviceInputs()
 for(const file of ['tools/serve.mjs','tools/check-provider.mjs','tools/build-info.mjs','tools/ollama.mjs','tools/shotSchema.mjs',
  'src/guided.js','src/passageCatalog.js','data/course.json','runtime/inference.mjs','speech/engine.mjs','speech/assets.mjs','speech/terms.mjs','node_modules/ws']){
    assert.ok(files.includes(file),file)
 }
 for(const file of files)assert.doesNotMatch(file,/\.env|\.work|\.gguf|build\.mjs|shell\.html|\.bin|\.pem|(^|\/)\.\.\//)
 assert(files.includes('src/studyCycle.js'),'定格问答需要纯数据的节律判断')
 assert(!files.includes('src/studyMotion.js'),'桌面服务不应加载三维形变模块')
 assert(!files.includes('src/passages.js'),'本机服务仅读取气道目录，不应依赖浏览器 Three.js')
 assert.equal(files.length,new Set(files).size)
})

test('离线声明所引用的清单和图谱快照全部随包交付，清单中的摘要与快照一致',async()=>{
 const files=await serviceInputs()
 const localLinks=md=>[...md.matchAll(/\]\((?!https?:\/\/)([^)\s#]+)(?:#[^)]*)?\)/g)].map(m=>m[1].replace(/^\.\//,''))
 for(const name of ['THIRD_PARTY_NOTICES.md','课堂讲稿复核清单.md','病机与图谱复核清单.md']){
   assert(files.includes(name),name)
   const text=await readFile(name,'utf8')
   for(const ref of localLinks(text))assert(files.includes(ref),name+' → '+ref)
   if(name==='病机与图谱复核清单.md'){
     const hash=createHash('sha256').update(await readFile('data/teaching-graph.json')).digest('hex')
     assert(text.includes(hash))
   }
 }
})
