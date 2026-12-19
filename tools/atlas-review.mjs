import {compare,dashboard} from './atlas-dashboard.mjs'
import {parseArgs} from 'node:util'
import {readFileSync} from 'node:fs'
import {applyRecords,applyNotes,escapeCell} from './atlas-records.mjs'
import {pointTasks,routeTasks,bodyTasks,graphTasks} from './atlas-tasks.mjs'
import {inspectSpacing} from './atlas-spacing.mjs'
import {relation,modes} from '../src/relations.js'
import {channels,references} from '../src/routes.js'
import {collect,files,modelId} from './atlas-anchors.mjs'
const anchors=collect()
const tasks=[...pointTasks(anchors),...routeTasks()]
tasks.push(...bodyTasks())
tasks.push(...graphTasks())
const byKey=new Map(tasks.map(t=>[t.key,t]))
const spacing=inspectSpacing(anchors)
const {values:opts}=parseArgs({options:{html:{type:'boolean'},baseline:{type:'string'},json:{type:'boolean'},template:{type:'boolean'},records:{type:'string'},notes:{type:'string'}}})
const read=p=>JSON.parse(readFileSync(p,'utf8'))
if([opts.template,opts.json,opts.html].filter(Boolean).length>1)throw Error('请只选一种输出格式')
if(opts.template){
 console.log(JSON.stringify({version:1,modelId,events:[]},null,2))
 process.exit(0)
}
if(opts.records)applyRecords(tasks,read(opts.records))
if(opts.notes)applyNotes(tasks,anchors,read(opts.notes))
if(byKey.size!==tasks.length)throw Error('任务编号重复')
const diff=opts.baseline?compare(tasks,read(opts.baseline)):undefined
const report={version:1,modelId,files,anchors,spacing,tasks,diff}
if(opts.html||opts.json){
 const output=opts.html?dashboard(report):JSON.stringify(report,null,2)
 await new Promise(done=>process.stdout.write(output+'\n',done))
 process.exit(0)
}
const vector=v=>v.map(n=>+n.toFixed(8)).join(', ')
const sideName={L:'左',R:'右',M:'中'}
const log=console.log
log('# 观络 · 十四经脉和解剖配准复核底稿\n')
log('待审科普预览。模型 '+modelId+'。仅供资料和模型复核，不能用于诊疗或针刺定位。\n')
log('先按「十二经脉」的顺序检查首末穴、表里关系和交接。切换视角观察体表线，尤其注意指端、足底、耳周和各关节。左右取人体自身。下表按点位在体表的实际一侧列出网格面号。大肠经在人中附近交叉，迎香需逐侧对照。\n')
log('在网页选择穴点后打开「复核笔记」，可标记候选位置并导出 JSON。编辑底稿不改变发布权限。共 '+new Set(anchors.map(a=>a.id)).size+' 个穴名、'+anchors.length+' 个示意标记。按 GB/T 12346—2021 编号，印堂为 GV24+。任督单列。龈交 GV28 只用唇部外表作占位，需补口内模型。胃经及膀胱经分段观察。\n')
log('原始 Body 网格面号从 0 开始。重心权重按该面索引顺序排列。体表 XYZ 由原三角面反算，显示 XYZ 为标记原始位置，两者之差为显示偏移。长度单位为模型米，表内保留至多 8 位小数。用 `node tools/atlas-review.mjs --json` 导出原始精度。\n')
log('此文件由工具生成。请按[复核记录指南](docs/atlas-review.md)单独保存意见。待复核、复核中、需修改、已修待审、依据不足、受阻、需复审和通过只表示本地工作状态。\n')
const annotated=tasks.filter(t=>t.history||t.note)
if(annotated.length){
 log('## 本地意见与候选位置\n')
 log('| 编号 | 状态 | 人员与日期 | 依据 | 意见 | 候选体表 XYZ 与偏差 |\n| --- | --- | --- | --- | --- | --- |')
 for(const t of annotated){
   for(const e of t.history||[])log('| '+[t.key,e.digest===t.digest?e.status:'旧版 · '+e.status,e.reviewer+' '+e.date,e.basis,e.opinion,'—'].map(escapeCell).join(' | ')+' |')
   if(t.note)log('| '+[t.key,'建议',t.note.updated||'—','—',t.note.text,t.note.surface?vector(t.note.surface)+' / '+t.note.mm.toFixed(3)+' 模型毫米':'—'].map(escapeCell).join(' | ')+' |')
 }
}
log('## 复核进度\n')
log('只统计有任务编号的项目。空间预警、总览和通用检查项不另计。用 `--html` 生成可筛选的离线看板，用 `--baseline 旧版.json` 比较任务。\n')
log('| 分类 | 任务 | 通过 | 受阻 | 需复审 |\n| --- | --- | --- | --- | --- |')
for(const g of new Set(tasks.map(t=>t.category))){
 const items=tasks.filter(t=>t.category===g)
 log('| '+[g,items.length,...['通过','受阻','需复审'].map(v=>items.filter(t=>t.status===v).length)].join(' | ')+' |')
}
log('')
if(diff)for(const [i,name] of ['新增','内容变更','移除','状态变化'].entries()){
 const keys=Object.values(diff)[i]
 log('- '+name+' '+keys.length+' 项　'+keys.map(escapeCell).join('、')+'\n')
}
log('## 逐穴资料与状态\n')
log('STD 对应文末 GB/T 12346—2021，按经脉、编号和穴名检索。G 编号为知识图谱归属边。此处只检查引用与名称的一致性。原文条款、解剖标志、体表定位依据和侧别仍须逐项人工核实。GLB 与路径配准均为模型示意。\n')
log('## 空间预警\n')
log('逐对比较原始体表 XYZ 的直线距离。共用三角面 '+spacing.sharedFaces+' 组，重合 '+spacing.overlap+' 对，近邻 '+spacing.near+' 对。共面与距离可同时命中。小于 0.001 模型毫米记为重合，其余小于 5 模型毫米记为近邻。仅用于工程筛查，不代表医学误差。逐对核对权重、侧别和遮挡。\n')
log('| 标记对 | 面号 | 距离（模型毫米） | 提示 |\n| --- | --- | --- | --- |')
for(const p of spacing.pairs)log('| '+[p.keys.join(' ↔ '),p.faces.join(' / '),p.mm.toFixed(4),p.flags.join('、')].join(' | ')+' |')
log('\n## 经脉总览\n')
log('| 经脉 | 体表首末穴 | 穴数 | 表里经 | 交接提示 | 下一经 | 复核意见 |')
log('| --- | --- | --- | --- | --- | --- | --- |')
for(const r of Object.values(channels)){
 log('| '+[r.name,r.points[0].name+' → '+r.points.at(-1).name,r.points.length,r.partner?.name||'—',r.junction||'—',r.midline?'另列':r.next.name,''].join(' | ')+' |')
}
for(const r of Object.values(channels)){
 log('\n## '+r.id+'　'+r.name+'\n')
 log(r.summary+'\n')
 log('| 标记 | 资料检索 | 归属边及资料状态 | 空间依据 | 复核状态 |')
 log('| --- | --- | --- | --- | --- |')
 for(const a of anchors.filter(a=>a.route===r.id)){
   const t=byKey.get(a.key)
   log('| '+[a.key,t.locator,t.edge+' · '+t.review,t.method,t.status].join(' | ')+' |')
 }
 log('\n<details><summary>展开逐侧网格坐标</summary>\n')
 log('| 标记 | 名称 | 侧别 | 面号 | 重心权重 | 体表 XYZ | 显示 XYZ | 显示偏移 | 备注 |')
 log('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
 for(const a of anchors.filter(a=>a.route===r.id)){
   log('| '+[a.key,a.name,sideName[a.side],a.triangle,...[a.weights,a.surface,a.position,a.overlayOffset].map(vector),a.method==='proxy'?'口内缺模，外表占位':''].join(' | ')+' |')
 }
 log('\n</details>')
}
for(const category of new Set(tasks.map(t=>t.category))){
 if(category==='逐穴')continue
 log('\n## '+category+'专项复核\n')
 log('| 编号 | 对象 | 操作与验收要点 | 状态 |\n| --- | --- | --- | --- |')
 for(const t of tasks.filter(t=>t.category===category))log('| '+[t.key,t.title,t.links?'[查来源]('+t.url+') '+escapeCell(t.check)+' '+t.links.join('、'):t.check,t.status].join(' | ')+' |')
}
log('\n## 脏腑关系\n')
log('按下表核对方向、关系图、解剖参照与跳转经脉。心包与三焦仅作概念对照。肺为估算轮廓，胃和食管合并显示。\n')
log('| 类型 | 教学关系 | 经脉入口 | 复核意见 |')
log('| --- | --- | --- | --- |')
for(const [k,mode] of modes.entries()){
 for(let i=0;i<(k===2?6:5);i++){
   const r=relation(k,i)
   log('| '+[mode,r.first+r.verb+r.last,r.meridians.join('、'),''].join(' | ')+' |')
 }
}
log('\n## 解剖图层\n')
log('- [ ] 核对胸腹腔结构的相对位置及不同人体之间的适配。肺轮廓为估算示意，单独评估。')
log('- [ ] 重点复核肩、肘、腕、髋、膝及踝周围肌骨在前、后、侧面和斜视状态下的关系。')
log('- [ ] 核对神经组所示的脑部及局部脑神经，保留未覆盖结构的范围说明。')
log('- [ ] 逐侧检查手足特写与指趾的间距、方向，观察腕踝及掌跖肌和肌腱是否越出体表。')
log('- [ ] 核对眶周神经、眼外肌、虹膜与巩膜。颅面骨不含完整牙列，龈交仍为代标。')
log('- [ ] 核对大动脉、静脉及四肢动脉片段，在断开处保留分段说明。')
log('- [ ] 新显示网格与原始体表分别对照。复核笔记中的三角面号均取自原网格。')
log('- [ ] 比较独显与叠加，检查遮挡和穿模。经脉与解剖对照不能用作等同关系。\n')
log('## 参考资料与版本\n')
for(const [name,url] of references)log('- ['+name+']('+url+')')
log('- [湖北中医药大学 · 五脏相关理论](https://www.hbucm.edu.cn/zhouaf/info/1018/1020.htm)')
log('- [南京中医药大学 · 五行生克](https://xyw.njucm.edu.cn/_t168/2022/0302/c2352a96201/page.htm)')
log('- [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html)')
for(const [file,digest] of Object.entries(files))log('- '+file+' 的 SHA-256　`'+digest+'`')
