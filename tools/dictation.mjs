import {execFile} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {nodes} from '../src/graph.js'

const binary=fileURLToPath(new URL('../.work/dictate',import.meta.url))
const vocabulary=[...nodes.values()].filter(n=>['中药材','经脉','古方','病机','证候'].includes(n.type)).map(n=>n.name)
vocabulary.push('归经','配伍','继续讲课','重讲本节','结束讲课')
function recognize(data){
 return new Promise((resolve,reject)=>{
   const worker=execFile(binary,data?vocabulary:['--check'],{timeout:15000,maxBuffer:16384},(err,text)=>{
     if(err)reject(err)
     else resolve(text.trim())
   })
   worker.stdin.on('error',()=>{})
   worker.stdin.end(data)
 })
}
export async function available(){
 try{return await recognize()==='zh_CN'}catch{return false}
}
export function acceptAudio(headers,address){
 const n=Number(headers['content-length'])
 return headers.origin==='http://'+address&&headers['content-type']==='application/octet-stream'&&
   Number.isInteger(n)&&n>=3200&&n<=640000&&n%2===0
}
let busy=false
export async function transcribe(req,res,address){
 if(!acceptAudio(req.headers,address)){res.writeHead(403);return res.end()}
 if(busy){res.writeHead(429);return res.end()}
 busy=true
 try{
   const chunks=[]
   for await(const chunk of req)chunks.push(chunk)
   const text=await recognize(Buffer.concat(chunks))
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
   res.end(JSON.stringify({text:text.slice(0,160)}))
 }catch{res.writeHead(422);res.end()}
 finally{busy=false}
}
