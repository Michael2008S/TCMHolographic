import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildAgentNativePrompt,
  parseAgentNativeModelOutput,
  compactToolCatalog
} from '../src/agentPlannerCore.js'
import {
  BYOK_SESSION_KEY,
  isGuideReceiverPage,
  normalizeChatCompletionsUrl,
  validateByokConfig,
  loadByokConfig,
  saveByokConfig,
  clearByokConfig,
  hasByokConfig,
  callByokChatCompletions,
  testByokConnection,
  runByokAgentStep,
  runByokChat,
  runByokPlan,
  runByokGuideStep,
  runByokGuideCard
} from '../src/agentByokClient.js'
import { runGuideStepWithModel } from '../src/guideStepCore.js'
import { fromStep, validatePack } from '../src/extensionPacks.js'
import { worksKey, collection, checkedWorks } from '../src/workArchive.js'
import { createAgentBus } from '../src/agentBus.js'
import { classifySystem1 } from '../src/agentRouter.js'
import { AGENT_TOOLS } from '../src/agentSchemas.js'
import { assertAuditClean } from '../src/agentAudit.js'

function memStorage() {
  const map = new Map()
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null },
    setItem(k, v) { map.set(k, String(v)) },
    removeItem(k) { map.delete(k) },
    keys() { return [...map.keys()] }
  }
}

const sampleState = {
  lang: 'zh-CN',
  mode: 'atlas',
  viewport: { webglAvailable: true, layers: { bones: true } },
  guide: { active: false }
}

test('agentPlannerCore blocks clinical/urgent/PII goals with zero model calls and parses fenced JSON', () => {
  assert.ok(compactToolCatalog().length >= 18)
  for (const goal of ['我胸口痛喘不过气怎么办', '失眠吃什么药开处方', '我的身份证 110101199001011234']) {
    const built = buildAgentNativePrompt({ goal, step: 0, state: sampleState, history: [] })
    assert.ok(built.blocked, goal)
  }

  const parsedFence = parseAgentNativeModelOutput('```json\n{"action":"tool","tool":"viewport.set_layers","arguments":{"bones":false}}\n```')
  assert.deepEqual(parsedFence, { tool: 'viewport.set_layers', arguments: { bones: false } })

  assert.equal(parseAgentNativeModelOutput({ action: 'tool', tool: 'viewport.set_layers', arguments: { bones: false, extra: 1 } }).invalid, 'tool')
  assert.equal(parseAgentNativeModelOutput({ action: 'done', reply: '建议你每天服用三毫克该药物来治疗失眠。' }).invalid, 'safety')
  assert.equal(parseAgentNativeModelOutput('not-json').invalid, 'format')
})

test('normalizeChatCompletionsUrl and validateByokConfig enforce strict URL, protocol, and key rules', () => {
  assert.equal(
    normalizeChatCompletionsUrl('https://gateway.example').endpoint,
    'https://gateway.example/v1/chat/completions'
  )
  assert.equal(
    normalizeChatCompletionsUrl('https://gateway.example/v1/').endpoint,
    'https://gateway.example/v1/chat/completions'
  )
  assert.equal(
    normalizeChatCompletionsUrl('https://gateway.example/custom/v1/chat/completions').endpoint,
    'https://gateway.example/custom/v1/chat/completions'
  )
  assert.equal(
    normalizeChatCompletionsUrl('http://127.0.0.1:18080/v1').isLoopback,
    true
  )

  for (const bad of [
    '',
    'http://evil.example/v1',
    'https://user:pass@gateway.example/v1',
    'https://gateway.example/v1?token=123',
    'https://gateway.example/v1#frag',
    'javascript:alert(1)'
  ]) {
    assert.throws(() => normalizeChatCompletionsUrl(bad), bad)
  }

  // Loopback HTTP allows empty apiKey; remote HTTPS requires it.
  assert.equal(validateByokConfig({ baseUrl: 'http://127.0.0.1:11434/v1', model: 'qwen2.5:3b', apiKey: '' }).ok, true)
  const remoteNoKey = validateByokConfig({ baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: '' })
  assert.equal(remoteNoKey.ok, false)
  assert.equal(remoteNoKey.code, 'INVALID_KEY')

  const badKey = validateByokConfig({ baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: 'sk bad key' })
  assert.equal(badKey.ok, false)
  assert.equal(badKey.error.includes('sk bad key'), false)
})

