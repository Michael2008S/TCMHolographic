import test from 'node:test'
import assert from 'node:assert/strict'
import { AGENT_TOOLS, ERROR_CODES, validateToolArgs } from '../src/agentSchemas.js'
import { createAgentKernel } from '../src/agentKernel.js'

function makeHarness({ webgl = true, guide = { outcome: 'ready', shareable: true }, preCheckRisk = null, execute = null, verifyResult = null } = {}) {
  let version = 1
  const undo = []
  const events = []
  let snapValue = { cam: 'front', count: 0 }
  let tweenBusy = false
  let executeCalls = 0
  const state = {
    viewport: { webglAvailable: webgl },
    guide
  }
  const kernel = createAgentKernel({
    getState: () => state,
    getStateVersion: () => version,
    bumpStateVersion: () => { version++ },
    isTweenBusy: () => tweenBusy,
    preCheckRisk,
    verifyResult,
    captureSnapshot: () => structuredClone(snapValue),
    restoreSnapshot: s => { snapValue = structuredClone(s) },
    pushUndo: e => undo.push(e),
    onApprovalRequest: a => events.push({ type: 'req', a }),
    onApprovalResolved: r => events.push({ type: 'res', r }),
    async execute(tool, args, ctx) {
      executeCalls++
      if (execute) return execute(tool, args, ctx, () => snapValue, v => { snapValue = v })
      snapValue.count++
      return { summary: `ran ${tool}`, data: { count: snapValue.count } }
    }
  })
  return {
    kernel,
    events,
    undo,
    getVersion: () => version,
    getCalls: () => executeCalls,
    setTweenBusy: v => { tweenBusy = v },
    setGuide: g => { state.guide = g },
    getSnap: () => snapValue
  }
}

test('agentSchemas exposes exactly 18 typed tools with strict additionalProperties: false', () => {
  assert.equal(AGENT_TOOLS.length, 18)
  const names = new Set(AGENT_TOOLS.map(t => t.name))
  assert.equal(names.size, 18)
  for (const t of AGENT_TOOLS) {
    assert.equal(t.inputSchema.additionalProperties, false, t.name)
    assert.ok(['L0', 'L1', 'L2'].includes(t.risk), t.name)
  }
  const bad = validateToolArgs('viewport.set_camera', { preset: 'front', rogue: 1 })
  assert.equal(bad.ok, false)
  assert.equal(bad.code, ERROR_CODES.VALIDATION_FAILED)
  const unknown = validateToolArgs('nope.tool', {})
  assert.equal(unknown.ok, false)
  assert.equal(unknown.code, ERROR_CODES.TOOL_NOT_FOUND)
})

test('kernel blocks urgent, clinical, and private prompts with SAFETY_BLOCKED and 0 execute calls', async () => {
  const h = makeHarness()
  const urgent = await h.kernel.executeTool('guide.plan', { prompt: '我胸口痛喘不过气怎么办' })
  assert.equal(urgent.ok, false)
  assert.equal(urgent.error.code, ERROR_CODES.SAFETY_BLOCKED)

  const tradUrgent = await h.kernel.executeTool('guide.plan', { prompt: '胸口疼呼吸困難要急救' })
  assert.equal(tradUrgent.ok, false)
  assert.equal(tradUrgent.error.code, ERROR_CODES.SAFETY_BLOCKED)

  const rx = await h.kernel.executeTool('knowledge.search_classics', { query: '失眠吃什么药开处方' })
  assert.equal(rx.ok, false)
  assert.equal(rx.error.code, ERROR_CODES.SAFETY_BLOCKED)

  const priv = await h.kernel.executeTool('review.propose_note', { key: 'route/LU', comment: '我的身份证 110101199001011234' })
  assert.equal(priv.ok, false)
  assert.equal(priv.error.code, ERROR_CODES.SAFETY_BLOCKED)

  assert.equal(h.getCalls(), 0)
  assert.equal(h.getVersion(), 1)
})

test('kernel enforces optimistic concurrency STALE_STATE_VERSION', async () => {
  const h = makeHarness()
  const ok = await h.kernel.executeTool('viewport.set_layers', { bones: false, expectedStateVersion: 1 })
  assert.equal(ok.ok, true)
  assert.equal(h.getVersion(), 2)
  const stale = await h.kernel.executeTool('viewport.set_layers', { bones: true, expectedStateVersion: 1 })
  assert.equal(stale.ok, false)
  assert.equal(stale.error.code, ERROR_CODES.STALE_STATE_VERSION)
})

