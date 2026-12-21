import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewNeeds,sheet} from '../tools/field-study.mjs'
import {reviewRows,checks,assessment,reviewFile,openStudy} from '../tools/field-review.mjs'

// Synthetic cases only. Nothing here is written to the acceptance materials.
function fixture(){
 const data=sheet('test','local')
 for(const row of Object.values(data.phones)){
   for(const key of Object.keys(row))row[key]=1
   Object.assign(row,{eco:24,smooth:30,high:60,ultra:60,ms:1800})
 }
 for(const person of data.people.slice(0,2))Object.assign(person,{motion:1,model:1})
 return data
}
test('重复选择不代表独立提出，须逐项核对原始来源、空间和两类实机',()=>{
 const data=fixture(),needs=reviewNeeds(data),rows=reviewRows(needs)
 const actions=()=>assessment(reviewNeeds(data),rows).decisions.map(([stage])=>stage)
 const both=stage=>assert.deepEqual(actions(),[stage,stage])
 both('observe')
 for(const row of rows)row.feedback=1
 both('check')
 for(const row of rows)for(const [field] of checks)row[field]=1
 both('consider')
 assert(assessment(needs,rows).decisions.every(([,s],i)=>s.includes(rows[i].key.startsWith('motion:')?'定格讲解':'模型位置')))
 for(const [field,state] of [['feedback','observe'],['spatial','hold'],['source','hold']]){
   rows[0][field]=2
   assert.deepEqual(actions(),[state,'consider'])
   rows[0][field]=1
 }
 for(const key of ['android','ios']){
   rows[0][key]=3
   assert.deepEqual(actions(),['check','consider'])
   rows[0][key]=2
   both('repair')
   assert.match(assessment(needs,rows).advice,/重开遇阻/)
   rows[0][key]=1
 }
 for(const [key,n,state] of [['cold',2,'repair'],['memory',3,'measure'],['ms',null,'measure'],['eco',23,'repair'],['high',241,'measure'],['ultra',.5,'measure']]){
   const row=data.phones.ios,prev=row[key]
   row[key]=n;both(state);row[key]=prev
 }
 both('consider')
})
test('只复用相同候选的有效记录，试用人选项变化或重测手机后相应字段须重新确认',()=>{
 const data=fixture()
 let rows=reviewRows(reviewNeeds(data))
 for(const r of rows)for(const [key] of checks)r[key]=1
 data.people[2].model=1
 rows=reviewRows(reviewNeeds(data),rows,{affected:['model:0','model:1']})
 assert.deepEqual(rows.map(r=>[r.key,r.feedback]),[['model:1',0],['motion:1',1]])
 data.people[0].motion=2
 rows=reviewRows(reviewNeeds(data),rows)
 assert.deepEqual(rows.map(r=>r.key),['model:1'])
 data.people[1].motion=2
 rows=reviewRows(reviewNeeds(data),rows,{device:'ios'})
 assert.deepEqual(rows.map(r=>[r.key,r.ios,r.android,r.source]),[['model:1',0,1,1],['motion:2',0,0,0]])
})

test('匿名复查整份恢复，只接受同版完整观察和匹配的重复项，不接受删除、增补、错配与自由文本',async()=>{
 const study=fixture(),rows=reviewRows(reviewNeeds(study))
 rows[0].feedback=1;rows[0].source=2
 const copy=await reviewFile(study,rows,'test','local')
 assert.match(copy.sha256,/^[a-f0-9]{64}$/)
 assert.deepEqual(await openStudy(copy,'test','local'),{study,rows})
 assert.deepEqual(await openStudy(study,'test','local'),{study,rows:[]})
 assert(!/https?:|批准|签核|decision|name|details/.test(JSON.stringify(copy)))
 await assert.rejects(openStudy(copy,'another','local'))
 await assert.rejects(openStudy(copy,'test','other'))
 for(const mutate of [
   v=>v.approved=true,v=>v.sha256='',v=>v.study.phones.ios.ms++,v=>v.rows[0].feedback=2,
   v=>v.rows[0].spatial='通过',v=>v.rows[0].feedback=3,v=>v.rows[0].note='姓名',
   v=>v.rows[1].key=v.rows[0].key,v=>v.rows.pop(),v=>v.study.people[0].motion=0,
   v=>v.study.format='guanluo-study/1',v=>v.study.people[0].extra=1
 ]){
   const edited=structuredClone(copy)
   mutate(edited)
   await assert.rejects(openStudy(edited,'test','local'))
 }
 for(const bad of [[],[rows[0],rows[0]],rows.map(row=>({...row,ios:4})),rows.map(row=>({...row,note:'说明'}))]){
   await assert.rejects(reviewFile(study,bad,'test','local'))
 }
 study.people[0].model=0
 assert.equal(copy.study.people[0].model,1)
 await assert.rejects(reviewFile(study,rows,'test','local'))
})
