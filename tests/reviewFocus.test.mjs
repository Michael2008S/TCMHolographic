import test from 'node:test'
import assert from 'node:assert/strict'
import {focusPage} from '../tools/review-focus.mjs'
import {reviewCatalog} from '../tools/review-catalog.mjs'
import {sceneCatalog,sceneLinks} from '../src/inspection.js'
import {lessons} from '../src/ringLessons.js'
import {topics} from '../src/observationTopics.js'

test('观察、小测、年轮逐项登记，首批复核链接白名单与摘要一致',()=>{
 const report=reviewCatalog({},'a'.repeat(64)),scenes=sceneCatalog()
 const rows=report.rows.map(r=>({...r,targets:sceneLinks(r.key,scenes)}))
 const get=key=>rows.find(r=>r.key===key)
 for(const t of topics){
   const row=get('observation/'+t.id)
   assert(row.name.includes(t.question)&&row.description.includes(t.text))
   assert(!row.ready&&row.targets.length)
   assert(t.sources.every(s=>row.sources.some(v=>v.url===s.url)))
   if(t.quiz)assert(t.quiz.choices.every(([,label])=>get('check/'+t.id).details.some(r=>r[1]===label)))
 }
 for(const l of lessons)assert(get('rings/'+l.shape).details.some(r=>r[1]===l.route.summary))
 for(const row of rows.filter(r=>r.area==='shot'))assert(row.targets.length,row.key)
 const page=focusPage(report,rows,'example')
 for(const [,hash,token] of page.matchAll(/atlas.html#inspect\/([^/]+)\/([^"]+)/g)){
   assert.equal(hash,report.digest)
   assert(scenes.has(decodeURI(token)))
 }
 assert(page.includes('clip/fork/LU/R')&&page.includes('clip/fork/LU/L'))
 assert(!page.includes('localStorage'))
})
