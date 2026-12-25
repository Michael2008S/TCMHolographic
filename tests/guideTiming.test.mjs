import test from 'node:test'
import assert from 'node:assert/strict'
import {createGuideClock,formatTimingSummary} from '../src/guideTiming.js'

test('createGuideClock tracks captions_only with exact activeMs, pausedMs, captionMs and idempotent pause/resume',()=>{
 let t=0
 const clock=createGuideClock(()=>t)
 clock.resume()
 clock.resume()
 t=2500
 clock.pause()
 clock.pause()
 t=10000
 clock.resume()
 t=12500
 const trial=clock.finish()
 assert.equal(trial.audioStatus,'captions_only')
 assert.equal(trial.soundRequested,false)
 assert.equal(trial.continuous,true)
 assert.equal(trial.activeMs,5000)
 assert.equal(trial.pausedMs,7500)
 assert.equal(trial.captionMs,5000)
 assert.equal(trial.audioMs,0)
 assert.equal(trial.firstUtteranceMs,null)
 assert.deepEqual(trial.counts,{requested:0,started:0,completed:0,interrupted:0,errors:0,noVoice:0,captionFallback:0})
 // finish() is idempotent
 t=99999
 assert.equal(clock.finish(),trial)
 assert.equal(trial.activeMs,5000)
})

test('createGuideClock reports no_voice_fallback honestly and never spoken',()=>{
 let t=0
 const clock=createGuideClock(()=>t)
 clock.resume()
 t=100
 clock.audioEvent({type:'requested',language:'en'})
 clock.audioEvent({type:'no_voice',language:'en',index:0})
 clock.audioEvent({type:'caption_fallback',reason:'no_voice',language:'en',index:0})
 t=5100
 const trial=clock.finish()
 assert.equal(trial.audioStatus,'no_voice_fallback')
 assert.equal(trial.soundRequested,true)
 assert.equal(trial.firstUtteranceMs,null)
 assert.equal(trial.audioMs,0)
 assert.equal(trial.captionMs,5100)
 assert.equal(trial.counts.noVoice,1)
 assert.equal(trial.counts.captionFallback,1)
})

test('createGuideClock reports error_fallback when speech errors before start',()=>{
 let t=0
 const clock=createGuideClock(()=>t)
 clock.resume()
 t=50
 clock.audioEvent({type:'requested',language:'en'})
 t=150
 clock.audioEvent({type:'error',language:'en',index:0})
 clock.audioEvent({type:'caption_fallback',reason:'error',language:'en',index:0})
 t=4000
 const trial=clock.finish()
 assert.equal(trial.audioStatus,'error_fallback')
 assert.equal(trial.soundRequested,true)
 assert.equal(trial.firstUtteranceMs,null)
 assert.equal(trial.audioMs,0)
 assert.equal(trial.counts.errors,1)
 assert.equal(trial.counts.captionFallback,1)
})

test('createGuideClock reports spoken with firstUtteranceMs and audioMs when all utterances complete',()=>{
 let t=0
 const clock=createGuideClock(()=>t)
 clock.resume()
 t=100
 clock.audioEvent({type:'requested',language:'en'})
 t=350
 clock.audioEvent({type:'start',language:'en',index:0,voice:'Samantha'})
 t=2350
 clock.audioEvent({type:'end',language:'en',index:0})
 t=2500
 clock.audioEvent({type:'requested',language:'en'})
 t=2600
 clock.audioEvent({type:'start',language:'en',index:0,voice:'Samantha'})
 t=4600
 clock.audioEvent({type:'end',language:'en',index:0})
 t=5000
 const trial=clock.finish()
 assert.equal(trial.audioStatus,'spoken')
 assert.equal(trial.soundRequested,true)
 assert.equal(trial.continuous,true)
 assert.equal(trial.firstUtteranceMs,350)
 assert.equal(trial.audioMs,4000)
 assert.equal(trial.captionMs,1000)
 assert.equal(trial.activeMs,5000)
 assert.equal(trial.counts.requested,2)
 assert.equal(trial.counts.started,2)
 assert.equal(trial.counts.completed,2)
})

test('createGuideClock reports partial_audio when started speech is interrupted or followed by error',()=>{
 let t=0
 const clock=createGuideClock(()=>t)
 clock.resume()
 t=100
 clock.audioEvent({type:'requested',language:'en'})
 t=200
 clock.audioEvent({type:'start',language:'en',index:0,voice:'Samantha'})
 t=1200
 clock.audioEvent({type:'interrupted',language:'en',index:0})
 clock.seek()
 clock.pause()
 t=2200
 clock.resume()
 t=3200
 const trial=clock.finish()
 assert.equal(trial.audioStatus,'partial_audio')
 assert.equal(trial.continuous,false)
 assert.equal(trial.firstUtteranceMs,200)
 assert.equal(trial.audioMs,1000)
 assert.equal(trial.pausedMs,1000)
 assert.equal(trial.counts.interrupted,1)
})

