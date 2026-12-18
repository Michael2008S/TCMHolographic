import {nodes,edges,sources} from '../src/graph.js'
import {herbs} from '../src/herbs.js'
import {lessons} from '../src/cases.js'
import {writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const data=JSON.stringify({schemaVersion:1,review:'pending',scope:'仅供教学复核，禁止用于个体诊疗、选穴、处方或推断人体分布。',nodes:[...nodes.values()],edges,herbs,lessons,sources},null,2)+'\n'
await writeFile(new URL('../data/teaching-graph.json',import.meta.url),data)
const log=console.log
log('# 观络 · 病机与图谱关系复核底稿\n')
log('复核人 __________　日期 __________　资料版本 __________\n')
log('本版含 '+nodes.size+' 个节点、'+edges.length+' 条有向关系。全部待审。图谱查询可逆向查找，表中方向保持原意。请逐条核对来源、适用语境、术语和模型提示。修改底稿不会更改应用数据。\n')
log('配套 [JSON 图谱快照](./data/teaching-graph.json) 的 SHA-256　`'+createHash('sha256').update(data).digest('hex')+'`\n')
log('## 方药归经与动态高亮\n')
log('| 药材 | 归经动画顺序 | 依据 | 复核意见 |')
log('| --- | --- | --- | --- |')
for(const h of Object.values(herbs)){
 const s=sources[h.source]
 log('| '+h.name+' | '+h.codes.map(k=>nodes.get(k).name).join('、')+' | ['+s.locator+']('+s.url+') |  |')
}
log('\n- [ ] 核对药名、归经及出处。亮度和次序只作教学引导。')
log('- [ ] 比较两味药，检查差异与交集。对药代、剂量、诊断和针刺问题核对边界提示。')
log('- [ ] 复核 AI 讲解和追问的每一条依据，确认未推断疗效。\n')
for(const l of Object.values(lessons)){
 log('## '+l.title+'\n')
 for(const [step,text] of [l.normal,...l.steps])log('- [ ] **'+step+'**　'+text)
 log('\n'+l.sources.map(k=>'['+sources[k].locator+']('+sources[k].url+')').join('　')+'\n')
}
log('## 关系与原始依据\n')
log('| ID | 起点 | 关系 | 终点 | 语境 | 来源 | 意见 |')
log('| --- | --- | --- | --- | --- | --- | --- |')
for(const e of edges){
 const s=sources[e.source]
 log('| '+[e.id,nodes.get(e.from).name,e.relation,nodes.get(e.to).name,e.context||'—','['+s.locator+']('+s.url+')',''].join(' | ')+' |')
}
