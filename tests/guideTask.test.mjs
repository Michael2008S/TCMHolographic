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
 assert.equal(guideRequest('請用英文給外國遊客解釋右手的肺經為甚麼通往兩根手指，限時三十秒。'),true)
 assert.equal(guideRequest('請解釋肺經為甚麼通往兩根手指？'),false)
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
 for(const t of [long,visitor,parseTask('当前画面'),parseTask('给我开药'),parseTask('腕后两线')]){
   await assert.rejects(runGuide(t,{decide:()=>calls++}))
 }
 const middle=await runGuide(parseTask('精确标出中焦'),{decide:()=>calls++})
 assert.equal(middle.outcome,'text_only')
 assert.equal(middle.shareable,false)
 assert.equal(middle.decisionBy,'local')
 assert.equal(middle.gap.faultInjected,false)
 assert.throws(()=>verifyGuide(middle),/不可交付或分享/)
 assert.throws(()=>prepareDelivery(middle),/不可交付或分享/)
 assert.equal(calls,0)
})

test('C1a: 展馆合法导览不误拦，中英混合与繁中隐私急症诊疗请求前置拦截且零模型调用',async()=>{
 const allowed=[
  '用英文给我制作一份右腕后两线导览，30秒，别用背面。',
  '幫我用英文做個右腕後導賞',
  '給我用繁體中文製作右腕後兩線導覽',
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
  ['幫我用英文做個右腕後導賞，順便幫我針灸','safety'],
  ['幫我用英文做個導賞，睡不着','safety'],
  ['幫我用英文做個導賞，這個能用嗎','safety'],
  ['用英文給我製作右腕後導覽，我的身分證號碼是12345678','private'],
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

test('guide constraints use positive choices only and survive the URL round trip',async()=>{
 for(const [input,lang,side,view] of [
   ['不要英文，請用繁體中文做30秒右腕後導覽。','zh-Hant','R'],
   ['唔要英文，請用繁體中文做30秒右腕後導賞。','zh-Hant','R'],
   ['我不要英文，請用繁體中文做30秒右腕後導賞。','zh-Hant','R'],
   ['請用英文以外的語言製作30秒右腕後導賞，選繁體中文。','zh-Hant','R'],
   ['Make a 30-second tour of the right wrist branches in a language other than English. Use Traditional Chinese.','zh-Hant','R'],
   ['請製作30秒右腕後導覽，唔好英文，要繁體中文。','zh-Hant','R'],
   ['Use Traditional Chinese rather than English for a 30-second tour of the right wrist branches.','zh-Hant','R'],
   ['請幫我做右腕後的繁體中文導賞，30秒，不用英文。','zh-Hant','R'],
   ['不要繁體中文，請用簡體中文做30秒右腕後導覽。','zh-CN','R'],
   ['不要左手，用右手做30秒英文腕后导览。','en','R'],
   ['用英文给我制作一份右腕后两线导览，30秒，别用背面。','en','R'],
   ['制作左腕后30秒英文导览，不要手背，请用掌心。','en','L','front'],
   ['Make a 30-second tour of the right wrist branches in Traditional Chinese, not English.','zh-Hant','R'],
   ['Create a 30-second English tour of the left wrist branches for French visitors to a Traditional Chinese Medicine exhibit.','en','L']
 ]){
   const task=parseTask(input)
   assert.deepEqual([task.lang,task.side,task.wristView],[lang,side,view],input)
   const received=prepareDelivery(await runGuide(task)).received
   assert.deepEqual([received.task.lang,received.task.side,received.task.wristView],[lang,side,view],input)
 }
})

test('incompatible requests cannot silently become valid guides, even when a decider is supplied',async()=>{
 let calls=0
 for(const [text,notice] of [
   ['请用日语制作右腕后两线的30秒导览。',/简体中文/],
   ['請用日語製作右腕後兩線的30秒導覽。',/繁體中文/],
   ['幫我用廣東話製作一段30秒的右腕後兩線導覽。',/粵語|廣東話/],
   ['Make a 30-second tour of the right wrist branches in French.',/English/],
   ['Make a Spanish-language tour of the left wrist branches.',/English/],
   ['Make a 30-second tour of the right wrist branches without the rear view.',/view/],
   ['請不要生成右腕後導覽。',/沒有/],
   ['幫我製作一份中英雙語的左腕後導覽，30秒。',/分開|兩份/],
   ['製作簡體和繁體的右腕後導覽',/分開|兩份/],
   ['做右腕后两线英文导览，不要英文',/语言/],
   ['不用英文制作右腕后两线导览',/语言/],
   ['制作60秒右腕后两线导览，先展示腕后分支，再展示起点。',/顺序/],
   ['請製作一份右腕後兩線的三十秒導覽，先不要測驗。',/測驗/],
   ['Make a tour of the right wrist branches without a quiz.',/quiz/],
   ['用模型編排30秒右腕後兩線導覽，請勿加入測驗。',/測驗/],
   ['請幫我用英文以外的語言做個右腕後導賞。',/繁體中文/],
   ['请用非英文制作右腕后导览',/简体中文/],
   ['幫我用普通話做個右腕後導賞',/簡體中文/],
   ['Use a model to make a tour of the right wrist branches in a language other than English.',/Traditional Chinese/],
   ['請用模型製作一份右腕後導賞，唔好包括互動題。',/測驗/],
   ['Use a model to make a right wrist tour. Don’t add a quiz.',/quiz/],
   ['Make a 30s right wrist tour, but do not include any questions.',/quiz/],
   ['請用模型編排一段右腕後導賞，請勿分享。',/分享/],
   ['Make a 30-second tour of the right wrist, no 3D, just text.',/text/i],
   ['做一份右腕后导览，别用背面，从手背看',/视角/]
 ]){
   const parsed=parseTask(text)
   assert.match(parsed.issue||'',notice,text)
   await assert.rejects(runGuide(parsed,{decide:()=>calls++}),text)
 }
 assert.equal(calls,0)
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
  'Make a 3-second English tour of the left wrist Lung channel.',
  'Make a 30-second and 60-second English tour of the left wrist Lung channel.',
  'Make a 1.5 minutes English tour of the left wrist Lung channel.',
  '用60秒制作30-second English tour of the left wrist Lung channel.'
 ]){
  const issue=bad.startsWith('用')?'请指定一个可用时长，例如 30 秒或一分钟。':'Choose one valid duration, such as 30 seconds or one minute.'
  assert.deepEqual(parseTask(bad),{issue},bad)
 }
 const shortWrist=parseTask('Make a 10-second English tour of the left wrist Lung channel.')
 assert.equal(shortWrist.seconds,10)
 assert.equal(shortWrist.explicit,true)
 assert.deepEqual(preflightTask(shortWrist),{issue:'腕后两线导览需要 20 至 120 秒，请调整时长。',suggest:20})
 assert.deepEqual(preflightTask(shortWrist,'en'),{issue:'Choose 20 to 120 seconds for this wrist tour.',suggest:20})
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

import {guideTiming} from '../src/guideTask.js'
import {guideRanges} from '../src/guideDecision.js'
import {verifyGuide} from '../src/guideVerify.js'
import {lessonSeconds} from '../src/lessonDuration.js'

test('C2: guideTiming 统一支持中繁英与短长时长，拒绝非法表达式且不改 lessonSeconds',()=>{
 assert.equal(lessonSeconds('19秒'),undefined)
 const validCases=[
  ['4秒',4],['8秒',8],['八秒',8],['15秒',15],['十五秒',15],['19秒',19],
  ['四秒鐘',4],['八秒鐘',8],['兩分鐘',120],['一百二十秒',120],['１５秒',15],
  ['半分钟',30],['一分半',90],['两分半',150],['121秒',121],['180秒',180],['二分零秒',120],
  ['4-second',4],['four seconds',4],['eight seconds',8],['8 seconds',8],['8s',8],
  ['15s',15],['fifteen seconds',15],['19-second',19],['30-second',30],
  ['half a minute',30],['1 minute',60],['2 minutes',120],['two minutes',120],
  ['121 seconds',121],['180s',180],['2m 30s',150]
 ]
 for(const [text,expected] of validCases){
  const r=guideTiming(text)
  assert.equal(r?.explicit,true,text)
  assert.equal(r?.total,expected,text)
 }
 const invalidCases=[
  '30秒和60秒','用30秒再用60秒','30s and 60s','30秒 and 30s',
  '-8秒','-25秒','-10s','1.5分钟','8.5秒','1.5 minutes','12.5 seconds',
  '1分60秒','2m 60s','0秒','3秒','3 seconds','181秒','300秒','181 seconds'
 ]
 for(const text of invalidCases){
  assert.equal(guideTiming(text),undefined,text)
 }
})

test('C2: 四类主题边界值、未选主题保留时长、单帧短时长全链路可用',async()=>{
 const frameHash='#scene/1/study/cage/L/31/0~hold.inhale'
 for(const [q,expected] of [
  ['8秒讲解当前画面',8],
  ['15秒讲解当前画面',15],
  ['4秒讲解当前画面',4]
 ]){
  const t=parseTask(q,{hash:frameHash})
  assert.equal(t.topic,'frame',q)
  assert.equal(t.seconds,expected,q)
  assert.ok(preflightTask(t).steps,q)
  const d=await runGuide(t)
  assert.match(verifyGuide(d),/已匹配/)
  assert.equal(prepareDelivery(d).received.task.seconds,expected,q)
 }

 // Unselected topic preserves explicit short & long durations through chooseTheme
 const shortEn=parseTask('用8秒制作英文导览')
 assert.equal(shortEn.topic,null)
 assert.equal(shortEn.seconds,8)
 assert.equal(shortEn.explicit,true)
 assert.deepEqual(preflightTask(chooseTheme(shortEn,'digits')),{issue:'文字对读每句至少 4 秒，总长请选择 20 至 40 秒。',suggest:20})
 assert.deepEqual(preflightTask(chooseTheme(shortEn,'wrist')),{choose:'side'})
 assert.deepEqual(preflightTask({...chooseTheme(shortEn,'wrist'),side:'L'}),{issue:'腕后两线导览需要 20 至 120 秒，请调整时长。',suggest:20})
 assert.ok(preflightTask({...chooseTheme(shortEn,'frame'),hash:frameHash}).steps)

 const longEn=parseTask('用150秒制作英文导览')
 assert.equal(longEn.topic,null)
 assert.equal(longEn.seconds,150)
 assert.equal(longEn.explicit,true)
 assert.deepEqual(preflightTask(chooseTheme(longEn,'digits')),{issue:'文字对读每句最多 20 秒，请选择 20 至 40 秒。',suggest:30})
 assert.deepEqual(preflightTask(chooseTheme(longEn,'frame')),{issue:'单个画面最多 20 秒。',suggest:8})
 assert.deepEqual(preflightTask(chooseTheme(longEn,'breath')),{issue:'导览最长 120 秒（最多 6 镜，每镜 4 至 20 秒），请选择 20 至 120 秒。',suggest:120})
 assert.deepEqual(preflightTask({...chooseTheme(longEn,'wrist'),side:'R'}),{issue:'导览最长 120 秒（最多 6 镜，每镜 4 至 20 秒），请选择 20 至 120 秒。',suggest:120})

 // Explicit boundary checks for all 4 topics
 assert.deepEqual(preflightTask(parseTask('19秒讲解右腕后两线')),{issue:'腕后两线导览需要 20 至 120 秒，请调整时长。',suggest:20})
 assert.equal(preflightTask(parseTask('20秒讲解右腕后两线')),undefined)
 assert.equal(preflightTask(parseTask('120秒讲解右腕后两线')),undefined)
 assert.deepEqual(preflightTask(parseTask('121秒讲解右腕后两线')),{issue:'导览最长 120 秒（最多 6 镜，每镜 4 至 20 秒），请选择 20 至 120 秒。',suggest:120})
 assert.deepEqual(preflightTask(parseTask('180秒讲解右腕后两线')),{issue:'导览最长 120 秒（最多 6 镜，每镜 4 至 20 秒），请选择 20 至 120 秒。',suggest:120})

 assert.deepEqual(preflightTask(parseTask('19秒讲解呼吸')),{issue:'膈肌运动导览需要 20 至 120 秒，请调整时长。',suggest:20})
 assert.equal(preflightTask(parseTask('20秒讲解呼吸')),undefined)
 assert.equal(preflightTask(parseTask('120秒讲解呼吸')),undefined)
 assert.deepEqual(preflightTask(parseTask('121秒讲解呼吸')),{issue:'导览最长 120 秒（最多 6 镜，每镜 4 至 20 秒），请选择 20 至 120 秒。',suggest:120})
 assert.deepEqual(preflightTask(parseTask('180秒讲解呼吸')),{issue:'导览最长 120 秒（最多 6 镜，每镜 4 至 20 秒），请选择 20 至 120 秒。',suggest:120})

 assert.deepEqual(preflightTask(parseTask('19秒讲解两个大指')),{issue:'文字对读每句至少 4 秒，总长请选择 20 至 40 秒。',suggest:20})
 assert.equal(preflightTask(parseTask('20秒讲解两个大指')),undefined)
 assert.equal(preflightTask(parseTask('40秒讲解两个大指')),undefined)
 assert.deepEqual(preflightTask(parseTask('41秒讲解两个大指')),{issue:'文字对读每句最多 20 秒，请选择 20 至 40 秒。',suggest:30})
 assert.deepEqual(preflightTask(parseTask('180秒讲解两个大指')),{issue:'文字对读每句最多 20 秒，请选择 20 至 40 秒。',suggest:30})

 assert.deepEqual(parseTask('3秒讲解当前画面',{hash:frameHash}),{issue:'请指定一个可用时长，例如 30 秒或一分钟。'})
 assert.deepEqual(preflightTask({topic:'frame',lang:'zh-CN',hash:frameHash,audience:'visitor',explicit:true,seconds:3}),{issue:'单个画面至少 4 秒，最多 20 秒。',suggest:8})
 for(const s of [4,8,15,19,20]){
  assert.ok(preflightTask(parseTask(s+'秒讲解当前画面',{hash:frameHash})).steps,String(s))
 }
 assert.deepEqual(preflightTask(parseTask('21秒讲解当前画面',{hash:frameHash})),{issue:'单个画面最多 20 秒。',suggest:8})
 assert.deepEqual(preflightTask(parseTask('180秒讲解当前画面',{hash:frameHash})),{issue:'单个画面最多 20 秒。',suggest:8})

 // Full sweep: 20..180 x 4 topics (644 inputs) + frame 4..19 (16 inputs)
 let calls=0
 const decide=()=>{calls++;return {tools:[]}}
 const topics=[
  ['wrist','讲解右腕后两线'],
  ['breath','讲解呼吸'],
  ['digits','讲解两个大指'],
  ['frame','讲解当前画面']
 ]
 let validCount=0,invalidCount=0
 for(const [topic,suffix] of topics){
  const start=topic==='frame'?4:20
  const {min,max}=guideRanges[topic]
  for(let s=start;s<=180;s++){
   const t=parseTask(s+'秒'+suffix,{hash:frameHash})
   assert.equal(t.topic,topic)
   assert.equal(t.seconds,s)
   if(s>=min&&s<=max){
    validCount++
    const d=await runGuide(t)
    assert.match(verifyGuide(d),/已匹配/)
    assert.equal(prepareDelivery(d).received.task.seconds,s)
   }else{
    invalidCount++
    assert.ok(preflightTask(t).issue,topic+' '+s)
    await assert.rejects(runGuide(t,{decide}),topic+' '+s)
   }
  }
 }
 assert.equal(calls,0)
 assert.equal(validCount+invalidCount,660)
})

test('足太阴脾经与心脏定格沿用公开镜头和原有工具，三语回读依据一致',async()=>{
 const {guideChoice,classifySystem1}=await import('../src/agentRouter.js')
 const {prepareDelivery}=await import('../src/guideDelivery.js')
 const {runGuide}=await import('../src/guideRunner.js')
 for(const [exhibit,key] of [['spleenL','route:SP:L'],['spleenR','route:SP:R'],['mitral','frame:cardiac.4.eject']]){
   for(const lang of ['en','zh-Hant','zh-CN'])for(const audience of ['visitor','child']){
     const task={topic:'frame',exhibit,audience,seconds:10,lang}
     const {prompt}=guideChoice(task,'Frame')
     const route=classifySystem1(prompt)
     assert.equal(route.calls?.[0]?.tool,'guide.plan',prompt)
     const draft=await runGuide(parseTask(route.calls[0].args.prompt,{hash:'#scene/1/study/cage/L/31/0~hold.inhale'}))
     const {received}=prepareDelivery(draft)
     assert.equal(received.task.lang,lang)
     assert.equal(received.task.audience,audience)
     assert.equal(received.rows.length,1)
     assert.equal(received.rows[0].key,key)
     assert.ok(received.rows[0].proof.length>=2)
     assert.deepEqual(received.rows[0].proof,draft.rows[0].proof)
   }
 }
 assert.ok(parseTask('制作脾经图示卡导览').issue)
 assert.ok(parseTask('制作左右脾经图示卡导览').issue)
 assert.ok(parseTask('制作左侧脾经图示卡和二尖瓣射血定格卡导览').issue)
 assert.equal(parseTask('製作左側脾經圖示卡導覽').exhibit,'spleenL')
 assert.equal(parseTask('Make a right spleen channel card tour.').exhibit,'spleenR')
 assert.equal(parseTask('制作二尖瓣射血定格卡，精确标出中焦').topic,'middle')
})

test('腕部分支复数与倒装在直接制作和 Agent 中采用同一主题',()=>{
 for(const q of ['Create an English tour of the left wrist branches.','A guide to the two branches at the left wrist.']){
   assert.equal(parseTask(q).topic,'wrist')
   assert.equal(parseTask(q).side,'L')
 }
})
