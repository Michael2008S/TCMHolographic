import test from 'node:test'
import assert from 'node:assert/strict'
import {planner} from '../tools/planner.mjs'
import {guideSpec,guideText} from '../src/guided.js'
import {edges,nodes} from '../src/graph.js'
const refs=['R03','R04','R05']
const picks={intro:0,line0:0,line1:1,line2:2,focus:2,ask:1}
const prompt={refs,consent:true,provider:'deepseek'}
test('单条关系的每种表达和回顾题都能回到同一对节点及依据',()=>{
 for(const edge of edges){
   for(const line0 of [0,1,2]){
     const answer=guideText([edge.id],{intro:0,line0,focus:0,ask:1})
     assert.equal(answer.ref,edge.id)
     assert.equal(answer.lines[0].id,edge.id)
     assert(answer.lines[0].text.includes(nodes.get(edge.from).name),edge.id)
     assert(answer.lines[0].text.includes(nodes.get(edge.to).name),edge.id)
     assert.equal(answer.answer,nodes.get(edge.to).name)
     assert(answer.speech.includes('待专业复核'))
   }
 }
})
test('不接受额外消息、未识别编号、重复引用、越界讲法或自作主张的输出',()=>{
 for(const value of [null,[],['constructor'],['R04','R04'],[...refs,...refs],['R03','<img>']])assert.throws(()=>guideSpec(value))
 for(const value of [null,{},'html',{...picks,focus:3},{...picks,line1:-1},{...picks,ask:'1'},{...picks,line0:'私自补充'},{...picks,extra:'html'}]){
   assert.throws(()=>guideText(refs,value))
 }
})
test('显式授权后才向 DeepSeek 发送固定三元组和选项，不透传问题和本机记录',async()=>{
 let calls=0
 const test=planner({DEEPSEEK_API_KEY:'testing'},async(url,init)=>{
   calls++
   assert.equal(url,'https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1/chat/completions')
   const b=JSON.parse(init.body)
   assert.equal(b.response_format.type,'json_object')
   const user=JSON.parse(b.messages[1].content)
   assert.deepEqual(user.triples,guideSpec(refs).triples)
   assert(!init.body.includes('隐私'))
   assert(!init.body.includes('R03'))
   return Response.json({choices:[{message:{content:JSON.stringify(picks)}}]})
 })
 await assert.rejects(test.guide({...prompt,consent:false}))
 await assert.rejects(test.guide({...prompt,refs:['unknown']}))
 assert.equal(calls,0)
 assert.deepEqual(await test.guide({...prompt,q:'隐私',recording:'隐私'}),picks)
 assert.equal(calls,1)
})
test('可选导读对服务端返回再校验，禁止自行生成不受约束的文字',async()=>{
 let calls=0
 const test=planner({DEEPSEEK_API_KEY:'testing'},async()=>{
   calls++;return Response.json({choices:[{message:{content:JSON.stringify({...picks,html:'<h1>未知内容'})}}]})
 })
 await assert.rejects(test.guide(prompt))
 assert.equal(calls,1)
})
