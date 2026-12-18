import test from 'node:test'
import assert from 'node:assert/strict'
import {serviceInputs} from '../tools/service-files.mjs'

test('桌面和便携服务从入口收集模型、分镜、图谱及子进程依赖，排除机密、权重、源码构建器和缓存',async()=>{
 const files=await serviceInputs()
 for(const file of ['tools/serve.mjs','tools/check-provider.mjs','tools/build-info.mjs','tools/ollama.mjs','tools/shotSchema.mjs',
  'src/guided.js','data/course.json','runtime/inference.mjs','speech/engine.mjs','speech/assets.mjs','speech/terms.mjs','node_modules/ws']){
    assert.ok(files.includes(file),file)
 }
 for(const file of files)assert.doesNotMatch(file,/\.env|\.work|\.gguf|build\.mjs|shell\.html|\.bin|\.pem|(^|\/)\.\.\//)
 assert.equal(files.length,new Set(files).size)
})
