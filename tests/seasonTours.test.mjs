import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../src/structures.js'
import {findEntries} from '../src/atlasIndex.js'
import {tours} from '../src/seasonTours.js'
import {flora} from '../src/flora.js'
import {terms} from '../src/solarTerms.js'

test('四季、十二站、二十四节气双向链接到现有图谱',()=>{
 assert.equal(tours.length,4)
 assert.deepEqual(tours.flatMap(t=>t.terms),terms)
 const ids=new Set(catalog.map(([id])=>id))
 assert.equal(new Set(tours.map(t=>flora(t.season))).size,4)
 assert.equal(new Set(tours.flatMap(t=>t.stops.map(s=>s.title))).size,12)
 for(const [i,t] of tours.entries()){
   assert.equal(t.stops.length,3)
   assert.equal(t.terms.length,6)
   assert(t.terms.every(r=>r.season===i))
   for(const q of [t.label+'天',t.label+'季',t.poem,t.name]){
     const first=findEntries(q).matches[0]
     assert.equal(first.kind,'season',q)
     assert.equal(first.key,i)
   }
   for(const s of t.stops){
     assert(s.ids.length&&s.ids.every(id=>ids.has(id)))
     assert.equal(s.season,i)
     assert(s.prompt&&s.title&&s.label)
   }
 }
 assert.equal(findEntries('春夏秋冬').matches[0].key,'seasons')
})
