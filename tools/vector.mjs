import {execFile} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {nodes,edges,graphTopics} from '../src/graph.js'
import {parseQuery} from '../src/knowledge.js'
const file=fileURLToPath(new URL('../.work/match',import.meta.url))
export const vectorFile=new URL('../.work/graph-vectors.json',import.meta.url)
export function encode(texts){
 return new Promise((resolve,reject)=>{
   const child=execFile(file,['--encode'],{timeout:texts.length===1?5000:120000,maxBuffer:32*1024*1024},(error,out)=>{
     if(error)return reject(error)
     try{
       resolve(JSON.parse(out).map(v=>{
         const length=Math.hypot(...v)
         if(!length)throw Error('句向量不可用')
         return v.map(x=>Math.round(1e6*x/length)/1e6)
       }))
     }catch(e){reject(e)}
   })
   child.stdin.on('error',()=>{})
   child.stdin.end(JSON.stringify(texts))
 })
}
export function documents(){
 const docs=[]
 for(const [id,n] of nodes){
   docs.push([id,n.type+' '+n.name])
   for(const phrase of graphTopics[id]||[])docs.push([id,phrase])
 }
 for(const {from,relation,to} of edges){
   docs.push([from,nodes.get(from).name+relation+nodes.get(to).name])
 }
 return docs
}
let index
export function unit(v,mean){
 const centered=v.map((x,i)=>x-mean[i])
 const norm=Math.hypot(...centered)
 return centered.map(x=>x/(norm||1))
}
export function makeIndex(docs,vectors){
 const mean=vectors[0].map((_,i)=>vectors.reduce((s,v)=>s+v[i],0)/vectors.length)
 return {mean,rows:docs.map(([id,text],i)=>[id,text,unit(vectors[i],mean).map(x=>Math.round(x*1e6)/1e6)])}
}
export async function retrieve(q){
 if(q.trim().length<2||['safety','distribution'].includes(parseQuery(q).key))return []
 index??=JSON.parse(await readFile(vectorFile,'utf8'))
 const [raw]=await encode([q]),query=unit(raw,index.mean),scores=new Map()
 const chars=q.replace(/[里面东西的了和或有是与怎么哪些什么相关知识情况时在一种]/g,'')
 for(const [id,text,vector] of index.rows){
   if(!nodes.has(id)||query.length!==vector.length)continue
   const match=vector.reduce((s,x,i)=>s+x*query[i],0)
   const node=nodes.get(id)
   const named=q.toLowerCase().includes(node.id.toLowerCase())||q.includes(node.name)
   if(node.type==='经穴'&&!named)continue
   if(['古方','中药材'].includes(node.type)&&!named&&!['桔梗','甘草','逍遥'].some(k=>q.includes(k)&&text.includes(k)))continue
   const words=new Set([...chars].filter(c=>text.includes(c)))
   const phrase=Array.from(chars).some((_,i)=>i>0&&text.includes(chars.slice(i-1,i+1)))
   if(!named&&!phrase&&!(words.size>=2&&match>.48))continue
   const score=match+(phrase?.23:0)+(named?.18:0)
   if(score>.55&&score>(scores.get(id)||0))scores.set(id,score)
 }
 return Array.from(scores).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([id])=>id)
}
