import assert from 'node:assert/strict'
import test from 'node:test'
import {versePair,pairCount,pairingFor,todayPair} from '../src/versePairs.js'
import {readings,readingLink} from '../src/readings.js'
test('一周七组读完十四句，每句只出现一次，三语使用相同文本与字序',()=>{
 const keys=new Set()
 const answers=['LU-fork','LI-surface','SP-surface','GB-surface','PC-surface','KI-surface','LU-deep']
 for(let i=0;i<pairCount;i++){
   const cn=versePair(i,'zh-CN')
   assert.equal(todayPair(new Date(2026,11,21+i,18)),i)
   assert.equal(cn.lines[cn.answer].reading.key,answers[i])
   for(const {reading,mark} of cn.lines){
     assert(!keys.has(reading.key))
     keys.add(reading.key)
     assert.equal(reading.line.split(mark).length,2)
     assert.equal(reading.review,'pending')
     assert.match(readingLink(reading),/^https:/)
     assert.deepEqual(pairingFor(reading.key,'zh-CN'),cn)
   }
   for(const lang of ['zh-Hant','en']){
     const next=versePair(i,lang)
     assert.equal(next.answer,cn.answer)
     assert.deepEqual(next.lines.map(l=>l.reading),cn.lines.map(l=>l.reading))
     assert(next.lines.every(l=>l.name&&l.plain))
     if(lang==='en'){
       assert.notEqual(next.question,cn.question)
       assert.match(next.title,/[a-z]/i)
     }
   }
 }
 assert.deepEqual(keys,new Set(readings.map(r=>r.key)))
 assert.equal(pairCount,7)
 assert.equal(pairingFor('unknown','en'),undefined)
 for(const n of [-1,null,'0',NaN,7,1.5])assert.equal(versePair(n),undefined)
})
