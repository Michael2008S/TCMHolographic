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

const {values:opts}=parseArgs({options:{edit:{type:'boolean'},export:{type:'string'},draft:{type:'string'},json:{type:'boolean'},baseline:{type:'string'},notes:{type:'string'},records:{type:'string'}}})
function generate(file){
 return JSON.parse(execFileSync(process.execPath,['tools/'+file+'.mjs','--json'],{maxBuffer:16*1024*1024}))
}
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
if(opts.draft&&opts.notes)throw Error('草案已包含位置笔记，请勿重复导入')
if(opts.draft)attachDraft(report,read(opts.draft))
if(opts.edit){
 if(!opts.draft||opts.export||opts.records)throw Error('编辑模式需指定草案，并与复审和导出分开')
 report.tasks=report.tasks.filter(t=>t.category!=='修改复审')
}
if(opts.records)applyRecords(report.tasks,read(opts.records))
if(opts.notes)applyNotes(report.tasks,report.anchors,read(opts.notes))
if(!opts.export){
 const {positions,indices}=bodyBuffers()
 const decode=s=>Uint8Array.from(Buffer.from(s,'base64')).buffer
 const nearest=surfaceIndex(new Float32Array(decode(positions)),new Uint16Array(decode(indices)))
 const notes=Object.fromEntries(report.tasks.filter(t=>t.note?.surface).map(t=>[t.key,{proposed:{position:t.note.surface}}]))
 const edits=new Map(report.samples?.map(s=>[s.track+'/'+s.at,s]))
 report.precision=inspect(reviewTracks(report.anchors),report.anchors,notes,edits,nearest)
 if(opts.json)report.precision.hotspots=rankFindings(report.precision,report.anchors,notes)
}
if(opts.baseline){
 const base=read(opts.baseline)
 if(base.scope!=='center')throw Error('请使用复核中心基线')
 report.diff=compare(report.tasks,base)
}
if(opts.export){
 const {exportModel}=await import('./center-export.mjs')
 exportModel(report,opts.export)
}else process.stdout.write(opts.json?JSON.stringify(report,null,2):await workbench(report))
