import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const live=process.argv.includes('--allow-billing')
const send=globalThis.fetch
const cases=[
 ['请介绍肺经的循行方向和穴位。','atlas-LU','肺经收录中府、云门等穴位。'],
 ['那它的主线止于哪里？','atlas-LU','它的主线止于拇指一侧的少商。'],
 ['跨时区飞行为什么会有时差？','rhythm6','原先的作息和当地的昼夜节奏可能暂时错开。'],
 ['光线在调整这个节律时有什么作用？','light','眼睛接收的光能帮助大脑分辨昼夜。']
]
let index=0
globalThis.fetch=async(url,init)=>{
 assert.equal(url,'https://api.deepseek.com/chat/completions')
 const {model,messages}=JSON.parse(init.body)
 assert.equal(model,'deepseek-flash')
 const {entry,question,history,passages}=JSON.parse(messages[1].content)
 const [expected,ref,text]=cases[index]
 assert.equal(question,expected)
 assert.equal(history.length,index)
 assert.deepEqual(history.map(t=>t.question),cases.slice(0,index).map(row=>row[0]))
 const card=passages.find(p=>p.id===ref)
 assert(card,ref)
 console.log('request',++index,entry,'history',history.length)
 if(live){
  writeFileSync('.work/v33/live-'+index,'sent',{flag:'wx'})
  const response=await send(url,init)
  console.log('DeepSeek HTTP',response.status)
  return response
 }
 return Response.json({choices:[{message:{content:JSON.stringify({scene:card.scene,lines:[text],refs:[ref]})}}]})
}
await import('../tools/serve.mjs')
