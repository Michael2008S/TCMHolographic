import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stages,lifePage,lifeLesson} from '../src/lifeStages.js'
import {findEntries} from '../src/atlasIndex.js'
import {catalog} from '../src/structures.js'

test('六阶段可独立检索，双视图和小测仅使用静态内容',()=>{
 const ids=new Set(catalog.map(([key])=>key))
 assert.equal(stages.length,6)
 assert.deepEqual(stages.map(s=>s.stage),['婴儿期','儿童期','青春期','成年早期','中年期','老年期'])
 assert.equal(findEntries('人生阶段').matches[0].key,'life')
 assert.equal(findEntries('宝宝').blocked,true)
 assert.doesNotMatch(lifePage(),/<(?:input|form|textarea)/)
 for(const [i,s] of stages.entries()){
   for(const q of [s.stage,s.topic,...s.aliases]){
     const first=findEntries(q).matches[0]
     assert.equal(first?.kind,'life',q)
     assert.equal(first.key,i)
   }
   for(const view of [s,s.other])assert(view.ids.length&&view.ids.every(id=>ids.has(id)))
   assert.notDeepEqual(s.ids,s.other.ids)
   assert.equal(new Set(s.choices).size,2)
   assert(s.reason&&s.text&&s.choices[s.answer])
   assert(lifeLesson(s).includes(s.other.title))
   assert(lifeLesson(s,true).includes(s.title))
   assert.match(s.source[1],/^https:\/\/(?:www\.(?:nhlbi|niams|nei)\.nih\.gov|medlineplus\.gov)\//)
 }
})
