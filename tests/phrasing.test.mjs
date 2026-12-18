import test from 'node:test'
import assert from 'node:assert/strict'
import {localVoices,phrasing,splitSpeech} from '../src/voice.js'
import {lectures} from '../src/lectures.js'

test('rank installed Mandarin voices without selecting a network voice',()=>{
 const voice=(name,extra)=>({name,lang:'zh-CN',localService:true,...extra})
 const choices=localVoices([voice('Eddy'),voice('婷婷',{default:true}),
   voice('普通话（增强）'),voice('在线 Natural',{localService:false})])
 assert.deepEqual(choices.map(v=>v.name),['普通话（增强）','婷婷','Eddy'])
})
test('spoken cues give extra space to reflection, lists and scene changes',()=>{
 const plain=phrasing('我们来看这里。')
 const question=phrasing('你发现了什么？')
 const list=phrasing('按图中编号依次读作孔最、列缺、经渠。')
 assert.ok(question.pause>plain.pause)
 assert.ok(phrasing('我们来看这里。',1,true).pause>plain.pause)
 assert.ok(list.rate<plain.rate)
 assert.equal(list.text,'按图中编号依次读作，孔最、列缺、经渠。')
 assert.ok(phrasing('你发现了什么？',1.5).pause<question.pause)
 assert.equal(phrasing('单个表现不能确定证候。').text,'单个表现不能确定证候。')
})
test('keep all lecture bookmarks and question endings at every playback rate',()=>{
 for(const {slides} of Object.values(lectures))for(const {text} of slides){
   const lines=splitSpeech(text)
   for(const rate of [.8,1,1.2,1.5]){
     for(const line of lines){
       const speech=phrasing(line,rate)
       assert.equal(splitSpeech(speech.text).length,1)
       assert.equal(speech.text.at(-1),line.at(-1))
       assert.ok(speech.pause>=80&&speech.pause<=650)
     }
   }
 }
})
