// Deterministic 8-step safety, concurrency, approval, and transaction kernel.
// Pure ESM (no DOM / WebGL) for deterministic unit testing and shared use.
import { guard, notices } from './chatKnowledge.js'
import { simplifiedCommand } from './chineseScript.js'
import { ERROR_CODES, getToolSpec, validateToolArgs } from './agentSchemas.js'

const MAX_TRACE = 50
const DEFAULT_APPROVAL_TTL_MS = 60_000

let callSeq = 0
let approvalSeq = 0
function nextId(prefix, n) {
  return `${prefix}_${Date.now().toString(36)}_${n.toString(36)}`
}

function defaultSuggestedActions(code) {
  switch (code) {
    case ERROR_CODES.SAFETY_BLOCKED: return ['rephrase_educational_only']
    case ERROR_CODES.APPROVAL_REQUIRED: return ['await_user_approval', 'cancel']
    case ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY: return ['read_text_only', 'choose_verified_topic']
    case ERROR_CODES.CAMERA_TWEEN_BUSY: return ['retry_after_tween']
    case ERROR_CODES.WEBGL_UNAVAILABLE: return ['use_non_webgl_tools']
    case ERROR_CODES.STALE_STATE_VERSION: return ['refresh_world_state', 'retry']
    case ERROR_CODES.VALIDATION_FAILED: return ['fix_arguments']
    case ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER: return ['await_user_approval', 'cancel']
    default: return ['retry']
  }
}

