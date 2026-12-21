import test from 'node:test'
import assert from 'node:assert/strict'
import {bridgeLesson,isWristPath} from '../src/bridgeLesson.js'
import {readingPath} from '../src/relationPath.js'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {parseScene} from '../src/shareLink.js'
import {versePair} from '../src/verseCatalog.js'
test('两端与中间四条原关系分别有依据，反读时不倒置来源箭头',async()=>{
 const rows=new Set((await reviewSnapshot()).rows.map(r=>r.key))
 for(const lang of ['zh-CN','zh-Hant','en'])for(const side of ['R','L']){
   const f=bridgeLesson(side,lang),r=bridgeLesson(side,lang,true)
   assert.deepEqual(f.steps,r.steps.reverse())
   assert.equal(f.steps.length,6)
   assert.deepEqual(f.steps.flatMap(s=>s.arrows.map(a=>a.split(' ')[0])),['R03','R04','R05','G78','G29','G31','G30','G83'])
   for(const {reading} of versePair(0,lang).lines)assert(f.steps[0].quote.includes(reading.line))
   assert.match(f.limit,/待[复複]核|await review/)
   for(const s of f.steps){
     assert(s.text&&s.cue&&s.sources.length&&s.arrows.length)
     for(const [,k] of s.reviews)assert(rows.has(k),k)
     assert(s.sources.every(r=>r.url.startsWith('https://')))
     assert.deepEqual(s.scene,parseScene(s.hash))
     if(s.scene.kind==='route')assert.equal(s.scene.side,side)
     if(s.scene.kind==='shot')assert.equal(s.scene.steps[0].side,side)
     if(lang==='en')assert(!/[\u3400-\u9fff]/.test((s.label+s.part+s.text+s.cue+f.title).replace(/大指|次指/g,'')))
   }
   assert.equal(f.steps[4].overlay,'colon')
   assert.match(f.steps[4].arrows[0],/^G30 .*→/)
 }
})
test('只从列缺与大肠经的既有路径开课，无关候选不加入公开关系',()=>{
 assert(isWristPath(readingPath('LU7','LI')))
 assert(isWristPath(readingPath('LI','LU7')))
 for(const path of [readingPath('LU7','LU9'),readingPath('LU9','LI'),readingPath('LI1','LU'),undefined])assert(!isWristPath(path))
 assert.equal(bridgeLesson('M'),undefined)
})
