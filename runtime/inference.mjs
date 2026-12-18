import {getLlama,LlamaCompletion} from 'node-llama-cpp'
import {modelFile,verify} from './weights.mjs'
export {modelFile,verify}
export async function loadTeacher(){
 await verify()
 const llama=await getLlama({gpu:'auto',build:'never'})
 const model=await llama.loadModel({modelPath:modelFile})
 const context=await model.createContext({contextSize:2048,threads:4})
 const sequence=context.getSequence()
 const completion=new LlamaCompletion({contextSequence:sequence})
 async function generate(prompt,grammar,signal){
   const input='<|im_start|>system\n你是中文课堂助教。严格使用给出的资料，只生成中文教学内容，不给诊断、处方或建议。<|im_end|>\n<|im_start|>user\n'+prompt+' /no_think<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n'
   await sequence.clearHistory()
   const rule=grammar?await llama.createGrammar({grammar}):undefined
   return completion.generateCompletion(model.tokenize(input,true),{maxTokens:200,temperature:.25,seed:46,grammar:rule,signal})
 }
 generate.dispose=()=>model.dispose()
 return generate
}
