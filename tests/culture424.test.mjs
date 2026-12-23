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
