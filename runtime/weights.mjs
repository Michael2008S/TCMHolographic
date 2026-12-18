import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'

export const home=process.env.GUANLUO_HOME||fileURLToPath(new URL('../.work/',import.meta.url))
export const modelFile=join(home,'teacher.gguf')
export const weights={
 name:'Qwen3-0.6B Q8_0',size:639446688,
 url:'https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/resolve/23749fefcc72300e3a2ad315e1317431b06b590a/Qwen3-0.6B-Q8_0.gguf',
 sha256:'9465e63a22add5354d9bb4b99e90117043c7124007664907259bd16d043bb031'
}
export async function verify(file=modelFile){
 const hash=createHash('sha256')
 for await(const chunk of createReadStream(file))hash.update(chunk)
 if(hash.digest('hex')!==weights.sha256)throw Error('Qwen3 权重校验未通过')
}
