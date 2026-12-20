import test from 'node:test'
import assert from 'node:assert/strict'
import {lecturePlan} from '../src/lecture.js'
import {pickSeries,seriesShots} from '../src/seriesCard.js'
import {themes} from '../src/themes.js'

test('连续知识卡只取所选公开单镜与出处，不携带草稿、作者或私人问答',()=>{
 const steps=lecturePlan('用一分钟讲解右侧列缺').map(step=>({...step,author:'作者字段占位',query:'私人问答占位',note:'私人说明占位'}))
 const pair=pickSeries(steps,[0,5])
 assert.equal(pair.length,2)
 assert.deepEqual(pair.map(s=>s.hash),['#scene/1/shot/point/LU7/R/500','#scene/1/shot/fork/LU/R/840'])
 assert(!JSON.stringify(pair).includes('占位'))
 for(const list of [[1],[],[1,0],[0,0],[0,6],['0',1]])assert.throws(()=>pickSeries(steps,list))
 for(const {steps} of themes){
   if(steps.length<2)continue
   for(const shot of seriesShots(steps)){
     assert(shot.copy.review&&shot.script.length&&shot.copy.refs.some(r=>r.url?.startsWith('https:')))
   }
 }
})
