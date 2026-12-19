import test from 'node:test'
import assert from 'node:assert/strict'
import {validSpeech} from '../speech/host.mjs'
import {speakers,openingParts} from '../src/neuralVoice.js'
test('仅首句按自然分句加速，保留药名和完整文本',()=>{
 for(const [text,n] of [['我们先把手部放大，看看这条线。',2],['人参、白术、茯苓、甘草。',1],['先看方向，从胸走向手。',1]]){
   const clips=openingParts({text,rate:.98})
   assert.equal(clips.length,n)
   assert.equal(clips.map(c=>c.text).join(''),text)
   assert(clips.every(c=>c.rate===.98))
 }
})
import {lectures} from '../src/lectures.js'
import {phrasing,splitSpeech} from '../src/voice.js'

test('all classroom phrases and playback speeds fit the local speech API',()=>{
 for(const voice of speakers){
   for(const course of Object.values(lectures))for(const slide of course.slides){
     for(const line of splitSpeech(slide.text)){
       for(const speed of [.8,1,1.2,1.5]){
         const p=phrasing(line,speed)
         assert(validSpeech({sid:voice.sid,text:p.text,speed:p.rate}),line)
       }
     }
   }
 }
})

test('reject unknown voices, out of range speeds, oversized or malformed speech',()=>{
 const input={sid:speakers[0].sid,text:'先看看手部。',speed:1}
 for(const override of [{sid:-1},{sid:1000},{speed:0},{speed:Infinity},{speed:'1'},
   {text:null},{text:'\u0000测试'},{text:'。'},{text:'手'.repeat(181)}]){
   assert.equal(validSpeech({...input,...override}),false)
 }
})

import {compactPauses} from '../src/neuralVoice.js'
test('睡眠讲解只缩短过长的低音量间隙，保留短停顿、首尾及辅音',()=>{
 const pcm=new Float32Array(1300)
 pcm[40]=.1;pcm[290]=.01;pcm[1100]=-.2
 const clipped=compactPauses(pcm.slice(),1000)
 assert.equal(clipped.length,730)
 assert.deepEqual(clipped.slice(0,300),pcm.slice(0,300))
 assert.deepEqual(clipped.slice(-200),pcm.slice(-200))
 assert.deepEqual(compactPauses(clipped.slice(),1000),clipped)
})