test('session storage BYOK helpers isolate receiver pages and never touch localStorage', () => {
  assert.equal(isGuideReceiverPage({ pathname: '/guide-v1.html', hash: '' }), true)
  assert.equal(isGuideReceiverPage({ pathname: '/atlas.html', hash: '#guide/2/1/wrist' }), true)
  assert.equal(isGuideReceiverPage({ pathname: '/atlas.html', hash: '' }), false)

  const session = memStorage()
  clearByokConfig({ storage: session })
  assert.equal(hasByokConfig({ storage: session, loc: { pathname: '/atlas.html', hash: '' } }), false)

  const saved = saveByokConfig(
    { baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: 'sk-session-secret-12345' },
    { storage: session, loc: { pathname: '/atlas.html', hash: '' } }
  )
  assert.equal(saved.endpoint, 'https://gateway.example/v1/chat/completions')
  assert.deepEqual(session.keys(), [BYOK_SESSION_KEY])
  assert.equal(hasByokConfig({ storage: session, loc: { pathname: '/atlas.html', hash: '' } }), true)
  // Directory receivers remain isolated even after a user closes the guide
  // or clears the URL fragment while a model key is present in the tab.
  for (const dir of ['guide-v2', 'guide-v3', 'guide-v2-plus']) {
    for (const suffix of ['', '/', '/index.html', '/atlas.html']) {
      const loc = { pathname: '/TCMHolographic/' + dir + suffix, hash: '' }
      assert.equal(isGuideReceiverPage(loc), true, loc.pathname)
      assert.equal(loadByokConfig({ storage: session, loc }), null)
      assert.throws(() => saveByokConfig(saved, { storage: session, loc }), /扫码接收页/)
    }
  }
  assert.equal(isGuideReceiverPage({ pathname: '/guide-v2-plus-demo/' }), false)
  // Disabled on QR guide receiver page even when session has a key.
  assert.equal(loadByokConfig({ storage: session, loc: { pathname: '/guide-v1.html', hash: '' } }), null)
  assert.equal(hasByokConfig({ storage: session, loc: { pathname: '/atlas.html', hash: '#guide/2/1/wrist' } }), false)
  assert.throws(
    () => saveByokConfig({ baseUrl: 'https://gateway.example/v1', model: 'm', apiKey: 'sk-123456' }, { storage: session, loc: { pathname: '/guide-v1.html', hash: '' } }),
    /扫码接收页/
  )

  clearByokConfig({ storage: session })
  assert.equal(hasByokConfig({ storage: session, loc: { pathname: '/atlas.html', hash: '' } }), false)
  assert.deepEqual(session.keys(), [])
})

test('callByokChatCompletions retries without response_format on 400 and never leaks apiKey in errors', async () => {
  const secret = 'sk-never-leak-this-key-98765'
  const seenBodies = []
  let calls = 0
  const okAfterRetry = await callByokChatCompletions({
    config: { baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: secret },
    messages: [{ role: 'user', content: 'hi' }],
    fetchImpl: async (url, init) => {
      calls++
      assert.equal(url, 'https://gateway.example/v1/chat/completions')
      assert.equal(init.credentials, 'omit')
      assert.equal(init.mode, 'cors')
      assert.equal(init.headers.Authorization, `Bearer ${secret}`)
      seenBodies.push(JSON.parse(init.body))
      if (calls === 1) return new Response('bad param', { status: 400 })
      return Response.json({ choices: [{ message: { content: '{"ok":true}' } }] })
    }
  })
  assert.equal(okAfterRetry.content, '{"ok":true}')
  assert.equal(calls, 2)
  assert.ok(seenBodies[0].response_format)
  assert.equal(seenBodies[1].response_format, undefined)

  // TypeError simulates browser CORS rejection
  const corsRes = await testByokConnection(
    { baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: secret },
    { fetchImpl: async () => { throw new TypeError('Failed to fetch') } }
  )
  assert.equal(corsRes.ok, false)
  assert.equal(corsRes.code, 'CORS_OR_NETWORK')
  assert.match(corsRes.message, /CORS/)
  assert.equal(corsRes.message.includes(secret), false)

  for (const [status, code] of [[401, 'AUTH_FAILED'], [429, 'RATE_LIMITED'], [404, 'ENDPOINT_NOT_FOUND']]) {
    const errRes = await testByokConnection(
      { baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: secret },
      { fetchImpl: async () => new Response('err', { status }) }
    )
    assert.equal(errRes.ok, false)
    assert.equal(errRes.code, code)
    assert.equal(errRes.message.includes(secret), false)
  }
})

