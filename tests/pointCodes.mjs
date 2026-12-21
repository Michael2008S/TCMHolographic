import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
await preview(async({p,tap,ask,shot})=>{
 await tap('#startAsk')
 for(const [codes,term,first,last] of [['LU7 LU9','列缺','G78','G80'],['GV20 GV22','百会','G424','G426'],['右侧LI18 LI20','扶突','G100','G102']]){
   await ask(codes+'有什么关系')
   assert((await p.innerText('#pocketAnswer h3')).includes(term))
   await ask('用25秒讲解'+codes+'的关系')
   const plan=await p.innerText('.planCard')
   for(const value of [term,first,last,'25 秒'])assert(plan.includes(value),value)
   if(codes.includes('LI18')){
     assert.match(plan,/右侧扶突.*左侧迎香/s)
     await shot('query-two-codes')
   }
 }
 await ask('讲解GV1 GV2 5g的关系')
 assert.equal(await p.locator('#playPlan').count(),0)
 await tap('#pocketClose')
 await tap('#openCreator')
 await p.fill('#workPrompt','讲解LU7 LU9的关系')
 await tap('#workGenerate')
 assert.match(await p.innerText('#creatorPage'),/列缺.*G78.*G80.*太渊/s)
 await shot('create-two-codes')
},{viewport:{width:390,height:700}})
