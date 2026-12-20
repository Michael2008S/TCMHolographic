import assert from 'node:assert/strict'
import test from 'node:test'
import {lobeInputs,lobeAudit} from '../tools/lobe-alignment.mjs'
import {blankFit,checkFit,compareBounds,envelope} from '../src/lobeFit.js'
const data={build:'preview',digest:'a'.repeat(64),lobes:lobeInputs()}
test('肺叶原始分支顶点和三角面可独立复算，逐轴与既有审核结果完全对应',()=>{
 const report=lobeAudit(),codes=new Set()
 for(const [i,l] of data.lobes.entries()){
   const {shell,branches}=l
   for(const m of [shell,...branches]){
     const decode=s=>new Uint8Array(Buffer.from(s,'base64')).buffer
     const points=Float32Array.from(new Int16Array(decode(m.xyz)),n=>n/32)
     assert.deepEqual(envelope(points),m.bounds)
     const indices=new Uint16Array(decode(m.faces))
     assert(indices.length>0&&indices.length%3===0)
     for(const index of indices)assert(index<points.length/3)
   }
   const rows=branches.map(b=>{
     assert(!codes.has(b.source))
     codes.add(b.source)
     const {axis,worst}=compareBounds(shell.bounds,b.bounds)
     assert(worst.mm>=axis.mm)
     assert(Math.abs(Math.hypot(...worst.start.map((v,i)=>v-worst.end[i]))-worst.mm)<1e-6)
     assert.equal(axis.mm,report[i].outside.find(r=>r.source===b.source)?.delta||0)
     return worst.mm
   })
   assert.equal(rows.filter(Boolean).length,[2,2,6,9,4][i])
 }
 assert.equal(codes.size,278)
})
test('斜向可标出三轴投影中的漏项，平移不写入原顶点',()=>{
 const p=envelope([0,0,0,2,0,0,0,2,0]),b=envelope([2,2,0])
 const before=JSON.stringify(b)
 assert.equal(compareBounds(p,b).axis.mm,0)
 assert(Math.abs(compareBounds(p,b).worst.mm-Math.SQRT2)<1e-8)
 assert.equal(compareBounds(p,b,[-1,-1,0]).worst.mm,0)
 assert.equal(compareBounds(p,b,[1,2,-3]).axis.mm,3)
 assert.equal(JSON.stringify(b),before)
 assert.throws(()=>envelope([NaN,3,2]))
})
test('草案只接受当前构建、已有分支编号及步长受限的位移，无签核字段',()=>{
 const v=blankFit(data)
 v.offsets.FMA7333=[-.25,20,0];v.flags.FJ2973='source'
 assert.deepEqual(checkFit(v,data),v)
 for(const other of [{format:'alternate'},{build:'old'},{digest:'b'.repeat(64)},{note:'隐私'},{flags:{FJ2973:'approved'}},{flags:{constructor:'locate'}},{flags:{FJ0000:'source'}},{offsets:{}}])assert.throws(()=>checkFit({...v,...other},data))
 for(const p of [null,[1],[21,0,0],[1.01,0,0],[false,0,0],['2',1,2],[NaN,0,0],[1,2,3,4]]){
   assert.throws(()=>checkFit({...v,offsets:{...v.offsets,FMA7333:p}},data))
 }
})
