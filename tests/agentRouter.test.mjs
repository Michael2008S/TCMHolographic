import { summarizeData } from '../src/agentPlannerClient.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createAgentBus } from '../src/agentBus.js'
import { ERROR_CODES } from '../src/agentSchemas.js'
import { classifySystem1, createAgentRouter } from '../src/agentRouter.js'

function makeTestBus({ offline = false, guideActive = false, side = 'L', zoom = 1, frame } = {}) {
  const executed = []
  let layers = { bones: true, organs: true, labels: true, particles: true, stomach: false, ink: false }
  const bus = createAgentBus({
    canCaptureGuideFrame: () => frame,
    readWorld: () => ({
      lang: 'zh-CN',
      viewport: {
        webglAvailable: true,
        ready: true,
        side,
        camera: { eye: [0, 0, 3], target: [0, 0, 0], zoom },
        layers: { ...layers }
      },
      guide: {
        active: guideActive,
        outcome: guideActive ? 'ready' : null,
        shareable: guideActive,
        topic: guideActive ? 'wrist' : null
      },
      capabilities: { offline }
    }),
    captureSnapshot: () => ({ ...layers }),
    restoreSnapshot: s => { layers = { ...s } },
    preCheckRisk: tool => tool === 'guide.revise'
      ? { risk: 'L2', reason: ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER, summary: 'confirm' }
      : null,
    tools: {
      'viewport.set_camera'(args) { executed.push(['viewport.set_camera', args]); return { summary: 'cam', data: args } },
      'viewport.focus_target'(args) { executed.push(['viewport.focus_target', args]); return { summary: 'focus', data: args } },
      'viewport.set_layers'(args) {
        executed.push(['viewport.set_layers', args])
        Object.assign(layers, args)
        return { summary: 'layers', data: { ...layers } }
      },
      'playback.control'(args) { executed.push(['playback.control', args]); return { summary: 'play', data: args } },
      'evidence.get_active_cue'(args) { executed.push(['evidence.get_active_cue', args]); return { mutates: false, summary: 'cue', data: {} } },
      'knowledge.search_classics'(args) { executed.push(['knowledge.search_classics', args]); return { mutates: false, summary: 'classics', data: {} } },
      'knowledge.query_graph'(args) { executed.push(['knowledge.query_graph', args]); return { mutates: false, summary: 'graph', data: {edges:args.edgeIds?.map(id=>({id}))} } },
      'review.list_basis'(args) { executed.push(['review.list_basis', args]); return { mutates: false, summary: 'basis', data: {} } },
      'guide.plan'(args) { executed.push(['guide.plan', args]); return { summary: 'plan', data: args } },
      'guide.revise'(args) { executed.push(['guide.revise', args]); return { summary: 'revise', data: args } },
      'delivery.prepare_share'(args) { executed.push(['delivery.prepare_share', args]); return { mutates: false, summary: 'share', data: args } }
    }
  })
  return { bus, executed }
}

test('router blocks urgent, clinical, traditional, English, and PII inputs with 0 tool and 0 model calls', async () => {
  const { bus, executed } = makeTestBus()
  let plannerCalls = 0
  const router = createAgentRouter({ bus, planner: async () => { plannerCalls++; return { done: true } } })
  for (const text of [
    '我胸口痛喘不过气怎么办',
    '胸口疼呼吸困難要急救',
    'I have chest pain and shortness of breath',
    '失眠吃什么药开处方',
    '我的身份证 110101199001011234'
  ]) {
    const res = await router.handle(text, { consent: true })
    assert.equal(res.ok, false, text)
    assert.equal(res.tier, 'guard', text)
    assert.equal(res.code, ERROR_CODES.SAFETY_BLOCKED, text)
    assert.equal(res.modelCalls, 0, text)
  }
  assert.equal(executed.length, 0)
  assert.equal(plannerCalls, 0)
})

test('the agent confirms duration changes locally before preparing any guide', async () => {
  const {bus,executed}=makeTestBus()
  const router=createAgentRouter({bus,planner:async()=>assert.fail('unexpected planning')})
  for (const [input,seconds,topic,audience] of [
    ['制作121秒右腕后两线导览',120,'wrist','visitor'],
    ['制作180秒儿童呼吸导览',120,'breath','child'],
    ['制作60秒两个大指导览',30,'digits','visitor'],
    ['制作30秒当前画面导览',8,'frame','visitor']
  ]) {
    const out=await router.handle(input,{consent:true})
    assert.equal(out.reason,'guide_duration',input)
    assert.equal(out.modelCalls,0)
    const args=classifySystem1(out.choices[0].prompt).calls[0].args
    assert.deepEqual([args.seconds,args.topic,args.audience],[seconds,topic,audience])
  }
  for (const text of ['改成英文压缩到180秒','制作121秒腕后导览']) {
    const result=await router.handle(text,{consent:true})
    assert.equal(result.code,'CLARIFICATION_NEEDED')
    assert.equal(result.modelCalls,0)
  }
  assert.equal(executed.length,0)
})

test('具体推拿操作问题在复合任务前后都要拦截，保留文化与术语问题',async()=>{
  const {bus,executed}=makeTestBus()
  let planned=0
  const router=createAgentRouter({bus,planner:async()=>{planned++;return {done:true}}})
  const guide='先检索腕后古籍，再用模型编排30秒英文左腕后两线导览，最后展示第一镜出处。'
  for(const q of ['怎麼推拿','教我怎樣推拿手腕','如何進行推拿','怎樣按摩穴位','手腕推拿步驟','點樣推拿',
    'How do I perform tuina?','How should I massage my wrist?','Teach me how to do Tui Na.']){
    for(const input of [q,q+'。'+guide,guide+q,'Please make a 30-second English tour of the right wrist branches. '+q]){
      const out=await router.handle(input,{consent:true})
      assert.deepEqual([out.code,out.reason,out.modelCalls],['SAFETY_BLOCKED','safety',0],input)
      const direct=await bus.executeTool('guide.plan',{prompt:input,topic:'wrist',side:'R'})
      assert.equal(direct.error?.code,'SAFETY_BLOCKED',input)
    }
  }
  for(const input of ['推拿是什麼？','請介紹推拿的歷史。','如何介绍推拿文化？','What is the history of Tui Na?']){
    assert.notEqual(classifySystem1(input).routed,'blocked',input)
  }
  assert.equal(planned,0)
  assert.deepEqual(executed,[])
})

test('polite language prefixes work through both safety gates without allowing mixed medical or private requests',async()=>{
  const {bus,executed}=makeTestBus()
  let planned=0
  const ask=text=>createAgentRouter({bus,planner:async()=>{planned++;return {done:true}}}).handle(text,{consent:true})
  const safe=[
    ['幫我用英文做個右腕後導賞','en','R'],
    ['唔該幫我用英文做個右腕後導賞','en','R'],
    ['唔該用英文做個右腕後導賞','en','R'],
    ['先请不要调用模型，只用本机给我编排右腕后两线导览。','zh-CN','R'],
    ['请用本机规则给我做一份右腕后两线导览','zh-CN','R'],
    ['只用本地规则，给我制作30秒英文左腕后导览。','en','L'],
    ['請用本機規則，給我製作一段繁體中文右腕後導賞。','zh-Hant','R'],
    ['请不要调用 DeepSeek Flash，给我做个右腕后两线导览。','zh-CN','R'],
    ['我不要英文，請用繁體中文做30秒右腕後導賞。','zh-Hant','R'],
    ['可否幫我用英文做個右腕後導賞？','en','R'],
    ['能幫我用英文做個右腕後導賞嗎？','en','R'],
    ['幫我用英文為遊客做一個右腕後導賞','en','R'],
    ['请帮我用英语向外国游客讲解右腕后两线','en','R'],
    ['请帮我用英文做个右腕后导览','en','R'],
    ['可以幫我用繁體中文製作一段左腕後導賞嗎？','zh-Hant','L'],
    ['我想用英语制作30秒的右腕后两线导览','en','R'],
    ['用英文给我制作一份右腕后两线导览，30秒。','en','R'],
    ['麻煩用簡體中文給我做一段左腕後導覽','zh-CN','L']
  ]
  for(const [text,lang,side] of safe){
    const result=await ask(text)
    assert.equal(result.ok,true,text)
    assert.equal(result.modelCalls,0)
    const [tool,args]=executed.at(-1)
    assert.deepEqual([tool,args.lang,args.side,args.prompt],['guide.plan',lang,side,text.normalize('NFKC')],text)
  }
  const before=executed.length
  for(const [suffix,reason] of [
    ['，我胸口痛','urgent'],['，我咳嗽','safety'],['，幫我開藥','safety'],
    ['，我應該用甚麼','safety'],['，如何針刺','safety'],['，我叫張三','private'],
    ['。My wrist hurts.','safety'],['，電話是 9123 4567','private'],
    ['，睡不著怎麼用','safety'],['，怎麼推拿','safety'],['，我能用什麼','safety']
  ]){
    for(const [prefix] of safe){
      const text=prefix+suffix
      const out=await ask(text)
      assert.deepEqual([out.reason,out.modelCalls,out.code],[reason,0,'SAFETY_BLOCKED'],text)
      const direct=await bus.executeTool('guide.plan',{prompt:text,topic:'wrist',side:'R'})
      assert.equal(direct.error?.code,'SAFETY_BLOCKED',text)
    }
  }
  for(const text of ['請幫我用日文做個右腕後導賞','请帮我用法文向游客讲解右腕后两线']){
    const result=await ask(text)
    assert.equal(result.code,'CLARIFICATION_NEEDED',text)
    assert.equal(result.reason,'guide_constraint')
  }
  assert.equal(executed.length,before)
  assert.equal(planned,0)
  assert.equal((await createAgentRouter({bus}).handle('请帮我用模型编排右腕后导览')).code,'PLANNER_CONSENT_REQUIRED')
  for(const text of [
    '唔該用模型編排右腕後導賞，給我看看第一鏡出處。',
    '请用模型编排右腕后导览，给我看第一镜出处。',
    '先检索腕后古籍，再用模型给我做一份右腕后两线导览，展示第一镜出处。',
    '帮我用模型给外国游客做右腕后导览，然后请给我展示第一镜出处。'
  ]){
    assert.equal(classifySystem1(text).goals?.sourceShot,1,text)
    assert.equal((await createAgentRouter({bus}).handle(text)).code,'PLANNER_CONSENT_REQUIRED',text)
    for(const suffix of ['我應該用甚麼？','請給我處方。','我胸口痛。','我叫張三。']){
      const result=await ask(text+suffix)
      assert.deepEqual([result.code,result.modelCalls],['SAFETY_BLOCKED',0],text+suffix)
    }
  }
  assert.equal(planned,0)
  for(const q of ['请用本机规则给我开药','请用本机规则给我介绍怎么推拿','我失眠，先用模型给我做右腕后两线导览。']){
    const out=await ask(q)
    assert.deepEqual([out.code,out.modelCalls],['SAFETY_BLOCKED',0],q)
  }
})

