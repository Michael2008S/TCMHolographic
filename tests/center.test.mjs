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
