import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewCatalog} from '../tools/review-catalog.mjs'

test('复核清单的正反引用完整，原始资料不指向已排除的图谱节点',()=>{
 const {rows,missing,baseline,additional}=reviewCatalog({},'example')
 const byKey=new Map(rows.map(r=>[r.key,r]))
 assert.equal(byKey.size,rows.length)
 assert.equal(missing.length,baseline+additional)
 assert.deepEqual(missing,rows.filter(r=>!r.ready).map(r=>r.key))
 assert.ok(byKey.get('graph/R09').uses.includes('question/cough/scope'))
 for(const row of rows){
   assert.ok(row.name&&row.description&&!/undefined|\[object/.test(JSON.stringify(row)),row.key)
   for(const id of row.refs)assert.ok(byKey.get('graph/'+id)?.uses.includes(row.key),row.key)
   if(row.area==='lung'||row.area==='graph')assert.ok(row.sources.length,row.key)
   for(const url of row.sources)assert.equal(new URL(url.url).protocol,'https:')
 }
 const raw=byKey.get('lung/R18')
 assert.equal(raw.refs.length,0)
 assert.match(raw.name,/制剂|吸入气雾剂/)
 assert.equal(rows.filter(r=>r.area==='hour').length,12)
 assert.equal(rows.filter(r=>r.area==='land').length,20)
 assert.equal(rows.filter(r=>r.area==='reading').length,14)
 for(const [region,n] of [['hand',26],['foot',24]]){
   const row=byKey.get('parts/field-'+region)
   const paired=row.details.filter(([label])=>label.startsWith('同侧配准'))
   assert.equal(paired.length,n)
   for(const [label,pair] of paired)assert.match(pair,label.includes(' · L ')?/\.l ↔ FJ\d+ FMA\d+ .*left/i:/\.r ↔ FJ\d+ FMA\d+ .*right/i)
   assert(row.sources.some(r=>r.url.includes('bodyparts3d')))
 }
})
test('专项依赖当前摘要与有效日期，不会把复核凭据写进索引',()=>{
 const sign={reviewer:'unit-test-identity',date:'2026-02-28',reference:'unit-test-ref'}
 const record={digest:'v0',medical:sign,rights:sign,spatial:sign}
 const a=reviewCatalog(record,'v1')
 assert.ok(a.rows.filter(r=>r.extended).every(r=>!r.ready))
 const b=reviewCatalog(record,'v0')
 assert.ok(b.rows.filter(r=>r.area==='hour').every(r=>r.ready))
 assert.doesNotMatch(JSON.stringify(b),/unit-test-(identity|ref)/)
 const c=reviewCatalog({...record,medical:{...sign,date:'2026-02-29'}},'v0')
 assert.ok(c.missing.includes('signoff/medical'))
 assert.ok(c.rows.filter(r=>r.area==='hour').every(r=>!r.ready))
})
import {bank} from '../src/quiz.js'
import {stories} from '../src/explore.js'
import {lessons} from '../src/cases.js'
import {channels} from '../src/routes.js'

test('逐题核对全部选项，首页引导、路线、常态对照和原文进入同一索引',()=>{
 const {rows}=reviewCatalog({},'demo')
 const get=key=>rows.find(r=>r.key===key)
 for(const [id,q] of bank)assert.deepEqual(get('question/'+id).details.map(d=>d[1]),[q.answer,...q.others])
 for(const [id,lesson] of Object.entries(lessons)){
   const details=get('case/'+id).details
   assert.equal(details[0][1],lesson.normal.join(' · '))
   assert.equal(details.length,1+lesson.steps.length)
 }
 for(const [id,c] of Object.entries(channels)){
   assert.equal(get('route/'+id).details[0][1].split(' → ').length,c.points.length)
 }
 for(const [id,,text] of stories)assert.equal(get('story/'+id).description,text)
 assert.match(get('story/first-walk').details[2][1],/腕后/)
 assert(get('graph/R04').uses.includes('story/first-walk'))
 for(const row of rows)for(const [k,v] of row.details)assert(k&&typeof v==='string'&&v,row.key)
})

test('时间与水墨的分栏依据、图层和完整小测在未签核时均待核对',()=>{
 const {rows}=reviewCatalog({},'local')
 for(const [area,count] of Object.entries({clock:12,term:24,season:4,life:6,art:1})){
   const list=rows.filter(r=>r.area===area)
   assert.equal(list.length,count)
   assert(list.every(r=>!r.ready&&r.extended&&r.sources.length))
   if(area==='life')assert(list.every(r=>r.details.some(([key])=>key==='参考答案')))
 }
})

test('文化问答复核底稿与实际提示、限定语和来源同步',()=>{
 const {rows}=reviewCatalog({},'local')
 const counts={reading:4,clock:1,term:5,season:6}
 const entries=rows.filter(r=>Object.hasOwn(counts,r.area))
 assert.equal(entries.length,54)
 let total=0
 for(const row of entries){
   const prompts=row.details.filter(([label])=>label.includes(' · 本机追问'))
   for(const lang of ['zh-CN','zh-Hant','en']){
     const questions=prompts.filter(([label])=>label.startsWith(lang))
     assert.equal(questions.length,counts[row.area])
     assert(questions.every(([,text])=>text.split(' ｜ ').length>=3))
   }
   if(row.area==='reading')assert.equal(row.sources.filter(r=>r.url.includes('#:~:text=')).length,2)
   if(row.area==='term')assert(row.roles.includes('rights')&&row.sources.some(r=>r.url.includes('wikisource')))
   total+=prompts.length
 }
 assert.equal(total,636)
})
