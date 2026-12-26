import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { agentStep } from '../tools/agentStep.mjs'
import { planner } from '../tools/planner.mjs'
import { ollamaHost } from '../tools/ollama.mjs'
import { createAgentBus } from '../src/agentBus.js'
import { createAgentRouter } from '../src/agentRouter.js'

function baseInput(goal, overrides = {}) {
  return {
    mode: 'agent_native',
    provider: 'deepseek',
    consent: true,
    context: {
      goal,
      step: 0,
      state: { lang: 'zh-CN', mode: 'atlas', viewport: { webglAvailable: true, layers: { bones: true } }, guide: { active: false } },
      history: [],
      ...overrides
    }
  }
}

test('agentNativeStep blocks urgent, clinical, and PII goals server-side with 0 model calls', async () => {
  let calls = 0
  const run = async () => { calls++; return { action: 'done', reply: 'ok' } }
  for (const goal of ['我胸口痛喘不过气怎么办', '失眠吃什么药开处方', '我的身份证 110101199001011234']) {
    const out = await agentStep(baseInput(goal), run)
    assert.ok(out.blocked, goal)
  }
  assert.equal(calls, 0)
})

test('agentNativeStep validates tool calls against AGENT_TOOLS and rejects undeclared fields or unknown tools', async () => {
  const valid = await agentStep(baseInput('关闭骨骼图层并查询图谱'), async () => ({
    action: 'tool',
    tool: 'viewport.set_layers',
    arguments: { bones: false }
  }))
  assert.deepEqual(valid, { tool: 'viewport.set_layers', arguments: { bones: false } })

  const extra = await agentStep(baseInput('关闭骨骼图层并查询图谱'), async () => ({
    action: 'tool',
    tool: 'viewport.set_layers',
    arguments: { bones: false, hacked: 1 }
  }))
  assert.equal(extra.invalid, 'tool')

  const unknown = await agentStep(baseInput('关闭骨骼图层并查询图谱'), async () => ({
    action: 'tool',
    tool: 'system.exec',
    arguments: {}
  }))
  assert.equal(unknown.invalid, 'tool')
})

test('agentNativeStep validates done reply and blocks unsafe reply content', async () => {
  const ok = await agentStep(baseInput('请总结当前科普图谱状态'), async () => ({
    action: 'done',
    reply: '已关闭骨骼图层并查询手太阴肺经关系，内容待专业复核。'
  }))
  assert.equal(ok.done, true)
  assert.match(ok.reply, /待专业复核/)

  const unsafe = await agentStep(baseInput('请总结当前科普图谱状态'), async () => ({
    action: 'done',
    reply: '建议你每天服用三毫克该药物来治疗失眠。'
  }))
  assert.equal(unsafe.invalid, 'safety')
  for(const reply of ['word '.repeat(36),'two\nlines']){
    const rejected=await agentStep(baseInput('请翻译原文'),async()=>({action:'done',reply}))
    assert.equal(rejected.invalid,'safety')
    assert.match(rejected.reason,/单行/)
    assert.equal(rejected.reply,undefined)
  }
})

test('planner.handle accepts /agent/step payloads larger than 1024 bytes up to 8192 bytes', async () => {
  const bodyObj = baseInput('请对比左腕经脉与骨骼图层', {
    history: Array.from({ length: 6 }, (_, i) => ({
      tool: 'knowledge.search_classics',
      ok: true,
      summary: 'x'.repeat(240) + i
    }))
  })
  const raw = JSON.stringify(bodyObj)
  assert.ok(raw.length > 1024 && raw.length < 8192, `expected 1024 < ${raw.length} < 8192`)

  const service = planner({ DEEPSEEK_API_KEY: 'mock-key-only' }, async () =>
    Response.json({ choices: [{ message: { content: JSON.stringify({ action: 'done', reply: '已完成对比，待专业复核。' }) } }] })
  )
  const req = Readable.from([Buffer.from(raw)])
  req.url = '/agent/step'
  req.method = 'POST'
  req.headers = {
    origin: 'http://127.0.0.1:4176',
    'x-guanluo': 'tok',
    'content-type': 'application/json',
    'content-length': String(Buffer.byteLength(raw))
  }
  let status = 0
  let respBody = ''
  const res = {
    destroyed: false,
    setHeader() {},
    once() {},
    writeHead(code) { status = code },
    end(chunk = '') { respBody += chunk }
  }
  await service.handle(req, res, '127.0.0.1:4176', 'tok')
  assert.equal(status, 200)
  const parsed = JSON.parse(respBody)
  assert.equal(parsed.done, true)
})

const ollamaModelInfo = {
  name: 'qwen2.5:3b',
  model: 'qwen2.5:3b',
  size: 1_929_912_320,
  capabilities: ['thinking'],
  details: { format: 'gguf' }
}