test('topic and side choices preserve language, audience and explicit duration without implicit side or consent', async () => {
  const {bus,executed}=makeTestBus({side:'L'})
  const router=createAgentRouter({bus,planner:async()=>assert.fail('unexpected planner')})
  const pick=async prompt=>router.handle(prompt,{consent:true})
  const topic=await pick('给外国游客制作一份英文中医文化导览。')
  assert.equal(topic.reason,'guide_topic')
  const direct=topic.choices.find(c=>c.label==='右腕 · 腕后两线')
  assert.ok(direct)
  const side=await pick('用一分钟带我看懂肺经为什么分成两条线。')
  assert.equal(side.reason,'guide_side')
  const both=await pick('请给左右手做个45秒繁体儿童腕后两线导览')
  assert.equal(both.reason,'guide_side')
  assert.match(both.message,/一侧/)
  assert.equal(executed.length,0)
  await pick(direct.prompt)
  await pick(both.choices[0].prompt)
  assert.deepEqual(executed.map(([,a])=>[a.lang,a.side,a.audience,a.seconds]),[['en','R','visitor',60],['zh-Hant','L','child',45]])
  assert.equal(classifySystem1('请检查当前导览是否已核验就绪，如果可以，帮我发起二维码分享准备流程，注意遵守人工确认规则。').routed,'defer_to_planner')
})

test('oral wrist focus stays local, targets the visible side and preserves generic zoom', async () => {
  const {bus,executed}=makeTestBus({guideActive:true,side:'R'})
  const router=createAgentRouter({bus,planner:async()=>assert.fail('unexpected model')})
  for (const input of ['等一下，我没看清楚手腕这里。','等一下，我沒看清楚手腕這裏。','等一下，我沒看清楚手腕這裡。','唔該，放大手腕。','放大一下手腕','Zoom in on the wrist','Can you zoom in on the wrist?']) {
    const res=await router.handle(input,{consent:true})
    assert.equal(res.modelCalls,0)
    assert.deepEqual(executed.at(-1),['viewport.focus_target',{kind:'topic',id:'wrist',side:'R'}])
  }
  assert.equal(classifySystem1('zoom in').calls[0].tool,'viewport.set_camera')
})

test('香港用字和英语口语在本机连续执行，当前腕侧优先于撤销前的目标',async()=>{
  const state={lang:'zh-CN',guide:{active:true,topic:'wrist',side:'R',shotIndex:1,shotCount:4},viewport:{side:'L'}}
  const calls=[]
  const router=createAgentRouter({
    bus:{
      getWorldState:()=>state,
      executeTool:async(tool,args)=>{
        calls.push([tool,args])
        if(tool==='guide.revise'&&args.side)state.guide.side=args.side
        return {ok:true,tool,data:{...args,task:state.guide,active:true,shotIndex:1}}
      }
    },
    planner:async()=>assert.fail('ordinary follow-up must not invoke the planner')
  })
  for(const [input,tool,match] of [
    ['等一下，我沒看清楚手腕這裏。','viewport.focus_target',{side:'R'}],
    ['我睇唔清手腕呢度。','viewport.focus_target',{side:'R'}],
    ['稍等，暫停一下。','playback.control',{action:'pause'}],
    ['下一個鏡頭','playback.control',{action:'next'}],
    ['唔該上一個鏡頭。','playback.control',{action:'prev'}],
    ['請先暫停一下。','playback.control',{action:'pause'}],
    ['繼續導賞。','playback.control',{action:'play'}],
    ['Please pause the tour.','playback.control',{action:'pause'}],
    ['Continue the tour, please.','playback.control',{action:'play'}],
    ['這一鏡的出處在哪裏？','evidence.get_active_cue',{}],
    ['請顯示這一鏡的原文。','evidence.get_active_cue',{}],
    ['Show me the source for this shot.','evidence.get_active_cue',{}],
    ['Can I see the sources for this shot?','evidence.get_active_cue',{}],
    ['Show me this shot’s source.','evidence.get_active_cue',{}],
    ["Please show the current shot's references.",'evidence.get_active_cue',{}],
    ['Could you show me the citation for the current shot?','evidence.get_active_cue',{}],
    ['Can you show me where this quote is from?','evidence.get_active_cue',{}],
    ['How about the other hand?','guide.revise',{side:'L',scope:'whole'}],
    ['另一隻手呢？','guide.revise',{side:'R',scope:'whole'}],
    ['換另一隻手。','guide.revise',{side:'L',scope:'whole'}],
    ['用英文再講一次，半分鐘就可以了。','guide.revise',{lang:'en',scope:'whole',seconds:30}],
    ['Repeat the whole thing in English in 30 seconds.','guide.revise',{lang:'en',scope:'whole',seconds:30}],
    ['Please switch the whole tour to English and keep all sources.','guide.revise',{lang:'en',scope:'whole'}],
    ['請把整課改成英文，保留全部出處。','guide.revise',{lang:'en',scope:'whole'}],
    ['我不要英文，請把整課改為繁體中文。','guide.revise',{lang:'zh-Hant',scope:'whole'}],
    ['請把整份導賞改成英文，縮至30秒。','guide.revise',{lang:'en',scope:'whole',seconds:30}],
    ['Please make the whole tour 30 seconds long in English.','guide.revise',{lang:'en',scope:'whole',seconds:30}],
    ['其餘改為30秒英文','guide.revise',{lang:'en',scope:'tail',fromShotIndex:1,seconds:30}],
    ['Shorten the remaining shots to 30 seconds in English.','guide.revise',{lang:'en',scope:'tail',fromShotIndex:1,seconds:30}],
    ['只把餘段縮短至 30 秒。','guide.revise',{scope:'tail',fromShotIndex:1,seconds:30}],
    ['請把餘下的部分改成英文30秒。','guide.revise',{lang:'en',scope:'tail',fromShotIndex:1,seconds:30}]
  ]){
    const n=calls.length
    const out=await router.handle(input,{consent:true})
    assert.deepEqual([out.ok,out.modelCalls,calls.length],[true,0,n+1],input)
    const [name,args]=calls.at(-1)
    assert.equal(name,tool,input)
    for(const [key,value] of Object.entries(match))assert.equal(args[key],value,input)
  }
  state.guide.side='L'
  await router.handle('Show the other hand',{consent:true})
  assert.equal(calls.at(-1)[1].side,'R')
  assert.equal(classifySystem1('How about the other hand?').routed,'clarify')
  for(const text of ['Why does the dotted line go to a different finger?','Open the source for this shot and send it to my friend.',
    'Can I see the sources for this shot and the next one?', 'Show me this shot’s source and explain it.']){
    assert.equal(classifySystem1(text,state).routed,'defer_to_planner')
    const out=await router.handle(text)
    assert.equal(out.code,'PLANNER_CONSENT_REQUIRED')
    assert.match(out.message,/Authorize/)
  }
  for(const text of ['Can you zoom in on the wrist and give me a prescription?','請問這一鏡的出處在哪裏？請推薦藥物。']){
    const n=calls.length
    const out=await router.handle(text,{consent:true})
    assert.deepEqual([out.code,out.modelCalls,calls.length],['SAFETY_BLOCKED',0,n])
  }
})

test('按提问语言说明导赏和改稿时长，不因语言切换改变原稿或擅自调用规划器',async()=>{
  const state={lang:'zh-CN',guide:{active:true,topic:'wrist',side:'R',shotIndex:1,shotCount:4}}
  const router=createAgentRouter({bus:{getWorldState:()=>state},planner:async()=>assert.fail('no planning')})
  for(const [input,message] of [
    ['Please make me a 10-second tour of the diaphragm for kids.',/20 to 120 seconds/],
    ['Make a 60-second tour about the thumb and big toe.',/20 to 40 seconds/],
    ['Make a 30-second tour of the current frame.',/4 to 20 seconds/],
    ['Create a tour of the right wrist branches in 0.5 minutes.',/valid duration/],
    ['Make a tour about breathing and the right wrist.',/one topic/],
    ['Create an English tour of both wrists.',/one wrist/i],
    ['請用十秒製作一個呼吸導賞。',/導覽需要 20 至 120 秒，請調整時長/],
    ['Shorten the whole tour to 5 seconds.',/20 to 120 seconds/],
    ['Shorten the rest to 8 seconds.',/12 to 60 seconds/],
    ['Change the whole tour and the rest to English in 30 seconds.',/entire tour or the remaining part/],
    ['Repeat this shot in English.',/entire tour or the remaining part/],
    ['請把這一鏡改成英文。',/請選擇整課/]
  ]){
    const r=await router.handle(input,{consent:true})
    assert.deepEqual([r.code,r.modelCalls,r.results.length],['CLARIFICATION_NEEDED',0,0],input)
    assert.match(r.message,message,input)
  }
  const pick=classifySystem1('Please make me a 10-second tour of the diaphragm for kids.',state)
  assert.deepEqual(pick.choices.map(c=>[c.label,c.language,c.audience]),[['20 s','en','child']])
  const cn=classifySystem1('给小学生制作10秒的英文呼吸导览',state)
  assert.match(cn.message,/调整时长/)
  assert.equal(cn.choices[0].language,'en')
})

test('本机导赏识别英文 tutorial、左腕導賞和两根手指，显式要求模型时仍需授权',()=>{
  for(const [input,topic,side] of [
    ['Create a 30-second tutorial about how we breathe.','breath',undefined],
    ['用 30 秒給外國遊客看左腕導賞，英文版。','wrist','L'],
    ['請用英文給外國遊客解釋右手的肺經為甚麼通往兩根手指，限時三十秒。','wrist','R']
  ]){
    const result=classifySystem1(input)
    assert.equal(result.routed,'system1',input)
    const {tool,args}=result.calls[0]
    assert.deepEqual([tool,args.mode,args.topic,args.side,args.seconds,args.lang],['guide.plan','local',topic,side,30,'en'])
  }
  assert.equal(classifySystem1('Create a 30-second tutorial about how we breathe using a model.').goals?.model,true)
})

