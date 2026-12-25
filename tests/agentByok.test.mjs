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
  runByokAgentStep
} from '../src/agentByokClient.js'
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