export function createAgentKernel({
  getState,
  getStateVersion,
  bumpStateVersion,
  execute,
  captureSnapshot,
  restoreSnapshot,
  pushUndo,
  isTweenBusy = () => false,
  preCheckRisk = null,
  verifyResult = null,
  onTrace = () => {},
  onStateChange = () => {},
  onApprovalRequest = () => {},
  onApprovalResolved = () => {},
  onApprovalCompleted = () => {},
  now = () => Date.now(),
  approvalTtlMs = DEFAULT_APPROVAL_TTL_MS
}) {
  const trace = []
  const approvals = new Map()
  let traceCounter = 0

  function purgeExpired() {
    const t = now()
    for (const [id, item] of approvals) {
      if (t >= item.expiresAt) {
        approvals.delete(id)
        onApprovalResolved({ approvalId: id, status: 'expired' })
      }
    }
  }

  function appendTrace(tool, source, risk, state, ms, summary) {
    const event = {
      seq: ++traceCounter,
      tool,
      source: source || 'unknown',
      risk: risk || 'L0',
      state,
      ms: Math.max(0, Math.round(ms)),
      summary: String(summary || '').slice(0, 180)
    }
    trace.push(event)
    if (trace.length > MAX_TRACE) trace.splice(0, trace.length - MAX_TRACE)
    onTrace(event)
    return event
  }

  function fail(tool, callId, risk, code, message, started, source, extra = {}) {
    const traceState = code === ERROR_CODES.SAFETY_BLOCKED ? 'blocked'
      : code === ERROR_CODES.APPROVAL_REQUIRED ? 'approval'
      : code === ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY ? 'narrowed'
      : 'error'
    const traceEvent = appendTrace(tool, source, risk, traceState, now() - started, `${code}: ${message}`)
    return {
      ok: false,
      tool,
      callId,
      stateVersion: getStateVersion(),
      risk,
      error: {
        code,
        message,
        recoverable: code !== ERROR_CODES.SAFETY_BLOCKED && code !== ERROR_CODES.TOOL_NOT_FOUND,
        suggestedActions: extra.suggestedActions || defaultSuggestedActions(code),
        ...(extra.details ? { details: extra.details } : {})
      },
      ...(extra.approval ? { approval: extra.approval } : {}),
      traceEvent
    }
  }

  function checkSafety(spec, args) {
    for (const field of spec.freeTextFields || []) {
      const val = args[field]
      if (typeof val !== 'string') continue
      const reason = guard(val) || guard(simplifiedCommand(val))
      if (reason) {
        return {
          blocked: true,
          reason,
          message: notices[reason] || notices.safety
        }
      }
    }
    return { blocked: false }
  }

  function checkBoundaries(spec, args, state) {
    const webgl = state?.viewport?.webglAvailable !== false
    if (spec.requiresWebgl && !webgl) {
      return { code: ERROR_CODES.WEBGL_UNAVAILABLE, message: '当前环境无 WebGL，仅允许使用文字与依据工具。' }
    }
    if (spec.name === 'viewport.set_camera' && isTweenBusy()) {
      return { code: ERROR_CODES.CAMERA_TWEEN_BUSY, message: '三维镜头正在补间动画中，请稍后重试。' }
    }
    if (spec.name === 'viewport.focus_target' && args.kind === 'topic' && /^middle/i.test(args.id)) {
      return {
        code: ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY,
        message: '中焦等概念在当前版本无可靠三维锚点，仅提供文字对读，禁止在模型上定位。'
      }
    }
    if (spec.name === 'delivery.prepare_share') {
      const g = state?.guide || {}
      if (g.outcome !== 'ready' || g.shareable === false) {
        return {
          code: ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY,
          message: '当前导览未处于可分享的已核验状态（如 text_only），禁止生成分享二维码或链接。'
        }
      }
    }
    return null
  }

  async function runValidated(spec, args, { source, session, signal, callId, effectiveRisk, started, skipApprovalCheck = false, skipUndoPush = false, approvalMeta = null }) {
    // Step 4: Capability & evidence boundary gate
    const state = getState()
    const boundary = checkBoundaries(spec, args, state)
    if (boundary) {
      return fail(spec.name, callId, effectiveRisk, boundary.code, boundary.message, started, source)
    }

    // Step 5: Risk classification & L2 human approval gate
    if (effectiveRisk === 'L2' && !skipApprovalCheck) {
      purgeExpired()
      const approvalId = nextId('apr', ++approvalSeq)
      const expiresAt = now() + approvalTtlMs
      const record = {
        approvalId,
        tool: spec.name,
        args: structuredClone(args),
        source: source || 'unknown',
        summary: approvalMeta?.summary || `${spec.title}（${spec.name}）`,
        reason: approvalMeta?.reason || ERROR_CODES.APPROVAL_REQUIRED,
        diff: approvalMeta?.diff || args,
        stillValid: approvalMeta?.stillValid,
        expiresAt,
        createdAt: now()
      }
      approvals.set(approvalId, record)
      const publicApproval = {
        approvalId: record.approvalId,
        tool: record.tool,
        summary: record.summary,
        reason: record.reason,
        diff: record.diff,
        expiresAt: new Date(record.expiresAt).toISOString()
      }
      onApprovalRequest(publicApproval)
      const errCode = approvalMeta?.reason === ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER
        ? ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER
        : ERROR_CODES.APPROVAL_REQUIRED
      return fail(
        spec.name,
        callId,
        'L2',
        errCode,
        approvalMeta?.message || `${spec.title} 需在观络页面内由用户亲自点击确认。`,
        started,
        source,
        { approval: publicApproval }
      )
    }

    // Step 6: Undo snapshot capture for undoable L1 tools
    const shouldUndo = !skipUndoPush && spec.undoable && effectiveRisk !== 'L0' && typeof captureSnapshot === 'function'
    const snapshot = shouldUndo ? captureSnapshot() : null

    // Step 7: Atomic execution + optional post-verify with auto-rollback
    let result
    try {
      if (skipApprovalCheck && approvalMeta?.stillValid && !approvalMeta.stillValid()) {
        return fail(spec.name, callId, effectiveRisk, ERROR_CODES.STALE_STATE_VERSION,
          '导览已更新，请重新确认分享。 / Guide changed. Confirm the new version.', started, source)
      }
      result = await execute(spec.name, args, { source, session, signal, approved: skipApprovalCheck })
      if (verifyResult) {
        const issue = await verifyResult(spec.name, args, result)
        if (issue) throw new Error(typeof issue === 'string' ? issue : issue.message || '核验未通过')
      }
    } catch (err) {
      if (!signal?.aborted && snapshot && typeof restoreSnapshot === 'function') {
        try { restoreSnapshot(snapshot) } catch { /* keep original error */ }
      }
      return fail(
        spec.name,
        callId,
        effectiveRisk,
        err?.agentCode || ERROR_CODES.EXECUTION_FAILED,
        err?.message || '工具执行失败',
        started,
        source
      )
    }

    // Step 8: Push Undo, advance stateVersion (for mutating tools), append trace
    const mutates = result?.mutates !== false && spec.risk !== 'L0' && spec.name !== 'session.undo' && spec.name !== 'delivery.export_offline_reader'
    if (shouldUndo && mutates && snapshot && typeof pushUndo === 'function') {
      pushUndo({ tool: spec.name, summary: result?.summary || spec.title, snapshot })
    }
    if (mutates) {
      bumpStateVersion()
    }
    const traceSummary = result?.summary || spec.title
    const traceEvent = appendTrace(spec.name, source, effectiveRisk, 'ok', now() - started, traceSummary)
    if (mutates) onStateChange(getState())

    return {
      ok: true,
      tool: spec.name,
      callId,
      stateVersion: getStateVersion(),
      risk: effectiveRisk,
      data: result?.data !== undefined ? result.data : result,
      traceEvent
    }
  }

  async function executeTool(name, rawArgs = {}, ctx = {}) {
    const started = now()
    const callId = nextId('call', ++callSeq)
    const source = ctx.source || 'internal'

    // Step 1: Schema validation
    const validated = validateToolArgs(name, rawArgs)
    if (!validated.ok) {
      return fail(
        name,
        callId,
        getToolSpec(name)?.risk || 'L0',
        validated.code,
        validated.errors.join('；'),
        started,
        source,
        { details: validated.errors }
      )
    }
    const { spec, args } = validated

    // Step 2: Optimistic concurrency check
    if (args.expectedStateVersion !== undefined && args.expectedStateVersion !== getStateVersion()) {
      return fail(
        spec.name,
        callId,
        spec.risk,
        ERROR_CODES.STALE_STATE_VERSION,
        `状态版本已过期（期望 ${args.expectedStateVersion}，当前 ${getStateVersion()}），请先重读 world.get_state。`,
        started,
        source
      )
    }

    // Step 3: Deterministic safety pre-flight (0 model calls)
    const safety = checkSafety(spec, args)
    if (safety.blocked) {
      return fail(spec.name, callId, spec.risk, ERROR_CODES.SAFETY_BLOCKED, safety.message, started, source, {
        details: { reason: safety.reason }
      })
    }

    // Dynamic risk escalation (e.g. guide.revise confirm_edit -> L2)
    const cleanArgs = { ...args }
    delete cleanArgs.expectedStateVersion
    let effectiveRisk = spec.risk
    let approvalMeta = null
    if (preCheckRisk) {
      try {
        const check = await preCheckRisk(spec.name, cleanArgs, getState())
        if (check?.risk === 'L2') {
          effectiveRisk = 'L2'
          approvalMeta = check
        }
      } catch (err) {
        return fail(spec.name, callId, spec.risk, err?.agentCode || ERROR_CODES.EXECUTION_FAILED, err?.message || '预检查失败', started, source)
      }
    }

    if (ctx.interrupted?.() || ctx.signal?.aborted) {
      return fail(spec.name, callId, effectiveRisk, 'CANCELLED', '任务已取消', started, source)
    }
    return runValidated(spec, cleanArgs, {
      signal: ctx.signal,
      source,
      callId,
      effectiveRisk,
      started,
      session: ctx.session,
      skipApprovalCheck: false,
      approvalMeta
    })
  }

  // Strictly for in-page human UI click handlers. Never exposed over bridge/MCP.
  async function approve(approvalId) {
    purgeExpired()
    const record = approvals.get(approvalId)
    if (!record) {
      return {
        ok: false,
        error: { code: ERROR_CODES.VALIDATION_FAILED, message: '审批单不存在或已过期。', recoverable: false }
      }
    }
    approvals.delete(approvalId)
    onApprovalResolved({ approvalId, status: 'approved' })
    const spec = getToolSpec(record.tool)
    const started = now()
    const callId = nextId('call', ++callSeq)
    const result = await runValidated(spec, record.args, {
      source: `human_approved:${record.source}`,
      callId,
      effectiveRisk: 'L2',
      started,
      skipApprovalCheck: true,
      approvalMeta: { summary: record.summary, reason: record.reason, diff: record.diff, stillValid: record.stillValid }
    })
    onApprovalCompleted({ approvalId, tool: record.tool, result })
    return result
  }

  function reject(approvalId) {
    purgeExpired()
    const record = approvals.get(approvalId)
    if (!record) return { ok: false, error: { code: ERROR_CODES.VALIDATION_FAILED, message: '审批单不存在或已过期。' } }
    approvals.delete(approvalId)
    onApprovalResolved({ approvalId, status: 'rejected' })
    appendTrace(record.tool, `human_rejected:${record.source}`, 'L2', 'rejected', 0, `用户拒绝执行 ${record.summary}`)
    return { ok: true, approvalId, status: 'rejected' }
  }

  function listPendingApprovals() {
    purgeExpired()
    return [...approvals.values()].map(r => ({
      approvalId: r.approvalId,
      tool: r.tool,
      summary: r.summary,
      reason: r.reason,
      diff: r.diff,
      expiresAt: new Date(r.expiresAt).toISOString()
    }))
  }

  function getRecentTrace(limit = MAX_TRACE) {
    return trace.slice(-Math.max(1, Math.min(MAX_TRACE, limit)))
  }

  return {
    executeTool,
    approve,
    reject,
    listPendingApprovals,
    getRecentTrace
  }
}
