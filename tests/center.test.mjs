import test from 'node:test'
import assert from 'node:assert/strict'
import {collect,reviewTracks} from '../tools/atlas-anchors.mjs'
import {execFileSync} from 'node:child_process'
const tracks=reviewTracks(collect())
test('十四经脉包含实际主支路径，迎香按物理侧别交叉',()=>{
 assert.equal(tracks.length,30)
 assert.equal(tracks.find(t=>t.id==='LI-0-line').marks.at(-1).key,'LI20_R')
 assert.equal(tracks.find(t=>t.id==='ST-0-branch').marks.length,2)
 assert.equal(tracks.flatMap(t=>t.marks).length,671)
})
test('合并复核任务时只保留一份肺经标记',()=>{
 const r=JSON.parse(execFileSync(process.execPath,['tools/review-center.mjs','--json'],{maxBuffer:8e6}))
 assert.equal(r.tasks.length,870)
 assert.equal(new Set(r.tasks.map(t=>t.key)).size,870)
})

import {attachDraft,base} from '../tools/center-draft.mjs'
import {modelId} from '../tools/atlas-anchors.mjs'
test('路径修改不可覆盖穴位、重复采样或沿用过期模型',()=>{
 const anchors=collect(),report={anchors,tasks:[]}
 const {triangle,weights,surface:position}=anchors[0]
 const t=tracks[0],at=t.line.findIndex((_,i)=>!t.marks.some(m=>m.at===i))
 const sample={track:t.id,at,triangle,weights,position}
 const input={version:1,modelId,base,notes:{},samples:[sample]}
 attachDraft(report,input)
 assert.equal(report.samples.length,1)
 for(const patch of [{base:'old'},{samples:[sample,sample]},{samples:[{...sample,at:t.marks[0].at}]}])assert.throws(()=>attachDraft(report,{...input,...patch}))
})

import {revisedLine} from '../tools/center-line.js'
test('对照保留原线，交叉点使用实际侧别对应的显示偏移',()=>{
 const t=tracks.find(t=>t.id==='LI-0-line'),a=collect().find(a=>a.key==='LI20_R')
 const old=structuredClone(t.line),p=[-.02,.6,.1]
 const result=revisedLine(t,[a],{LI20_R:{proposed:{position:p}}},new Map())
 assert.deepEqual(result[t.marks.at(-1).at],p.map((x,i)=>x+a.overlayOffset[i]))
 assert.deepEqual(t.line,old)
})
