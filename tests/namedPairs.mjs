import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {pathBetween,nodes} from '../src/graph.js'

await preview(async({p,tap,ask,shot})=>{
 await tap('#startAsk')
 for(const [x,y] of [['GV21','GV20'],['TE22','TE23'],['GB2','GB3']]){
   const names=[x,y].map(k=>nodes.get(k).name).join('和')
   const [a,b]=pathBetween(x,y).map(e=>e.id)
   await ask(names+'有什么关系')
   const answer=await p.innerText('#pocketAnswer')
   assert(answer.includes(nodes.get(x).name)&&answer.includes(nodes.get(y).name),answer)
   assert(await p.isVisible('#pocketAnswer button:has-text("查看关系图")'),answer)
   await ask('讲解'+names+'的关系')
   assert.match(await p.innerText('.planCard'),new RegExp(a+'.*'+b,'s'))
   if(x==='GV21')await shot('named-baihui')
 }
},{viewport:{width:390,height:664}})