test('runByokAgentStep enforces 0-call guard before network fetch', async () => {
  let fetched = 0
  const out = await runByokAgentStep({
    input: '我胸口痛喘不过气怎么办',
    step: 0,
    state: sampleState,
    history: [],
    config: { baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: 'sk-test-secret-0001' },
    fetchImpl: async () => {
      fetched++
      return Response.json({ choices: [{ message: { content: '{"action":"done","reply":"x"}' } }] })
    }
  })
  assert.ok(out.blocked)
  assert.equal(fetched, 0)
})

test('assertAuditClean rejects any leaked sk- key or Bearer token', () => {
  assert.throws(() => assertAuditClean('{"msg":"sk-leaked-secret-99999"}'))
  assert.throws(() => assertAuditClean('{"hdr":"Bearer abcdef123456"}'))
  assert.equal(assertAuditClean('{"msg":"[REDACTED]","piiClean":true}'), true)
})

test('agentBus supports Redo via session.undo direction=redo while preserving 18-tool contract', async () => {
  assert.equal(AGENT_TOOLS.length, 18)
  assert.deepEqual(classifySystem1('重做', {}).calls, [{ tool: 'session.undo', args: { steps: 1, direction: 'redo' } }])
  assert.deepEqual(classifySystem1('redo', {}).calls, [{ tool: 'session.undo', args: { steps: 1, direction: 'redo' } }])

  let bones = true
  const bus = createAgentBus({
    readWorld: () => ({ viewport: { webglAvailable: true, layers: { bones } } }),
    captureSnapshot: () => ({ bones }),
    restoreSnapshot: s => { bones = s.bones },
    tools: {
      'viewport.set_layers'(args) {
        if (typeof args.bones === 'boolean') bones = args.bones
        return { summary: `bones=${bones}`, data: { bones } }
      }
    }
  })

  assert.equal((await bus.executeTool('viewport.set_layers', { bones: false }, { source: 'test' })).ok, true)
  assert.equal(bones, false)
  assert.equal(bus.getUndoDepth(), 1)
  assert.equal(bus.getRedoDepth(), 0)

  const undone = await bus.executeTool('session.undo', { steps: 1 }, { source: 'test' })
  assert.equal(undone.ok, true)
  assert.equal(bones, true)
  assert.equal(bus.getUndoDepth(), 0)
  assert.equal(bus.getRedoDepth(), 1)

  const redone = await bus.executeTool('session.undo', { steps: 1, direction: 'redo' }, { source: 'test' })
  assert.equal(redone.ok, true)
  assert.equal(bones, false)
  assert.equal(bus.getUndoDepth(), 1)
  assert.equal(bus.getRedoDepth(), 0)

  // Undoing again then executing a new mutating tool clears redoStack
  await bus.executeTool('session.undo', { steps: 1 }, { source: 'test' })
  assert.equal(bus.getRedoDepth(), 1)
  await bus.executeTool('viewport.set_layers', { bones: true }, { source: 'test' })
  assert.equal(bus.getRedoDepth(), 0)
})