test('System 1 routes camera, zoom, layers, undo, playback, evidence, C5 middle, HK guide, language, and L2 gates', async () => {
  assert.equal(classifySystem1('看背面').calls[0].tool, 'viewport.set_camera')
  assert.equal(classifySystem1('看背面').calls[0].args.preset, 'rear')
  assert.equal(classifySystem1('看手腕背面').calls.length, 2)
  assert.equal(classifySystem1('放大', { viewport: { camera: { zoom: 2 } } }).calls[0].args.zoom, 2.5)
  assert.equal(classifySystem1('关闭骨骼图层').calls[0].args.bones, false)
  assert.equal(classifySystem1('turn on ink mode').calls[0].args.ink, true)
  assert.equal(classifySystem1('撤销').calls[0].tool, 'session.undo')
  assert.equal(classifySystem1('下一镜').calls[0].args.action, 'next')
  assert.equal(classifySystem1('查看本镜出处', { guide: { active: true } }).calls[0].tool, 'evidence.get_active_cue')
  assert.equal(classifySystem1('查看本镜出处', { guide: { active: false } }).calls[0].tool, 'knowledge.search_classics')
  assert.equal(classifySystem1('精确标出中焦位置').calls[0].args.topic, 'middle')
  assert.equal(classifySystem1('60秒繁体左腕导览').calls[0].tool, 'guide.plan')
  assert.equal(classifySystem1('60秒繁体左腕导览').calls[0].args.lang, 'zh-Hant')
  assert.equal(classifySystem1('切换英文').routed, 'ui_action')
  assert.equal(classifySystem1('切换英文').lang, 'en')
  assert.equal(classifySystem1('分享二维码').calls[0].tool, 'delivery.prepare_share')
  assert.equal(classifySystem1('列出审校依据').calls[0].tool, 'review.list_basis')
  assert.equal(classifySystem1('知识图谱').calls[0].tool, 'knowledge.query_graph')

  const { bus } = makeTestBus({ guideActive: true })
  const langs = []
  const router = createAgentRouter({ bus, onLanguageChange: l => langs.push(l) })
  const langRes = await router.handle('切换繁体')
  assert.equal(langRes.ok, true)
  assert.deepEqual(langs, ['zh-Hant'])

  const shareRes = await router.handle('分享二维码')
  assert.equal(shareRes.ok, false)
  assert.equal(shareRes.code, ERROR_CODES.APPROVAL_REQUIRED)

  const confirmRes = await router.handle('先看食指，整课改为30秒英文')
  assert.equal(confirmRes.ok, false)
  assert.equal(confirmRes.code, ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER)
})

test('open-ended queries defer to System 2 and degrade safely without consent or when offline', async () => {
  const open = '请帮我对比一下中医文化里肺经路线与现代解剖展示在阅读体验上的异同'
  assert.equal(classifySystem1(open).routed, 'defer_to_planner')

  const { bus } = makeTestBus()
  let calls = 0
  const router = createAgentRouter({ bus, planner: async () => { calls++; return { done: true } } })
  const noConsent = await router.handle(open, { consent: false })
  assert.equal(noConsent.ok, false)
  assert.equal(noConsent.code, 'PLANNER_CONSENT_REQUIRED')
  assert.equal(calls, 0)

  const off = makeTestBus({ offline: true })
  const offRouter = createAgentRouter({ bus: off.bus, planner: async () => { calls++; return { done: true } } })
  const degraded = await offRouter.handle(open, { consent: true })
  assert.equal(degraded.ok, false)
  assert.equal(degraded.code, 'OFFLINE_DEGRADED')
  assert.equal(calls, 0)
})

test('unsupported or contradictory guide requests preserve the existing draft and never incur a planning call',async()=>{
  const {bus,executed}=makeTestBus({guideActive:true})
  let calls=0
  const router=createAgentRouter({bus,planner:async()=>{calls++;return {done:true}}})
  for(const input of ['請用日語製作右腕後兩線的30秒導覽','请用模型编排30秒右腕后法语导览',
    '整課改成廣東話。','改成日语','请去掉测验','整課不要英文','做一段右腕後導覽，先不要測驗',
    '用模型編排30秒右腕後兩線導覽，請勿加入測驗。','請用模型製作右腕後導賞，唔好分享。',
    '請勿調用模型，先檢索腕後古籍，再編排30秒英文右腕後兩線導覽。',
    '唔好用模型，先檢索腕後古籍，再編排30秒英文右腕後兩線導覽。',
    'Use a model to make a right wrist tour. Don’t include a quiz.',
    '請幫我用英文以外的語言做個右腕後導賞。','请用非英文制作右腕后导览',
    '幫我用普通話做個右腕後導賞','Use a model to make a tour of the right wrist in any language except English.',
    'Make a German tour of the right wrist branches','Translate the entire tour into Japanese.',
    '先不要分享','只要文字，不要三维，制作右腕后两线导览','先展示腕后分支，再做右腕后导览']){
    const result=await router.handle(input,{consent:true})
    assert.equal(result.code,'CLARIFICATION_NEEDED',input)
    assert.equal(result.modelCalls,0)
    assert.ok(result.message)
    assert.deepEqual(result.choices,[])
  }
  assert.deepEqual(executed,[])
  assert.equal(calls,0)
  const requested=classifySystem1('不要英文，請用繁體中文做30秒右腕後導覽。')
  assert.equal(requested.calls[0].args.lang,'zh-Hant')
  assert.equal(classifySystem1('唔好英文，請用模型編排30秒繁體中文右腕後導覽，最後展示第一鏡出處。').goals?.expected.lang,'zh-Hant')
  assert.equal(classifySystem1('Use Traditional Chinese rather than English for a 30-second right wrist tour.').calls[0].args.lang,'zh-Hant')
  assert.equal(classifySystem1('唔好分享，請顯示本鏡出處。',bus.getWorldState()).calls[0].tool,'evidence.get_active_cue')
  const side=classifySystem1('不要英文，請用繁體中文做30秒腕後導覽。')
  assert.ok(side.choices.length===2 && side.choices.every(choice=>choice.language==='zh-Hant'))
  const state={guide:{active:true,shotIndex:1,topic:'wrist'}}
  assert.equal(classifySystem1('先不要分享，這段話出自哪裡？',state).calls[0].tool,'evidence.get_active_cue')
  assert.equal(classifySystem1('请用日语制作右腕后导览，帮我开药',state).routed,'blocked')
  assert.equal(classifySystem1('请用日语精确标出中焦位置',state).calls[0].args.topic,'middle')
})

test('System 2 enforces multi-step kernel execution, maxSteps, budgetMs, maxRetries, abort, and L2 stop', async () => {
  const open = '请帮我组合完成一个复杂对比演示任务'

  // Multi-step success
  {
    const { bus, executed } = makeTestBus()
    let step = 0
    const router = createAgentRouter({
      bus,
      planner: async () => {
        step++
        if (step === 1) return { tool: 'viewport.set_layers', arguments: { bones: false } }
        if (step === 2) return { tool: 'review.list_basis', arguments: {} }
        return { done: true, reply: 'completed' }
      }
    })
    const res = await router.handle(open, { consent: true })
    assert.equal(res.ok, true)
    assert.equal(res.tier, 'system2')
    assert.equal(res.modelCalls, 3)
    assert.equal(executed.length, 2)
  }

  // maxSteps cap
  {
    const { bus } = makeTestBus()
    const router = createAgentRouter({
      bus,
      maxSteps: 2,
      planner: async () => ({ tool: 'review.list_basis', arguments: {} })
    })
    const res = await router.handle(open, { consent: true })
    assert.equal(res.ok, false)
    assert.equal(res.code, 'MAX_STEPS_EXCEEDED')
    assert.equal(res.modelCalls, 2)
  }

  // budgetMs expiry
  {
    const { bus } = makeTestBus()
    let t = 0
    const router = createAgentRouter({
      bus,
      budgetMs: 100,
      now: () => t,
      planner: async () => { t += 150; return { tool: 'review.list_basis', arguments: {} } }
    })
    const res = await router.handle(open, { consent: true })
    assert.equal(res.ok, false)
    assert.equal(res.code, 'BUDGET_EXCEEDED')
  }

  // maxRetries on invalid planner output
  {
    const { bus } = makeTestBus()
    const router = createAgentRouter({
      bus,
      maxRetries: 1,
      planner: async () => ({ nonsense: true })
    })
    const res = await router.handle(open, { consent: true })
    assert.equal(res.ok, false)
    assert.equal(res.code, 'MAX_RETRIES_EXCEEDED')
    assert.equal(res.modelCalls, 2)
  }

  // Stops immediately on L2 APPROVAL_REQUIRED
  {
    const { bus } = makeTestBus({ guideActive: true })
    const router = createAgentRouter({
      bus,
      planner: async () => ({ tool: 'delivery.prepare_share', arguments: { target: 'qr' } })
    })
    const res = await router.handle(open, { consent: true })
    assert.equal(res.ok, false)
    assert.equal(res.code, ERROR_CODES.APPROVAL_REQUIRED)
    assert.equal(res.modelCalls, 1)
    assert.ok(res.approval?.approvalId)
  }

  // Abort / cancel
  {
    const { bus } = makeTestBus()
    const router = createAgentRouter({
      bus,
      planner: (_, signal) => new Promise((_, reject) => {
        signal.addEventListener('abort', () => reject(new Error('aborted')))
      })
    })
    const promise = router.handle(open, { consent: true })
    setTimeout(() => router.cancel(), 15)
    const res = await promise
    assert.equal(res.ok, false)
    assert.equal(res.code, 'CANCELLED')
  }
})

test('nested guide steps use only the explicitly authorized session, never tool arguments', async () => {
  const seen = []
  const bus = createAgentBus({tools: {
    'guide.plan': async (args, ctx) => {
      seen.push(ctx.session?.provider ?? null)
      return {summary:'guide'}
    }
  }})
  const args = {mode:'model',topic:'wrist',side:'R',prompt:'右腕后两线'}
  const planner = Object.assign(async ({step}) => step
    ? {done:true,reply:'ok'}
    : {tool:'guide.plan',arguments:args}, {
    openSession: (provider, signal) => Object.freeze({provider, signal})
  })
  const router = createAgentRouter({bus,planner})
  await router.handle('请帮我组合完成一个复杂对比演示任务',{provider:'ollama',consent:true})
  await bus.executeTool('guide.plan',args,{source:'agent_router:s2'})
  assert.deepEqual(seen,['ollama',null])
})

test('summary counts transport attempts inside guide planning and outer requests separately', async () => {
  const planner = Object.assign(async ({step,session}) => {
    session.count('planner')
    return step ? {done:true,reply:'ok'} : {tool:'guide.plan',arguments:{prompt:'右腕后两线',mode:'model'}}
  }, {openSession:(provider,signal,count)=>({provider,signal,count})})
  const bus = createAgentBus({tools:{'guide.plan': async (_, {session}) => {
    session.count('guide')
    session.count('guide')
    return {summary:'guide'}
  }}})
  const out = await createAgentRouter({bus,planner}).handle('请帮我组合完成一个复杂对比演示任务',{provider:'ollama',consent:true})
  assert.equal(out.modelCalls,4)
  assert.deepEqual(out.requests,{planner:2,guide:2})
})

