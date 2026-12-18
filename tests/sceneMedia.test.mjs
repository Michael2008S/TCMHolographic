import test from 'node:test'
import assert from 'node:assert/strict'
import {cardCopy} from '../src/mediaCard.js'
test('export labels are reconstructed from catalog entries and reject non-public fields',()=>{
 const route=cardCopy('#scene/1/route/LU/LU7/R')
 assert.match(route.label,/右侧.*列缺/)
 assert.match(route.detail,/第 7 个标注/)
 assert.match(route.note,/LU6.*LU8/)
 assert.match(cardCopy('#scene/1/parts/heart,lungs,airway,diaphragm,ribs/-/L/-').detail,/膈肌/)
 assert.match(cardCopy('#scene/1/reading/LU-surface/original').detail,/灵枢/)
 for(const hash of ['#scene/1/home?key=personal','#scene/1/route/HT/HT1/M','#scene/1/parts/not-a-key/-/L/-','#inspect/secret'])assert.throws(()=>cardCopy(hash))
})
