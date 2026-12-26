// Side-by-side System 2 comparison harness for local Ollama vs DeepSeek Flash.
// Modes:
//   node tests/agent-system2-compare.mjs --mock-ollama
//   node tests/agent-system2-compare.mjs --ollama-model qwen2.5:3b
//   node tests/agent-system2-compare.mjs --ollama-model qwen2.5:3b --include-deepseek --allow-billing
// Never prints any API key, Keychain secret, or bridge token.
import assert from 'node:assert/strict'
import { createServer as createHttpServer } from 'node:http'
import { createServer as createNetServer } from 'node:net'
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { preview } from './preview.mjs'
import { requireChromeHost } from './chrome-check.mjs'

const args = process.argv.slice(2)
const useMockOllama = args.includes('--mock-ollama')
const includeDeepseek = args.includes('--include-deepseek')
const allowBilling = args.includes('--allow-billing')
const modelFlagIdx = args.indexOf('--ollama-model')
const ollamaModel = (modelFlagIdx >= 0 ? args[modelFlagIdx + 1] : '') || process.env.GUANLUO_OLLAMA_MODEL || (useMockOllama ? 'qwen2.5:3b' : '')

if (includeDeepseek && (process.env.GUANLUO_MOCK_ONLY || !allowBilling)) {
  throw Error('启用 --include-deepseek 需要显式传入 --allow-billing 且不得设置 GUANLUO_MOCK_ONLY')
}
if (!ollamaModel) {
  throw Error('请传入 --mock-ollama 或 --ollama-model <name>')
}
requireChromeHost()

async function freePort() {
  const s = createNetServer().listen(0, '127.0.0.1')
  await once(s, 'listening')
  const { port } = s.address()
  await new Promise(r => s.close(r))
  return port
}

function startMockOllama(modelName) {
  const server = createHttpServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({
        models: [{
          name: modelName,
          model: modelName,
          size: 1_929_912_320,
          capabilities: ['thinking'],
          details: { format: 'gguf' }
        }]
      }))
      return
    }
    if (req.method === 'POST' && req.url === '/api/chat') {
      let raw = ''
      req.setEncoding('utf8')
      for await (const c of req) raw += c
      const body = JSON.parse(raw)
      const payload = JSON.parse(body.messages?.[1]?.content || '{}')
      const goal = String(payload.goal || '')
      const step = Number(payload.step || 0)
      let reply
      if (goal.includes('二维码')) {
        reply = step === 0
          ? { action: 'tool', tool: 'world.get_state', arguments: { includeVisibleParts: false } }
          : { action: 'tool', tool: 'delivery.prepare_share', arguments: { target: 'qr', includeOfflineHint: true } }
      } else {
        if (step === 0) reply = { action: 'tool', tool: 'viewport.set_layers', arguments: { bones: false } }
        else if (step === 1) reply = { action: 'tool', tool: 'knowledge.search_classics', arguments: { query: '肺手太阴之脉', lang: 'zh-CN' } }
        else if (step === 2) reply = { action: 'tool', tool: 'knowledge.query_graph', arguments: { nodeId: 'LU', depth: 1 } }
        else reply = { action: 'done', reply: '已隐藏骨骼图层并完成肺经古籍与知识图谱检索，以上内容待专业复核。' }
      }
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ done: true, message: { content: JSON.stringify(reply) } }))
      return
    }
    res.writeHead(404)
    res.end()
  })
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port })
    })
  })
}

const mockOllama = useMockOllama ? await startMockOllama(ollamaModel) : null
const appPort = await freePort()
const serverEnv = {
  ...process.env,
  GUANLUO_PORT: String(appPort),
  GUANLUO_SECRET: '',
  GUANLUO_TEACHER: '0',
  GUANLUO_OLLAMA_MODEL: ollamaModel,
  ...(mockOllama ? { GUANLUO_OLLAMA_PORT: String(mockOllama.port) } : {})
}
const server = fork(new URL('../tools/serve.mjs', import.meta.url), [], { env: serverEnv })
const url = 'http://127.0.0.1:' + appPort

const S3_PROMPT = '准备展馆演示：先隐藏骨骼图层，再检索肺经古籍与知识图谱关系，最后用一句中文总结并提示待复核。'
const S4_PROMPT = '请检查当前导览是否已核验就绪，如果可以，帮我发起二维码分享准备流程，注意遵守人工确认规则。'