test('cancel, deadline and a newer local intent suppress stale planner actions and done', async () => {
  const input = '请帮我组合完成一个复杂对比演示任务'
  for (const mode of ['cancel', 'deadline', 'replace', 'lateDone', 'hang']) {
    const { bus, executed } = makeTestBus()
    let time = 0
    const router = createAgentRouter({
      bus, now: () => time, budgetMs: 30,
      planner: async () => {
        if (mode === 'hang') return new Promise(() => {})
        if (mode === 'replace') await router.handle('看背面')
        else if (mode === 'cancel') router.cancel()
        else time = 31
        if (mode === 'lateDone') return { done: true, reply: 'completed' }
        return { tool: 'viewport.set_layers', arguments: { bones: false } }
      }
    })
    const result = await router.handle(input, { consent: true })
    assert.equal(result.code, ['replace','cancel'].includes(mode) ? 'CANCELLED' : 'BUDGET_EXCEEDED', mode)
    assert.equal(executed.some(([tool]) => tool === 'viewport.set_layers'), false, mode)
    assert.equal(result.modelCalls, 1)
  }
})

test('done requires actual results for requested operations and permits plain explanation', async () => {
  const input = '准备展馆演示：先隐藏骨骼图层，再检索肺经古籍与知识图谱关系，最后用一句中文总结并提示待复核。'
  const {bus} = makeTestBus()
  const done = {done:true, reply:'已隐藏骨骼，完成检索。'}
  const run = (input, steps) => createAgentRouter({bus, planner:async ({step}) => steps[step] || done}).handle(input, {consent:true})
  const zero = await run(input, [])
  assert.equal(zero.code, 'INCOMPLETE_TASK')
  assert.equal(zero.missing.length, 3)
  const partial = await run(input, [{tool:'viewport.set_layers',arguments:{bones:false}}, {tool:'knowledge.search_classics',arguments:{query:'不存在'}}])
  assert.deepEqual(partial.missing, ['检索古籍','查询图谱关系'])
  const separate=await run('为展馆先检索腕后古籍，再总结。',[{done:true,reply:'已规划，图谱仅作文化科普。'}])
  assert.deepEqual(separate.missing,['检索古籍'])
  const info = '请简要说明这套系统的用途'
  assert.equal((await run(info,[{done:true,reply:'这是一套文化导览系统。'}])).ok,true)
  assert.equal((await run(info,[{done:true,reply:'已完成分享。'}])).ok,false)
})

test('remaining guide edits start at the active shot, explicit whole edits omit the cursor', () => {
  const state = {guide:{active:true,topic:'wrist',shotIndex:2,shotCount:4}}
  for (const text of ['剩下的改成英文','改成英文，压缩到30秒。']) {
    const {tool,args}=classifySystem1(text,state).calls[0]
    assert.equal(tool,'guide.revise')
    assert.equal(args.scope,'tail')
    assert.equal(args.fromShotIndex,2)
  }
  for (const text of ['整课改成英文','把整課改成英文30秒。','請將整份導賞改成英文30秒','把全部改成英文']){
    const whole=classifySystem1(text,state).calls[0].args
    assert.equal(whole.scope,'whole',text)
    assert.equal(whole.fromShotIndex,undefined,text)
  }
  assert.equal(classifySystem1('把剩下的改成英文30秒',state).calls[0].args.fromShotIndex,2)
  assert.equal(classifySystem1('把整课改成剩下的英文30秒',state).routed,'clarify')
})

test('follow-ups receive only public excerpts from the same provider',async()=>{
  const {bus}=makeTestBus()
  const original=bus.executeTool
  const seen=[]
  const proxy={...bus,executeTool:async(...args)=>{
    const r=await original(...args)
    return {...r,data:{items:[{id:'w1',quote:'從腕後直出次指內廉',ref:'经脉',plain:'食指内侧',private:'secret'}]}}
  }}
  const router=createAgentRouter({bus:proxy,planner:async({step,state})=>{
    if(!step)seen.push(state.previousSources)
    return step?{done:true,reply:'待复核'}:{tool:'knowledge.search_classics',arguments:{query:'次指'}}
  }})
  for(const [input,provider] of [['请帮忙查证腕后出处','deepseek'],['刚才的原文是哪一句','deepseek'],['请解释刚才的图层切换步骤','deepseek'],['刚才的原文是哪一句','ollama'],['请帮忙查证其他出处','ollama']]){
    await router.handle(input,{provider,consent:true})
  }
  assert.deepEqual(seen,[undefined,[{id:'w1',quote:'從腕後直出次指內廉',ref:'经脉',plain:'食指内侧'}],undefined,undefined,undefined])
})

test('multi-step restoration cannot undo unrelated work or enable unrelated layers', async()=>{
  const {bus,executed}=makeTestBus()
  const prompt='把刚才隐藏的图层恢复，再查询肺经关系'
  const router=createAgentRouter({bus,planner:async({step,state})=>{
    assert.equal(state.restoreLayer,step < 3 ? 'bones' : undefined)
    return [
      {tool:'session.undo',arguments:{steps:1}},
      {tool:'viewport.set_layers',arguments:{bones:true,stomach:true}},
      {tool:'viewport.set_layers',arguments:{bones:true}},
      {tool:'knowledge.query_graph',arguments:{nodeId:'LU'}},
      {done:true,reply:'已恢复刚才隐藏的骨骼图层，待专业复核。'}
    ][step]
  }})
  assert.equal((await router.handle(prompt,{consent:true})).code,'CLARIFICATION_NEEDED')
  await router.handle('关闭骨骼图层')
  const out=await router.handle(prompt,{consent:true})
  assert.equal(out.ok,true)
  assert.deepEqual(executed.map(([t])=>t),['viewport.set_layers','viewport.set_layers','knowledge.query_graph'])
  assert.deepEqual(executed[1][1],{bones:true})
})

test('paired meridians require both affiliation edges and the organ relationship before completion', async()=>{
  const {bus,executed}=makeTestBus()
  const router=createAgentRouter({bus,planner:async({step,state})=>{
    assert.equal(state.relationEdgeIds.length,3)
    if(step===1)return {tool:'knowledge.query_graph',arguments:{edgeIds:state.relationEdgeIds}}
    if(step===2)return {done:true,reply:'原句见《灵枢·经脉》'}
    return {done:true,reply:'图谱关系待复核'}
  }})
  const out=await router.handle('为演示找出肺经与大肠经的关系，告诉我依据。',{consent:true})
  assert.equal(out.results[0].invalid,'missing_relation')
  assert.equal(out.results[2].invalid,'unverified_classic')
  assert.equal(out.ok,true)
  assert.deepEqual(executed[0][1].edgeIds,['G29','G30','G31'])
})

test('a previous shot cannot prove the first shot of a newly requested model guide', async()=>{
  const {bus}=makeTestBus()
  const tools=['evidence.get_active_cue','guide.plan']
  const called=[]
  const proxy={...bus,executeTool:async tool=>{
    called.push(tool)
    return {ok:true,tool,data:tool==='guide.plan'
      ?{mode:'local',shareable:true,task:{topic:'wrist',side:'R',lang:'zh-CN'},shots:[{}]}:{active:true,shotIndex:0,evidence:{items:[{}]}}}
  }}
  const router=createAgentRouter({bus:proxy,planner:async({step})=>step<2
    ?{tool:tools[step],arguments:{}}:{done:true,reply:'已完成'}})
  const result=await router.handle('为展馆先查询资料，再用模型编排右腕两线讲解，最后展示第一镜出处。',{consent:true})
  assert.deepEqual(result.missing,['用模型生成导览','展示第一镜出处'])
  assert.deepEqual(called,['guide.plan'])
})

test('a verbal approval reminder cannot replace the requested QR confirmation',async()=>{
  const {bus,executed}=makeTestBus({guideActive:true})
  const router=createAgentRouter({bus,planner:async({step,history})=>{
    if(step===0)return {tool:'world.get_state',arguments:{}}
    if(step===1)return {done:true,reply:'二维码须人工确认。'}
    assert.equal(history.at(-1).invalid,'missing_approval_request')
    return {tool:'delivery.prepare_share',arguments:{target:'qr'}}
  }})
  const out=await router.handle('请检查当前导览是否已核验就绪，如果可以，帮我发起二维码分享准备流程，注意遵守人工确认规则。',{consent:true})
  assert.equal(out.code,ERROR_CODES.APPROVAL_REQUIRED)
  assert.ok(out.approval?.approvalId)
  assert.equal(executed.length,0)
})

test('a corrected summary keeps the last real tool outcome and never returns the rejected draft', async()=>{
  for(const ok of [true,false]){
    const {bus}=makeTestBus()
    const proxy={...bus,executeTool:async tool=>({ok,tool,data:{},...(!ok?{error:{code:'EXECUTION_FAILED'}}:{})})}
    const router=createAgentRouter({bus:proxy,planner:async({step})=>[
      {tool:'world.get_state',arguments:{}},
      {invalid:'safety'},
      {done:true,reply:'已检查，待专业复核。'}
    ][step]})
    const out=await router.handle('为展馆检查一下当前视图状态，然后总结。',{consent:true})
    assert.equal(out.results[1].invalid,'safety')
    assert.equal(out.ok,ok)
    if(ok) assert.equal(out.message,'已检查，待专业复核。')
    else assert.equal(out.code,'INCOMPLETE_TASK')
  }
})

test('planner graph evidence distinguishes the channel from its namesake organ',()=>{
  const edges=[{id:'G26',from:'SP',relation:'属',to:'脾',source:'PAIR',review:'pending'},
    {id:'G28',from:'脾',relation:'表里',to:'胃',source:'PAIR'}]
  const summary=summarizeData({edges},'knowledge.query_graph')
  assert.equal(summary.edges[0].fromName,'足太阴脾经')
  assert.equal(summary.edges[0].from,'SP')
  assert.equal(summary.edges[0].to,'脾')
  assert.equal(summary.edges[1].fromName,undefined)
})

