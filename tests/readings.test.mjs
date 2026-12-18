import test from 'node:test'
import assert from 'node:assert/strict'
import {edition,readings,readingLink,sourceCard} from '../src/readings.js'
import {channels} from '../src/routes.js'
test('古籍十二段及补读均有版本、字序和审核标志，深部内容禁用体表锚点',()=>{
 assert.equal(readings.length,14)
 assert.equal(new Set(readings.map(r=>r.key)).size,14)
 for(const r of readings){
   assert.match(sourceCard(r),/第三卷.*經脈第十/)
   assert.equal(r.review,'pending')
   assert(r.start>0&&r.plain&&r.hint)
   assert(readingLink(r).startsWith(edition.url))
   if(r.kind==='surface'){
     const [a,b]=r.span
     assert(a<=r.point&&r.point<=b&&a<b&&channels[r.id].points[b])
   }else assert(!r.span&&r.point===null)
 }
})
