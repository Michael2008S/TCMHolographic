import test from 'node:test'
import assert from 'node:assert/strict'
import {insertions} from '../tools/ankle-insertions.mjs'
import anchors from '../data/ankle-insertions.json' with {type:'json'}
import {ankleBands} from '../src/ankle-bands.js'
test('bilateral bands reproduce source vertices and stay lateral',()=>{
 assert.deepEqual(anchors,insertions())
 for(const side of ['L','R']){
   const bands=ankleBands(side)
   assert.equal(new Set(bands.map(m=>m.name)).size,3)
   for(const m of bands){
     m.geometry.computeBoundingBox()
     assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
     assert.ok(side==='L'?m.geometry.boundingBox.min.x>0:m.geometry.boundingBox.max.x<0)
   }
 }
})