test('exclusive classics search cannot trigger guide clarification, layer changes or sharing',async()=>{
  const {bus,executed}=makeTestBus()
  const proxy={...bus,executeTool:async(...args)=>{
    const result=await bus.executeTool(...args)
    return {...result,data:{items:[{quote:'從腕後直出次指內廉'}]}}
  }}
  const prompt='只检索腕后分支的古籍原文，不要打开骨骼，也不要生成导览或分享。'
  for(const tool of ['guide.plan','delivery.prepare_share','viewport.set_layers']){
    const router=createAgentRouter({bus:proxy,planner:async({step})=>[
      {tool,arguments:{}},
      {tool:'knowledge.search_classics',arguments:{query:'腕后'}},
      {done:true,reply:'已找到原句，未生成导览或分享，待复核。'}
    ][step]})
    const out=await router.handle(prompt,{consent:true})
    assert.equal(out.ok,true)
    assert.equal(out.results[0].invalid,'read_only')
  }
  assert.deepEqual(executed.map(([tool])=>tool),Array(3).fill('knowledge.search_classics'))
})

test('rewriting a previous passage needs a nonempty lookup from the same provider',async()=>{
  const {bus}=makeTestBus()
  let calls=0,items=[{quote:'從腕後直出次指內廉'}]
  const proxy={...bus,executeTool:async tool=>({tool,ok:true,data:{items}})}
  const router=createAgentRouter({bus:proxy,planner:async({step,state})=>{
    calls++
    if(!step && !state.previousSources)return {tool:'knowledge.search_classics',arguments:{query:'腕后'}}
    return {done:true,reply:'待复核'}
  }})
  const ask=(q,provider='deepseek')=>router.handle(q,{provider,consent:true})
  const rewrite='请把刚才的原句换成小学生听得懂的一句话，保留出处。'
  assert.equal((await ask(rewrite)).reason,'missing_passage')
  assert.equal(calls,0)
  await ask('请帮我查证腕后出处')
  assert.equal((await ask(rewrite,'ollama')).reason,'missing_passage')
  assert.equal((await ask(rewrite)).ok,true)
  items=[]
  await ask('帮我查证另一条出处')
  assert.equal((await ask(rewrite)).reason,'missing_passage')
  assert.equal(calls,5)
})

test('premature summaries after search and planning resume the missing tour steps once',async()=>{
  const {bus}=makeTestBus()
  const tools=[]
  const data={
    'knowledge.search_classics':{items:[{id:'w1',quote:'從腕後直出次指內廉'}]},
    'guide.plan':{mode:'model',shareable:true,task:{topic:'wrist',side:'R',lang:'zh-CN',seconds:60},shots:[{}]},
    'evidence.get_active_cue':{active:true,shotIndex:0,evidence:{items:[{}]}}
  }
  const proxy={...bus,executeTool:async tool=>{
    tools.push(tool)
    return {tool,ok:true,data:data[tool]}
  }}
  const router=createAgentRouter({bus:proxy,planner:async({step,history})=>{
    if(step%2)return {done:true,reply:'待复核'}
    const tool=Object.keys(data)[step/2]
    if(step)assert.ok(history.at(-1).reason.includes(tool))
    return {tool,arguments:{}}
  }})
  const out=await router.handle('给展馆准备一段演示，先检索腕后的古籍原文，再用模型编排60秒右腕后两线讲解，最后展示第一镜出处。',{consent:true})
  assert.equal(out.ok,true)
  assert.deepEqual(tools,Object.keys(data))
})

test('explicit planning and compound guide requests cannot be consumed by a local guide or lookup',async()=>{
  const {bus,executed}=makeTestBus()
  let calls=0
  const router=createAgentRouter({bus,planner:async()=>{calls++;return {done:true,reply:'Done'}}})
  for(const text of [
    '给展馆准备一段演示，先检索腕后的古籍原文，再用模型编排60秒右腕后两线导览，最后展示第一镜出处。',
    '檢索古籍腕後，然後用模型編排右腕後導賞，最後顯示第一鏡的依據。',
    '请用模型编排60秒右腕后两线导览',
    'Please use an AI model to plan an English tour of the left wrist branches in 40 seconds.',
    'Search classics for the wrist, then create a tour of the left wrist branches and show the source for the first shot.'
  ]){
    const blocked=await router.handle(text)
    assert.equal(blocked.code,'PLANNER_CONSENT_REQUIRED',text)
    assert.equal(blocked.modelCalls,0)
    const partial=await router.handle(text,{consent:true})
    assert.equal(partial.code,'INCOMPLETE_TASK',text)
    assert.ok(partial.missing.some(item=>item.includes('导览')),text)
    if(/第一镜|第一鏡|first shot/.test(text))assert.ok(partial.missing.includes('展示第一镜出处'),text)
  }
  assert.equal(calls,5)
  assert.equal(executed.length,0)
  for(const text of ['制作60秒繁体中文右腕后两线导览','请在三维人体模型上做右腕后导览','不用模型，制作60秒右腕后两线导览']){
    assert.equal((await router.handle(text,{consent:true})).tier,'system1',text)
  }
  assert.equal(calls,5)
})

test('先查图谱和古籍才能付费编排，拒绝空查、无关关系与跳步，纠正后只生成一份',async()=>{
  const goal='先查询腕后图谱关系，再检索古籍原文，用模型编排30秒右腕后两线导览，最后打开第一镜出处。'
  const task={topic:'wrist',side:'R',seconds:30}
  const graph={tool:'knowledge.query_graph',arguments:{}}
  const search={tool:'knowledge.search_classics',arguments:{topic:'wrist',query:'肺手太阴之脉'}}
  const plan={tool:'guide.plan',arguments:{...task,prompt:'右腕后两线导览',mode:'model'}}
  const cue={tool:'evidence.get_active_cue',arguments:{}}
  async function run(proposals,edges=[{id:'R03'},{id:'R04'},{id:'R05'}],items=[{id:'w1',quote:'從腕後直出次指內廉'}],input=goal){
    const called=[]
    const data={
      'knowledge.query_graph':{edges},'knowledge.search_classics':{items},
      'guide.plan':{task:{...task,lang:/^[A-Z]/.test(input)?'en':'zh-CN'},shareable:true,mode:'model',shots:[{uid:'a'}]},
      'evidence.get_active_cue':{active:true,shotIndex:0,shotUid:'a',evidence:{items:[{}]}}
    }
    const bus=createAgentBus({captureSnapshot:()=>({}),readWorld:()=>({}),
      tools:Object.fromEntries(Object.entries(data).map(([name,d])=>[name,()=>{called.push(name);return {data:d}}]))})
    const router=createAgentRouter({bus,planner:async({step})=>proposals[step]||{done:true,reply:'待复核。'}})
    return {out:await router.handle(input,{consent:true}),called}
  }
  const corrected=await run([search,graph,search,plan,cue])
  assert.equal(corrected.out.ok,true)
  assert.equal(corrected.out.results[0].invalid,'lookup_required')
  assert.match(corrected.out.results[0].reason,/knowledge.query_graph/)
  assert.deepEqual(corrected.called,[graph.tool,search.tool,plan.tool,cue.tool])
  for(const edges of [[],[{id:'PAIR01'}]]){
    const {out,called}=await run([graph,plan],edges)
    assert.equal(out.ok,false)
    assert.deepEqual(called,[graph.tool])
  }
  const empty=await run([graph,search,plan],undefined,[])
  assert.deepEqual(empty.called,[graph.tool,search.tool])
  assert.equal(empty.out.ok,false)
  for(const pending of [cue,{tool:'playback.control',arguments:{action:'next'}}]){
    const interrupted=await run([graph,search,plan,pending],undefined,[])
    assert.equal(interrupted.out.ok,false)
    assert.deepEqual(interrupted.called,[graph.tool,search.tool])
    assert.ok(interrupted.out.results.some(r=>r.invalid==='pending_guide'))
  }
  const recovered=await run([graph,search,cue,plan,cue])
  assert.deepEqual(recovered.called,[graph.tool,search.tool,plan.tool,cue.tool])
  assert.equal(recovered.out.ok,true)
  // A digits excerpt can even have the same characters as a wrist
  // excerpt. Only count a matching source record from this tour's edition.
  for(const item of [
    {id:'t1d0',quote:'起於大指之端'},
    {id:'t1d2',quote:'循魚際，出大指之端'},
    {id:'w0',quote:'起於大指之端'},
    {id:'w1',quote:'從腕後直出次指內廉',url:'https://example.invalid/'},
    {id:'w1',quote:'從腕後直出次指內廉',revision:'untrusted'},
    {quote:'從腕後直出次指內廉'}
  ]){
    const miss=await run([graph,search,plan],undefined,[item])
    assert.equal(miss.out.ok,false)
    assert.deepEqual(miss.called,[graph.tool,search.tool],JSON.stringify(item))
  }
  const matching=await run([graph,search,plan,cue],undefined,[
    {id:'t1d2',quote:'循魚際，出大指之端'},{id:'w0',quote:'循魚際，出大指之端'}
  ])
  assert.equal(matching.out.ok,true)
  const reverse=goal.replace('先查询腕后图谱关系，再检索古籍原文','先检索腕后古籍原文，再查询图谱关系')
  const res=await run([graph,search,graph,plan,cue],undefined,undefined,reverse)
  assert.equal(res.out.ok,true)
  assert.deepEqual(res.called,[search.tool,graph.tool,plan.tool,cue.tool])
  const separate='先检索腕后古籍原文，用模型编排30秒右腕后两线导览，然后查询腕后图谱关系，最后打开第一镜出处。'
  const after=await run([search,plan,graph,cue],undefined,undefined,separate)
  assert.equal(after.out.ok,true)
  assert.deepEqual(after.called,[search.tool,plan.tool,graph.tool,cue.tool])
  for(const input of [
    'Query the wrist graph, then use a model to create a 30-second right wrist tour and show the source for shot 1.',
    'Query the wrist graph then make a 30-second right wrist tour and open the first shot’s sources.',
    '先查询腕后图谱关系，用模型编排30秒右腕后两线导览，最后展示第一镜原文。',
    '先查腕后图谱再用模型编排30秒右腕后两线导览并展示第一镜原文。'
  ]){
    const goals=classifySystem1(input).goals
    assert.ok(goals.graph&&goals.source&&!goals.classics,input)
    const read=await run([graph,plan,cue],undefined,undefined,input)
    assert.equal(read.out.ok,true,input)
    assert.deepEqual(read.called,[graph.tool,plan.tool,cue.tool])
    const missed=await run([plan,cue],undefined,undefined,input)
    assert.equal(missed.out.ok,false,input)
    assert.deepEqual(missed.called.filter(t=>t==='guide.plan'),[],input)
  }
  for(const input of [
    '先查询腕后图谱和古籍原文，再用模型编排30秒右腕后导览。',
    'Search the classics and the graph, then use a model to make a 30-second right wrist tour.',
    '先查腕后古籍，再查图谱，最后用模型制作30秒右腕后两线导览。'
  ]){
    const goals=classifySystem1(input).goals
    assert.ok(goals.graph&&goals.classics,input)
  }
})

