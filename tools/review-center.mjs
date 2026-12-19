import {attachDraft,base} from './center-draft.mjs'
import {execFileSync} from 'node:child_process'
import {parseArgs} from 'node:util'
import {readFileSync} from 'node:fs'
import {applyRecords,applyNotes} from './atlas-records.mjs'
import {compare} from './atlas-dashboard.mjs'
import {workbench} from './lung-workbench.mjs'

const {values:opts}=parseArgs({options:{draft:{type:'string'},json:{type:'boolean'},baseline:{type:'string'},notes:{type:'string'},records:{type:'string'}}})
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
if(opts.records)applyRecords(report.tasks,read(opts.records))
if(opts.notes)applyNotes(report.tasks,report.anchors,read(opts.notes))
if(opts.baseline){
 const base=read(opts.baseline)
 if(base.scope!=='center')throw Error('请使用复核中心基线')
 report.diff=compare(report.tasks,base)
}
process.stdout.write(opts.json?JSON.stringify(report,null,2):await workbench(report))
