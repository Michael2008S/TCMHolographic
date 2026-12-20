import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Mesh,BufferGeometry} from 'three'
import {wristBranch} from '../src/wristBranch.js'
import {inspectWrist,wristPage} from '../tools/wrist-inspection.mjs'

test('腕后支线沿运行时曲线独立检查两侧主线接缝、体表间距和食指方向',()=>{
 const report=inspectWrist(),{rows}=report
 assert.deepEqual(report.problems,[])
 assert.equal(report.mirror,0)
 assert.deepEqual(rows.map(r=>r.endReference),['FJ3183','FJ3193'])
 for(const row of rows){
   assert.equal(row.samples.length,49)
   assert.equal(row.joinGap,0)
   assert(row.dense>=385&&row.endToBox<12)
   for(const scan of Object.values(row.scans)){
     assert(scan.probes>100&&scan.min>0&&scan.max<6)
     assert.deepEqual(scan.issues,[])
   }
 }
 assert.match(wristPage(report,'check'),/FJ3193/)
})
test('缺少同侧锚点或投影失效时阻止生成悬空的支线',()=>{
 const empty=new Mesh(new BufferGeometry())
 assert.throws(()=>wristBranch(empty,'R',new Vector3(.4,.1,0)),/同侧/)
 const body={layers:empty.layers,raycast:()=>{}}
 assert.throws(()=>wristBranch(body,'L',new Vector3(.4,.1,0)),/未命中/)
})
