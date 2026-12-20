import test from 'node:test'
import assert from 'node:assert/strict'
import {chatStatus} from '../src/chatStatus.js'

test('离线、未配置、Pro、关闭、默认开启与会话授权的状态提示各自明确',()=>{
 const setup={host:true,remember:true,active:false,available:false}
 for(const [overrides,mode,text] of [
   [{host:false},'static',/不发送/],[{},'missing',/未配置/],[{pro:true},'pro',/Pro/],
   [{available:true},'off',/已关闭/],[{available:true,active:true},'on',/联网计费/]
 ]){
   const info=chatStatus({...setup,...overrides})
   assert.equal(info.mode,mode)
   assert.match(info.label,text)
   if(mode!=='static')assert.match(info.disclosure,/听写文字、入口、当前主题、最近三轮问答.*图谱查表结果.*音频不发送.*无法撤回/)
 }
 assert.match(chatStatus({...setup,persistent:false}).session,/无法保存/)
 assert.match(chatStatus({...setup,remember:false}).session,/手动开启.*关闭共享对话/)
})

test('联网状态、费用、上下文范围和本机开关提示随语言切换，保留同一授权状态',()=>{
 const setup={host:true,available:true,active:true,remember:true}
 for(const options of [{},{host:false},{remember:false},{persistent:false},{active:false},{available:false},{available:false,pro:true}]){
   const state={...setup,...options},cn=chatStatus(state),en=chatStatus({...state,language:'en'}),tw=chatStatus({...state,language:'zh-Hant'})
   assert.equal(en.mode,cn.mode)
   assert.equal(tw.mode,cn.mode)
   assert.doesNotMatch(en.disclosure+en.label,/\p{Script=Han}/u)
   assert.match(en.disclosure,/personal health information/)
   if(state.host){
     assert.match(en.disclosure,/dictated question.*last three turns.*DeepSeek.*charges.*Audio stays.*already sent cannot be recalled/)
     assert.match(tw.disclosure,/最近三輪問答.*音頻.*無法撤回/)
   }
 }
})
