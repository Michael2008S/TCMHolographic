import test from 'node:test'
import assert from 'node:assert/strict'
import {collect,validateAnchor} from '../tools/atlas-anchors.mjs'
const rows=collect()
test('逐侧反算原始网格，保留交叉、正中及占位',()=>{
 assert.equal(rows.length,671)
 assert.equal(new Set(rows.map(a=>a.id)).size,362)
 assert.equal(rows.filter(a=>a.side==='M').length,53)
 assert.equal(rows.find(a=>a.key==='LI20_L').triangle,22504)
 assert.equal(rows.find(a=>a.key==='GV24+_M').name,'印堂')
 assert.deepEqual(rows.filter(a=>a.method==='proxy').map(a=>a.key),['GV28_M'])
})
test('拒绝错面、无效权重、偏移和侧别',()=>{
 for(const patch of [{triangle:1e7},{weights:[1,1,1]},{position:[0,0,0]},{side:'R'}])assert.throws(()=>validateAnchor({...rows[0],...patch}))
})

import {inspectSpacing} from '../tools/atlas-spacing.mjs'
test('共面、跨面近邻和重合分别统计',()=>{
 const result=inspectSpacing(rows)
 assert.equal(result.sharedFaces,10)
 assert.equal(result.pairs.filter(p=>p.faces.every(n=>n===7613)).length,3)
 const r=inspectSpacing([0,0,0.004,0.0091].map((x,i)=>({key:String(i),surface:[x,0,0],triangle:i})))
 assert.deepEqual([r.overlap,r.near,r.pairs.length],[1,2,3])
})

import {pointTasks} from '../tools/atlas-tasks.mjs'
test('每侧可追溯，待审归属不授予位置通过',()=>{
 const tasks=pointTasks(rows)
 assert.equal(tasks.length,671)
 assert.equal(tasks.filter(t=>t.status==='待复核').length,670)
 assert.equal(tasks.find(t=>t.key==='GV28_M').status,'受阻')
 assert.throws(()=>pointTasks([{...rows[0],route:'ST'}]))
})
