import test from 'node:test'
import assert from 'node:assert/strict'
import {audioPlan,deviceVoice} from '../src/mobileSpeech.js'
import {importGuide} from '../src/guideDelivery.js'
import {readFileSync} from 'node:fs'
import {lookupStaticClip} from '../src/staticSpeech.js'

test('移动端按镜头和字幕顺序预取，排除无录音文本与任意网址',()=>{
 const draft=importGuide(readFileSync(new URL('fixtures/guide-v1/flash-guide.url',import.meta.url),'utf8').trim())
 const plan=audioPlan(draft.rows,'en')
 assert.deepEqual(plan.map(p=>[p.index,p.cue]),draft.rows.flatMap((r,i)=>r.cues.map((_,j)=>[i,j])))
 for(const {parts} of plan)for(const {line,url} of parts){
   assert.equal(url,lookupStaticClip('en',line))
   assert.match(url,/^\.\/tts-[a-f0-9]{16}\.mp3$/)
 }
 assert.equal(audioPlan([{cues:[[0,'https://example.org/track.mp3']]}],'en')[0].parts[0].url,null)
})

test('语音降级仅选用本机匹配语种，粤语不误用普通话',()=>{
 const voices=['zh-CN','en_GB','zh-HK'].map(lang=>({lang,localService:true}))
 voices.unshift({lang:'en-US',localService:false})
 assert.equal(deviceVoice(voices,'en'),voices[2])
 assert.equal(deviceVoice(voices,'zh-CN'),voices[1])
 assert.equal(deviceVoice(voices,'zh-Hant'),voices[3])
 assert.equal(deviceVoice(voices.slice(0,3),'zh-Hant'),undefined)
 assert.equal(deviceVoice(voices.slice(0,1),'en'),undefined)
})
