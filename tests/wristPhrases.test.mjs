import assert from 'node:assert/strict'
import test from 'node:test'
import {findEntries} from '../src/atlasIndex.js'
import {answer} from '../src/pocket.js'
import {lecturePlan} from '../src/lecture.js'
import {creatorChoices} from '../src/creatorLanguages.js'
import {storyboard} from '../src/storyboard.js'

test('腕后分叉与两根线可查、可讲、可编排，明确说出的侧别不变',()=>{
 for(const [q,side] of [['腕后分叉'],['两根线'],['右手腕两根线','R'],['左腕后分叉','L'],['右手腕的那两根线','R'],['右侧肺经腕后分叉','R'],['看看主线和支脉']]){
   const item=findEntries(q).matches[0]
   assert.equal(item.kind,'fork',q)
   assert.equal(item.side,side,q)
   assert(answer(q).fork,q)
   const shot=creatorChoices(q)[0].step
   assert.equal(shot.kind,'fork',q)
   assert(shot.hands)
   if(side)assert.equal(shot.side,side,q)
   for(const plan of [storyboard(q),lecturePlan('用25秒讲解'+q.replace(/^看看/,''))]){
     const fork=plan.find(s=>s.kind==='fork')
     assert(fork,q)
     if(side)assert.equal(fork.side,side,q)
   }
 }
 for(const q of ['脚腕分叉','左侧右手腕两根线','我的手腕两根线疼怎么办','不要看腕后分叉','右手腕两根线怎么针刺','腕后分叉末端','两根线在哪里治疗']){
   assert(!findEntries(q).matches.some(x=>x.kind==='fork'),q)
   assert(!storyboard(q).length,q)
 }
})