test('runByokChat and runByokPlan reuse shared prompt builders and enforce safety & validation', async () => {
  const cfg = { baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: 'sk-test-secret-0002' }
  await assert.rejects(
    runByokChat({ entry: 'pocket', question: '我胸口痛喘不过气怎么办', config: cfg, fetchImpl: async () => { throw Error('should not call') } })
  )

  let chatCalled = 0
  const chatAns = await runByokChat({
    entry: 'pocket',
    question: '肺经有哪些穴位？',
    scene: 'none',
    history: [],
    config: cfg,
    fetchImpl: async (_, init) => {
      chatCalled++
      const user = JSON.parse(JSON.parse(init.body).messages[1].content)
      const first = user.passages[0]
      return Response.json({
        choices: [{ message: { content: JSON.stringify({ lines: ['这是来自图谱资料的说明。'], refs: [first.id], scene: first.scene }) } }]
      })
    }
  })
  assert.equal(chatCalled, 1)
  assert.equal(chatAns.lines.length, 1)

  const insuff = await runByokChat({
    entry: 'pocket',
    question: '肺经有哪些穴位？',
    config: cfg,
    fetchImpl: async () => Response.json({ choices: [{ message: { content: '{"insufficient":true}' } }] })
  })
  assert.deepEqual(insuff, { insufficient: true })

  const planShots = await runByokPlan({
    keys: ['organ:lungs', 'route:LU'],
    config: cfg,
    fetchImpl: async (_, init) => {
      const choices = JSON.parse(JSON.parse(init.body).messages[1].content)
      const reqShots = choices.filter(c => c.required).map(c => ({ index: c.index, seconds: 8, view: 'front', axis: 'z' }))
      return Response.json({ choices: [{ message: { content: JSON.stringify({ shots: reqShots }) } }] })
    }
  })
  assert.ok(planShots.length >= 2)
  assert.equal(planShots[0].seconds, 8)
})

test('guideStepCore, runByokGuideStep, and runByokGuideCard execute tool/pace/script/card flows cleanly', async () => {
  const cfg = { baseUrl: 'https://gateway.example/v1', model: 'deepseek-flash', apiKey: 'sk-test-secret-0003' }
  const toolCtx = {
    topic: 'wrist',
    lang: 'zh-CN',
    audience: 'visitor',
    seconds: 60,
    sources: 0,
    edges: 0,
    kinds: [],
    pending: ['search_classics', 'query_knowledge'],
    repair: 'none'
  }
  const pickedTools = await runByokGuideStep({
    context: toolCtx,
    config: cfg,
    fetchImpl: async () => Response.json({ choices: [{ message: { content: '{"tools":["search_classics"]}' } }] })
  })
  assert.deepEqual(pickedTools, { tools: ['search_classics'] })

  const paceCtx = {
    topic: 'wrist',
    lang: 'zh-CN',
    audience: 'visitor',
    seconds: 60,
    sources: 2,
    edges: 3,
    kinds: ['route', 'point', 'point', 'fork'],
    pending: [],
    repair: 'none'
  }
  const pickedPace = await runGuideStepWithModel(paceCtx, async () => ({ pace: 'P0', focus: 'contrast' }))
  assert.equal(pickedPace.focus, 'contrast')
  assert.equal(pickedPace.durations.reduce((a, b) => a + b, 0), 60)

  const cardOut = await runByokGuideCard({
    refs: ['R03'],
    config: cfg,
    fetchImpl: async () => Response.json({
      choices: [{ message: { content: '{"intro":0,"focus":0,"ask":0,"line0":0}' } }]
    })
  })
  assert.equal(cardOut.guide.lines.length, 1)
  assert.ok(cardOut.guide.speech.length > 0)

  // Persistence schema compatibility used by creator.capture_frame
  const store = memStorage()
  const pack = validatePack({
    format: 'guanluo-pack',
    api: 1,
    requires: '3.0',
    kind: 'story',
    id: 'cap-test-1',
    version: '1.0.0',
    title: '左腕采集',
    author: '观络 Agent',
    license: 'CC-BY-4.0',
    source: '依据观络内置公开三维场景采集。仅供科普，待专业复核。',
    data: { scenes: [fromStep({ kind: 'route', id: 'LU', side: 'L', seconds: 10 })] }
  })
  const rows = checkedWorks([...collection(store), { name: '左腕采集', item: pack }])
  store.setItem(worksKey, JSON.stringify(rows))
  assert.equal(collection(store).length, 1)
  assert.equal(collection(store)[0].item.id, 'cap-test-1')
})
