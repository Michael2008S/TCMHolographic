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
