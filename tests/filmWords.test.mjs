import test from 'node:test'
import assert from 'node:assert/strict'
import {filmVoice,filmWords} from '../examples/hand-tour/filmWords.js'
import {wristLines,wristSources} from '../src/wristQuiz.js'

test('四段手部短片的三语时间、概念和原文一致',()=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   const {chapters,motto}=filmWords(lang)
   assert.deepEqual(chapters.map(c=>c.slice(0,3)),[[0,6,4],[6,15,14],[15,21,20],[21,30,29]])
   assert.match(motto,/文化脉络|文化脈絡|culture/)
   assert.match(chapters[2][4],/拇指|thumb/)
   assert.match(chapters[3][4],/食指|index finger/)
   for(const entry of wristLines){
     for(const web of [true,false])assert(wristSources(lang,web).includes(entry.line))
   }
 }
})
test('短片只匹配当前语言的本机声音，缺少时不选云端或其他语言',()=>{
 const cn={lang:'zh-CN',localService:true},tw={lang:'zh_Hant_TW',localService:true},en={lang:'en-GB',localService:true}
 const list=[{lang:'en-US',localService:false},{lang:'zh-TW',localService:false},cn]
 for(const lang of ['zh-Hant','en'])assert.equal(filmVoice(list,lang),undefined)
 assert.equal(filmVoice(list,'zh-CN'),cn)
 assert.equal(filmVoice([...list,tw,en],'zh-Hant'),tw)
 assert.equal(filmVoice([...list,tw,en],'en'),en)
})