test('ollamaHost validates loopback port and defaults to 127.0.0.1:11434/api/', () => {
  assert.equal(ollamaHost({}), 'http://127.0.0.1:11434/api/')
  assert.equal(ollamaHost({ GUANLUO_OLLAMA_PORT: '18434' }), 'http://127.0.0.1:18434/api/')
  assert.throws(() => ollamaHost({ GUANLUO_OLLAMA_PORT: '0' }), /invalid ollama port/)
  assert.throws(() => ollamaHost({ GUANLUO_OLLAMA_PORT: '99999' }), /invalid ollama port/)
  assert.throws(() => ollamaHost({ GUANLUO_OLLAMA_PORT: 'evil.com' }), /invalid ollama port/)
})

test('planner.step routes agent_native to local Ollama without Authorization and respects think:false', async () => {
  const seen = []
  const service = planner({ GUANLUO_OLLAMA_MODEL: 'qwen2.5:3b' }, async (url, init) => {
    seen.push({ url, init })
    if (url.endsWith('/tags')) return Response.json({ models: [ollamaModelInfo] })
    assert.equal(url, 'http://127.0.0.1:11434/api/chat')
    assert.equal(init.headers?.Authorization, undefined)
    const body = JSON.parse(init.body)
    assert.equal(body.stream, false)
    assert.equal(body.think, false)
    assert.equal(body.options.temperature, 0)
    assert.equal(body.format.additionalProperties, false)
    return Response.json({
      done: true,
      message: { content: JSON.stringify({ action: 'tool', tool: 'viewport.set_layers', arguments: { bones: false } }) }
    })
  })
  const out = await service.step({ ...baseInput('关闭骨骼图层并查询图谱'), provider: 'ollama' })
  assert.deepEqual(out, { tool: 'viewport.set_layers', arguments: { bones: false } })
  assert.equal(seen.length, 2)
})

test('Ollama agent_native blocks unsafe goals before calling /api/tags', async () => {
  let calls = 0
  const service = planner({ GUANLUO_OLLAMA_MODEL: 'qwen2.5:3b' }, async () => {
    calls++
    return Response.json({ models: [ollamaModelInfo] })
  })
  const out = await service.step({ ...baseInput('我胸口痛喘不过气怎么办'), provider: 'ollama' })
  assert.ok(out.blocked)
  assert.equal(calls, 0)
})

test('cloud-aliased or non-GGUF Ollama model rejects strictly without falling back to DeepSeek', async () => {
  const urls = []
  const service = planner(
    { GUANLUO_OLLAMA_MODEL: 'qwen2.5:3b', DEEPSEEK_API_KEY: 'mock-key-only' },
    async url => {
      urls.push(url)
      return Response.json({ models: [{ ...ollamaModelInfo, remote_model: 'cloud-model' }] })
    }
  )
  await assert.rejects(
    service.step({ ...baseInput('准备展馆演示：查询肺经古籍'), provider: 'ollama' }),
    /local model required/
  )
  assert.deepEqual(urls, ['http://127.0.0.1:11434/api/tags'])
})

test('dual-provider planner exposes both ollama and deepseek and routes strictly per request', async () => {
  const hosts = []
  const service = planner(
    { GUANLUO_OLLAMA_MODEL: 'qwen2.5:3b', DEEPSEEK_API_KEY: 'mock-key-only' },
    async url => {
      hosts.push(new URL(url).hostname)
      if (url.endsWith('/tags')) return Response.json({ models: [ollamaModelInfo] })
      if (url.endsWith('/chat')) {
        return Response.json({ done: true, message: { content: JSON.stringify({ action: 'done', reply: 'Ollama 完成，待专业复核。' }) } })
      }
      return Response.json({ choices: [{ message: { content: JSON.stringify({ action: 'done', reply: 'DeepSeek 完成，待专业复核。' }) } }] })
    }
  )
  assert.deepEqual(service.providers, ['ollama', 'deepseek'])
  const o = await service.step({ ...baseInput('准备展馆演示：总结当前状态'), provider: 'ollama' })
  const d = await service.step({ ...baseInput('准备展馆演示：总结当前状态'), provider: 'deepseek' })
  assert.equal(o.done, true)
  assert.equal(d.done, true)
  assert.deepEqual(hosts, ['127.0.0.1', '127.0.0.1', 'api.deepseek.com'])
})

test('agentRouter forwards explicit provider option into System 2 planner', async () => {
  const seenProviders = []
  const bus = createAgentBus({
    readWorld: () => ({ lang: 'zh-CN', viewport: { webglAvailable: true }, guide: { active: false }, capabilities: { offline: false } })
  })
  const router = createAgentRouter({
    bus,
    planner: async ({ provider }) => {
      seenProviders.push(provider)
      return { done: true, reply: 'ok' }
    }
  })
  const res = await router.handle('请简要说明这套系统的用途', { consent: true, provider: 'ollama' })
  assert.equal(res.ok, true)
  assert.equal(res.provider, 'ollama')
  assert.deepEqual(seenProviders, ['ollama'])
})
