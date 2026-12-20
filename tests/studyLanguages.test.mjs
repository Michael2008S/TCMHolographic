import test from 'node:test'
import {strict as assert} from 'node:assert'
import {studyControls,studyTerms,studyText} from '../src/studyLanguages.js'
import {reviewCatalog} from '../tools/review-catalog.mjs'
test('315 个带侧别目录位置的部件、分组、引导、控制和复核范围均可离线对照',()=>{
 assert.equal(studyTerms.length,315)
 const rows=reviewCatalog({},'test').rows
 for(const lang of ['en','zh-Hant']){
   for(const {name,english,group,hint,tip,id} of studyTerms){
     for(const word of [name,group,hint]){
       assert.equal(studyText(word,'zh-CN'),word)
       assert.equal(studyText(word,'custom'),word)
       const text=studyText(word,lang)
       assert(text&&!/undefined|NaN|\[object/.test(text))
       if(lang==='en')assert.doesNotMatch(text,/\p{Script=Han}/u)
     }
     if(lang==='en'){
       assert.equal(studyText(name,lang),english)
       assert.equal(studyText(hint,lang),tip)
     }
     const task=rows.find(r=>r.key==='language/study-'+id+'-'+lang)
     assert(task&&!task.ready&&task.details.length&&task.sources.length&&task.roles.includes('spatial'))
   }
 }
 for(const [text,en] of studyControls)assert.equal(studyText(text,'en'),en)
 assert.equal(studyText('左正中神经','zh-Hant'),'左正中神經')
 assert.equal(studyText('心脏与表里关系','zh-Hant'),'心臟與表裏關係')
 assert.equal(studyText('右肺上叶','en'),'Right upper lobe')
 assert.equal(studyText('左拇短伸肌','en'),'Left extensor pollicis brevis')
 assert.equal(studyText('右足拇短伸肌','en'),'Right extensor hallucis brevis')
})
