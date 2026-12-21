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

import {inspectSpacing} from '../tools/atlas-spacing.mjs'
test('共面、跨面近邻和重合分别统计',()=>{
 const result=inspectSpacing(rows)
 assert.equal(result.sharedFaces,10)
 assert.equal(result.pairs.filter(p=>p.faces.every(n=>n===7613)).length,3)
 const r=inspectSpacing([0,0,0.004,0.0091].map((x,i)=>({key:String(i),surface:[x,0,0],triangle:i})))
 assert.deepEqual([r.overlap,r.near,r.pairs.length],[1,2,3])
})

import {pointTasks} from '../tools/atlas-tasks.mjs'
test('每侧可追溯，待审归属不授予位置通过',()=>{
 const tasks=pointTasks(rows)
 assert.equal(tasks.length,671)
 assert.equal(tasks.filter(t=>t.status==='待复核').length,670)
 assert.equal(tasks.find(t=>t.key==='GV28_M').status,'受阻')
 assert.throws(()=>pointTasks([{...rows[0],route:'ST'}]))
})

import {applyRecords,applyNotes,escapeCell} from '../tools/atlas-records.mjs'
import {modelId} from '../tools/atlas-anchors.mjs'
test('人工记录独立，过期强制复审，占位不能通过',()=>{
 const tasks=pointTasks(rows),{key,digest}=tasks[0]
 const entry={key,digest,reviewer:'测试',date:'2026-12-01',opinion:'测试',basis:'测试',status:'通过'}
 const apply=e=>applyRecords(tasks,{version:1,modelId,events:[e]})
 apply(entry)
 assert.equal(tasks[0].status,'通过')
 apply({...entry,digest:'0'.repeat(64)})
 assert.equal(tasks[0].status,'需复审')
 for(const patch of [{key:'GV28_M',digest:tasks.at(-1).digest},{date:'2026-02-30'},{key:'A'},{basis:''}])assert.throws(()=>apply({...entry,...patch}))
 assert.doesNotMatch(escapeCell('<img>|\n[x](url)'),/[<|\n\[]/)
})
test('导入建议并从原网格测距，不改变状态',()=>{
 const tasks=pointTasks(rows),a=rows[0],proposed={...a,position:a.surface,surfaceNode:'Body'}
 const notes={[a.key]:{text:'演示',anchor:a,proposed}}
 applyNotes(tasks,rows,{modelId,notes})
 assert.equal(tasks[0].note.mm,0)
 assert.equal(tasks[0].status,'待复核')
 proposed.position=[0,0,0]
 assert.throws(()=>applyNotes(tasks,rows,{modelId,notes}))
})

import {routeTasks} from '../tools/atlas-tasks.mjs'
test('从两侧轨迹提取四处换段，任督另列',()=>{
 const routes=routeTasks()
 assert.equal(routes.length,14)
 assert.deepEqual(routes.flatMap(t=>t.jumps),['ST6→ST7','ST8→ST9','BL40→BL41','BL54→BL55'])
 assert.match(routes.at(-1).check,/中线/)
 assert.match(routes[1].check,/交叉/)
})

import {bodyTasks} from '../tools/atlas-tasks.mjs'
test('解剖组、可分区组与节律视图均有复核入口',()=>{
 const tasks=bodyTasks()
 assert.equal(tasks.filter(t=>t.category==='解剖结构').length,40)
 assert.deepEqual(tasks.filter(t=>t.check.includes('逐区')).map(t=>t.key).sort(),
  ['lungs','airway','heart','liver','digestive','small','colon','kidneys','arteries','veins',
   'nerves','torso','upper','lower','ocular','orbital','palm','sole','forearm','calf','armFlow','legFlow'].map(id=>'body-'+id).sort())
 assert.equal(tasks.filter(t=>t.check.includes('固定视角')).length,3)
 assert.equal(new Set(tasks.map(t=>t.key)).size,52)
})

import {graphTasks} from '../tools/atlas-tasks.mjs'
test('逐边覆盖来源，场景意图与人工对话验收分开',()=>{
 const tasks=graphTasks(),ids=tasks.flatMap(t=>t.links||[])
 assert.equal(new Set(ids).size,472)
 assert.ok(tasks.find(t=>t.key==='graph-tcm-PAIR').links.includes('G31'))
 assert.equal(tasks.find(t=>t.key==='ai-boundary').op,null)
})

import {compare,dashboard} from '../tools/atlas-dashboard.mjs'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
test('基线区分新增、修改、移除和状态，离线页转义用户内容',()=>{
 const tasks=pointTasks(rows.slice(0,3)),[a,b,c]=tasks
 const base={modelId,version:1,tasks:[{...a,status:'通过'},{...b,digest:'0'.repeat(64)},{...c,key:'<img>'}]}
 const diff=compare(tasks,base)
 assert.deepEqual(diff,{added:[c.key],changed:[b.key],removed:['<img>'],statusChanged:[a.key]})
 a.note={text:'</script><img>'}
 const html=dashboard({tasks,anchors:rows,spacing:inspectSpacing(rows),diff})
 assert.doesNotMatch(html,/<img>/)
 assert.match(html,/&lt;img&gt;/)
 assert.throws(()=>compare(tasks,{...base,modelId:'bad'}))
})
test('提交的清单与默认生成结果一致',()=>{
 assert.equal(execFileSync(process.execPath,['tools/atlas-review.mjs'],{encoding:'utf8'}),readFileSync('十四经脉复核清单.md','utf8'))
})
