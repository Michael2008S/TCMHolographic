import test from 'node:test'
import assert from 'node:assert/strict'
import rows from '../data/za-field-names.json' with {type:'json'}
import {wristLayers} from '../src/fieldWrist.js'

test('腕后按同侧来源和组织定位，缺件不借对侧',()=>{
 const items=rows.map(([id,name,zh,side,type])=>({id,name,zh,side,type}))
 for(const side of ['L','R']){
   const layers=wristLayers(items,side)
   assert.deepEqual(layers.map(v=>v.part.type),['muscle','bone','nerve','artery','vein'])
   assert(layers.every(v=>v.part.side===side&&v.label.includes(v.part.zh)))
   assert.throws(()=>wristLayers(items.filter(p=>p!==layers[0].part),side))
 }
 assert.throws(()=>wristLayers(items))
})
