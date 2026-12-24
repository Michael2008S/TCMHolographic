
import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewCopy,compareReview,reviewStatement} from '../src/lessonReview.js'
import {lessonEdition} from '../src/lessonEdition.js'
import {catalogueStory} from '../src/lessonOrigin.js'
const langs=['zh-CN','zh-Hant','en']
const pack=scenes=>({format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title:'test',source:'test',author:'local',license:'CC-BY-4.0',data:{scenes}})
test('六种历史心包三焦课只读核对，不容许替换其他字段',async()=>{
 for(const lang of langs)for(const topic of ['心包与三焦','三焦与心包']){
   const d=pack(catalogueStory('用30秒讲解'+topic+'的关系',lang).scenes)
   const f=await reviewCopy(d,lang,null)
   f.rows.at(-1).source=lessonEdition(d,lang).rows.at(-1).refs[0].label
   const result=await compareReview(d,f)
   assert.ok(result.historical&&!result.same&&result.rows.at(-1).revised)
   assert.match(result.rows.at(-1).currentSource,/G37/)
   f.rows.at(-1).source+='!'
   await assert.rejects(compareReview(d,f))
 }
})
