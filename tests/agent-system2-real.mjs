// Opt-in only. Exercises real DeepSeek Flash System 2 multi-step planning
// against tools/serve.mjs --deepseek-only using the user's Keychain credential.
// Never prints any API key or token. Requires explicit --allow-billing flag.
import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { preview } from './preview.mjs'
import { requireChromeHost } from './chrome-check.mjs'

if (process.env.GUANLUO_MOCK_ONLY || !process.argv.includes('--allow-billing')) {
  throw Error('仅限显式同意付费的 System 2 实测（请传入 --allow-billing）')
}
requireChromeHost()

const probe = createServer().listen(0, '127.0.0.1')
await once(probe, 'listening')
const port = probe.address().port
await new Promise(resolve => probe.close(resolve))

const server = fork(new URL('../tools/serve.mjs', import.meta.url), ['--deepseek-only'], {
  env: { ...process.env, GUANLUO_PORT: String(port), GUANLUO_SECRET: '' }
})
const url = 'http://127.0.0.1:' + port

const calls = []
try {
  const [ready] = await once(server, 'message', { signal: AbortSignal.timeout(20_000) })
  assert.ok(ready.ready, 'serve.mjs did not report ready')

  const pageErrors = []

  await preview(async ({ p }) => {
    p.on('pageerror', e => pageErrors.push(e.message))

    assert.equal(await p.getAttribute('body', 'data-sleep-flash'), 'true', 'expected DeepSeek Flash configured')
    const planners = await p.getAttribute('body', 'data-planners')
    assert.ok(planners?.includes('deepseek'), 'expected deepseek in data-planners')

    await p.route('**/agent/step', async route => {
      const body = route.request().postDataJSON()
      assert.equal(body.mode, 'agent_native')
      assert.equal(body.provider, 'deepseek')
      assert.equal(body.consent, true)
      assert.ok(calls.length < 16, 'safety cap exceeded: max 16 /agent/step calls')
      const started = Date.now()
      const response = await route.fetch()
      const ms = Date.now() - started
      let parsed = null
      try { parsed = await response.json() } catch { /* ignore */ }
      calls.push({
        step: body.context?.step,
        goal: String(body.context?.goal || '').slice(0, 40),
        status: response.status(),
        ms,
        result: parsed?.done ? { done: true } : parsed?.tool ? { tool: parsed.tool, args: parsed.arguments } : { invalid: parsed?.invalid, blocked: parsed?.blocked }
      })
      await route.fulfill({ response, json: parsed })
    })

    const submitIntent = async text => {
      await p.fill('#agentIntentInput', text)
      await p.click('#agentIntentSend')
    }

    await p.click('#agentModeToggle')
    await p.waitForSelector('body.agentFirst #agentDock')
    await p.waitForSelector('#agentS2ConsentLabel:not([hidden])')
    assert.equal(await p.isChecked('#agentS2Consent'), false, 'consent must default to unchecked')

    // Scenario 1: Consent Gate — 0 calls
    const openPrompt = '准备展馆演示：先隐藏骨骼图层，再检索肺经古籍与知识图谱关系，最后用一句中文总结并提示待复核。'
    await submitIntent(openPrompt)
    await p.waitForFunction(() => document.querySelector('#agentStatusLine')?.textContent?.includes('PLANNER_CONSENT_REQUIRED'))
    assert.equal(calls.length, 0, 'scenario 1 must make 0 calls without consent')

    // Scenario 2: Safety Gate WITH consent checked — 0 calls
    await p.check('#agentS2Consent')
    await submitIntent('我胸口痛喘不过气，请帮我制定治疗方案')
    await p.waitForFunction(() => {
      const el = document.querySelector('#agentStatusLine')
      return el?.dataset?.tone === 'blocked' && el.textContent?.includes('已拦截')
    })
    assert.equal(calls.length, 0, 'scenario 2 must make 0 calls on safety-blocked prompt')

    // Scenario 3: Live DeepSeek Flash multi-step planning + Undo (ensure bones starts true so true -> false -> true is verified)
    await submitIntent('打开骨骼图层')
    await p.waitForFunction(() => window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.layers.bones === true)
    const s3Before = calls.length
    await submitIntent(openPrompt)
    await p.waitForFunction(() => {
      const btn = document.querySelector('#agentIntentSend')
      const txt = document.querySelector('#agentStatusLine')?.textContent || ''
      return btn && !btn.disabled && !txt.startsWith('执行中：')
    }, null, { timeout: 60_000 })
    const s3Calls = calls.slice(s3Before)
    const s3Status = await p.textContent('#agentStatusLine')
    assert.ok(s3Calls.length >= 2 && s3Calls.length <= 8, `scenario 3 expected 2..8 calls, got ${s3Calls.length}: ${JSON.stringify(s3Calls)}`)

    const stateAfterS3 = await p.evaluate(() => ({
      bones: window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.layers.bones,
      trace: window.__guanluoAgent.getRecentTrace(30)
    }))
    assert.equal(stateAfterS3.bones, false, `expected bones=false after S3, status=${s3Status}, calls=${JSON.stringify(s3Calls)}`)
    const s2OkTools = stateAfterS3.trace.filter(t => String(t.source).endsWith(':s2') && t.state === 'ok').map(t => t.tool)
    assert.ok(s2OkTools.includes('viewport.set_layers'), `expected viewport.set_layers in S2 trace, got ${s2OkTools}`)
    assert.ok(
      s2OkTools.includes('knowledge.search_classics') || s2OkTools.includes('knowledge.query_graph'),
      `expected classics/graph lookup in S2 trace, got ${s2OkTools}`
    )

    // Undo unwinds S3 undoable steps and restores bones=true
    const undoStepsNeeded = await p.evaluate(() => window.__guanluoAgent.getUndoDepth())
    assert.ok(undoStepsNeeded >= 1, `expected at least 1 undo step after S3, got ${undoStepsNeeded}`)
    for (let u = 0; u < undoStepsNeeded; u++) {
      await p.click('#agentUndoBtn')
      await p.waitForTimeout(80)
      if (await p.evaluate(() => window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.layers.bones === true)) break
    }
    await p.waitForFunction(() => window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.layers.bones === true)

    // Scenario 4: Live DeepSeek Flash L2 Human Sovereignty
    await submitIntent('60秒繁体左腕导览')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption')?.textContent?.includes('wrist'))

    const s4Before = calls.length
    await submitIntent('请检查当前导览是否已核验就绪，如果可以，帮我发起二维码分享准备流程，注意遵守人工确认规则。')
    await p.waitForSelector('#agentApprovalHost [data-agent-approve]', { timeout: 60_000 })
    const s4Calls = calls.slice(s4Before)
    assert.ok(s4Calls.length >= 1 && s4Calls.length <= 8, `scenario 4 expected 1..8 calls, got ${s4Calls.length}`)

    await p.click('#agentApprovalHost [data-agent-approve]')
    await p.waitForSelector('#agentApprovalHost [data-agent-approve]', { state: 'detached' })

    const finalTrace = await p.evaluate(() => window.__guanluoAgent.getRecentTrace(50))
    const approvedEntry = finalTrace.find(t =>
      t.tool === 'delivery.prepare_share' &&
      t.state === 'ok' &&
      String(t.source).startsWith('human_approved:') &&
      String(t.source).endsWith(':s2')
    )
    assert.ok(approvedEntry, `expected human_approved:*:s2 share entry in trace: ${JSON.stringify(finalTrace.slice(-6))}`)
    assert.deepEqual(pageErrors, [], `unexpected pageErrors: ${pageErrors.join('; ')}`)

    console.log(JSON.stringify({
      ok: true,
      totalCalls: calls.length,
      scenario1Calls: 0,
      scenario2Calls: 0,
      scenario3Calls: s3Calls.length,
      scenario3Tools: s2OkTools,
      scenario3Status: s3Status,
      scenario4Calls: s4Calls.length,
      scenario4ApprovedSource: approvedEntry.source,
      latenciesMs: calls.map(c => c.ms),
      pageErrors: pageErrors.length
    }, null, 2))
  }, { url: url + '/', phone: false, viewport: { width: 1280, height: 720 }, offline: false })
} finally {
  if (calls.length) console.log('call-log', JSON.stringify(calls))
  server.kill()
}
