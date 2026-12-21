import assert from 'node:assert/strict'
import test from 'node:test'
import {checkedDeck,newDeck,readDecks,saveDeck,removeDeck,viewDeckKey} from '../src/viewDeck.js'
import {studyView} from '../src/studyViews.js'
import {candidates} from '../tools/field-candidates.mjs'
const storage=()=>{
 const rows=new Map()
 return {getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v)}
}
test('每个待补定格和每个模型位置都能原样编排，同一部件只重开允许的阶段和侧别',()=>{
 for(const item of [...candidates.motion,...candidates.model]){
   const draft=newDeck(item.hash)
   const views=[...item.comparisons.map(c=>c.hash),item.hash]
   assert.deepEqual(draft.views,[item.hash,views[0]])
   const copy=checkedDeck(JSON.parse(JSON.stringify({...draft,views})))
   assert.deepEqual(copy.views,views)
   assert.equal(studyView(copy.views.at(-1)).hash,item.hash)
 }
})
test('只保存目录编号，重复保存不增加副本，异常文件与容量限制不覆盖旧作品',()=>{
 const data=storage(),draft=newDeck(candidates.motion[0].hash)
 data.setItem('guanluo.creator.v1','PRIVATE')
 assert(saveDeck(data,draft));assert(!saveDeck(data,draft))
 const copy=readDecks(data)[0]
 copy.views.reverse()
 assert(saveDeck(data,copy))
 assert(!data.getItem(viewDeckKey).includes('PRIVATE'))
 assert.deepEqual(readDecks(data),[copy,draft])
 for(const bad of [{views:['https://example.com']},{views:[draft.origin,draft.origin]},{format:'guanluo-pack'},{note:'PRIVATE'},{views:[draft.origin,candidates.model[1].hash]},{views:[draft.origin,draft.views[1]+'?private']},{origin:'javascript:invalid'}]){
   assert.throws(()=>saveDeck(data,{...draft,...bad}))
   assert.deepEqual(readDecks(data),[copy,draft])
 }
 removeDeck(data,copy)
 assert.deepEqual(readDecks(data),[draft])
 for(const item of candidates.model.slice(0,23))assert(saveDeck(data,newDeck(item.hash)))
 assert.throws(()=>saveDeck(data,newDeck(candidates.model[24].hash)))
 assert.equal(readDecks(data).length,24)
 assert.equal(data.getItem('guanluo.creator.v1'),'PRIVATE')
 data.setItem(viewDeckKey,'broken')
 assert.throws(()=>saveDeck(data,draft))
 assert.equal(data.getItem(viewDeckKey),'broken')
})
