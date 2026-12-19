import {anklePair} from './ankle.mjs'
import {snapshot,compareModels,compareAnatomy,vertexSnapshot} from './model-versions.mjs'
import {quality,scorecard} from './precision-score.js'
import {proposals} from './precision-proposals.js'
import {rankFindings} from './precision-heat.js'
import {inspect,surfaceIndex} from './precision.js'
import {reviewTracks,bodyBuffers} from './atlas-anchors.mjs'
import {attachDraft,base} from './center-draft.mjs'
import {execFileSync} from 'node:child_process'
import {parseArgs} from 'node:util'
import {readFileSync} from 'node:fs'
import {applyRecords,applyNotes} from './atlas-records.mjs'
import {compare} from './atlas-dashboard.mjs'
import {workbench} from './lung-workbench.mjs'

const {values:opts}=parseArgs({options:{ankle:{type:'boolean'},vertices:{type:'boolean'},suggest:{type:'boolean'},edit:{type:'boolean'},export:{type:'string'},draft:{type:'string'},json:{type:'boolean'},baseline:{type:'string'},notes:{type:'string'},records:{type:'string'}}})
if(opts.ankle&&!opts.suggest)throw Error('--ankle 仅用于 --suggest')
function generate(file){
 return JSON.parse(execFileSync(process.execPath,['tools/'+file+'.mjs','--json'],{maxBuffer:16*1024*1024}))
}
if(opts.vertices&&(!opts.json||opts.export))throw Error('请使用 --json --vertices 保存带解剖坐标的快照')
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const report=generate('atlas-review'),lung=generate('review')
report.scope='center'
const ids=new Map(report.tasks.map(t=>[t.key,t.digest]))
for(const t of lung.tasks){
 if(ids.has(t.key)){
   if(t.category!=='逐穴'||ids.get(t.key)!==t.digest)throw Error('重复或过期的任务 '+t.key)
 }else report.tasks.push(t)
}
report.base=base
if(opts.suggest&&(opts.export||opts.json||opts.draft||opts.notes||opts.records))throw Error('自动草案从原始模型生成，请单独运行 --suggest')
if(opts.draft&&opts.notes)throw Error('草案已包含位置笔记，请勿重复导入')
if(opts.draft)attachDraft(report,read(opts.draft))
if(opts.edit){
 if(!opts.draft||opts.export||opts.records)throw Error('编辑模式需指定草案，并与复审和导出分开')
 report.tasks=report.tasks.filter(t=>t.category!=='修改复审')
}
if(opts.records)applyRecords(report.tasks,read(opts.records))
if(opts.notes)applyNotes(report.tasks,report.anchors,read(opts.notes))
let originalVersion,proposedVersion,previousVertices
if(!opts.export){
 const {positions,indices}=bodyBuffers()
 const decode=s=>Uint8Array.from(Buffer.from(s,'base64')).buffer
 const nearest=surfaceIndex(new Float32Array(decode(positions)),new Uint16Array(decode(indices)))
 const notes=Object.fromEntries(report.tasks.filter(t=>t.note?.surface).map(t=>[t.key,{proposed:{position:t.note.surface,weights:t.note.weights,triangle:t.note.triangle}}]))
 const edits=new Map(report.samples?.map(s=>[s.track+'/'+s.at,s]))
 const paths=reviewTracks(report.anchors)
 report.precision=inspect(paths,report.anchors,notes,edits,nearest)
 report.plan=proposals(paths,report.anchors,notes,edits,nearest,report.precision)
 const original=opts.draft||opts.notes?inspect(paths,report.anchors,{},new Map(),nearest):report.precision
 report.scores=scorecard(paths,quality(paths,original),quality(paths,report.precision),report.plan)
 originalVersion=snapshot(paths,report.anchors,{},new Map(),report.scores.original)
 report.snapshot=snapshot(paths,report.anchors,notes,edits,report.scores.current)
 const planned=new Map(edits)
 for(const group of report.plan.groups)for(const s of group.samples)planned.set(s.track+'/'+s.at,s)
 proposedVersion=snapshot(paths,report.anchors,notes,planned,report.scores.candidate)
 if(opts.json)report.precision.hotspots=rankFindings(report.precision,report.anchors,notes)
}
if(opts.baseline){
 const base=read(opts.baseline)
 if(base.scope!=='center')throw Error('请使用复核中心基线')
 report.diff=compare(report.tasks,base)
 if(base.snapshot){originalVersion=base.snapshot;previousVertices=base.vertices}
 else if(!opts.export)report.legacyBaseline=true
}
if(!opts.export&&!opts.suggest){
 const candidate=!opts.baseline&&!opts.draft&&!opts.notes
 const target=candidate?proposedVersion:report.snapshot
 report.comparison={...compareModels(originalVersion,target),candidate,external:!!opts.baseline&&!report.legacyBaseline}
 if(opts.vertices)report.vertices=vertexSnapshot()
 if(opts.baseline){
   report.comparison.anatomy=compareAnatomy(originalVersion,report.legacyBaseline?null:previousVertices,opts.json)
 }
 if(!opts.json){
   report.versions=[originalVersion,target]
   delete report.snapshot
 }
}
if(opts.suggest){
 const draft={modelId:report.modelId,base,version:1,notes:{},samples:report.plan.groups.flatMap(g=>g.samples)}
 if(opts.ankle){
   const {positions,indices}=bodyBuffers()
   const decode=s=>Uint8Array.from(Buffer.from(s,'base64')).buffer
   const nearest=surfaceIndex(new Float32Array(decode(positions)),new Uint16Array(decode(indices)))
   draft.notes=anklePair(report.anchors,nearest)
   const checked=inspect(reviewTracks(report.anchors),report.anchors,draft.notes,new Map(draft.samples.map(s=>[s.track+'/'+s.at,s])),nearest)
   if(checked.issues.some(f=>f.track.startsWith('BL'))||checked.mirror.some(m=>m.id==='BL59'&&m.flag))throw Error('踝部候选未通过路径复查')
 }
 attachDraft(report,draft)
 process.stdout.write(JSON.stringify(draft,null,2))
}else if(opts.export){
 const {exportModel}=await import('./center-export.mjs')
 exportModel(report,opts.export)
}else process.stdout.write(opts.json?JSON.stringify(report,null,2):await workbench(report))
