import test from 'node:test'
import assert from 'node:assert/strict'
import {frameShots,frameShot} from '../src/frameShots.js'
import {creatorChoices} from '../src/creatorLanguages.js'
import {findEntries} from '../src/atlasIndex.js'
import {displayShot} from '../src/storyboard.js'
import {traditionalText} from '../src/chineseScript.js'

test('24 个动作的连写、间隔号、空格和三语标题均匹配普通与单看镜头',()=>{
 const list=frameShots.filter(s=>frameShot(s).study)
 assert.equal(list.length,24)
 for(const s of list){
   const label=frameShot(s).label
   for(const name of [label,traditionalText(label),displayShot(s,'en').title]){
     for(const sep of ['',' ',' · ']){
       const text=name.replace(' · ',sep)
       const expected=[s.id,s.id+'.solo']
       assert.deepEqual(findEntries(text).matches.map(e=>e.key),expected,text)
       assert.deepEqual(creatorChoices(text).map(r=>r.step.id),expected,text)
     }
   }
   assert.deepEqual(findEntries(label+'单看').matches.map(e=>e.key),[s.id+'.solo'])
 }
 assert.deepEqual(findEntries('二尖瓣射血','经脉').matches,[])
 for(const q of ['我的二尖瓣射血怎么办','<二尖瓣射血>','左肺中叶吸气末'])assert(!findEntries(q).matches.some(e=>e.kind==='frame'))
})
test('腕后别名在创作中优先显示同侧带手骨的镜头',()=>{
 for(const [q,side] of [['右側腕後兩條線','R'],['Left wrist branch','L'],['右腕后双线','R']]){
   assert.deepEqual(creatorChoices(q).map(e=>e.key),['fork:LU.hands:'+side,'fork:LU:'+side])
 }
})
