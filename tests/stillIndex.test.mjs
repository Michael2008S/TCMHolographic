import test from 'node:test'
import assert from 'node:assert/strict'
import {components} from '../src/detailProgress.js'
import {phases,sceneHash,studyView} from '../src/studyViews.js'
import {stillMatches,viewRequest} from '../src/accessibleViews.js'
import {findEntries} from '../src/atlasIndex.js'
import {traditionalText} from '../src/chineseScript.js'
test('所有定格按标题、时长、阶段在前、单看及繁体回查原画面',()=>{
 let n=0
 for(const {scene,label} of components.values())for(const solo of [false,true])for(const f of phases({...scene,solo})){
   const hash=sceneHash({...scene,solo,frame:f.id})
   const title=studyView(hash).label,part=(solo?'只看':'')+label
   for(const text of [title,traditionalText(title),part+f.label,f.label+'的'+part,'用一分钟讲解'+part+'的'+f.label]){
     const matches=findEntries(text).matches
     assert(matches.some(r=>r.still&&sceneHash(r.still)===hash),text+' '+hash)
   }
   n++
 }
 assert.equal(n,319)
})
test('同名膈肌出现两个目录，选择后精确打开原组。拒绝错误阶段和越界说法',()=>{
 const {choices}=viewRequest('用30秒讲解只看膈肌的吸气末').clarification
 assert.deepEqual(choices.map(c=>c.still.id),['cage','pulmonary'])
 assert.equal(viewRequest(choices[1].query).still.id,'pulmonary')
 assert.equal(viewRequest(choices[0].query).narrated,'用30秒讲解膈肌 · 吸气末 · 单看')
 for(const q of ['用1秒讲解胸骨柄的吸气末','不要看胸骨柄的吸气末','<胸骨柄吸气末>','二尖瓣呼气末','胸骨柄吸气末怎么治','只看左肺中叶吸气末','只看第 1 胸椎吸气末'])assert.deepEqual(stillMatches(q),[],q)
})