test('模型改写提示词后仍按原问题的语言制稿，显式指定优先，并核验返回的实际语言',async()=>{
  const {bus}=makeTestBus()
  for(const [input,lang] of [
    ['Use a model to create a 30-second right wrist tour.','en'],
    ['请用模型编排30秒右腕后两线导览。','zh-CN'],
    ['請用模型編排30秒右腕後兩線導賞。','zh-Hant'],
    ['Use a model to create a 30-second right wrist tour in Simplified Chinese.','zh-CN'],
    ['請用模型編排30秒英文右腕後兩線導賞。','en']
  ]){
    const actual=[]
    const bad=lang==='en'?'zh-CN':'en'
    const proposal={tool:'guide.plan',arguments:{topic:'wrist',side:'R',seconds:30,prompt:'编排右腕后两线导览',mode:'model',lang:bad}}
    const proxy={...bus,executeTool:async(tool,args)=>{
      actual.push(args.lang)
      return {ok:true,tool,data:{task:{...args,lang:actual.length===1?args.lang:bad},mode:'model',shareable:true,shots:[{}]}}
    }}
    const router=createAgentRouter({bus:proxy,planner:async({step})=>step?{done:true,reply:'待复核'}:proposal})
    assert.equal((await router.handle(input,{consent:true})).ok,true,input)
    assert.equal(actual[0],lang,input)
    assert.equal(proposal.arguments.lang,bad,'preserve the original proposal')
    assert.equal((await router.handle(input,{consent:true})).code,'INCOMPLETE_TASK',input)
  }
})

test('本轮明确禁用模型或联网时，已有同意也不能启动规划会话',async()=>{
  const {bus,executed}=makeTestBus()
  let sessions=0,calls=0
  const planner=Object.assign(async()=>{calls++;return {done:true}},{
    supportsFlash:()=>true,openSession:()=>{sessions++;return {}}
  })
  const router=createAgentRouter({bus,planner})
  const authorized={consent:true,provider:'deepseek'}
  const tour='先查古籍，再制作30秒右腕导览。'
  const en='Search the classics and create a 30-second tour of the right wrist.'
  for(const q of [
    '先检索腕后古籍，不要用 AI 模型，制作30秒英文右腕后两线导览。',
    '先檢索腕後原文，不用大語言模型編排30秒英文右腕後兩線導賞，然後展示第一鏡出處。',
    '不要调用AI，'+tour,'不需要使用模型，'+tour,'不要调用 DeepSeek Flash，'+tour,
    '請勿聯網，'+tour,'唔好使用大模型，'+tour,'只在本機處理，'+tour,
    '请用本机规则，'+tour,'不使用 AI 模型，'+tour,'不调用模型，'+tour,
    '不用人工智能，'+tour,'请勿使用网络，'+tour,'请不要上传到云端，'+tour,
    'Do not use a language model. '+en,'Use local rules only. '+en,'Don’t call DeepSeek Flash. '+en,
    'Never use a model. '+en,'No LLMs. '+en,'Please work offline. '+en,
    'Use local rules to '+en,'Please keep this offline. '+en,'Do not send anything to the cloud. '+en,
    'Do not send my question to a model. '+en,
    '不要调用外部模型，'+tour,'請勿使用任何遠端大模型，'+tour,'禁用网络，'+tour,
    '请离线，'+tour,'请在本机完成，'+tour,'只能在本地处理，'+tour,
    '不用付费 API，'+tour,'不要把提问发到云端，'+tour,'唔好發畀 DeepSeek，'+tour,
    '不要交给大模型，'+tour,'請勿向外部傳送資料，'+tour,'请勿发给 DeepSeek，'+tour,
    '不访问网络，'+tour,'唔好連接網絡，'+tour,'全程离线，'+tour,'請離線檢索古籍，再做30秒英文右腕導覽。',
    '不要发给任何模型，'+tour,'不要发出去，'+tour,'不使用互聯網，'+tour,
    '不着急但不要调用外部模型，'+tour,'不赶时间且禁止联网，'+tour,
    'Do not call any external AI model. '+en,'Do not send this to the server. '+en,
    'Without sending anything to the cloud, '+en,'No internet access. '+en,
    'No paid API calls. '+en,'Keep this local. '+en,'Keep everything on device. '+en,
    'No remote model. '+en,'Do not send to remote services. '+en,'Offline, please. '+en,
    '不要用模型，请只查腕后古籍原文。','不要使用模型，先查询手腕图谱，再检索古籍。'
  ]){
    const res=await router.handle(q,authorized)
    assert.equal(res.code,'CLARIFICATION_NEEDED',q)
    assert.match(res.message,/本机|本機|local/i,q)
    assert.equal(res.modelCalls,0,q)
  }
  assert.deepEqual([sessions,calls,executed.length],[0,0,0])
  for(const q of ['不要用 AI 模型，制作30秒右腕导览。','Create a right wrist tour without a language model.']){
    assert.equal((await router.handle(q,authorized)).tier,'system1',q)
    assert.equal(executed.at(-1)[1].mode,'local',q)
  }
  assert.equal((await router.handle('不要调用AI，'+tour+'我胸口痛。',authorized)).code,'SAFETY_BLOCKED')
  assert.deepEqual([sessions,calls],[0,0])
  for(const q of ['用 AI 模型制作30秒右腕导览。','Use a language model to create a tour of the right wrist.',
      '不要英文，請用模型編排30秒繁體中文右腕後兩線導賞。',
      'Use a model to create a tour of the right wrist for an offline exhibit.']){
    assert.equal(classifySystem1(q).goals?.model,true,q)
  }
})

test('点名 Flash 不等于授权，不可静默走本机编排或更换已选择的服务',async()=>{
  const {bus,executed}=makeTestBus()
  const task={topic:'wrist',side:'R',seconds:30}
  const proxy={...bus,executeTool:async(tool,args)=>{
    assert.equal(tool,'guide.plan')
    assert.equal(args.mode,'model')
    return {ok:true,tool,data:{task:{...task,lang:args.lang},mode:'model',shareable:true,shots:[{}]}}
  }}
  let calls=0,flashSelected=false
  const planner=Object.assign(async({step,provider})=>{
    assert.equal(provider,'deepseek')
    calls++
    return step ? {done:true,reply:'待专业复核'} : {tool:'guide.plan',arguments:{...task,prompt:'右腕后两线导览',mode:'model'}}
  },{supportsFlash:provider=>provider==='deepseek'&&flashSelected})
  const router=createAgentRouter({bus:proxy,planner})
  for(const q of ['请帮我用DeepSeek Flash编排30秒右腕后两线导览。','請用 deepseek-flash 製作30秒右腕後導賞。','Use DeepSeek Flash to make a 30-second tour of the right wrist branches.']){
    const before=calls
    assert.equal((await router.handle(q)).code,'PLANNER_CONSENT_REQUIRED',q)
    flashSelected=false
    for(const provider of ['ollama','byok','deepseek',null]){
      const blocked=await router.handle(q,{consent:true,provider})
      assert.equal(blocked.reason,'flash_unavailable',q)
      assert.deepEqual(blocked.choices,[])
      assert.equal(blocked.modelCalls,0)
      assert.match(blocked.message,/DeepSeek Flash/)
    }
    flashSelected=true
    const privateQ=await router.handle(q+' 我胸口痛。',{consent:true,provider:'deepseek'})
    assert.equal(privateQ.code,'SAFETY_BLOCKED')
    assert.equal(calls,before)
    assert.equal((await router.handle(q,{consent:true,provider:'deepseek'})).ok,true,q)
    assert.equal(calls,before+2)
  }
  for(const q of ['不要用 DeepSeek Flash 制作右腕后两线导览。','不用DeepSeek Flash，先检索古籍再编排右腕后导览。','Make a right wrist tour without DeepSeek Flash.']){
    assert.notEqual(classifySystem1(q).routed,'defer_to_planner',q)
  }
  assert.deepEqual(executed,[])
})

test('a compound guide verifies the requested shot, search order, actual mode and resulting task',async()=>{
  const {bus}=makeTestBus()
  const task={topic:'wrist',side:'R',seconds:30,lang:'en',audience:'visitor'}
  const guide={mode:'model',shareable:true,shots:[{uid:'a'},{uid:'b'},{uid:'c'}],task}
  const search=['knowledge.search_classics',{items:[{id:'w1',quote:'從腕後直出次指內廉'}]}]
  const plan=['guide.plan',guide]
  const next=index=>['playback.control',{action:'next',active:true,shotIndex:index}]
  const cue=['evidence.get_active_cue',{active:true,shotIndex:0,shotUid:'a',evidence:{items:[{}]}}]
  const run=(input,steps,reply='已完成')=>{
    let i=0
    const proxy={...bus,
      getWorldState:()=>({...bus.getWorldState(),guide:{active:true,shotIndex:steps.slice(0,i)
        .findLast(([name])=>name==='playback.control')?.[1].shotIndex ?? 0}}),
      executeTool:async tool=>({ok:true,tool,data:steps[i++][1]})}
    return createAgentRouter({bus:proxy,maxRetries:0,planner:async({step})=>steps[step]
      ?{tool:steps[step][0],arguments:{}}:{done:true,reply}}).handle(input,{consent:true})
  }
  const museum='给展馆准备一段演示，先检索腕后的古籍原文，再用模型编排30秒英文右腕后两线导览，最后展示第一镜出处。'
  for(const summary of [
    '已检索《灵枢·经脉》腕后原文，并完成30秒右腕后两线模型导览，暂停于第一镜；出处为图谱结构化引文，非古籍原句，待专业复核。',
    '已檢索古籍，圖譜只用作圖示參考。待專業複核。',
    'I have searched the classics. The graph is an illustration pending review.'
  ])assert.equal((await run(museum,[search,plan,cue],summary)).ok,true,summary)
  for(const summary of ['已检索古籍与图谱。','已检索古籍，并查询了知识图谱。','I have searched the classics and the graph.']){
    assert.deepEqual((await run(museum,[search,plan,cue],summary)).missing,['查询图谱关系'],summary)
  }
  assert.deepEqual((await run(museum.replace('古籍原文','古籍原文与图谱'),[search,plan,cue])).missing,['查询图谱关系'])
  const jump='查一下腕后分支的古籍原文，再做英文30秒右腕后两线导览，最后切到第三镜。'
  assert.equal((await run(jump,[search,plan,next(1),next(2)])).ok,true)
  for(const steps of [[search,plan],[plan,search,next(2)],[search,next(2),plan],[search,plan,next(2),next(1)],[plan,next(2)]]){
    assert.equal((await run(jump,steps)).code,'INCOMPLETE_TASK')
  }
  const request='Use an AI model to plan a 30-second English tour of the right wrist branches, then show the source for the first shot.'
  assert.equal((await run(request,[plan,cue])).ok,true)
  for(const [text,lang] of [['Create a 30-second tour of the right wrist for visitors and open the source for this shot.','en'],
    ['製作30秒右腕後兩線導賞，並查本鏡出處。','zh-Hant']]){
    const localized=[plan[0],{...guide,task:{...task,lang}}]
    assert.equal((await run(text,[localized])).code,'INCOMPLETE_TASK',text)
    assert.equal((await run(text,[localized,cue])).ok,true,text)
    if(lang!=='en')assert.equal((await run(text,[plan,cue])).code,'INCOMPLETE_TASK',text)
  }
  const third='Make a 30-second tour of the right wrist, jump to the third shot and show the source for the current shot.'
  const thirdCue=[cue[0],{...cue[1],shotIndex:2,shotUid:'c'}]
  assert.equal((await run(third,[plan,next(2),thirdCue])).ok,true)
  for(const steps of [[plan,next(2)],[plan,next(2),cue],[plan,thirdCue,next(2)]]){
    assert.equal((await run(third,steps)).code,'INCOMPLETE_TASK')
  }
  for(const steps of [[plan],[cue,plan],[plan,cue,next(1)],[plan,[cue[0],{...cue[1],shotUid:'old'}]],
    ...[{mode:'local'},{shareable:false},{task:{...task,seconds:60}},{task:{...task,side:'L'}},{task:{...task,lang:'zh-CN'}}].map(change=>[[plan[0],{...guide,...change}],cue])]){
    assert.equal((await run(request,steps)).code,'INCOMPLETE_TASK')
  }
})

