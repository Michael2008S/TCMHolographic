import sherpa from 'sherpa-onnx-node'
import {verify} from './assets.mjs'
import {supplement} from './terms.mjs'
import {readFileSync,writeFileSync,rmSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

// Run in a separate process. Loading ONNX, hashing and synthesis never block
// the microphone websocket, browser UI or the language model.
await verify('.')
const temp=mkdtempSync(join(tmpdir(),'guanluo-lex-'))
const lexicon=join(temp,'lexicon-zh.txt')
let engine
try{
 writeFileSync(lexicon,supplement(readFileSync('lexicon-zh.txt','utf8')))
 engine=new sherpa.OfflineTts({
 model:{kokoro:{model:'model.int8.onnx',voices:'voices.bin',tokens:'tokens.txt',lexicon},
   provider:'cpu',numThreads:3,debug:false},
 ruleFsts:'number-zh.fst',maxNumSentences:1,silenceScale:.86
 })
}finally{rmSync(temp,{recursive:true,force:true})}
function wav(samples,rate){
 if(rate!==24000||!samples.length||samples.length>rate*90)throw Error('Invalid duration')
 let peak=0,start=0,end=samples.length
 for(const x of samples)peak=Math.max(peak,Math.abs(x))
 if(!Number.isFinite(peak)||peak<.002)throw Error('Silent audio')
 // Keep the initial consonant and final release. The player inserts the
 // inter-sentence pauses, so avoid doubling them with long model padding.
 while(start<end&&Math.abs(samples[start])<.001)start++
 while(end>start&&Math.abs(samples[end-1])<.001)end--
 start=Math.max(0,start-960)
 end=Math.min(samples.length,end+1680)
 const bytes=(end-start)*2,out=Buffer.alloc(44+bytes)
 out.write('RIFF');out.writeUInt32LE(36+bytes,4);out.write('WAVEfmt ',8)
 out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(1,22)
 out.writeUInt32LE(rate,24);out.writeUInt32LE(rate*2,28)
 out.writeUInt16LE(2,32);out.writeUInt16LE(16,34);out.write('data',36);out.writeUInt32LE(bytes,40)
 const gain=Math.min(1.65,.94/peak)*32767
 for(let i=start;i<end;i++){
   const fade=Math.min(1,(i-start)/120,(end-1-i)/144)
   out.writeInt16LE(Math.round(gain*samples[i]*fade),44+(i-start)*2)
 }
 return out
}
process.on('disconnect',()=>process.exit())
process.on('message',({text,sid,speed})=>{
 try{
   const audio=engine.generate({text,sid,speed,enableExternalBuffer:false})
   process.send(wav(audio.samples,audio.sampleRate))
 }catch{process.send(null)}
})
