import test from 'node:test'
import assert from 'node:assert/strict'
import {digitRows} from '../src/verseDigits.js'
import {findEntries} from '../src/atlasIndex.js'
import {checkedPlaces} from '../src/versePlaces.js'
import {pairIds} from '../src/verseCatalog.js'
test('同词按段名区分手足并保存原来的出处，错组不覆盖',()=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   const rows=digitRows(lang)
   assert.deepEqual(rows.map(r=>[r.reading.id,r.part,r.term]),[['SP','足','大指'],['SI','手','小指'],['LU','手','大指']])
   for(const [i,r] of rows.entries()){
     const hit=findEntries(r.question).matches[0]
     assert.equal(hit.key,2);assert.equal(hit.gloss,i)
     const place={pair:pairIds[2],gloss:r.id,plain:false,sources:0}
     assert.deepEqual(checkedPlaces([place]),[place])
     assert.throws(()=>checkedPlaces([{...place,pair:pairIds[0]}]))
   }
 }
})

test('眼角、鼻外与中焦均可定位词解与出处，深部词不增加坐标',()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(const key of [3,6]){
   const rows=digitRows(lang,key)
   assert.deepEqual(rows.map(g=>g.term),key===3?['內眥','銳眥']:['鼻外','中焦'])
   for(const [gloss,g] of rows.entries()){
     const hit=findEntries(g.question).matches[0]
     assert.deepEqual([hit.key,hit.gloss],[key,gloss])
     const place={pair:pairIds[key],gloss:g.id,plain:false,sources:3}
     assert.deepEqual(checkedPlaces([place]),[place])
     assert.throws(()=>checkedPlaces([{...place,pair:pairIds[2]}]))
     if(g.term==='中焦')assert.equal(g.reading.kind,'deep')
   }
 }
})

test('三组新导读按段落保存，只有原文中实际出现的词位可选',()=>{
 for(const index of [1,4,5])for(const lang of ['zh-CN','zh-Hant','en']){
   const rows=digitRows(lang,index)
   assert.equal(rows.length,2)
   for(const row of rows){
     assert(row.reading.line.includes(row.term))
     const p={pair:pairIds[index],plain:false,sources:1,gloss:row.id}
     assert.deepEqual(checkedPlaces([p]),[p])
     assert.throws(()=>checkedPlaces([{...p,pair:pairIds[2]}]))
   }
 }
})

import {digitStudy} from '../src/verseDigits.js'
import {readingLink} from '../src/readings.js'
test('手足课堂从每处回到同词或相邻参照，带走两段出处',()=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   const rows=digitRows(lang)
   for(const [i,item] of rows.entries()){
     const lesson=digitStudy(i,lang)
     assert.equal(lesson.answer,item.part)
     const peer=rows.find(r=>r.id===lesson.peer)
     if(i!==1)assert.notEqual(peer.part,item.part)
     for(const r of [item,peer])for(const line of [r.note,r.reading.line,readingLink(r.reading)])assert(lesson.text.includes(line))
   }
 }
 assert.throws(()=>digitStudy(3))
})
