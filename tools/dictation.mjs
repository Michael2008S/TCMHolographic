import {WebSocketServer} from 'ws'
import {createInterface} from 'node:readline'
import {execFile,spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {nodes} from '../src/graph.js'

const binary=fileURLToPath(new URL('../.work/dictate',import.meta.url))
const vocabulary=[...nodes.values()].filter(n=>['中药材','经脉','古方','病机','证候'].includes(n.type)).map(n=>n.name)
vocabulary.push('今日观察','生物钟','睡眠压力','为什么这里会涉及肾','回到上一问','继续刚才的内容','归经','配伍','继续讲课','重讲本节','结束讲课','下一节','上一节','暂停讲课','考考我','公布答案','再讲讲','随堂测验','开始测验','重读题目','选一','选二','选三','下一题','查看成绩','退出测验','复习错题','回到测验','学习进度','推荐课程','开始推荐课','继续上次')
const locales=new Map([['zh-CN','zh_CN'],['zh-TW','zh_TW'],['en-US','en_US']])
export function parseLocales(text){
 const entries=text.trim().split(/\s+/)
 return [...locales].filter(([,id])=>entries.includes(id)).map(([language])=>language)
}
const suggestions=['Show the right median nerve','Show the left upper lobe','Show the mitral valve','Next frame','Hold at end inhale','Go back']
function recognize(data,lang='zh-CN'){
 const args=data?['--locale='+locales.get(lang),...(lang==='en-US'?suggestions:vocabulary)]:['--check','--list']
 return new Promise((resolve,reject)=>{
   const worker=execFile(binary,args,{timeout:15000,maxBuffer:16384},(err,text)=>{
     if(err)reject(err)
     else resolve(text.trim())
   })
   worker.stdin.on('error',()=>{})
   worker.stdin.end(data)
 })
}
export async function installedDictation(){
 try{return parseLocales(await recognize())}catch{return []}
}
export async function available(){return (await installedDictation()).includes('zh-CN')}
export function acceptAudio(headers,address){
 const n=Number(headers['content-length'])
 return locales.has(headers['x-guanluo-dictation']??'zh-CN')&&headers.origin==='http://'+address&&headers['content-type']==='application/octet-stream'&&
   Number.isInteger(n)&&n>=3200&&n<=640000&&n%2===0
}
let busy=false
export async function transcribe(req,res,address,installed=['zh-CN']){
 const language=req.headers['x-guanluo-dictation']??'zh-CN'
 if(!installed.includes(language)||!acceptAudio(req.headers,address)){res.writeHead(403);return res.end()}
 if(busy){res.writeHead(429);return res.end()}
 busy=true
 try{
   const chunks=[]
   for await(const chunk of req)chunks.push(chunk)
   const text=await recognize(Buffer.concat(chunks),language)
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
   res.end(JSON.stringify({text:text.slice(0,160)}))
 }catch{res.writeHead(422);res.end()}
 finally{busy=false}
}

// One local socket, one bounded recognizer per utterance. Silence never leaves the page.
export function attachSpeech(server,address){
 const wss=new WebSocketServer({noServer:true,maxPayload:32768,perMessageDeflate:false})
 server.on('upgrade',(req,socket,head)=>{
   if(req.url==='/agent-bridge')return
   if((process.env.GUANLUO_SECRET&&req.headers['x-desktop-session']!==process.env.GUANLUO_SECRET)||req.url!=='/listen'||req.headers.host!==address||req.headers.origin!=='http://'+address||wss.clients.size){
     socket.destroy();return
   }
   wss.handleUpgrade(req,socket,head,ws=>{
     let worker,total,finishing,turn=0
     function stop(){
       const old=worker
       worker=null
       old?.kill()
     }
     ws.on('close',stop)
     ws.on('error',stop)
     ws.on('message',(data,binaryFrame)=>{
       if(!binaryFrame&&data.toString()==='cancel'){stop();return}
       if(!binaryFrame&&data.toString()==='begin'){
         stop()
         finishing=false;total=0;turn++
         const child=worker=spawn(binary,['--stream',...vocabulary],{timeout:32000,stdio:['pipe','pipe','ignore']})
         function fail(){
           if(worker!==child)return
           stop()
           ws.send(JSON.stringify({turn,error:true}))
         }
         child.stdin.on('error',fail)
         child.on('error',fail)
         child.on('close',fail)
         createInterface({input:child.stdout}).on('line',line=>{
           if(child!==worker)return
           try{
             const {partial,final}=JSON.parse(line)
             if(typeof final==='string'){
               worker=null
               ws.send(JSON.stringify({turn,final:final.trim().slice(0,160)}))
             }else if(typeof partial==='string')ws.send(JSON.stringify({turn,partial:partial.slice(0,160)}))
           }catch{fail()}
         })
         return
       }
       if(!worker&&turn)return // Ignore in-flight audio after an early recognizer error.
       if(!worker||finishing){ws.close(1008);return}
       if(!binaryFrame&&data.toString()==='finish'&&total>=3200){
         finishing=true;worker.stdin.end();return
       }
       total+=data.length
       if(!binaryFrame||total>640000||data.length%2){stop();ws.close(1008);return}
       worker.stdin.write(data)
     })
   })
 })
}
