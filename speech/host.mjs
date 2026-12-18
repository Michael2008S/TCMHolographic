import {fork} from 'node:child_process'
import {rm} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {available,folder,install,size,verify} from './assets.mjs'

export function validSpeech(data){
 return typeof data?.text==='string'&&data.text.length<=180&&/[\u3400-\u9fff0-9]/u.test(data.text)&&
   !/[\u0000-\u001f]/u.test(data.text)&&[7,3,60,58].includes(data.sid)&&
   Number.isFinite(data.speed)&&data.speed>=.65&&data.speed<=1.55
}
export async function speechService(address,token){
 let ready=available&&existsSync(folder)&&await verify().then(()=>true,()=>false)
 let child,active=false,idle,error='',transfer,received=0
 const state=()=>({available,ready,received,size,error,installing:!!transfer})
 async function download(){
   error='';received=0
   transfer=new AbortController()
   try{
     await install({signal:AbortSignal.any([transfer.signal,AbortSignal.timeout(1800000)]),progress:n=>{received=n}})
     ready=true
   }catch{
     error=transfer.signal.aborted?'已取消下载。':'语音包下载、解压或校验失败，请确认磁盘空间和网络后重试。'
   }finally{transfer=null}
 }
 function release(){
   clearTimeout(idle)
   child?.kill()
   child=null
 }
 process.once('exit',release)
 function warm(){
   clearTimeout(idle)
   if(!child){
     child=fork(new URL('./engine.mjs',import.meta.url),[],{cwd:folder,serialization:'advanced',windowsHide:true,execArgv:[],stdio:['ignore','ignore','ignore','ipc']})
     const instance=child
     const reset=()=>{if(child===instance)child=null}
     instance.once('exit',reset)
     instance.once('error',reset)
   }
   if(!active)idle=setTimeout(release,120000)
   return child
 }
 async function synthesize(input,res){
   if(active||!ready||transfer)return res.writeHead(409).end()
   active=true
   clearTimeout(idle)
   try{
     const worker=warm()
     const audio=await new Promise((resolve,reject)=>{
       const done=value=>{
         clearTimeout(timeout)
         worker.off('error',fail);worker.off('exit',fail);worker.off('message',done)
         res.off('close',fail)
         if(Buffer.isBuffer(value))resolve(value)
         else reject(Error('音频合成中断'))
       }
       const fail=()=>done(null)
       const timeout=setTimeout(fail,45000)
       worker.once('error',fail);worker.once('exit',fail);worker.once('message',done)
       res.once('close',fail)
       worker.send(input,e=>{if(e)fail()})
     })
     res.writeHead(200,{'Content-Type':'audio/wav','Content-Length':audio.length}).end(audio)
     idle=setTimeout(release,120000)
   }catch{
     release()
     if(!res.destroyed)res.writeHead(503).end()
   }finally{active=false}
 }
 async function handle(req,res){
   res.setHeader('Cache-Control','no-store')
   const op=req.url.slice('/speech/'.length)
   const length=Number(req.headers['content-length']||0)
   if(req.method!=='POST'||req.headers.origin!=='http://'+address||req.headers['x-guanluo']!==token||
      req.headers['transfer-encoding']||(op==='speak'?
       !length||length>1024||req.headers['content-type']!=='application/json':length!==0))return res.writeHead(403).end()
   try{
     if(op==='speak'){
       let raw=''
       req.setEncoding('utf8')
       for await(const block of req)raw+=block
       const input=JSON.parse(raw)
       if(!validSpeech(input))return res.writeHead(400).end()
       return await synthesize(input,res)
     }
     if(op==='warm'&&ready)warm()
     else if(op==='cancel')transfer?.abort()
     else if(op==='install'&&available&&!transfer&&!ready)void download()
     else if(op==='remove'&&ready&&!active&&!transfer){
       release()
       ready=false
       await rm(folder,{recursive:true,force:true})
       received=0
     }else if(op!=='status')return res.writeHead(409).end()
     res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(state()))
   }catch{if(!res.destroyed)res.writeHead(400).end()}
 }
 return {state,handle}
}