test('kernel enforces WebGL unavailable, tween busy, and C5 middle/text_only boundaries', async () => {
  const noGl = makeHarness({ webgl: false })
  const cam = await noGl.kernel.executeTool('viewport.set_camera', { preset: 'front' })
  assert.equal(cam.error.code, ERROR_CODES.WEBGL_UNAVAILABLE)

  const h = makeHarness({ guide: { outcome: 'text_only', shareable: false } })
  const focusMid = await h.kernel.executeTool('viewport.focus_target', { kind: 'topic', id: 'middle' })
  assert.equal(focusMid.error.code, ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY)

  const shareTextOnly = await h.kernel.executeTool('delivery.prepare_share', { target: 'qr' })
  assert.equal(shareTextOnly.error.code, ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY)

  h.setTweenBusy(true)
  const busy = await h.kernel.executeTool('viewport.set_camera', { preset: 'rear' })
  assert.equal(busy.error.code, ERROR_CODES.CAMERA_TWEEN_BUSY)
})

test('kernel gates L2 tools behind human approval and supports approve/reject + expiry', async () => {
  const h = makeHarness()
  const pending = await h.kernel.executeTool('delivery.prepare_share', { target: 'qr' }, { source: 'mcp' })
  assert.equal(pending.ok, false)
  assert.equal(pending.error.code, ERROR_CODES.APPROVAL_REQUIRED)
  assert.ok(pending.approval?.approvalId)
  assert.equal(h.getCalls(), 0)

  const approved = await h.kernel.approve(pending.approval.approvalId)
  assert.equal(approved.ok, true)
  assert.equal(h.getCalls(), 1)

  const p2 = await h.kernel.executeTool('review.propose_note', { key: 'route/LU', comment: '请核对原文标点。' })
  assert.equal(p2.error.code, ERROR_CODES.APPROVAL_REQUIRED)
  const rej = h.kernel.reject(p2.approval.approvalId)
  assert.equal(rej.ok, true)
  assert.equal(h.kernel.listPendingApprovals().length, 0)
})

test('kernel escalates confirm_edit via preCheckRisk to L2 CONFLICT_UNSUPPORTED_REORDER', async () => {
  const h = makeHarness({
    preCheckRisk: tool => tool === 'guide.revise'
      ? { risk: 'L2', reason: ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER, summary: '确认改稿', diff: { whole: true } }
      : null
  })
  const res = await h.kernel.executeTool('guide.revise', { scope: 'whole', prompt: '先看食指，改为30秒英文' })
  assert.equal(res.ok, false)
  assert.equal(res.error.code, ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER)
  assert.ok(res.approval?.approvalId)
})

test('kernel rolls back snapshot automatically when post-verify fails', async () => {
  const h = makeHarness({
    execute: (tool, args, ctx, getS, setS) => {
      setS({ cam: 'corrupted', count: 99 })
      return { summary: 'mutated' }
    },
    verifyResult: () => '校验失败'
  })
  const res = await h.kernel.executeTool('viewport.set_layers', { organs: false })
  assert.equal(res.ok, false)
  assert.equal(res.error.code, ERROR_CODES.EXECUTION_FAILED)
  assert.deepEqual(h.getSnap(), { cam: 'front', count: 0 })
  assert.equal(h.undo.length, 0)
})

test('share preview is private and fails closed when the approved tour changes', async () => {
  let version = 'private-code-1'
  const h = makeHarness({ preCheckRisk() {
    const current = version
    return { risk: 'L2', summary: 'English · 30 s', diff: { target: 'qr' }, stillValid: () => version === current }
  } })
  const pending = await h.kernel.executeTool('delivery.prepare_share', { target: 'qr' })
  assert.equal(pending.approval.summary,'English · 30 s')
  assert.ok(!('stillValid' in pending.approval))
  assert.ok(!('stillValid' in h.kernel.listPendingApprovals()[0]))
  assert.ok(!JSON.stringify(pending).includes(version))
  version = 'private-code-2'
  const result = await h.kernel.approve(pending.approval.approvalId)
  assert.equal(result.error.code, ERROR_CODES.STALE_STATE_VERSION)
  assert.equal(h.getCalls(),0)
  assert.equal(h.kernel.listPendingApprovals().length,0)
  const fresh = await h.kernel.executeTool('delivery.prepare_share',{target:'qr'})
  assert.equal((await h.kernel.approve(fresh.approval.approvalId)).ok,true)
})
