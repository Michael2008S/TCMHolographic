import assert from 'node:assert/strict'
import test from 'node:test'
import {spaceData,rayRows} from '../tools/space-audit.mjs'
import {blankSpace,checkedSpace} from '../tools/space-work.mjs'
import {lobeAudit} from '../tools/lobe-alignment.mjs'
import source from '../data/space-rays.json' with {type:'json'}
import {lobeInputs} from '../tools/lobe-alignment.mjs'

const data=spaceData('012345abcd','a'.repeat(64))
test('腕髋原始 FBX 同侧来源与简化三角面由同一条正交视线复算，保留无重叠角度',()=>{
 const hist=data.rows.filter(r=>r.kind!=='lung')
 assert.equal(hist.length,16)
 assert.equal(data.held.length,4)
 assert.equal(new Set(hist.flatMap(r=>r.pieces.map(p=>p.id))).size,8)
 assert.equal(hist.filter(r=>r.uv).length,12)
 for(const row of hist){
   assert.equal(row.mask.reduce((n,r)=>n+Math.floor(r/4),0),352*352)
   assert.equal(row.mask.filter(n=>n%4===3).reduce((n,r)=>n+Math.floor(r/4),0),row.overlap)
   assert(row.pieces.every(p=>p.name.endsWith('.'+row.side.toLowerCase())))
   if(!row.uv){
     assert.equal(row.overlap,0)
     assert.equal(row.rawNear,null)
     assert.match(row.reason,/不作前后判断/)
     continue
   }
   assert.equal(row.near,row.rawNear)
   for(const p of row.pieces){
     assert(p.delta>=0&&Number.isFinite(p.delta))
     assert(p.raw.face>0&&p.raw.face<=p.sourceFaces)
     assert(p.current.face>0&&p.current.face<=p.faces)
     assert(p.raw.vertices.length===3)
   }
 }
 const bad=structuredClone(source)
 bad.rows[0].source[0].point[0]+=.01
 assert.throws(()=>rayRows(bad),/原始三角面/)
})
test('肺叶逐项与全部 278 段原位核对，左上叶 4 加 5 优先，极值有对应原面',()=>{
 const rows=data.rows.filter(r=>r.kind==='lung')
 const all=lobeAudit(),mesh=lobeInputs()
 assert.equal(all.reduce((n,r)=>n+r.count,0),278)
 assert.equal(rows.length,23)
 assert.equal(rows.filter(r=>r.axis).length,12)
 assert.equal(rows.filter(r=>!r.axis).length,11)
 assert.equal(rows.filter(r=>r.code==='FMA7370').length,9)
 assert(rows.slice(0,9).every(r=>r.code==='FMA7370'))
 assert.equal(rows.slice(0,9).filter(r=>r.axis).length,4)
 for(const r of rows){
   const l=all.find(l=>l.code===r.code)
   const b=l[r.axis?'outside':'diagonalOnly'].find(b=>b.source===r.key)
   assert.equal(r.worst,b.worst)
   assert.equal(r.axis,b.delta)
   assert.match(r.reason,/保留原位/)
   const m=mesh.find(row=>row.code===r.code)
   for(const [face,part] of [[r.branchFace,m.branches.find(p=>p.source===r.key)],[r.shellFace,m.shell]]){
     const indices=Buffer.from(part.faces,'base64')
     const i=(face.face-1)*6
     assert([0,2,4].some(n=>indices.readUInt16LE(i+n)===face.vertex-1))
     assert(face.vertices.some(p=>p.every((x,i)=>x===face.point[i])))
   }
   const projected=r.vector.reduce((s,n,i)=>s+n*(r.branchFace.point[i]-r.shellFace.point[i]),0)
   assert(Math.abs(projected/Math.hypot(...r.vector)-r.worst)<1e-8)
 }
})
test('逐段草案锁定构建、来源、原因与完整集合，无签核写入',()=>{
 const item=blankSpace(data)
 item.items[1].action='retain';item.items[1].note='对照原件后再讨论'
 assert.deepEqual(checkedSpace(item,data),item)
 for(const mutate of [v=>v.stamp='x',v=>v.version='x',v=>v.items.pop(),v=>v.items[0]=v.items[3],
   v=>v.items[0].source='ZA-1',v=>v.items[0].reason='',v=>v.items[0].action='approved',
   v=>v.items[0].note='a'.repeat(241),v=>v.signed=true,v=>v.items[1].actor='x']){
   const value=structuredClone(item)
   mutate(value)
   assert.throws(()=>checkedSpace(value,data))
 }
})

import {courseSpace} from '../src/courseSpace.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {motionLesson} from '../src/motionLesson.js'

test('课堂空间说明逐组匹配复核结果，腕后仅在对应侧分支显示',()=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   const l=motionLesson('pulmonary',lang)
   const ids=courseSpace(l,l.steps[0]).groups.map(([,keys])=>keys)
   const rows=data.rows.filter(r=>r.code==='FMA7370')
   assert.deepEqual(ids[0],rows.filter(r=>r.axis).map(r=>r.key))
   assert.deepEqual(ids.slice(1).flat(),rows.filter(r=>!r.axis).map(r=>r.key))
   assert.ok(!courseSpace(motionLesson('cage',lang)))
   for(const side of ['L','R'])for(const rev of [true,false]){
     const b=bridgeLesson(side,lang,rev)
     const notes=b.steps.map(s=>courseSpace(b,s)).filter(Boolean)
     assert.equal(notes.length,1)
     notes[0].groups.forEach(([,keys],i)=>assert.deepEqual(keys,data.rows.filter(r=>r.kind==='wrist'&&r.side===side&&!!r.uv===(i===0)).map(r=>r.key)))
   }
 }
})
