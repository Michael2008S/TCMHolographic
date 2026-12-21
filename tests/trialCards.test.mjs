import assert from 'node:assert/strict'
import test from 'node:test'
import {trialScope} from '../src/trialPath.js'
import {cardPath,relationCard} from '../src/relationCard.js'
import {courseCandidates} from '../tools/course-candidates.mjs'
import {describeShare,parseScene} from '../src/shareLink.js'
import {readingLanguages,comparisonNote} from '../src/relationLanguage.js'
import {shareTarget} from '../src/shareTarget.js'
import {receiverFeatures} from '../src/receiverPreview.js'

test('2600 张试读卡只带原始资料、三语和公开编号，公开链接不能重建试读',()=>{
 let count=0
 for(const c of courseCandidates){
   const resolve=trialScope({kind:'course',hash:c.hash,stage:'consider',reason:'PRIVATE'})
   const s=parseScene(c.hash)
   for(const [root,end] of [[s.root,s.end],[s.end,s.root]])for(const side of ['L','R']){
     const {hash}=describeShare({kind:'network',mode:'2d',side,root,end})
     assert(!cardPath(hash))
     assert.throws(()=>relationCard(hash,'zh-CN'),/没有收录/)
     const path=cardPath(hash,resolve)
     assert(path.trial)
     assert.equal(receiverFeatures(shareTarget(hash),'4.8.0').level,'graph')
     const card=relationCard(hash,'en',undefined,()=>null,resolve)
     assert(!/PRIVATE|feedback|guanluo-study|guanluo-field-review|4\.6 or later/.test(card))
     assert(card.includes('Local trial')&&card.includes('本機試讀')&&card.includes('不能开启试读'))
     for(const [lang] of readingLanguages)assert(card.includes(comparisonNote(path,lang)))
     assert(card.includes(hash))
     for(const e of path.edges)assert(card.includes(e.id))
     count++
   }
 }
 assert.equal(count,2600)
})
