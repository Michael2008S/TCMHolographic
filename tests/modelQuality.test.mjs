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
 assert.ok(plan.regions.find(f=>f.blocked&&f.last==='GV28'))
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

import {compareModels} from '../tools/model-versions.mjs'
import {sha} from '../tools/atlas-anchors.mjs'
test('整模对比区分原始快照、候选和资源变化',()=>{
 const {snapshot,comparison}=report
 assert.equal(comparison.body.before,13380)
 assert.equal(comparison.tracks.length,report.plan.groups.length)
 assert.equal(comparison.tracks.flatMap(t=>t.samples).length,report.plan.groups.flatMap(g=>g.samples).length)
 assert.equal(Object.keys(snapshot.groups).length,40)
 assert.equal(Object.keys(snapshot.points).length,671)
 assert.equal(compareModels(snapshot,snapshot).tracks.length,0)
 const {format,modelId,geometry,groups,tracks,points}=structuredClone(snapshot)
 const xyz=Buffer.from(geometry.positions,'base64')
 xyz.writeFloatLE(xyz.readFloatLE(0)+.003,0)
 geometry.positions=xyz.toString('base64')
 groups.spine='test'
 const data={format,modelId,geometry,groups,tracks,points}
 assert.throws(()=>compareModels(snapshot,{...snapshot,...data}))
 const compared=compareModels(snapshot,{...snapshot,...data,id:sha(JSON.stringify(data))})
 assert.equal(compared.body.moved,1)
 assert.deepEqual(compared.groups,['spine'])
})

test('体表索引或轨迹结构改变时不计算误导性的位移或分差',()=>{
 const a=report.snapshot
 const {format,modelId,geometry,groups,tracks,points}=structuredClone(a)
 const indices=Buffer.from(geometry.indices,'base64')
 indices.writeUInt16LE((indices.readUInt16LE(0)+1)%100,0)
 geometry.indices=indices.toString('base64')
 tracks['LU-L'].line.pop()
 const data={format,modelId,geometry,groups,tracks,points}
 const result=compareModels(a,{...a,...data,id:sha(JSON.stringify(data))})
 assert.equal(result.body.compatible,false)
 assert.equal(result.body.maxMm,null)
 assert.equal(result.tracks[0].state,'采样结构变化')
 assert.equal(result.score,null)
})

import {revisedLine} from '../tools/center-line.js'
import {bendCandidates} from '../tools/precision-curves.js'
test('固定全部穴位和端点，曲线修正不重复、不覆盖已有采样点',()=>{
 const anchors=collect(),paths=reviewTracks(anchors)
 const {plan,precision}=report
 assert.ok(plan.bends.length>0)
 assert.ok(plan.after.issues.filter(f=>f.kind==='急弯').length<precision.issues.filter(f=>f.kind==='急弯').length)
 const samples=plan.groups.flatMap(g=>g.samples)
 const edits=new Map(samples.map(s=>[s.track+'/'+s.at,s]))
 assert.equal(edits.size,samples.length)
 for(const path of paths){
   const points=revisedLine(path,anchors,{},edits)
   for(const at of [0,path.line.length-1,...path.marks.map(m=>m.at)])assert.deepEqual(points[at],path.line[at])
   for(const [i,p] of points.entries())assert.ok(Math.hypot(...p.map((n,j)=>n-path.line[i][j]))<=.006001)
 }
 const f=precision.issues.find(f=>f.kind==='急弯')
 const path=paths.find(p=>p.id===f.track)
 const locked=new Map([-1,1].map(d=>[path.id+'/'+(f.at+d),{}]))
 assert.deepEqual(bendCandidates(path,path.line,f.at,locked,()=>assert.fail(),[f]),[])
})

test('耳周与肩胸加密检查通过，口唇保留缺模提示',()=>{
 const {regions,groups}=report.plan
 assert.equal(regions.length,7)
 assert.ok(regions.filter(r=>!r.blocked).every(r=>r.after.worst===0&&r.after.steps===32))
 assert.equal(regions.find(r=>r.blocked).last,'GV28')
 assert.ok(!groups.some(g=>g.route==='GV'))
 assert.deepEqual(report.plan.after.issues.filter(f=>f.route==='GV'),[])
 assert.equal(regions.find(r=>r.blocked).after.worst,0)
})

import {nearbyParts} from '../tools/landmarks.js'
import * as T from 'three'
test('按部件索引检索面内最近点，不把最近顶点当定位',()=>{
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0,0,0,.5,1,0,.5,0,1,.5],3))
 g.setIndex([0,1,2,3,4,5])
 const mesh=new T.Mesh(g)
 mesh.userData.ranges=[{start:0,count:3},{start:3,count:3}]
 const group=new T.Group().add(mesh)
 const hit=nearbyParts(group,new T.Vector3(.2,.2,.4),1)[0]
 assert.equal(hit.face,1)
 assert.ok(Math.abs(hit.distance-.1)<1e-6)
})

import {vertexDelta,captureGroup} from '../tools/vertex-delta.mjs'
import {compareAnatomy,vertexSnapshot} from '../tools/model-versions.mjs'
test('内部顶点按 1/32000 模型米还原并对齐部件，拓扑变化不可比',()=>{
 const a=Buffer.alloc(12),b=Buffer.alloc(12),faces=Buffer.alloc(12)
 const items=[['A','FMA','part',2,1]]
 const digest=sha(Buffer.concat([a,faces,Buffer.from(JSON.stringify(items))]))
 const base=captureGroup(a,faces,items)
 b.writeInt16LE(-96,6);b.writeInt16LE(128,8)
 const result=vertexDelta('test',base,b,faces,items,digest,true)
 assert.deepEqual(result.changes,[[1,-3,4,0]])
 assert.equal(result.maxMm,5)
 assert.equal(result.parts[0].at,1)
 assert.throws(()=>vertexDelta('test',base,b,faces,items,'bad'))
 faces[0]=1
 assert.equal(vertexDelta('test',base,b,faces,items,digest).status,'顶点或部件拓扑不兼容')
})
test('完整内部模型的 40 组顶点可对齐，缺少坐标不作零位移推断',()=>{
 const v=compareAnatomy(report.snapshot,vertexSnapshot(),false)
 assert.equal(v.count,912395)
 assert.equal(v.moved,0)
 assert.equal(v.groups.length,40)
 assert.ok(compareAnatomy(report.snapshot,null).groups.every(g=>g.status==='基线不含顶点'))
})

import {baseline,regressions} from '../tools/model-gate.mjs'
test('质量门禁逐点检测新增、加重和错误覆盖，不允许总数抵消',()=>{
 const base=baseline(report)
 assert.deepEqual(regressions(report,base),[])
 const bad=structuredClone(report)
 const readings=bad.scores.original.readings
 const [old,worse]=Object.keys(readings)
 delete readings[old]
 readings['new/0/急弯']=90
 readings[worse]++
 bad.plan.regions[0].after.worst+=1
 bad.plan.groups[0].samples[0].at=0
 bad.snapshot.groups.spine='changed'
 const errors=regressions(bad,base).join(' ')
 for(const term of ['新增预警','预警加重','加密采样','受保护','spine'])assert.ok(errors.includes(term))
})
