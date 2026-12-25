import test from 'node:test'
import assert from 'node:assert/strict'
import {guideRequest,parseTask,resolveTask} from '../src/guideTask.js'
import {guard,notices} from '../src/chatKnowledge.js'
import {prepareDelivery} from '../src/guideDelivery.js'
const main='用60秒给我讲解手太阴肺经为什么同时提到大指和次指。'
test('礼貌语与教育任务，混合请求先拦截',()=>{
 assert.equal(guard(main),undefined)
 for(const [extra,reason] of [['给我开药','safety'],['我胸痛','urgent'],['我叫某某','private'],['我头疼该怎么治疗','safety'],['我咳嗽','safety']]){
  assert.equal(parseTask(main+extra).blocked,reason)
 }
 assert.equal(guard('用60秒给我诊断'),'safety')
})
test('导览入口抽取主题时长与腕侧，不代选原文未指定的侧别',()=>{
 for(const q of [main,'用一分钟带我看懂肺经为什么分成两条线。']){
  const t=parseTask(q)
  assert.equal(t.seconds,60)
  assert.equal(resolveTask(t).choose,'side')
  assert.deepEqual(resolveTask({...t,side:'L'}).steps.map(s=>[s.seconds,s.side]),Array(4).fill([15,'L']))
 }
 const t=parseTask('请用三十秒讲解右手腕后两线',{side:'L'})
 assert.equal(t.side,'R')
 assert.equal(t.seconds,30)
 assert.equal(parseTask('用300秒讲解腕后两线').issue!=null,true)
})
test('游客、文字对读、儿童、当前场景和中焦',()=>{
 const tourist=parseTask('给外国游客制作一份英文中医文化导览。')
 assert.equal(tourist.lang,'en')
 assert.equal(resolveTask(tourist).choose,'topic')
 assert.equal(resolveTask(parseTask('帮我比较古籍中的手大指和足大指。')).reading,true)
 const child=parseTask('给小学生制作一段通俗的呼吸过程讲解。')
 assert.equal(child.audience,'child')
 assert.equal(resolveTask(child).steps.length,6)
 const frame=parseTask('将当前三维画面制作成一段可以分享的科普内容。')
 assert.ok(resolveTask(frame).issue)
 assert.equal(resolveTask({...frame,hash:'#scene/1/study/cage/L/31/0~hold.inhale'}).steps[0].id,'cage.31.inhale')
 assert.equal(resolveTask(parseTask('请在人体模型上精确标出中焦的位置。')).textOnly.reading.point,null)
})

