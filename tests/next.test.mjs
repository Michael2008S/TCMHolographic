import test from 'node:test'
import assert from 'node:assert/strict'
import {alignOrigin} from '../src/storyOrigin.js'
test('replacement clears generated sources but preserves author text',()=>{
 for(const source of ['对读顺序 · G78 · G80','Reading order · G78','我的说明']){
  const p={source,data:{scenes:[{key:'detail:cardiac.4'}]}}
  alignOrigin(p,'逐镜',true)
  assert.equal(p.source,source==='我的说明'?source:'逐镜')
 }
})
test('partial edits retain trial status without stale identifiers',()=>{
 const p={source:'本机试读 · 未公开 · G99 · G102',data:{scenes:[{key:'belongs:G102:R'}]}}
 alignOrigin(p,'逐镜')
 assert.equal(p.source,'本机试读 · 未公开 · 逐镜')
 alignOrigin(p,'逐镜',true)
 assert.equal(p.source,'逐镜')
})
import {candidates} from '../tools/field-candidates.mjs'
import {studyView} from '../src/studyViews.js'
import {newDeck,checkedDeck} from '../src/viewDeck.js'
test('all selected pairs retain origin and order',()=>{
 let count=0
 for(const {hash} of Object.values(candidates).flat())for(const b of studyView(hash).comparisons){
  assert.deepEqual(checkedDeck(newDeck(hash,b.hash)).views,[hash,b.hash])
  count++
 }
 assert.ok(count>=1059)
})
