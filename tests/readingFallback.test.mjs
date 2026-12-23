import test from 'node:test'
import assert from 'node:assert/strict'
import {textChoices} from '../src/readingMode.js'
test('文字图谱可读原句、词解、已知资料号和当前课，不接受任意指令',()=>{
 const current={kind:'course',step:2}
 assert.equal(textChoices('',current)[0],current)
 for(const [query,field,value] of [['腕后两句','kind','verse'],['次指是哪个手指','kind','reading'],['G31','step',3],['graph/G78','step',1],['为什么图里又出现列缺','gloss',4],['LU7','key','LU7']]){
   assert.equal(textChoices(query)[0]?.[field],value,query)
 }
 for(const query of ['G999','G31 运行','<iframe>'])assert.deepEqual(textChoices(query),[])
})

import {bridgeLesson} from '../src/bridgeLesson.js'
import {findEntries} from '../src/atlasIndex.js'
test('24 个位置按资料锚点恢复，无课堂时选择侧别和读序',()=>{
 for(const side of ['L','R'])for(const reverse of [false,true]){
   const lesson=bridgeLesson(side,'zh-CN',reverse)
   for(const [i,s] of lesson.steps.entries()){
     const id=s.reviews[0][1]
     const [r]=textChoices(id,{lesson,step:0})
     assert.deepEqual([r.step,r.side,r.reverse,r.lesson===lesson],[i,side,reverse,true])
     const {matches:all}=findEntries(id)
     const matches=all.filter(m=>m.kind==='course')
     assert.deepEqual(all.filter(m=>m.kind!=='course').map(m=>m.reference),id==='graph/G31'?['G31']:[])
     assert.equal(matches.length,4)
     assert(matches.every(m=>m.choose))
     assert(matches.some(m=>m.step===i&&m.side===side&&m.reverse===reverse))
   }
 }
})
