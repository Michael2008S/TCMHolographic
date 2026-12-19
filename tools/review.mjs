import {parseArgs} from 'node:util'
import {applyRecords,applyNotes,escapeCell} from './atlas-records.mjs'
import {compare} from './atlas-dashboard.mjs'
import {inspectSpacing} from './atlas-spacing.mjs'
import {contentTasks,registrationTasks,motionTasks,dialogTasks,audienceTasks,pathTasks} from './lung-tasks.mjs'
import {collect,files} from './atlas-anchors.mjs'
import {pointTasks} from './atlas-tasks.mjs'
import {sources} from '../src/graph.js'
const anchors=collect().filter(a=>a.route==='LU')
const tasks=pointTasks(anchors)
const vector=v=>v.map(n=>+n.toFixed(8)).join(', ')
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {book, course, evidence, validateData} from '../src/knowledge.js'

// Run with stdout redirected to a new file. The source model and course remain read-only.
const bytes = await readFile(new URL('../data/lung-meridian.glb', import.meta.url))
const model = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)))
const node = name => model.nodes.find(item => item.name === name)
const modelId = model.scenes[0].extras.modelId
validateData(book, {
  id: modelId,
  nodes: model.nodes.map(item => item.name),
  paths: book.model.pathNodes.map(name => node(name).extras.points)
})
const hash = value => createHash('sha256').update(value).digest('hex')
tasks.push(...pathTasks(book.model.pathNodes.map(n=>node(n).extras.points)))
tasks.push(...contentTasks())
tasks.push(...registrationTasks())
tasks.push(...motionTasks())
tasks.push(...dialogTasks())
tasks.push(...audienceTasks())
const {values:opts}=parseArgs({options:{html:{type:'boolean'},template:{type:'boolean'},json:{type:'boolean'},records:{type:'string'},baseline:{type:'string'},notes:{type:'string'}}})
const read=async path=>JSON.parse(await readFile(path,'utf8'))
if(new Set(tasks.map(t=>t.key)).size!==tasks.length)throw Error('任务编号重复')
if([opts.template,opts.json,opts.html].filter(Boolean).length>1)throw Error('只选一种输出格式')
if(opts.template){
 console.log(JSON.stringify({version:1,modelId,events:[]},null,2))
 process.exit(0)
}
if(opts.records)applyRecords(tasks,await read(opts.records))
if(opts.notes){
 const data=await read(opts.notes)
 if(!data.notes||typeof data.notes!=='object'||Array.isArray(data.notes))throw Error('笔记格式异常')
 data.notes=Object.fromEntries(Object.entries(data.notes).filter(([key])=>key.startsWith('LU')))
 applyNotes(tasks,anchors,data)
}
const report={version:1,scope:'lung',modelId,anchors,tasks,files,spacing:inspectSpacing(anchors)}
if(opts.baseline){
 const base=await read(opts.baseline)
 if(base.scope!=='lung')throw Error('请选择肺经课基线')
 report.diff=compare(tasks,base)
}
if(opts.html){
 const {workbench}=await import('./lung-workbench.mjs')
 const html=await workbench(report)
 await new Promise(done=>process.stdout.write(html,done))
 process.exit(0)
}else if(opts.json){
 await new Promise(done=>process.stdout.write(JSON.stringify(report,null,2)+'\n',done))
 process.exit(0)
}
const line = console.log
function section(category){
 line('\n### '+category+'\n')
 line('| 任务 | 对象 | 操作与验收标准 | 本地状态 |\n| --- | --- | --- | --- |')
 for(const t of tasks.filter(t=>t.category===category))line('| '+[t.key,t.title,clean(t.check),t.status].join(' | ')+' |')
}
const clean = value => String(value).replaceAll('|', '\\|').replace(/\s+/g,' ')
const names = Object.keys(course.cards)
const appearsIn = edge => names.filter(name => course.cards[name].edges.includes(edge.id))
const total = book.relations.filter(edge => appearsIn(edge).length).length
const link = id => '[' + id + '](' + book.sources[id].url + ')'

