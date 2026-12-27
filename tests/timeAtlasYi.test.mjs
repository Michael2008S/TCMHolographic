import test from 'node:test'
import assert from 'node:assert/strict'
import * as yi from '../src/timeAtlasYiModel.js'
import {lessons} from '../src/timeAtlasYiFigures.js'

test('V5.7 先下后上，六个位置与三对呼应分别判断',()=>{
 assert.deepEqual(yi.forms.slice(0,2),['101010','010101'])
 for(const gua of [0,1]){
   const seq=yi.forms[gua]
   assert.deepEqual(yi.matches(seq),Array(6).fill(!gua))
   assert.deepEqual(yi.echoes(seq),[true,true,true])
   for(let layer=0;layer<4;layer++){
     const v=lessons[0].figure({gua,layer})
     assert.deepEqual(v.lights.map(l=>l[0]),['heart','kidneys'])
     assert.doesNotMatch(v.diagram+v.read+v.controls+v.refs,/undefined|NaN|file:|\/Users\//)
     if(layer===1||layer===2)assert(v.diagram.includes((gua?0:6)+' 爻当位　·　3 对相应'))
   }
 }
})
