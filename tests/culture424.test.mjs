import test from 'node:test'
import assert from 'node:assert/strict'
import {textChoices,textStructure} from '../src/readingMode.js'
const langs=['zh-CN','zh-Hant','en']
test('文字模式先找到器官与局部，保留侧别和模型参照',()=>{
 for(const [q,label] of Object.entries({'心脏':'心脏','看看心脏':'心脏','膈肌':'膈肌','左手腕':'手部','二尖瓣':'二尖瓣','肺部':'肺轮廓','肾脏':'双肾','肝脏':'肝脏','左肺上叶':'左肺上叶'})){
   const row=textChoices(q)[0]
   assert.equal(textStructure(row,'zh-CN').title,label)
   for(const lang of langs)assert(textStructure(row,lang).title)
 }
 assert.deepEqual(textChoices('正中神经').slice(0,2).map(e=>e.side),['L','R'])
 assert(textStructure(textChoices('正中神经')[0]).ids.includes('ZA-498796664'))
})

import {courseLook} from '../src/coursePrompts.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {wristMove} from '../src/wristQuestion.js'
test('左右正反读的三语问答、按钮与有序搭档相同',()=>{
 for(const side of ['L','R'])for(const reverse of [true,false])for(const lang of langs){
   const l=bridgeLesson(side,lang,reverse)
   const q=['对照另一幅','對照另一幅','compare'][langs.indexOf(lang)]
   for(const i of l.steps.keys()){
     const at=courseLook(l,i).to
     assert.deepEqual(wristMove(q,l,i),{at,peer:i})
     assert.equal(wristMove(q,l,at,i).at,i)
     assert.equal(wristMove('下一幅',l,i)?.at,i===5?undefined:i+1)
   }
 }
})

import {findEntries} from '../src/atlasIndex.js'
import {pairIds} from '../src/verseCatalog.js'
import {positionLabel} from '../src/libraryPositions.js'
test('明确手足时定位，比较同字时给出两处段落',()=>{
 for(const search of [textChoices,q=>findEntries(q).matches]){
   const places=q=>search(q).filter(e=>e.kind==='verse'&&e.key===2&&e.gloss!=null).map(e=>e.gloss)
   for(const q of ['手大指','手的大指','手小指','足大指','足的大指'])assert.deepEqual(places(q),[q.includes('足')?0:q.includes('小')?1:2])
   for(const q of ['为什么两句都写大指','大指是手指还是脚趾','大指是拇指还是大脚趾','thumb or big toe'])assert.deepEqual(places(q),[0,2])
 }
 const label=positionLabel({pair:pairIds[6],gloss:'lu-text',sources:0,plain:false},'zh-CN')
 assert.match(label,/中焦 · 段名/)
})
