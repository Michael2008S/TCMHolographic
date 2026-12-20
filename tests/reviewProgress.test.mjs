import assert from 'node:assert/strict'
import test from 'node:test'
import {reviewCatalog} from '../tools/review-catalog.mjs'
import {publicIndex} from '../tools/review-snapshot.mjs'
import {publicProgress,progressMarkup} from '../src/reviewProgress.js'
import {progressPage} from '../tools/progress-page.mjs'
const digest='a'.repeat(64)
const version='4.0.0-preview.1',id='12345abcde'
const privateData={date:'2026-01-01',reviewer:'Private reviewer',reference:'Private reference',notes:'Private notes'}
const record={digest,rights:privateData,medical:privateData,spatial:privateData}
const build={version,id}

test('汇总对齐复核清单和内容版本，不公开个人记录、条目正文和签核凭据',()=>{
 for(const snapshot of [{},{...record,digest:'older'},{...record,rights:null},record]){
   const report=reviewCatalog(snapshot,digest)
   const full=publicIndex(report)
   const data=publicProgress(full,version,id)
   assert.equal(data.total,report.rows.length)
   assert.equal(data.pending,report.missing.length)
   assert.equal(data.groups.find(g=>g.id==='graph').total,report.edges)
   assert.equal(data.groups.find(g=>g.id==='shot').total,report.rows.filter(r=>r.area==='shot').length)
   assert.equal(data.signed,snapshot.digest===digest?snapshot.rights?3:2:0)
   assert.equal(data.matching,snapshot.digest===digest)
   if(data.signed<3)assert(Object.values(full.status).every(n=>n===0))
   const result=progressPage({...data,notes:'Private data',status:full.status,groups:data.groups.map(g=>({...g,reviewer:'Private reviewer'}))},build)
   assert.deepEqual(result.data,data)
   assert.doesNotMatch(JSON.stringify(result),/Private|2026-01-01|reviewer|reference|graph\/G31|<script|https?:\/\//)
   assert.match(result.html,new RegExp('待核对 '+data.pending+' / '+data.total))
   assert.match(progressMarkup(data,'en'),/Content digest/)
   assert.match(progressMarkup(data,'zh-Hant'),/圖譜關係/)
 }
})
test('发布页拒绝过期的构建标识、未核对的合计和异常内容',()=>{
 const data=publicProgress(publicIndex(reviewCatalog({},digest)),version,id)
 for(const patch of [{version:'3.9.0-preview.1'},{build:'deadbeef00'},{digest:'<script>'},{total:0},{pending:-1},{groups:[]},{signed:2},{matching:1},{matching:true},{digest:[digest]},{groups:[...data.groups,data.groups[0]]}]){
   assert.throws(()=>progressPage({...data,...patch},build))
 }
 assert.throws(()=>publicProgress(data,'4.0.bad',id))
 assert.throws(()=>publicProgress(data,[version],id))
 assert.throws(()=>publicProgress(data,version,[id]))
})