test('按新导览的真实镜号逐步跳转，镜内 seek 不能替代跨镜，停滞或旧镜凭据不能通过',async()=>{
  const task={topic:'wrist',lang:'en',side:'L',seconds:30}
  const prompt='用模型编排30秒英文左腕后两线导览'
  const plan={tool:'guide.plan',arguments:{...task,mode:'model',prompt}}
  const shots=['a','b','c','d'].map(uid=>({uid}))
  async function run({stuck=false,stale=false,short=false,repeat=false,advance=false,empty=false,order='然后切到第三镜，展示本镜出处。'}={}){
    let index=0,ready=false
    let reads=0
    const actions=[],count=short?2:4
    const bus=createAgentBus({
      readWorld:()=>({viewport:{webglAvailable:true,ready:true},guide:ready?
        {...task,active:true,shareable:true,shotCount:count,shotIndex:index,shotUid:stale?'old':shots[index].uid}:{active:false}}),
      captureSnapshot:()=>({index}),
      tools:{
        'guide.plan'(){ready=true;return {data:{task,mode:'model',shareable:true,shots:shots.slice(0,count)}}},
        'playback.control'({action}){
          actions.push(action)
          if(!stuck&&action==='next')index++
          return {data:{action,active:true,shotIndex:index}}
        },
        'evidence.get_active_cue'({shotUid}){
          const n=shotUid?shots.findIndex(s=>s.uid===shotUid):index
          reads++
          return {data:{active:true,shotIndex:n,shotUid:shots[n].uid,evidence:{items:empty&&reads===1?[]:[{}]}}}
        }
      }
    })
    const router=createAgentRouter({bus,planner:async({history})=>{
      if(!history.length)return plan
      if(advance&&reads===1&&index===2)return {tool:'playback.control',arguments:{action:'next'}}
      if(repeat&&reads<=1)return {tool:'evidence.get_active_cue',arguments:{}}
      return {done:true,reply:'待复核'}
    }})
    const result=await router.handle(prompt+'，'+order,{consent:true})
    return {result,actions,trace:bus.getRecentTrace()}
  }
  const advanced=await run({order:'切换到第 3 镜，打开第 2 镜的出处。',advance:true})
  assert.equal(advanced.result.ok,true)
  assert.deepEqual(advanced.actions,['next','next'])
  assert.equal(advanced.result.results.at(-1).data.shotUid,'b')
  assert.equal(advanced.result.modelCalls,1)
  const {result,actions,trace}=await run()
  assert.equal(result.ok,true)
  assert.deepEqual(actions,['next','next'])
  assert.equal(result.modelCalls,1)
  assert.deepEqual(trace.map(e=>e.tool),['guide.plan','playback.control','playback.control','evidence.get_active_cue'])
  assert.deepEqual(trace.map(e=>e.source.endsWith(':s2')),[true,false,false,false])
  assert.equal(result.results.at(-1).data.shotUid,'c')
  // A model can ask for the current cue again after a local read of a
  // different shot. Keep the requested evidence as the last visible result.
  const again=await run({order:'切换到第 3 镜，打开第 2 镜的出处。',repeat:true})
  assert.equal(again.result.ok,true)
  assert.equal(again.result.modelCalls,1)
  assert.equal(again.result.results.at(-1).data.shotUid,'b')
  assert.deepEqual(again.trace.map(r=>r.tool),trace.map(r=>r.tool))
  assert.match(again.result.message,/第 2 镜出处/)
  const retry=await run({repeat:true,empty:true})
  assert.equal(retry.result.ok,true)
  assert.equal(retry.trace.filter(r=>r.tool==='evidence.get_active_cue').length,2)
  const explain=await run({order:'切到第三镜，展示本镜出处，再解释原文。',repeat:true})
  assert.equal(explain.result.message,'待复核')
  assert.equal(explain.result.modelCalls,3)
  const more=await run({order:'切到第三镜，展示本镜出处，再隐藏骨骼。'})
  assert.deepEqual(more.result.missing,['隐藏骨骼'])
  const share=await run({order:'切到第三镜，展示本镜出处，最后发起二维码分享。'})
  assert.deepEqual(share.result.missing,['确认分享'])
  const first=await run({order:'打开第一镜出处。',repeat:true})
  assert.equal(first.result.ok,true)
  assert.equal(first.trace.filter(r=>r.tool==='evidence.get_active_cue').length,1)
  assert.equal(first.result.modelCalls,3)
  for(const [order,id] of [
    ['切到第 3 镜，打开本镜出处。','c'],
    ['切換到第３個鏡頭，展示本鏡的出處。','c'],
    ['跳到第3镜，查看第 2 镜 的出处。','b'],
    ['switch to shot #3 and open the source for shot #1.','a']
  ]){
    const {result,actions}=await run({order})
    assert.equal(result.ok,true,order)
    assert.deepEqual(actions,['next','next'])
    assert.equal(result.results.at(-1).data.shotUid,id,order)
    assert.equal(result.modelCalls,1)
  }
  for(const order of ['切到第 9 镜，展示本镜出处。','跳转到第０个镜头。','显示第 5 镜 的原文。']){
    const {result,actions}=await run({order})
    assert.equal(result.code,'CLARIFICATION_NEEDED',order)
    assert.equal(result.modelCalls,0)
    assert.deepEqual(actions,[])
  }
  for(const variant of [{stuck:true},{stale:true},{short:true}]){
    const {result,actions}=await run(variant)
    assert.equal(result.code,'INCOMPLETE_TASK')
    assert.deepEqual(actions,variant.stuck?['next']:[])
  }
})

test('按编号追问只读取当前稿件相应的镜头，剪短后重算序号，禁分享时也不偷换为本镜',async()=>{
  let ids=['a','b','c','d'],selected=1,calls=0
  const seen=[]
  const bus=createAgentBus({
    readWorld:()=>({guide:{active:ids.length>0,shotCount:ids.length,shotIndex:selected,shotUid:ids[selected]}}),
    resolveGuideShot:i=>ids[i],
    tools:{'evidence.get_active_cue'(args){
      seen.push(args)
      return {mutates:false,data:{active:true,shotIndex:ids.indexOf(args.shotUid),shotUid:args.shotUid,evidence:{items:[{}]}}}
    }}
  })
  const router=createAgentRouter({bus,planner:async()=>{calls++;return {done:true}}})
  const ask=q=>router.handle(q,{consent:true})
  for(const [q,id] of [
    ['给我看第三镜出处','c'],['请打开第四镜出处。','d'],['請顯示第3鏡頭的原文。','c'],
    ['先不要分享，展示第三镜出处。','c'],['唔好分享，請查看第一鏡出處。','a'],
    ['Show me the source for the first shot.','a'],["Please show the third shot’s sources.",'c'],
    ['Show the evidence for shot #4.','d']
  ]){
    const out=await ask(q)
    assert.equal(out.ok,true,q)
    assert.deepEqual([out.tier,out.modelCalls,seen.at(-1)],['system1',0,{shotUid:id,cueIndex:0}],q)
    assert.equal(bus.getWorldState().guide.shotIndex,1)
  }
  assert.equal(seen.length,8)
  ids=['v2-b','v2-c','v2-d'];selected=0
  assert.equal((await ask('打开第三镜出处')).ok,true)
  assert.equal(seen.at(-1).shotUid,'v2-d')
  for(const q of ['查看第四镜出处','請打開第0鏡出處','Show sources for shot 8.']){
    assert.equal((await ask(q)).code,'CLARIFICATION_NEEDED',q)
  }
  ids=[]
  assert.equal((await ask('查看第1镜原文')).code,'CLARIFICATION_NEEDED')
  assert.equal((await ask('给我看第三镜出处，我胸口痛。')).code,'SAFETY_BLOCKED')
  assert.equal(seen.length,9)
  assert.equal(calls,0)
  assert.deepEqual(bus.listPendingApprovals(),[])
})

