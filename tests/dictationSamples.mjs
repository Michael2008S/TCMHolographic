// Optional Apple Silicon check. Generate only the fixed commands below,
// never start a microphone and never install a voice or language pack.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {sceneIntent} from '../src/sceneContext.js'
import {parseLocales} from '../tools/dictation.mjs'
if(process.platform!=='darwin'||process.arch!=='arm64')throw Error('此项手工检查需要 Apple 芯片 Mac')
const samples=[
 ['zh-CN','Tingting','回到刚才'],
 ['zh-TW','Meijia','看看二尖瓣'],
 ['en-US','Samantha','Show the left upper lobe']
]
const root=await mkdtemp(join(tmpdir(),'guanluo-local-speech-'))
try{
 const binary=join(root,'dictate')
 execFileSync('swiftc',['-module-cache-path','.work/swiftcache','tools/Dictate.swift','-o',binary],{timeout:120000})
 const installed=parseLocales(execFileSync(binary,['--check','--list'],{encoding:'utf8',timeout:20000}))
 console.log('已安装本机听写语言',installed)
 assert(installed.length,'此检查需要对应的本机听写包')
 const voices=execFileSync('say',['-v','?'],{encoding:'utf8'})
 for(const [lang,voice,command] of samples){
   const locale=lang.replace('-','_')
   if(!installed.includes(lang)||!voices.split('\n').some(line=>line.startsWith(voice+' ')&&line.includes(locale))){
     console.log('缺少本机语言或音色，未测',lang,voice)
     continue
   }
   const file=join(root,locale+'.wav')
   const source=join(root,locale+'.aiff')
   execFileSync('say',['-v',voice,'-r','155','-o',source,command],{timeout:12000})
   execFileSync('afconvert',['-f','WAVE','-d','LEI16@16000','-c','1',source,file],{timeout:12000})
   const wav=await readFile(file)
   assert.equal(wav.toString('ascii',8,12),'WAVE')
   const fmt=wav.indexOf('fmt ')+8,offset=wav.indexOf('data')
   assert(fmt>=20&&offset>fmt)
   assert.equal(wav.readUInt16LE(fmt+2),1)
   assert.equal(wav.readUInt32LE(fmt+4),16000)
   assert.equal(wav.readUInt16LE(fmt+14),16)
   const input=wav.subarray(offset+8,offset+8+wav.readUInt32LE(offset+4))
   assert(input.length>=3200&&input.length<=640000)
   const text=execFileSync(binary,['--locale='+locale],{input,encoding:'utf8',timeout:20000}).trim()
   console.log('合成语音',lang,voice,command,'→',text)
   const {language:original,...expected}=sceneIntent(command)
   const {language:actual,...got}=sceneIntent(text)||{}
   assert.deepEqual(got,expected,lang+' '+text)
 }
}finally{await rm(root,{recursive:true,force:true})}
