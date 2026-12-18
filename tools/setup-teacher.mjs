import {existsSync,mkdirSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
if(!existsSync('runtime/node_modules/node-llama-cpp/dist/index.js')){
 execFileSync('npm',['ci','--prefix','runtime','--ignore-scripts','--no-fund','--no-audit'],{stdio:'inherit'})
}
const {modelFile,verify,weights}=await import('../runtime/weights.mjs')
if(!existsSync(modelFile)){
 mkdirSync('.work',{recursive:true})
 console.log('首次启动将从 Qwen 官方下载 639 MB 的 Qwen3-0.6B Q8_0 模型并校验。')
 const url=weights.url
 const part=modelFile+'.part'
 execFileSync('curl',['-fL','--proto','=https','--retry','2','-o',part,url],{stdio:'inherit'})
 await verify(part)
 renameSync(part,modelFile)
}
await verify()
console.log('Qwen3 权重校验完成。')