test('createGuideClock reports interrupted when requested speech is interrupted before start',()=>{
 let t=0
 const clock=createGuideClock(()=>t)
 clock.resume()
 t=100
 clock.audioEvent({type:'requested',language:'en'})
 t=250
 clock.audioEvent({type:'interrupted',language:'en',index:0})
 t=1000
 const trial=clock.finish()
 assert.equal(trial.audioStatus,'interrupted')
 assert.equal(trial.firstUtteranceMs,null)
 assert.equal(trial.counts.started,0)
 assert.equal(trial.counts.interrupted,1)
})

test('createGuideClock caps events array at 120 entries and keeps legacy audio() support',()=>{
 let t=0
 const clock=createGuideClock(()=>t)
 clock.resume()
 clock.audio()
 for(let i=0;i<150;i++){
   t+=10
   clock.audioEvent({type:'requested',language:'zh-CN',index:i})
 }
 const trial=clock.finish()
 assert.equal(trial.soundRequested,true)
 assert.equal(trial.events.length,120)
 assert.equal(trial.events[0].index,30)
 assert.equal(trial.events.at(-1).index,149)
 assert.equal(trial.counts.requested,150)
})

test('createGuideClock tracks pausedMs when finish() is called while paused',()=>{
 let t=0
 const clock=createGuideClock(()=>t)
 clock.resume()
 t=2000
 clock.pause()
 t=3500
 const trial=clock.finish()
 assert.equal(trial.activeMs,2000)
 assert.equal(trial.pausedMs,1500)
})

test('formatTimingSummary preserves exact captions_only wording and localizes all 6 statuses honestly',()=>{
 const base={activeMs:30000,pausedMs:0,captionMs:30000,audioMs:0,firstUtteranceMs:null,continuous:true,soundRequested:false}
 assert.equal(
   formatTimingSummary({...base,audioStatus:'captions_only'},'en'),
   'Continuous playback · Captions only · Active playback 30.0 s (pauses excluded)'
 )
 assert.equal(
   formatTimingSummary({...base,audioStatus:'captions_only'},'zh-CN'),
   '连续播放 · 字幕模式 · 有效播放 30.0 秒，已扣除暂停'
 )
 assert.equal(
   formatTimingSummary({...base,audioStatus:'captions_only'},'zh-Hant'),
   '連續播放 · 字幕模式 · 有效播放 30.0 秒，已扣除暫停'
 )

 assert.match(formatTimingSummary({...base,continuous:false,audioStatus:'captions_only'},'en'),/^Partway entry or seek · Captions only/)
 assert.match(formatTimingSummary({...base,continuous:false,audioStatus:'captions_only'},'zh-CN'),/^中途进入或跳转 · 字幕模式/)
 assert.match(formatTimingSummary({...base,continuous:false,audioStatus:'captions_only'},'zh-Hant'),/^中途進入或跳轉 · 字幕模式/)

 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'no_voice_fallback'},'en'),/No local voice · Captions fallback/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'no_voice_fallback'},'zh-Hant'),/無本機音色 · 已改用字幕/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'no_voice_fallback'},'zh-CN'),/无本机音色 · 已改用字幕/)

 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'error_fallback'},'en'),/Speech error · Captions fallback/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'error_fallback'},'zh-Hant'),/語音異常 · 已改用字幕/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'error_fallback'},'zh-CN'),/语音异常 · 已改用字幕/)

 const spoken=formatTimingSummary({...base,soundRequested:true,audioStatus:'spoken',firstUtteranceMs:400,audioMs:12500,pausedMs:1200},'en')
 assert.match(spoken,/Audio completed/)
 assert.match(spoken,/First utterance 0\.4 s/)
 assert.match(spoken,/Audio 12\.5 s/)
 assert.match(spoken,/Paused 1\.2 s/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'spoken'},'zh-Hant'),/語音已完成/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'spoken'},'zh-CN'),/语音已完成/)

 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'partial_audio'},'en'),/Partial audio · Captions fallback/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'partial_audio'},'zh-Hant'),/部分語音 · 含字幕回退/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'partial_audio'},'zh-CN'),/部分语音 · 含字幕回退/)

 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'interrupted'},'en'),/Audio interrupted · Captions/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'interrupted'},'zh-Hant'),/語音已中斷 · 僅字幕/)
 assert.match(formatTimingSummary({...base,soundRequested:true,audioStatus:'interrupted'},'zh-CN'),/语音已中断 · 仅字幕/)

 // Pauses under 100ms are omitted
 assert.doesNotMatch(formatTimingSummary({...base,pausedMs:99,audioStatus:'captions_only'},'en'),/Paused/)
})
