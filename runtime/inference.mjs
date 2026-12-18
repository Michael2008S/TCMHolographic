import {getLlama,LlamaCompletion} from 'node-llama-cpp'
import {fileURLToPath} from 'node:url'
import {createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'

export const modelFile=fileURLToPath(new URL('../.work/teacher.gguf',import.meta.url))
export async function verify(file=modelFile){
 const hash=createHash('sha256')
 for await(const chunk of createReadStream(file))hash.update(chunk)
 if(hash.digest('hex')!=='9465e63a22add5354d9bb4b99e90117043c7124007664907259bd16d043bb031')throw Error('Qwen3 权重校验未通过')
}
export async function loadTeacher(){
 await verify()
 const llama=await getLlama({gpu:'auto',build:'never'})
 const model=await llama.loadModel({modelPath:modelFile})
 const context=await model.createContext({contextSize:2048,threads:4})
 const sequence=context.getSequence()
 const completion=new LlamaCompletion({contextSequence:sequence})
 return async function generate(prompt,grammar,signal){
   const input='<|im_start|>system\n你是中文课堂助教。严格使用给出的资料，只生成中文教学内容，不给诊断、处方或建议。<|im_end|>\n<|im_start|>user\n'+prompt+' /no_think<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n'
   await sequence.clearHistory()
   const rule=grammar?await llama.createGrammar({grammar}):undefined
   return completion.generateCompletion(model.tokenize(input,true),{maxTokens:200,temperature:.25,seed:46,grammar:rule,signal})
 }
}