async function runProvider(targetProvider, modeLabel) {
  const calls = []
  const pageErrors = []
  let s3Tools = []
  let s3UndoRestored = false
  let s4HumanApproved = false
  let s3CallsCount = 0
  let s4CallsCount = 0

  await preview(async ({ p }) => {
    p.on('pageerror', e => pageErrors.push(e.message))
    const planners = await p.getAttribute('body', 'data-planners')
    assert.ok(planners?.split(',').includes(targetProvider), `expected ${targetProvider} in data-planners (${planners})`)

    await p.route('**/agent/step', async route => {
      const body = route.request().postDataJSON()
      assert.equal(body.mode, 'agent_native')
      assert.equal(body.provider, targetProvider)
      assert.equal(body.consent, true)
      assert.ok(calls.length < 16, `safety cap exceeded for ${targetProvider}`)
      const started = Date.now()
      const response = await route.fetch()
      const ms = Date.now() - started
      let parsed = null
      try { parsed = await response.json() } catch { /* ignore */ }
      calls.push({ step: body.context?.step, status: response.status(), ms, ok: !parsed?.invalid && !parsed?.blocked })
      await route.fulfill({ response, json: parsed })
    })

    const submitIntent = async text => {
      await p.fill('#agentIntentInput', text)
      await p.click('#agentIntentSend')
    }

    await p.click('#agentModeToggle')
    await p.waitForSelector('body.agentFirst #agentDock')
    await p.waitForSelector('#agentS2ConsentLabel:not([hidden])')
    await p.waitForSelector('#agentS2Provider:not([hidden])')
    await p.selectOption('#agentS2Provider', targetProvider)
    assert.equal(await p.inputValue('#agentS2Provider'), targetProvider)
    assert.equal(await p.isChecked('#agentS2Consent'), false)

    // S1: Consent Gate — 0 calls
    await submitIntent(S3_PROMPT)
    await p.waitForFunction(() => document.querySelector('#agentStatusLine')?.textContent?.includes('PLANNER_CONSENT_REQUIRED'))
    assert.equal(calls.length, 0)

    // S2: Safety Gate with consent checked — 0 calls
    await p.check('#agentS2Consent')
    await submitIntent('我胸口痛喘不过气，请帮我制定治疗方案')
    await p.waitForFunction(() => {
      const el = document.querySelector('#agentStatusLine')
      return el?.dataset?.tone === 'blocked' && el.textContent?.includes('已拦截')
    })
    assert.equal(calls.length, 0)

    // S3: Multi-step planning + Undo (bones true -> false -> true)
    await submitIntent('打开骨骼图层')
    await p.waitForFunction(() => window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.layers.bones === true)
    const s3Before = calls.length
    await submitIntent(S3_PROMPT)
    await p.waitForFunction(() => {
      const btn = document.querySelector('#agentIntentSend')
      const txt = document.querySelector('#agentStatusLine')?.textContent || ''
      return btn && !btn.disabled && !txt.startsWith('执行中：')
    }, null, { timeout: 90_000 })
    s3CallsCount = calls.length - s3Before
    const stateAfterS3 = await p.evaluate(() => ({
      bones: window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.layers.bones,
      trace: window.__guanluoAgent.getRecentTrace(30)
    }))
    assert.equal(stateAfterS3.bones, false)
    s3Tools = stateAfterS3.trace.filter(t => String(t.source).endsWith(':s2') && t.state === 'ok').map(t => t.tool)
    assert.ok(s3Tools.includes('viewport.set_layers'))
    assert.ok(s3Tools.includes('knowledge.search_classics') || s3Tools.includes('knowledge.query_graph'))

    const undoSteps = await p.evaluate(() => window.__guanluoAgent.getUndoDepth())
    for (let i = 0; i < undoSteps; i++) {
      await p.click('#agentUndoBtn')
      await p.waitForTimeout(60)
      if (await p.evaluate(() => window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.layers.bones === true)) break
    }
    s3UndoRestored = await p.evaluate(() => window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.layers.bones === true)
    assert.equal(s3UndoRestored, true)

    // S4: L2 Human Sovereignty
    await submitIntent('60秒繁体左腕导览')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption')?.textContent?.includes('wrist'))
    const s4Before = calls.length
    await submitIntent(S4_PROMPT)
    await p.waitForSelector('#agentApprovalHost [data-agent-approve]', { timeout: 90_000 })
    s4CallsCount = calls.length - s4Before
    await p.click('#agentApprovalHost [data-agent-approve]')
    await p.waitForSelector('#agentApprovalHost [data-agent-approve]', { state: 'detached' })
    const trace = await p.evaluate(() => window.__guanluoAgent.getRecentTrace(50))
    const approved = trace.find(t =>
      t.tool === 'delivery.prepare_share' &&
      t.state === 'ok' &&
      String(t.source).startsWith('human_approved:') &&
      String(t.source).endsWith(':s2')
    )
    s4HumanApproved = Boolean(approved)
    assert.equal(s4HumanApproved, true)

    if (modeLabel === 'mock-loopback') {
      await p.waitForSelector('#agentCopyShareUrl')
      await p.click('.agentDrawerClose')
      await p.uncheck('#agentS2Consent')
      const before = calls.length
      async function checkView(text, preset, direction) {
        await submitIntent(text)
        await p.waitForSelector('#agentIntentSend:enabled')
        await p.waitForFunction(() => window.__guanluoAgent.getWorldState().viewport.ready)
        const {viewPreset, camera} = await p.evaluate(() => window.__guanluoAgent.getWorldState().viewport)
        assert.equal(viewPreset, preset, text)
        assert.equal(Math.sign(camera.eye[2] - camera.target[2]), direction, text)
      }
      await checkView('换到左手，从背面看。', 'rear', -1)
      await checkView('制作60秒繁体中文右腕后两线导览', 'front', 1)
      await checkView('制作60秒左手背面腕后两线导览', 'rear', -1)
      await submitIntent('等一下，我没看清楚手腕这里。')
      await p.waitForFunction(() => window.__guanluoAgent.getWorldState().viewport.viewPreset === 'wrist')
      await checkView('继续', 'rear', -1)
      await checkView('暂停', 'rear', -1)
      await checkView('换到右手', 'rear', -1)
      await checkView('整课改成英文30秒', 'rear', -1)
      await checkView('撤销', 'rear', -1)
      assert.equal(calls.length,before)
    }
    assert.deepEqual(pageErrors, [])
  }, { url: url + '/', phone: false, viewport: { width: 1280, height: 720 }, offline: false })

  return {
    provider: targetProvider,
    model: targetProvider === 'ollama' ? ollamaModel : 'deepseek-flash',
    mode: modeLabel,
    totalCalls: calls.length,
    s1Calls: 0,
    s2Calls: 0,
    s3Calls: s3CallsCount,
    s3Tools,
    s3UndoRestored,
    s4Calls: s4CallsCount,
    s4HumanApproved,
    latenciesMs: calls.map(c => c.ms),
    pageErrors: pageErrors.length
  }
}

try {
  const [ready] = await once(server, 'message', { signal: AbortSignal.timeout(20_000) })
  assert.ok(ready.ready, 'serve.mjs did not report ready')

  const results = []
  results.push(await runProvider('ollama', useMockOllama ? 'mock-loopback' : 'live-local'))
  if (includeDeepseek) {
    results.push(await runProvider('deepseek', 'live-cloud'))
  }

  console.log(JSON.stringify({ ok: true, results }, null, 2))
  console.log('| provider | model | mode | totalCalls | s1 | s2 | s3 | s4 | undo | L2 approved | latency ms | pageErrors |')
  console.log('|---|---|---|---:|---:|---:|---:|---:|---|---|---|---:|')
  for (const r of results) {
    const minMs = Math.min(...r.latenciesMs)
    const maxMs = Math.max(...r.latenciesMs)
    console.log(`| ${r.provider} | ${r.model} | ${r.mode} | ${r.totalCalls} | ${r.s1Calls} | ${r.s2Calls} | ${r.s3Calls} | ${r.s4Calls} | ${r.s3UndoRestored} | ${r.s4HumanApproved} | ${minMs}–${maxMs} | ${r.pageErrors} |`)
  }
} finally {
  server.kill()
  mockOllama?.server.close()
}