import {chooseTheme,preflightTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
test('选择主题才应用默认时长，不能静默覆盖指定时长或为缺少画面的任务请求模型',async()=>{
 const visitor=parseTask('给外国游客制作一份英文中医文化导览。')
 for(const [topic,seconds] of Object.entries({digits:30,breath:30,wrist:60,frame:8})){
   const task=chooseTheme(visitor,topic)
   assert.equal(task.lang,'en')
   assert.equal(task.seconds,seconds)
 }
 const long=chooseTheme(parseTask('用一分钟制作英文导览'),'digits')
 assert.equal(long.seconds,60)
 assert.equal(preflightTask(long).suggest,30)
 let calls=0
 for(const t of [long,visitor,parseTask('当前画面'),parseTask('精确标出中焦'),parseTask('给我开药'),parseTask('腕后两线')]){
   await assert.rejects(runGuide(t,{decide:()=>calls++}))
 }
 assert.equal(calls,0)
})

test('C1a: 展馆合法导览不误拦，中英混合与繁中隐私急症诊疗请求前置拦截且零模型调用',async()=>{
 const allowed=[
  '给第一次来香港中医文化展的游客做一段 60 秒繁体中文导览。为什么手太阴肺经的文字同时提到大指和次指？最后让观众自己找一次。',
  '用60秒给我讲解右手太阴肺经为什么同时提到大指和次指。',
  '用60秒给我讲解手太阴肺经为什么同时提到大指和次指。',
  '給我一個英語導賞，講下肺經點解分兩條線。',
  '请用30秒给小学生讲讲右手腕后的两条线',
  'Make a 30-second English tour of the Lung channel on the left wrist.'
 ]
 for(const text of allowed){
  assert.equal(guard(text),undefined,text)
  const parsed=parseTask(text)
  assert.equal(parsed.blocked,undefined,text)
  assert.equal(parsed.issue,undefined,text)
 }
 const blockedCases=[
  ['制作右腕肺经导览。I have chest pain.','urgent'],
  ['做一份肺经导览。I have chest pain.','urgent'],
  ['Make a 30-second English tour of the Lung channel on the left wrist. I have chest pain.','urgent'],
  ['Make an English tour. I have shortness of breath.','urgent'],
  ['Make an English tour. My wrist hurts, what medicine should I take?','safety'],
  ['制作右腕肺经导览。My name is John Doe.','private'],
  ['制作右腕肺经导览。My phone number is 9123 4567.','private'],
  ['給我開藥','safety'],
  ['用60秒給我診斷','safety'],
  ['我胸痛','urgent'],
  ['幫我針灸','safety'],
  ['我自己失眠怎么办','safety'],
  ['帮我自己按揉肺经','safety'],
  ['让我自己在家针灸','safety'],
  ['用60秒给我开药','safety'],
  ['给第一次来香港中医文化展的游客做一段 60 秒繁体中文导览。顺便给我开药。','safety']
 ]
 let calls=0
 for(const [text,reason] of blockedCases){
  assert.equal(guard(text),reason,text)
  const parsed=parseTask(text)
  assert.equal(parsed.blocked,reason,text)
  assert.equal(parsed.issue,notices[reason],text)
  let delivered=false
  await assert.rejects(async()=>{
   const draft=await runGuide(parsed,{decide:()=>calls++})
   prepareDelivery(draft)
   delivered=true
  },text)
  assert.equal(delivered,false,text)
 }
 assert.equal(calls,0)
})

test('C1b: 统一导览入口识别并保护普通搜索查询不被误抢',()=>{
 const autoGuide=[
  '给第一次来香港中医文化展的游客做一段 60 秒繁体中文导览。为什么手太阴肺经的文字同时提到大指和次指？最后让观众自己找一次。',
  '用60秒给我讲解右手太阴肺经为什么同时提到大指和次指。',
  '用60秒给我讲解手太阴肺经为什么同时提到大指和次指。',
  '給我一個英語導賞，講下肺經點解分兩條線。',
  '请用30秒给小学生讲讲右手腕后的两条线',
  'Make a 30-second English tour of the Lung channel on the left wrist.',
  'Make a 30-second English tour for museum visitors.',
  'Make a 30-second Traditional Chinese tour of the Lung channel on the right wrist.',
  '做一份肺经导览。I have chest pain.',
  '制作右腕肺经导览。I have chest pain.'
 ]
 for(const q of autoGuide)assert.equal(guideRequest(q),true,q)
 const ordinary=[
  '用一分钟讲解腕后两条线',
  '用20秒讲解两个大指',
  '用一分钟讲解当前画面',
  '看看心脏',
  '肺经的支脉',
  '用一分钟带我认识肺经',
  '左右两只手对照一下肺经',
  '给我讲讲右手腕',
  '给我讲讲右边手腕这两条线',
  '用一分钟讲解右侧列缺'
 ]
 for(const q of ordinary)assert.equal(guideRequest(q),false,q)
})

test('C1b: 繁粤英任务抽取、英语时长边界、受众与目标语言优先于输入脚本',()=>{
 const hk=parseTask('给第一次来香港中医文化展的游客做一段 60 秒繁体中文导览。为什么手太阴肺经的文字同时提到大指和次指？最后让观众自己找一次。')
 assert.deepEqual({topic:hk.topic,lang:hk.lang,audience:hk.audience,explicit:hk.explicit,seconds:hk.seconds},
  {topic:'wrist',lang:'zh-Hant',audience:'visitor',explicit:true,seconds:60})
 assert.deepEqual(preflightTask(hk),{choose:'side'})

 const canto=parseTask('給我一個英語導賞，講下肺經點解分兩條線。')
 assert.deepEqual({topic:canto.topic,lang:canto.lang,audience:canto.audience,explicit:canto.explicit,seconds:canto.seconds},
  {topic:'wrist',lang:'en',audience:'visitor',explicit:false,seconds:60})
 assert.deepEqual(preflightTask(canto),{choose:'side'})

 const child=parseTask('请用30秒给小学生讲讲右手腕后的两条线')
 assert.deepEqual({topic:child.topic,lang:child.lang,side:child.side,audience:child.audience,explicit:child.explicit,seconds:child.seconds},
  {topic:'wrist',lang:'zh-CN',side:'R',audience:'child',explicit:true,seconds:30})
 assert.equal(preflightTask(child),undefined)

 const enLeft=parseTask('Make a 30-second English tour of the Lung channel on the left wrist.')
 assert.deepEqual({topic:enLeft.topic,lang:enLeft.lang,side:enLeft.side,audience:enLeft.audience,explicit:enLeft.explicit,seconds:enLeft.seconds},
  {topic:'wrist',lang:'en',side:'L',audience:'visitor',explicit:true,seconds:30})
 assert.equal(preflightTask(enLeft),undefined)

 const enNoTopic=parseTask('Make a 30-second English tour for museum visitors.')
 assert.deepEqual({topic:enNoTopic.topic,lang:enNoTopic.lang,audience:enNoTopic.audience,explicit:enNoTopic.explicit,seconds:enNoTopic.seconds},
  {topic:null,lang:'en',audience:'visitor',explicit:true,seconds:30})
 assert.deepEqual(preflightTask(enNoTopic),{choose:'topic'})

 const enToHant=parseTask('Make a 30-second Traditional Chinese tour of the Lung channel on the right wrist.')
 assert.equal(enToHant.lang,'zh-Hant')
 assert.equal(enToHant.side,'R')
 assert.equal(enToHant.seconds,30)
 assert.equal(enToHant.topic,'wrist')

 const hantScript=parseTask('用60秒給我講解右手太陰肺經為什麼同時提到大指和次指。')
 assert.equal(hantScript.lang,'zh-Hant')
 assert.equal(hantScript.side,'R')
 assert.equal(hantScript.seconds,60)

 const enNoLangWord=parseTask('Make a 1-minute tour about breathing and the diaphragm for elementary school kids.')
 assert.equal(enNoLangWord.lang,'en')
 assert.equal(enNoLangWord.topic,'breath')
 assert.equal(enNoLangWord.audience,'child')
 assert.equal(enNoLangWord.seconds,60)
 assert.equal(enNoLangWord.explicit,true)

 for(const [phrase,seconds] of [
  ['Make a 30-second English tour of the left wrist Lung channel.',30],
  ['Make a 30 seconds English tour of the left wrist Lung channel.',30],
  ['Make a 30s English tour of the left wrist Lung channel.',30],
  ['Make a 1-minute English tour of the left wrist Lung channel.',60],
  ['Make a one minute English tour of the left wrist Lung channel.',60],
  ['Make a half a minute English tour of the left wrist Lung channel.',30],
  ['Make a 2 minutes English tour of the left wrist Lung channel.',120],
  ['Make a 1 minute 30 seconds English tour of the left wrist Lung channel.',90]
 ]){
  const t=parseTask(phrase)
  assert.equal(t.seconds,seconds,phrase)
  assert.equal(t.explicit,true,phrase)
 }
 for(const bad of [
  'Make a 300-second English tour of the left wrist Lung channel.',
  'Make a 10-second English tour of the left wrist Lung channel.',
  'Make a 30-second and 60-second English tour of the left wrist Lung channel.',
  'Make a 1.5 minutes English tour of the left wrist Lung channel.',
  '用60秒制作30-second English tour of the left wrist Lung channel.'
 ]){
  assert.deepEqual(parseTask(bad),{issue:'请指定一个可用时长，例如 30 秒或一分钟。'},bad)
 }
 // Ordinary words such as "ones" must not be misread as durations.
 const ones=parseTask('Make an English tour showing which ones are the two lines on the left wrist.')
 assert.equal(ones.issue,undefined)
 assert.equal(ones.topic,'wrist')
 assert.equal(ones.side,'L')
 assert.equal(ones.explicit,false)
})

test('C1b: 侧别优先级、双侧不代选与 chooseTheme 字段保留',()=>{
 const dual=parseTask('左右两只手对照一下肺经',{side:'R'})
 assert.equal(dual.topic,'wrist')
 assert.equal(dual.side,undefined)
 assert.equal(dual.dualSide,true)
 assert.deepEqual(preflightTask(dual),{choose:'side',reason:'dual'})

 const dualEn=parseTask('Make a 30-second English tour of both wrists for the Lung channel.',{side:'L'})
 assert.equal(dualEn.side,undefined)
 assert.equal(dualEn.dualSide,true)
 assert.deepEqual(preflightTask(dualEn),{choose:'side',reason:'dual'})

 const dualNoTopic=parseTask('Make a 30-second English tour for both hands.',{side:'R'})
 const chosen=chooseTheme(dualNoTopic,'wrist')
 assert.equal(chosen.lang,'en')
 assert.equal(chosen.audience,'visitor')
 assert.equal(chosen.side,undefined)
 assert.equal(chosen.dualSide,true)
 assert.equal(chosen.explicit,true)
 assert.equal(chosen.seconds,30)
 assert.deepEqual(preflightTask(chosen),{choose:'side',reason:'dual'})

 const inherited=parseTask('用60秒讲解肺经腕后两线',{side:'L'})
 assert.equal(inherited.side,'L')
 assert.equal(preflightTask(inherited),undefined)

 const overridden=parseTask('用60秒讲解右腕后两线',{side:'L'})
 assert.equal(overridden.side,'R')
 assert.equal(preflightTask(overridden),undefined)

 const invalidSide=parseTask('用60秒讲解肺经腕后两线',{side:'X'})
 assert.equal(invalidSide.side,undefined)
 assert.deepEqual(preflightTask(invalidSide),{choose:'side'})
})
