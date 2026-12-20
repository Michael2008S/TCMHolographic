import test from 'node:test'
import assert from 'node:assert/strict'
import {dictationConfig,voiceMessage} from '../src/dictationLanguage.js'

test('本机听写只选择当前语言，尊重设备探测、静态页与旧助手的能力',()=>{
 for(const [lang,locale] of [['zh-CN','zh-CN'],['zh-Hant','zh-TW'],['en','en-US']]){
   const data={dictation:'mac',dictationLanguages:'zh-CN,zh-TW,en-US'}
   const result=dictationConfig(lang,data,true)
   assert.deepEqual(result,{native:true,locale,options:{processLocally:true,langs:[locale]}})
   assert.equal(dictationConfig(lang,data,false).native,false)
   assert.equal(dictationConfig(lang,{dictation:'mac'},true).native,lang==='zh-CN')
   assert.equal(dictationConfig(lang,{dictationLanguages:'en-US'},true).native,lang==='en')
   assert.equal(dictationConfig(lang,{dictation:'off'},true).native,false)
 }
})
test('只翻译听写状态，保留识别到的原文和失败后的输入提示',()=>{
 const raw='二尖瓣 興趣'
 assert.equal(voiceMessage('正在听写　'+raw,'zh-Hant'),'正在聽寫　'+raw)
 assert.equal(voiceMessage('正在听写　'+raw,'en'),'Dictating · '+raw)
 assert.match(voiceMessage('本机中文听写不可用，可使用系统听写或键盘输入。','en'),/Local English.*unavailable.*Type/)
})
