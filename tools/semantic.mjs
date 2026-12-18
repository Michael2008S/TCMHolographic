import {graphTopics} from '../src/graph.js'
import {execFile} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {parseQuery} from '../src/knowledge.js'

// A small retrieval catalogue. Only these keys may be proposed by the on-device encoder.
export const topics={
  anatomy:['查看内部器官','看看胸腔和腹腔有哪些器官','人体内部有哪些结构','内部器官都有哪些'],
  muscles:['看身体的肌肉组织','运动时的肌群','肩部和腿部的肌肉'],
  bones:['看看身体的骨头','骨头与关节','身体的骨架和骨头','看看长骨和脊椎'],
  nerves:['头部的大脑和神经','看看神经系统','显示神经系统','观察脑组织'],
  breathing:['呼吸系统的结构','查看呼吸系统','肺里面的气管和血管','空气经过的通道'],
  generation:['五行之间怎样相互促进','哪两个脏器相互滋养','五种元素的生成顺序'],
  restraint:['五行如何互相制约','五脏之间的抑制关系','哪种元素可以制约另一种'],
  partners:['脏和腑怎么配对','哪些器官互为表里','脏器之间如何配对','哪些脏器相互配对'],
  all:['浏览全身的路线','所有经脉的顺序','十二条经络的走向'],
  CV:['身体前面正中间的线','腹部中线','胸腹正中的路线'],
  GV:['脊背中间的线','背上正中间的路线','背部正中的经线','沿脊柱向头顶走的经络'],
  spread:['向上向外散开','从胸部往外扩散','向上布散的过程'],
  sink:['向下向内运动','从胸部往下收敛','向下通降的过程'],
  ...Object.fromEntries(Object.entries(graphTopics).map(([id,values])=>['node_'+id,values])),
  unknown:['今天的天气如何','播放音乐','做一道数学题','帮忙写一段文字','现在几点了']
}
const file=fileURLToPath(new URL('../.work/match',import.meta.url))
export function rank(query){
 return new Promise((resolve,reject)=>{
   const child=execFile(file,[],{timeout:5500,maxBuffer:8192},(error,out)=>{
     if(error)return reject(error)
     try{resolve(JSON.parse(out))}catch(e){reject(e)}
   })
   child.stdin.on('error',()=>{})
   child.stdin.end(JSON.stringify({query,topics}))
 })
}
export async function semantic(query){
 const local=parseQuery(query)
 if(local.key!=='unknown'||query.trim().length<4)return local
 try{
  const result=await rank(query)
  if(Object.hasOwn(topics,result.key)&&result.distance<.34&&result.margin>.038)return result.key.startsWith('node_')?{key:'graph',node:result.key.slice(5)}:{key:result.key}
 }catch{}
 return local
}
