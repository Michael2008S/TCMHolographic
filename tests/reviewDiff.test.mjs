import assert from 'node:assert/strict'
import test from 'node:test'
import {reviewCatalog} from '../tools/review-catalog.mjs'
import {readPrevious,compareChecklist,changeMatches,maxChecklist} from '../tools/review-diff.mjs'

const old=reviewCatalog({},'0'.repeat(64))
test('旧索引可按编号比对，忽略对象键顺序和分工元数据，识别登记变化与引用影响',()=>{
 const plain=JSON.parse(JSON.stringify(old))
 for(const r of plain.rows){
   delete r.roles
   r.sources=r.sources.map(({url,locator})=>({url,locator}))
 }
 const current=structuredClone(old.rows)
 const diff=compareChecklist(current,readPrevious(JSON.stringify(plain)))
 assert.equal(diff.counts.same,current.length)
 const byKey=new Map(current.map(r=>[r.key,r]))
 byKey.get('graph/G31').description='另一版关系说明'
 byKey.get('graph/R03').ready=true
 byKey.get('parts/study-cardiac').details[0][1]='不同部件'
 const sources=byKey.get('parts/study-cardiac').sources
 sources[0]={...sources[0],url:'https://example.org/test'}
 const first=current.shift()
 current.push({...first,key:'signoff/change-for-test'})
 const changed=compareChecklist(current,readPrevious(JSON.stringify(plain)))
 assert.equal(changed.counts.added,1)
 assert.equal(changed.counts.edited,2)
 assert.equal(changed.counts.status,1)
 assert.deepEqual(changed.removed,[[first.key,first.name]])
 assert.deepEqual(changed.byKey.get('parts/study-cardiac').changes.map(c=>c[0]),['明细','出处'])
 assert(changeMatches(changed,'shot/relation/G31','linked'))
 assert(changeMatches(changed,'shot/relation/G31','changed'))
 assert(!changeMatches(changed,'graph/G31','linked'))
 assert.equal(changed.byKey.get('shot/relation/G31').kind,'linked')
 assert.equal(changed.byKey.get('graph/R03').kind,'status')
 assert.equal(old.rows.find(r=>r.key==='graph/R03').ready,false)
})
test('损坏、缺行、悬空、意见文件和超限内容不可作旧清单',()=>{
 for(const raw of ['{','null','{}',' '.repeat(maxChecklist+1)])assert.throws(()=>readPrevious(raw))
 for(const patch of [r=>r.digest='x',r=>r.rows.shift(),r=>r.rows.push(r.rows[1]),r=>r.notes=[],r=>r.rows[2].refs=['not-real'],r=>r.rows[0].ready=true,r=>r.rows[0].sources=[{}]]){
   const copy=structuredClone(old)
   patch(copy)
   assert.throws(()=>readPrevious(JSON.stringify(copy)))
 }
})
