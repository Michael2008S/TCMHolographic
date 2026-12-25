import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { agentStep } from '../tools/agentStep.mjs'
import { planner } from '../tools/planner.mjs'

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
