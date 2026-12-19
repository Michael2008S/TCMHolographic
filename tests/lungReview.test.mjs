import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {files} from '../tools/atlas-anchors.mjs'
const generate=(...args)=>execFileSync(process.execPath,['tools/review.mjs',...args],{encoding:'utf8'})
const md=generate()
test('肺经清单匹配生成器、左右锚点及当前解剖资源',()=>{
 assert.ok(md===readFileSync('肺经课复核清单.md','utf8'))
 assert.equal(md.match(/^\| LU\d+_[LR] \|/gm).length,22)
 for(const k of ['anatomy.bin','atlas.bin','atlas.json','anatomy.json'])assert.ok(md.includes(files[k]))
})

import {pathTasks} from '../tools/lung-tasks.mjs'
import {book} from '../src/knowledge.js'
test('主线严格校验顺序和长度，支脉与交接分开',()=>{
 const paths=[0,1].map(i=>book.model.points.map(p=>p.nodes[i]))
 assert.equal(pathTasks(paths).length,8)
 assert.throws(()=>pathTasks([paths[0],paths[1].slice(1)]))
 assert.throws(()=>pathTasks(paths.reverse()))
})
test('底稿包含双侧支脉',()=>assert.match(md,/path\/branch-R/))

import {contentTasks} from '../tools/lung-tasks.mjs'
test('22 条资料和全部 15 卡独立复核，图谱收录与课程引用分列',()=>{
 const tasks=contentTasks()
 assert.equal(tasks.length,37)
 assert.deepEqual(tasks.filter(t=>t.inGraph&&!t.cards.length).map(t=>t.key),['lung/R16','lung/R17'])
 assert.match(md,/card\/safety/)
 assert.match(md,/card\/unknown/)
 assert.match(md,/R18 .*课程未引用 \| 未收录/)
 assert.throws(()=>contentTasks([]))
})

import {applyRecords} from '../tools/atlas-records.mjs'
test('肺经任务版本变化触发复审，保留旧意见',()=>{
 const r=JSON.parse(generate('--json')),t=r.tasks[0]
 assert.equal(r.scope,'lung')
 assert.deepEqual(JSON.parse(generate('--template')).events,[])
 const event={key:t.key,digest:t.digest,status:'通过',reviewer:'测试',basis:'测试',date:'2026-12-19',opinion:'测试'}
 t.digest='0'.repeat(64)
 applyRecords(r.tasks,{version:1,modelId:r.modelId,events:[event]})
 assert.equal(t.status,'需复审')
 assert.equal(t.history.length,1)
})

import {motionTasks} from '../tools/lung-tasks.mjs'
test('动画动作与课程绑定，分布卡清除高亮',()=>{
 const tasks=motionTasks()
 assert.equal(tasks.length,13)
 assert.equal(tasks.find(t=>t.key==='motion/distribution').action,'clear')
 assert.match(md,/motion\/breath/)
})

import {dialogTasks} from '../tools/lung-tasks.mjs'
test('本地问答与人工连续对话验收分开',()=>{
 const tasks=dialogTasks()
 assert.equal(tasks.filter(t=>t.expected==='safety').length,3)
 assert.equal(tasks.filter(t=>!t.expected).length,3)
 assert.match(md,/dialog\/side/)
 assert.ok(tasks.every(t=>t.status==='待复核'))
})

import {audienceTasks} from '../tools/lung-tasks.mjs'
test('大众理解与设备实测均须人工记录',()=>{
 const tasks=audienceTasks()
 assert.equal(tasks.length,14)
 assert.equal(tasks.filter(t=>t.category==='设备与离线').length,6)
 assert.match(md,/device\/iPad/)
 assert.match(md,/独立完成/)
})

test('离线工作台内嵌模型、任务与审核控件',()=>{
 const html=execFileSync(process.execPath,['tools/review.mjs','--html'],{encoding:'utf8',maxBuffer:4*1024*1024})
 const data=JSON.parse(html.match(/id="payload" type="application\/json">(.+?)<\/script>/)[1])
 assert.equal(data.tasks.length,117)
 assert.equal(data.anchors.length,22)
 assert.ok(data.geometry.positions.length>0)
 assert.match(html,/导出位置 JSON/)
 assert.doesNotMatch(html,/<script src=/)
})
