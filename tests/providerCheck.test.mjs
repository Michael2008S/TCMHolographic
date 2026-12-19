import test from 'node:test'
import assert from 'node:assert/strict'
import {checkProvider} from '../tools/check-provider.mjs'

test('模型自检默认零请求，云端验证必须显式选择且不回显凭据',async()=>{
 let calls=0
 const lines=[],log=s=>lines.push(s)
 const demo={DEEPSEEK_API_KEY:'example-not-a-credential'}
 const request=async(url,config)=>{
   assert.equal(url,'https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1/chat/completions')
   assert.equal(config.redirect,'error')
   const value=++calls===1?{shots:[{index:0,seconds:5},{index:1,seconds:10}]}:
     {intro:1,ask:1,line0:0,line1:1,line2:0,focus:0}
   return Response.json({choices:[{message:{content:JSON.stringify(value)}}]})
 }
 assert(await checkProvider([],demo,request,log))
 for(const args of [['deepseek'],['bad'],['deepseek','--allow-billing','extra'],['ollama','--allow-billing']]){
   assert(!await checkProvider(args,demo,request,log))
 }
 assert.equal(calls,0)
 const consent=['deepseek','--allow-billing']
 assert(await checkProvider(consent,demo,request,log))
 assert.equal(calls,2)
 assert(!await checkProvider(consent,demo,async()=>{calls++;throw Error(demo.DEEPSEEK_API_KEY)},log))
 assert.equal(calls,4)
 assert(!lines.join('').includes(demo.DEEPSEEK_API_KEY))
})
