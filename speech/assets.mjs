import {createHash} from 'node:crypto'
import {createReadStream,createWriteStream,existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm,rename,statfs} from 'node:fs/promises'
import {join} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {home} from '../runtime/weights.mjs'

export const name='kokoro-int8-multi-lang-v1_1'
export const folder=join(home,name)
export const size=147052523
export const url='https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/'+name+'.tar.bz2'
const archiveDigest='259c9c8bc906d6078e4e0570421885dabb68b539c2f970fcbb890a58eeaf3e9c'
const files={
 'model.int8.onnx':'05d793700b0b507f760c183c0e39bdd6a97b43d32fdc7bf7b54a5179f1b11222',
 'voices.bin':'e64a5a581d8c2a350d848f51c3121657cd83aa07ed6109172177345874a7244c',
 'tokens.txt':'931ab2df2400cd65d580a22402024c2347ced8ae9ea300e545144b1aacc48e14',
 'lexicon-zh.txt':'fea060803db3e59193987f1a3436f56917bda09f3b3595b6588e46ae60cebf93',
 'number-zh.fst':'743f402181fcfebf76cc2f0546b71fa26476e626fbe4e460fb7b4c3a7a8bd5bd'
}
const native=process.platform==='win32'?'win':process.platform
export const available=existsSync(new URL('./node_modules/sherpa-onnx-'+native+'-'+process.arch+'/sherpa-onnx.node',import.meta.url))
async function check(path,expected){
 const hash=createHash('sha256')
 for await(const chunk of createReadStream(path))hash.update(chunk)
 if(hash.digest('hex')!==expected)throw Error('语音模型校验失败')
}
export async function verify(dir=folder){
 for(const [file,digest] of Object.entries(files))await check(join(dir,file),digest)
}
export async function install({archive,signal,progress=()=>{}}={}){
 if(!available)throw Error('请安装 speech 目录的本地推理依赖')
 await mkdir(home,{recursive:true})
 const disk=await statfs(home)
 if(disk.bavail*disk.bsize<350000000)throw Error('请预留 350 MB 空间')
 const tmp=await mkdtemp(join(home,'voice-install-'))
 try{
   if(!archive){
     const res=await fetch(url,{signal})
     if(!res.ok||!res.url.startsWith('https://'))throw Error('网络下载失败')
     archive=join(tmp,'voice.tar.bz2')
     let bytes=0
     await pipeline(res.body,async function*(stream){
       for await(const chunk of stream){
         bytes+=chunk.length
         if(bytes>size)throw Error('文件长度错误')
         progress(bytes)
         yield chunk
       }
     },createWriteStream(archive,{flags:'wx'}),{signal})
   }
   await check(archive,archiveDigest)
   // Only unpack the specific model and Mandarin resources from the pinned archive.
   await promisify(execFile)(process.platform==='win32'?join(process.env.SystemRoot,'System32','tar.exe'):'/usr/bin/tar',
     ['-xf',archive,'-C',tmp,...[...Object.keys(files),'LICENSE','README.md'].map(f=>name+'/'+f)],{signal,windowsHide:true})
   const dir=join(tmp,name)
   await verify(dir)
   signal?.throwIfAborted()
   if(existsSync(folder)){
     const previous=join(tmp,'previous')
     await rename(folder,previous)
     try{await rename(dir,folder)}catch(e){await rename(previous,folder);throw e}
   }else await rename(dir,folder)
 }finally{await rm(tmp,{force:true,recursive:true})}
}
