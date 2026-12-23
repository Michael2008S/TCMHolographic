import {mkdir,readFile,writeFile,stat,rename,rm,statfs} from 'node:fs/promises'
import {createWriteStream,existsSync} from 'node:fs'
import {join} from 'node:path'
import {randomBytes} from 'node:crypto'
import {pipeline} from 'node:stream/promises'
import {weights,home,modelFile,verify} from '../runtime/weights.mjs'

export async function manager({force=false,diskInfo=statfs,request=fetch,load=async()=>(await import('../runtime/inference.mjs')).loadTeacher()}={}){
 const pref=join(home,'provider.json'),part=modelFile+'.part'
 const runtime=existsSync(new URL('../runtime/node_modules/node-llama-cpp/package.json',import.meta.url))
 const token=randomBytes(24).toString('hex')
 let provider='offline',generate=null,error='',phase='',received=0,controller=null,verified=false
 const snapshot=async()=>{
   const file=await stat(modelFile).catch(()=>null)
   return {provider,runtime,phase,error,received,installed:!!file,verified:!!file&&verified,weights,path:modelFile}
 }
 async function activate(id,save=true){
   if(!['qwen','offline'].includes(id))throw Error('unknown')
   if(provider===id)return
   let next=null
   if(id==='qwen'){
     phase='校验并加载模型'
     if(!runtime)throw Error('missing runtime')
     next=await load()
     verified=true
   }
   if(save){
     try{
       await writeFile(pref+'.tmp',JSON.stringify({provider:id}))
       await rename(pref+'.tmp',pref)
     }catch(e){await next?.dispose?.();throw e}
   }
   const old=generate
   generate=next;provider=id
   await old?.dispose?.()
 }
 async function install(source,signal){
   received=0
   try{
     const disk=await diskInfo(home)
     if(disk.bavail*disk.bsize<weights.size+1048576)throw Error('space')
     if(!source){
       const resp=await request(weights.url,{signal})
       if(!resp.ok||!resp.url.startsWith('https://'))throw Error('download')
       source=resp.body
     }
     await pipeline(source,async function*(stream){
       for await(const chunk of stream){
         received+=chunk.length
         if(received>weights.size)throw Error('size')
         yield chunk
       }
     },createWriteStream(part,{flags:'wx',mode:0o600}),{signal})
     phase='校验 SHA-256'
     await verify(part)
     signal.throwIfAborted()
     await rename(part,modelFile)
     verified=true
   }finally{await rm(part,{force:true})}
 }
 async function action(name,source){
   if(name==='cancel'){controller?.abort();return}
   if(phase)throw Error('busy')
   phase='处理中';error=''
   try{
     await mkdir(home,{recursive:true})
     if(name==='download'||name==='import'){
       if(provider!=='offline')throw Error('active')
       phase=name==='download'?'下载中':'导入中'
       controller=new AbortController()
       await install(source,AbortSignal.any([controller.signal,AbortSignal.timeout(3600000)]))
     }else if(name==='delete'){
       await activate('offline')
       await rm(modelFile,{force:true});verified=false
     }else if(name==='check'){
       verified=false;phase='校验 SHA-256'
       await verify();verified=true
     }else await activate(name)
   }catch(e){
     error=controller?.signal.aborted?'已取消，临时文件已移除。':
       e.message==='space'?'可用空间不足，请至少预留 641 MB。':
       name==='import'||name==='download'?'传输或校验失败，原模型已保留。请重试或导入指定版本。':
       '无法校验或加载模型。请检查文件与运行组件，仍可使用离线图谱。'
   }finally{phase='';controller=null}
 }
 try{
   await rm(part,{force:true})
   const saved=force?'qwen':JSON.parse(await readFile(pref,'utf8').catch(()=>'{}')).provider
   if(saved)await activate(saved,false)
 }catch{error='上次选择的模型不可用，已回到离线图谱。'}finally{phase=''}
 async function handle(req,res,address,busy){
   const headers=req.headers
   const name=req.url.slice('/models/'.length)
   const upload=name==='import'
   const size=Number(headers['content-length']||0)
   if(req.method!=='POST'||headers.origin!=='http://'+address||headers['x-guanluo']!==token||
      (upload?size!==weights.size||headers['content-type']!=='application/octet-stream':size!==0)||
      !['status','import','download','cancel','delete','check','offline','qwen'].includes(name)){
     res.writeHead(403);res.end();return
   }
   try{
     if(name!=='status'){
       if((busy||phase)&&name!=='cancel'){res.writeHead(409);return res.end()}
       if(name==='download')void action(name)
       else await action(name,upload?req:null)
     }
     res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
     res.end(JSON.stringify(await snapshot()))
   }catch{res.writeHead(400);res.end()}
 }
 return {token,handle,snapshot,action,get provider(){return provider},get generate(){return generate},get busy(){return !!phase}}
}
