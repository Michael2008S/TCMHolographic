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
