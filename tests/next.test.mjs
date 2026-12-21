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