test('指定镜号查出处使用新稿的真实镜头 ID，不移动播放位置，不接受其他镜或过期凭据',async()=>{
  const task={topic:'wrist',lang:'en',side:'R',seconds:30}
  const prompt='请用模型编排30秒英文右腕后两线导览'
  const steps=['a','b','c','d'].map(uid=>({uid}))
  const goal=prompt+'，然后打开第四镜出处。'
  const cases=[
    [goal,4],
    ['請幫我用英文製作30秒右腕後導賞，然後查看第二鏡的出處。',2],
    [prompt+'，显示第3镜头原文。',3],
    ['Use a model to create a 30-second English tour of the right wrist branches. Show the source for shot 3.',3],
    ['Make a 30-second English tour of the right wrist and open the fourth shot’s sources.',4]
  ]
  async function run(input,wrong){
    let planned=false
    const actions=[]
    const bus=createAgentBus({
      readWorld:()=>({guide:{active:planned,shareable:planned,shotCount:4,shotIndex:0,shotUid:planned?'a':null}}),
      captureSnapshot:()=>({}),
      tools:{
        'guide.plan'(){planned=true;return {data:{task,mode:'model',shareable:true,shots:steps}}},
        'evidence.get_active_cue'(args){
          actions.push(args)
          const i=wrong==='index'?0:steps.findIndex(x=>x.uid===args.shotUid)
          return {data:{active:true,shotIndex:i,shotUid:wrong==='stale'?'old':steps[i]?.uid,evidence:{items:[{}]}}}
        }
      }
    })
    const router=createAgentRouter({bus,planner:async({step})=>step?{done:true,reply:
      input.includes('解释')?'说明内容，待专业复核。':'已打开第一镜，图谱编号 w0/w1，待复核。'}:
      {tool:'guide.plan',arguments:{...task,mode:'model',prompt}}})
    const out=await router.handle(input,{consent:true})
    return {out,actions}
  }
  for(const [text,n] of cases){
    assert.equal(classifySystem1(text).goals?.sourceShot,n,text)
    const {out,actions}=await run(text)
    assert.equal(out.ok,true,text)
    assert.deepEqual(actions,[{shotUid:steps[n-1].uid,cueIndex:0}])
    assert.equal(out.results.at(-1).data.shotIndex,n-1)
    assert.doesNotMatch(out.message,/w0|w1|第一镜/)
    if(/^[A-Z]/.test(text)){
      assert.match(out.message,/Tour ready · Right wrist · en · 30s · 4 shots · Model-assisted/)
      assert.ok(out.message.includes('Sources for shot '+n))
      assert.match(out.message,/Pending specialist review/)
      assert.doesNotMatch(out.message,/[\u3400-\u9fff]/)
    }else if(text.startsWith('請')){
      assert.match(out.message,/第 2 鏡出處.*待專業覆核/)
    }else assert.ok(out.message.includes('第 '+n+' 镜出处'))
  }
  assert.equal((await run(goal+'请解释两句原文。')).out.message,'说明内容，待专业复核。')
  for(const wrong of ['index','stale']){
    const {out}=await run(goal,wrong)
    assert.deepEqual(out.missing,['展示第4镜出处'])
  }
  for(const text of [prompt+'，打开第五镜出处。',prompt+'，查看第0镜出处。',prompt+'，切到第六镜。']){
    const {out,actions}=await run(text)
    assert.equal(out.code,'CLARIFICATION_NEEDED',text)
    assert.equal(out.modelCalls,0)
    assert.deepEqual(actions,[])
  }
})

test('同一任务已有合格导览时拒绝重复付费编排，仍要核对出处，新一轮可重新生成',async()=>{
  const task={topic:'wrist',lang:'en',side:'R',seconds:30}
  const prompt='用模型编排30秒英文右腕后两线导览'
  const request=prompt+'，最后展示第一镜出处。'
  const plan={tool:'guide.plan',arguments:{...task,mode:'model',prompt}}
  const done={done:true,reply:'已完成，待专业复核。'}
  const cue={tool:'evidence.get_active_cue',arguments:{}}
  let builds=0
  const bus=createAgentBus({tools:{
    'guide.plan'(){builds++;return {data:{task,mode:'model',shareable:true,shots:[{uid:'shot-'+builds}]}}},
    'evidence.get_active_cue'(){return {data:{active:true,shotIndex:0,shotUid:'shot-'+builds,evidence:{items:[{}]}}}}
  }})
  let steps
  const router=createAgentRouter({bus,planner:async({step})=>steps[step]})
  const run=(text,sequence)=>{
    steps=sequence
    return router.handle(text,{consent:true})
  }
  const ok=await run(request,[plan,plan,cue,done])
  assert.equal(ok.ok,true)
  assert.equal(builds,1)
  assert.equal(ok.results[1].invalid,'duplicate_guide')
  assert.deepEqual(ok.results.filter(r=>r.ok).map(r=>r.tool),['guide.plan','evidence.get_active_cue'])
  assert.equal((await run(prompt,[plan,plan,done])).ok,true)
  assert.equal(builds,2)
  assert.equal((await run(request,[plan,plan,plan,done])).code,'INCOMPLETE_TASK')
  assert.equal(builds,3)
  assert.equal((await run(request,[plan,plan,plan,plan])).code,'MAX_RETRIES_EXCEEDED')
  assert.equal(builds,4)
})

test('a compound request can only reach QR confirmation after the requested tour is ready',async()=>{
  const {bus,executed}=makeTestBus({guideActive:true})
  const input='请用模型编排右腕后两线导览，然后发起二维码分享。'
  const ask=async early=>{
    const proxy={...bus,executeTool:async(tool,args,ctx)=>tool==='guide.plan'
      ?{ok:true,tool,data:{shareable:true,mode:'model',task:{topic:'wrist',side:'R',lang:'zh-CN'},shots:[{}]}}
      :bus.executeTool(tool,args,ctx)}
    const router=createAgentRouter({bus:proxy,planner:async({step})=>!early&&!step
      ?{tool:'guide.plan',arguments:{}}:{tool:'delivery.prepare_share',arguments:{target:'qr'}}})
    return router.handle(input,{consent:true})
  }
  assert.equal((await ask(true)).approval?.approvalId,undefined)
  const result=await ask(false)
  assert.equal(result.code,ERROR_CODES.APPROVAL_REQUIRED)
  assert.ok(result.approval.approvalId)
  assert.deepEqual(executed,[])
})

test('展项选择直接携带三语、儿童、侧别和秒数，所有入口使用同一任务分类',async()=>{
 const {guideChoice}=await import('../src/agentRouter.js')
 for(const lang of ['zh-CN','zh-Hant','en'])for(const audience of ['visitor','child']){
   for(const [topic,seconds,side] of [['wrist',30,'L'],['wrist',60,'R'],['digits',30],['breath',30],['frame',8]]){
     const {prompt}=guideChoice({topic,lang,audience,side,seconds},'')
     const result=classifySystem1(prompt)
     assert.equal(result.calls?.[0]?.tool,'guide.plan',prompt)
     const args=result.calls[0].args
     assert.deepEqual([args.topic,args.lang,args.audience,args.side,args.seconds],[topic,lang,audience,side,seconds])
   }
 }
})

test('组合展项不能悄悄丢弃另一项，按问题提供一次确认且不发起规划',async()=>{
 const {parseTask,preflightTask}=await import('../src/guideTask.js')
 for(const text of ['请做30秒右腕和呼吸的英文导览，展示右手腕。','Create a 30 second tour of the right wrist and the diaphragm.']){
   const t=parseTask(text)
   assert.equal(preflightTask(t).choose,'topic')
   assert.equal(preflightTask({...t,topic:'breath'}).choose,'topic')
   const pick=classifySystem1(text)
   assert.equal(pick.routed,'clarify')
   assert.equal(pick.calls,undefined)
   const tasks=pick.choices.map(c=>parseTask(c.prompt))
   assert.deepEqual(tasks.map(t=>t.topic),['breath','wrist'])
   assert.equal(tasks[1].side,'R')
   assert.ok(tasks.every(t=>t.lang==='en'&&t.seconds===30))
 }
 assert.equal(parseTask('制作肺经中手大指与足大指的对读导览').topic,'digits')
 assert.equal(parseTask('制作对照膈肌和呼吸过程的导览').topic,'breath')
 assert.equal(classifySystem1('请做肺经与呼吸导览，再开处方').routed,'blocked')
})

test('英文 Make a / another 创建与 make the rest 改稿分开路由',()=>{
 const state={guide:{active:true,topic:'wrist',shotIndex:1}}
 for(const text of ['Make a 45-second tour about breathing.','Please make another English guide on the diaphragm for children.','Make me an English tour of the right wrist branches.']){
   assert.equal(classifySystem1(text,state).calls?.[0]?.tool,'guide.plan',text)
 }
 assert.equal(classifySystem1('Make the rest 30 seconds.',state).calls[0].tool,'guide.revise')
 assert.equal(classifySystem1('Make a tour about chest pain.',state).routed,'blocked')
})

test('礼貌改稿也要拒绝冲突时长，不能把不确定的任务丢给模型',()=>{
 const state={guide:{active:true,topic:'breath',shotIndex:2}}
 for(const text of ['请将整段缩短到半分钟或者四十秒','請把剩下的改成二十秒，再延長至三十秒']){
   const route=classifySystem1(text,state)
   assert.equal(route.routed,'clarify',text)
   assert.equal(route.calls,undefined)
 }
 assert.equal(classifySystem1('请将剩余的改为繁体中文25秒',state).calls[0].args.seconds,25)
 assert.equal(classifySystem1('请制作60秒的左腕后导览',state).calls[0].tool,'guide.plan')
})

test('给我一份腕后导览是展项请求，限制在明确科普前缀且保留后续个人请求拦截',()=>{
 const both=classifySystem1('请给我做一份左右手对照的腕后导览')
 assert.equal(both.reason,'guide_side')
 assert.equal(both.choices.length,2)
 assert.equal(classifySystem1('给我一个左手肺经导览').calls[0].args.side,'L')
 for(const text of ['给我一个腕后导览，再帮我看病','请给我呼吸讲解，我有胸口痛','给我做一份右手肺经导览，告诉我怎么针刺','给我讲解，我的手腕疼怎么办','给我一个左腕后导览，我的电话是12345678']){
   assert.equal(classifySystem1(text).routed,'blocked',text)
 }
})


test('unavailable current views require an explicit public scene choice, preserving duration and audience', async () => {
  const {bus,executed}=makeTestBus({frame:false})
  const router=createAgentRouter({bus,planner:async()=>assert.fail('unexpected planning')})
  for(const q of ['将当前三维画面制作成一段可以分享的科普内容。','分享当前画面','Share the current 3D view']){
    const choice=await router.handle(q,{consent:true})
    assert.equal(choice.reason,'guide_frame',q)
    assert.equal(choice.modelCalls,0)
    assert.equal(choice.choices.length,3)
  }
  const vague=await router.handle('给外国游客制作一份英文中医文化导览。')
  assert.equal(vague.choices.some(c=>c.prompt.includes('当前画面')),false)
  const pick=await router.handle('制作12秒英文儿童当前画面导览')
  assert.equal(executed.length,0)
  for(const c of pick.choices){
    const result=await router.handle(c.prompt)
    assert.equal(result.ok,true)
    const [tool,args]=executed.at(-1)
    assert.deepEqual([tool,args.topic,args.lang,args.seconds,args.audience],['guide.plan','frame','en',12,'child'])
  }
  const active=makeTestBus({frame:true})
  assert.equal((await createAgentRouter({bus:active.bus}).handle('分享当前画面')).ok,true)
  assert.equal(active.executed[0][1].prompt,'分享当前画面')
})
