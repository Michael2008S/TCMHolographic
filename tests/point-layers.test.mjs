import test from 'node:test'
import assert from 'node:assert/strict'
import {collect} from '../tools/atlas-anchors.mjs'
import {pointLayers} from '../src/point-layers.js'
import {tissue} from '../src/transparency.js'
test('all point scopes have existing muscle and bone groups',()=>{
 for(const a of collect()){
   const {ids,region,side}=pointLayers(a.position)
   assert.ok(ids.every(id=>tissue[id]))
   assert.ok(['bone','muscle'].every(type=>ids.some(id=>tissue[id]===type)))
   if(a.id==='BL59'){
     assert.equal(region,'踝部')
     assert.equal(side,a.side)
   }
 }
})
