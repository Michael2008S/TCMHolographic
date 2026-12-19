import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {reviewTracks,collect} from '../tools/atlas-anchors.mjs'
import {attachDraft} from '../tools/center-draft.mjs'
const run=(...args)=>JSON.parse(execFileSync(process.execPath,['tools/review-center.mjs',...args],{maxBuffer:16e6}))
const report=run('--json')
test('自动草案保护原标记与端点，复测不能新增或加重预警',()=>{
 const draft=run('--suggest'),anchors=collect(),tracks=reviewTracks(anchors)
 attachDraft({anchors,tasks:[]},draft)
 assert.ok(draft.samples.length>0)
 for(const s of draft.samples){
   const t=tracks.find(t=>t.id===s.track)
   assert.ok(s.at>0&&s.at<t.line.length-1&&!t.marks.some(m=>m.at===s.at))
 }
 const {precision,plan}=report
 assert.ok(plan.after.issues.length<precision.issues.length)
 assert.ok(plan.manual.some(f=>f.reason.includes('缺模')))
 for(const f of plan.after.issues)assert.ok(precision.issues.some(g=>g.at===f.at&&g.track===f.track&&g.kind===f.kind&&g.value>=f.value))
})

import {change,quality} from '../tools/precision-score.js'
test('固定分母、镜像只计一次、分数变化和局部退步可追溯',()=>{
 const {original,current,candidate,projected}=report.scores
 assert.deepEqual(original,current)
 assert.equal(current.overall.flags,report.precision.issues.length+1)
 assert.ok(candidate.overall.score>current.overall.score)
 assert.equal(projected.cleared.length,report.precision.issues.length-report.plan.after.issues.length)
 assert.deepEqual(projected.worse,[])
 assert.deepEqual(change(candidate,current).added,projected.cleared)
 assert.throws(()=>change(current,{...candidate,method:'different'}))
 const clean=quality(reviewTracks(collect()),{...report.precision,issues:[],mirror:[]})
 assert.equal(clean.overall.score,100)
})
