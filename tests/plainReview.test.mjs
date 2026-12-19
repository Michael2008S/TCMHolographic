import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dictionary,findTerms} from '../src/dictionary.js'
import {easySteps} from '../src/easyView.js'
import {reviewCatalog} from '../tools/review-catalog.mjs'
import {publicIndex} from '../tools/review-snapshot.mjs'
import {feedback,sceneBasis,shotReviewKey} from '../src/reviewPanel.js'
import {parseNotes} from '../tools/review-notes.mjs'
import {channels} from '../src/routes.js'

test('术语检索与极简引导均关联可复核原文',()=>{
 const rows=reviewCatalog({},'a').rows
 const keys=new Set(rows.map(r=>r.key))
 assert.equal(dictionary().filter(r=>r.group==='穴名').length,362)
 for(const item of dictionary())assert(keys.has(item.key),item.key)
 for(const [i,step] of easySteps.entries()){
   assert(keys.has('simple/'+i))
   assert.equal(findTerms(step.term)[0].name,step.term)
 }
 assert.equal(findTerms('lu9')[0].place,'point:LU9')
 assert.equal(findTerms('太渊')[0].alias,'LU9')
 assert.equal(findTerms('头骨','人体')[0].name,'颅面骨')
 assert.deepEqual(findTerms('<script>'),[])
 for(const r of Object.values(channels))for(const p of r.points)assert(keys.has(shotReviewKey({kind:'point',id:p.id})))
})
test('复核摘要不公开签核凭据，意见绑定本次内容和真实条目',()=>{
 const record={digest:'different',medical:{reviewer:'private-name',reference:'private-file',date:'2026-01-01'}}
 const index=publicIndex(reviewCatalog(record,'this-release'))
 assert(!JSON.stringify(index).includes('private'))
 assert(Object.values(index.status).every(v=>v===0))
 const keys=new Set(Object.keys(index.status))
 const raw=feedback(index,'simple/1','请注明估算部分',42)
 assert.equal(parseNotes(raw,index.digest,keys).get('simple/1').stage,'discuss')
 assert.throws(()=>parseNotes(raw,'other',keys))
 assert.throws(()=>feedback(index,'unknown','text'))
 assert.throws(()=>feedback(index,'simple/1',' '))
 assert.throws(()=>feedback(index,'simple/1','a'.repeat(1201)))
 const clock=sceneBasis({action:'route',route:'LU',minute:220})
 assert(clock.entries.every(row=>keys.has(row.id)))
 assert(clock.sources.some(r=>r.type==='现代资料'))
 const life=sceneBasis({action:'anatomy',selected:['skull'],topic:{kind:'life',index:0}})
 assert(life.entries.every(row=>keys.has(row.id)))
 assert(life.sources.some(r=>r.type==='专题科普'&&r.url.startsWith('https://')))
})