line('# 观络 · 肺经课复核清单\n')
line('模型 ' + modelId + '　｜　复核人 __________　日期 __________　版本 __________\n')
line('内部科普预览。运行 `node tools/review.mjs --html` 可生成三维工作台。按[本地复核指南](docs/lung-review.md)单独保存意见。本地通过不改变正式审核状态。\n')
line('编号任务共 '+tasks.length+' 项，已通过 '+tasks.filter(t=>t.status==='通过').length+' 项，需复审 '+tasks.filter(t=>t.status==='需复审').length+' 项。\n')
if(report.diff)for(const [key,list] of Object.entries(report.diff))line('- '+key+'　'+list.length+' 项 '+list.map(escapeCell).join('、')+'\n')
for(const t of tasks){
 for(const e of t.history||[])line('- '+[t.key,e.digest===t.digest?e.status:'旧版 '+e.status,e.date,e.reviewer,e.basis,e.opinion].map(escapeCell).join(' · ')+'\n')
 if(t.note)line('- '+escapeCell(t.key+' 建议 '+t.note.text+(t.note.surface?'　候选 XYZ '+vector(t.note.surface)+'　偏差 '+t.note.mm.toFixed(3)+' 模型毫米':''))+'\n')
}
line('## 一　双侧点位\n')
line('在「经络循行」中点击穴位，再点「聚焦」。左右以人体自身为准。请分别核对两侧的名称、顺序、体表位置和相邻连线。表中数字为当前模型的三角面编号，不能直接用于人体定位。点「复核笔记」可记录替代位置并导出 JSON。\n')
line('编码与教学资料　' + book.model.source.map(link).join(' · ') + '。名称与次序资料不能单独证明坐标准确。请另记采用的定位标准和具体条款。\n')
line('| 穴名 | 左侧节点与面号 | 左侧意见 | 右侧节点与面号 | 右侧意见 |')
line('| --- | --- | --- | --- | --- |')
for (const {name,nodes} of book.model.points) {
  const [left,right] = nodes.map(n => n + ' · ' + node(n).extras.triangle)
  line('| ' + [name,left,'',right,''].join(' | ') + ' |')
}
line('\n### 原始体表与标记位置\n')
line('参照 [GB/T 12346—2021]('+sources.STD.url+') 按穴号检索。逐侧记录条款、解剖标志、定位依据与建议修正。面号从 0 起，权重依原始顶点顺序，坐标为模型米，偏移为显示减体表。原始标注为示意，精度不代表医学准确度。\n')
line('| 编号 | 穴名 | 面号 | 重心权重 | 体表 XYZ | 显示 XYZ | 偏移 | 状态 |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
for(const [i,a] of anchors.entries())line('| '+[a.key,a.name,a.triangle,...[a.weights,a.surface,a.position,a.overlayOffset].map(vector),tasks[i].status].join(' | ')+' |')
line('\n- [ ] 分别核对双侧主线和腕后支脉的对应区域，检查遮挡、悬空及穿模。')
line('- [ ] 单独复核胸廓、脊柱、气道、肺部血管、食管及胃与体表的配准。')
line('- [ ] 核对体内联系仅有文字，气机示意不呈现为可测量的生物流量。\n')
section('循行路径')
line('\n## 二　课程依据\n')
line('本版有 ' + book.relations.length + ' 条关系，' + total + ' 条用于课程。课程未引用的条目仍可能在图谱中展示。AI 检索、语音引用与公众展示须分别走查，收录不代表获准发布。请核对出处、限定条件、资料版本及适用范围。未使用的其他制剂资料不能用于推断桔梗的作用。\n')
line('| 编号 | 陈述与限定 | 课程入口 | 图谱 | 资料 | 数据状态 | 本地状态 | 意见与页码 |')
line('| --- | --- | --- | --- | --- | --- | --- | --- |')
for (const edge of book.relations) {
  const t=tasks.find(t=>t.key==='lung/'+edge.id)
  const labels = appearsIn(edge).map(name => course.cards[name].tab)
  const claim = evidence(edge).join(' → ') + '。' + edge.context
  line('| ' + [edge.id,clean(claim),labels.join(' / ') || '课程未引用',t.inGraph?'已收录':'未收录',link(edge.source),edge.review,t.status,''].join(' | ') + ' |')
}
section('课程卡片')
section('解剖配准')
section('动态演示')
section('AI 与语音')
line('\n## 三　大众体验与理解验证\n')
line('每次使用匿名编号，记录独立完成、提示后完成或未完成，以及误解、复述和复测结果。设备任务须留下环境和实测证据。\n')
section('大众理解')
section('设备与离线')
line('\n### 综合走查\n')
line('先让学习者独立操作，再让其用自己的话解释画面。记录误解和需要提示的步骤，避免填写个人健康信息。\n')
line('| 操作 | 观察要点 | 学习者回答或遇到的问题 |')
line('| --- | --- | --- |')
line('| 从中府播放到少商，切到腕后支脉 | 能指出主线和支脉分别在哪个指端结束 | |')
line('| 切换肃降和肺气上逆 | 能区别气机示意与经脉循行方向 | |')
line('| 查咳嗽，切换哮喘与反流 | 能说明为何症状不足以判断个体病因 | |')
line('| 连续问“桔梗归哪条经”和“桔梗只到肺吗” | 能解释撤下高亮的原因和所缺证据 | |')
line('| 选右侧列缺，打开出处 | 能读出 LU7_R 并区分穴名资料与空间标注 | |')
line('\n## 四　来源与版本\n')
for (const [id,source] of Object.entries(book.sources)) line('- ' + link(id) + '　' + source.locator)
line('\n请将复核结果与下列指纹一同保存。若模型或资料改变，重新核对受影响的条目。\n')
line('- 人体 GLB 的 SHA-256　`' + hash(bytes) + '`')
line('- 知识和课程对象的 SHA-256　`' + hash(JSON.stringify([book,course])) + '`')
for(const name of ['anatomy.bin','anatomy.json','atlas.bin','atlas.json'])line('- '+name+' 的 SHA-256　`'+files[name]+'`')
