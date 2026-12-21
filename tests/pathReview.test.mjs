import assert from 'node:assert/strict'
import test from 'node:test'
import {resolveLesson} from '../src/lecture.js'
import {pathBetween,sources} from '../src/graph.js'
import {storyboard} from '../src/storyboard.js'
import {readingPath} from '../src/relationPath.js'

test('已找到路径但没有整段课时只返回已有证据，方向、编号和定位保持不变',()=>{
 for(const [query,id,end,side] of [
   ['列缺与少商有什么关系','LU7','LU11','L'],['讲解右侧列缺和少商的关系','LU7','LU11','R'],
   ['用25秒讲解从少商到右侧列缺的关系链','LU11','LU7','R'],
   ['讲解右侧列缺和鱼际的关系','LU7','LU10','R'],['讲解右侧列缺和合谷的关系','LU7','LI4','R'],
   ['讲解百会和神庭的关系','GV20','GV24','L']]){
   const {steps,review,clarification}=resolveLesson(query)
   assert(!readingPath(id,end))
   assert(!clarification)
   assert.deepEqual(steps,[],query)
   assert.deepEqual(storyboard(query),[],query)
   assert.deepEqual([review?.id,review?.end,review?.anchor.side],[id,end,side],query)
   assert.deepEqual(review.list,pathBetween(id,end))
   assert.match(review.text,/暂没有整段讲解/)
   assert(review.list.every(e=>sources[e.source].url.startsWith('https://')))
 }
 for(const query of ['右侧列缺与左侧鱼际','列缺和经渠','耳和髎与未知点','前顶和右百会','失眠与桔梗','肺与桔梗','我的肺痛与列缺','手腕针刺和合谷','列缺与肺的相克','右LI19与右LI20']){
   assert(!resolveLesson('讲解'+query+'的关系').review,query)
 }
})
