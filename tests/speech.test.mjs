import test from 'node:test'
import assert from 'node:assert/strict'
import {validSpeech} from '../speech/host.mjs'
import {speakers} from '../src/neuralVoice.js'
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
