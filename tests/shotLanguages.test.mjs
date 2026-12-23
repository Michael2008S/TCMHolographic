import test from 'node:test'
import assert from 'node:assert/strict'
import {displayShot,title,cues} from '../src/storyboard.js'
import {shotReviewKey} from '../src/shotEvidence.js'
import {availableShots} from '../src/shotOptions.js'
import {localVoices,speechDuration} from '../src/voice.js'
import {reviewCatalog} from '../tools/review-catalog.mjs'

test('所有镜头与剖面视角的双语讲稿沿用原始时间轴、编号和待审材料',()=>{
 const list=availableShots()
 assert.equal(list.length,3294)
 const byID=new Map(reviewCatalog({},'test').rows.map(row=>[row.key,row]))
 for(const shot of list){
   const variants=shot.kind==='slice'?['x','y','z'].map(axis=>({...shot,axis})):['part','organ'].includes(shot.kind)?['front','side','rear'].map(view=>({...shot,view})):[shot]
   for(const s of variants){
     const json=JSON.stringify(s),key=shotReviewKey(s)
     const original=displayShot(s,'zh-CN')
     assert.equal(original.title,title(s))
     assert.deepEqual(original.cues,cues(s))
     assert.deepEqual(displayShot(s,'fr'),original)
     const row=byID.get(key)
     for(const lang of ['en','zh-Hant']){
       const copy=displayShot(s,lang)
       assert(copy.title&&copy.note&&copy.cues.every(c=>c[1]))
       assert.deepEqual(copy.cues.map(c=>c[0]),original.cues.map(c=>c[0]),key)
       assert.doesNotMatch(JSON.stringify(copy),/undefined|NaN|\[object Object\]/)
       if(lang==='en')assert.doesNotMatch(JSON.stringify(copy),/\p{Script=Han}/u)
       assert(row&&!row.ready&&JSON.stringify(row.details).includes(lang+' · '),key)
     }
     assert.equal(JSON.stringify(s),json)
   }
 }
})
test('瓣膜开关、分支、模型范围和节令限制不在译文中消失',()=>{
 const text=(kind,id)=>displayShot({kind,id},'en').cues.map(c=>c[1]).join(' ')
 assert.match(text('frame','cardiac.4.eject'),/mitral valve is closed/)
 assert.match(text('frame','cardiac.7.eject'),/pulmonary valve is open/)
 assert.match(text('chain','G37'),/No separate anatomical model/)
 assert.match(text('topic','term.15.0'),/Autumn Equinox.*180 degrees.*does not predict/)
 assert.match(text('reflection','life.0.0'),/does not show infant fontanelles/)
 assert.match(text('fork','LU'),/thumb.*index finger/)
 assert.match(text('point','LU7'),/LU7.*marker 7/)
 assert.match(text('detail','pulmonary.25'),/different models/)
 assert.match(text('detail','ankle.27'),/extensor hallucis brevis/)
})
test('朗读按内容选择相符的本机音色，不将英文交给中文语音模型',()=>{
 const voices=[['en-US',false],['zh-CN',true],['zh-TW',true],['en-GB',true],['en-AU',true]].map(([lang,localService])=>({name:lang,lang,localService}))
 assert.deepEqual(localVoices(voices,'en').map(v=>v.lang),['en-GB','en-AU'])
 assert.equal(localVoices(voices,'zh-Hant')[0].lang,'zh-TW')
 assert.equal(localVoices(voices)[0].lang,'zh-CN')
 assert.equal(localVoices(voices.slice(0,3),'en').length,0)
 assert(speechDuration('Hold at the end of inhalation and compare.','en')<5000)
})
