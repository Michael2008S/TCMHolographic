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

import {pointTasks} from '../tools/atlas-tasks.mjs'
import {surfacePoint,sha} from '../tools/atlas-anchors.mjs'
import {applyRecords} from '../tools/atlas-records.mjs'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {exportModel,packageModel} from '../tools/center-export.mjs'
test('只有对应当前坐标的复审记录可生成隔离的模型副本',()=>{
 const anchors=collect(),notes={}
 for(const key of ['LU1_L','LI20_R']){
   const anchor=anchors.find(a=>a.key===key)
   const {triangle}=anchor,weights=[.3,.3,.4]
   notes[key]={anchor,text:'仅测试',proposed:{surfaceNode:'Body',triangle,weights,position:surfacePoint(triangle,weights)}}
 }
 const input={version:1,modelId,base,notes,samples:[]}
 const report={modelId,base,anchors,tasks:pointTasks(anchors)}
 attachDraft(report,input)
 assert.throws(()=>packageModel(report))
 const events=report.tasks.filter(t=>t.category==='修改复审').map(({key,digest})=>({
   key,digest,status:'通过',reviewer:'测试',opinion:'仅测试',basis:'测试数据',date:'2026-12-19'
 }))
 assert.equal(events.length,2)
 applyRecords(report.tasks,{version:1,modelId,events})
 const pack=packageModel(report),glb=pack['lung-meridian.glb']
 const m=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))),data=JSON.parse(pack['paths.json'])
 assert.equal(glb.readUInt32LE(8),glb.length)
 assert.deepEqual(m.nodes.find(n=>n.name==='LU1_L').extras.weights,[.3,.3,.4])
 assert.deepEqual(m.nodes.find(n=>n.name==='LU_flow_L').translation,m.nodes.find(n=>n.name==='LU1_L').translation)
 assert.deepEqual(data.routes[1].sides[0].marks.at(-1).weights,[.3,.3,.4])
 assert.equal(data.sha256,sha(glb))
 assert.ok(!pack['review-manifest.json'].includes('仅测试'))
 const tmp=mkdtempSync(join(tmpdir(),'center-export-'))
 try{
   const dir=join(tmp,'model')
   exportModel(report,dir)
   assert.equal(sha(readFileSync(join(dir,'lung-meridian.glb'))),data.sha256)
   assert.throws(()=>exportModel(report,dir),{code:'EEXIST'})
 }finally{rmSync(tmp,{recursive:true,force:true})}
 const p=notes.LU1_L.proposed
 p.weights=[.2,.4,.4]
 p.position=surfacePoint(p.triangle,p.weights)
 const newer={modelId,base,anchors,tasks:pointTasks(anchors)}
 attachDraft(newer,input)
 applyRecords(newer.tasks,{version:1,modelId,events})
 assert.throws(()=>packageModel(newer))
})
