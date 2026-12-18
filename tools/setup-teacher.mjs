import {existsSync,mkdirSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
if(!existsSync('runtime/node_modules/node-llama-cpp/dist/index.js')){
 execFileSync('npm',['ci','--prefix','runtime','--ignore-scripts','--no-fund','--no-audit'],{stdio:'inherit'})
}
const {modelFile,verify}=await import('../runtime/inference.mjs')
if(!existsSync(modelFile)){
 mkdirSync('.work',{recursive:true})
 console.log('首次启动将从 Qwen 官方下载 639 MB 的 Qwen3-0.6B Q8_0 模型并校验。')
 const url='https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/resolve/23749fefcc72300e3a2ad315e1317431b06b590a/Qwen3-0.6B-Q8_0.gguf'
 const part=modelFile+'.part'
 execFileSync('curl',['-fL','--proto','=https','--retry','2','-o',part,url],{stdio:'inherit'})
 await verify(part)
 renameSync(part,modelFile)
}
await verify()
console.log('Qwen3 权重校验完成。')
