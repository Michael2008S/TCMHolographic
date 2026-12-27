// Unified Agent-Native WorldState & 18-tool bus with bounded 30-step Undo/Redo.
// Pure ESM accepting injected adapters so it runs identically in Node tests and browser.
import { BOUNDARIES_POLICY, WORLD_SCHEMA_VERSION, ERROR_CODES } from './agentSchemas.js'
import { createAgentKernel } from './agentKernel.js'

const MAX_UNDO = 30

export function createAgentBus(adapters = {}, options = {}) {
  let stateVersion = 1
  const undoStack = []
  const redoStack = []
  const listeners = new Set()

  function emit(event) {
    for (const fn of listeners) {
      try { fn(event) } catch { /* listener errors must not break bus */ }
    }
  }

  function getWorldState({ includeVisibleParts = true } = {}) {
    const raw = typeof adapters.readWorld === 'function' ? adapters.readWorld({ includeVisibleParts }) : {}
    const viewport = {
      ready: false,
      webglAvailable: false,
      camera: { eye: [0, 0, 3], target: [0, 0, 0], zoom: 1 },
      side: 'L',
      viewPreset: 'front',
      activeRoute: null,
      activePoint: null,
      layers: {
        particles: false,
        labels: true,
        organs: true,
        bones: true,
        stomach: false,
        xray: null,
        slice: null,
        ink: false
      },
      ...(raw.viewport || {})
    }
    if (!includeVisibleParts) {
      delete viewport.visibleParts
    } else if (Array.isArray(viewport.visibleParts)) {
      viewport.visibleParts = viewport.visibleParts.slice(0, 32)
    } else {
      viewport.visibleParts = []
    }

    const guide = {
      active: false,
      outcome: null,
      shareable: false,
      topic: null,
      lang: raw.lang || 'zh-CN',
      seconds: 0,
      shotIndex: 0,
      shotCount: 0,
      shotUid: null,
      progress: 0,
      playing: false,
      speechState: 'captions_only',
      activeCueEvidence: null,
      pendingConfirmEdit: null,
      ...(raw.guide || {})
    }

    const capabilities = {
      localService: false,
      agentBridge: false,
      providers: ['local'],
      dictation: 'off',
      offline: false,
      ...(raw.capabilities || {})
    }

    const boundaries = {
      clinical: false,
      expertSignedOff: false,
      reviewStatus: 'pending',
      neijing3dExcluded: true,
      ...(raw.boundaries || {})
    }

    return {
      schemaVersion: WORLD_SCHEMA_VERSION,
      stateVersion,
      timestamp: new Date(options.now ? options.now() : Date.now()).toISOString(),
      lang: raw.lang || 'zh-CN',
      mode: raw.mode || (guide.active ? (guide.playing ? 'guide_playing' : 'guide_paused') : 'atlas'),
      uiMode: raw.uiMode || 'classic',
      viewport,
      guide,
      capabilities,
      pendingApprovals: kernel.listPendingApprovals(),
      undoDepth: undoStack.length,
      redoDepth: redoStack.length,
      boundaries
    }
  }

  function pushUndo(entry) {
    undoStack.push(entry)
    if (undoStack.length > MAX_UNDO) undoStack.splice(0, undoStack.length - MAX_UNDO)
    redoStack.length = 0
  }

  function performUndo(steps = 1) {
    if (!undoStack.length) {
      const err = new Error('撤销栈为空，当前没有可回退的操作。')
      err.agentCode = ERROR_CODES.VALIDATION_FAILED
      throw err
    }
    const count = Math.min(Math.max(1, steps), undoStack.length)
    let undone = 0
    const tools = []
    for (let i = 0; i < count; i++) {
      const entry = undoStack.pop()
      if (!entry) break
      const current = typeof adapters.captureSnapshot === 'function' ? adapters.captureSnapshot() : null
      if (typeof adapters.restoreSnapshot === 'function') {
        adapters.restoreSnapshot(entry.snapshot)
      }
      if (current) redoStack.push({ tool: entry.tool, summary: entry.summary, snapshot: current })
      tools.push(entry.tool)
      undone++
    }
    stateVersion++
    const summary = `已撤销 ${undone} 步（${tools.join(' → ')}）`
    const state = getWorldState()
    emit({ type: 'state_changed', stateVersion, state })
    return {
      mutates: false,
      summary,
      data: { undone, tools, undoDepth: undoStack.length, redoDepth: redoStack.length, stateVersion }
    }
  }

  function performRedo(steps = 1) {
    if (!redoStack.length) {
      const err = new Error('重做栈为空，当前没有可重做的操作。')
      err.agentCode = ERROR_CODES.VALIDATION_FAILED
      throw err
    }
    const count = Math.min(Math.max(1, steps), redoStack.length)
    let redone = 0
    const tools = []
    for (let i = 0; i < count; i++) {
      const entry = redoStack.pop()
      if (!entry) break
      const current = typeof adapters.captureSnapshot === 'function' ? adapters.captureSnapshot() : null
      if (typeof adapters.restoreSnapshot === 'function') {
        adapters.restoreSnapshot(entry.snapshot)
      }
      if (current) {
        undoStack.push({ tool: entry.tool, summary: entry.summary, snapshot: current })
        if (undoStack.length > MAX_UNDO) undoStack.splice(0, undoStack.length - MAX_UNDO)
      }
      tools.push(entry.tool)
      redone++
    }
    stateVersion++
    const summary = `已重做 ${redone} 步（${tools.join(' → ')}）`
    const state = getWorldState()
    emit({ type: 'state_changed', stateVersion, state })
    return {
      mutates: false,
      summary,
      data: { redone, tools, undoDepth: undoStack.length, redoDepth: redoStack.length, stateVersion }
    }
  }

  const kernel = createAgentKernel({
    getState: () => getWorldState(),
    getStateVersion: () => stateVersion,
    bumpStateVersion: () => { stateVersion++ },
    captureSnapshot: () => (typeof adapters.captureSnapshot === 'function' ? adapters.captureSnapshot() : null),
    restoreSnapshot: snap => { if (typeof adapters.restoreSnapshot === 'function') adapters.restoreSnapshot(snap) },
    pushUndo,
    isTweenBusy: () => (typeof adapters.isTweenBusy === 'function' ? !!adapters.isTweenBusy() : false),
    preCheckRisk: adapters.preCheckRisk,
    verifyResult: adapters.verifyResult,
    now: options.now,
    approvalTtlMs: options.approvalTtlMs,
    onTrace: event => emit({ type: 'trace', event }),
    onStateChange: state => emit({ type: 'state_changed', stateVersion, state }),
    onApprovalRequest: approval => emit({ type: 'approval_request', approval }),
    onApprovalResolved: info => emit({ type: 'approval_resolved', ...info }),
    onApprovalCompleted: info => emit({ type: 'approval_completed', ...info }),
    async execute(tool, args, ctx) {
      if (tool === 'world.get_state') {
        return {
          mutates: false,
          summary: `读取状态 v${stateVersion}`,
          data: getWorldState({ includeVisibleParts: args.includeVisibleParts !== false })
        }
      }
      if (tool === 'session.undo') {
        return args.direction === 'redo' ? performRedo(args.steps ?? 1) : performUndo(args.steps ?? 1)
      }
      const handler = adapters.tools?.[tool]
      if (typeof handler !== 'function') {
        const err = new Error(`工具适配器未实现: ${tool}`)
        err.agentCode = ERROR_CODES.TOOL_NOT_FOUND
        throw err
      }
      if (tool === 'guide.plan') {
        const report = step => {
          if (step && !ctx.signal?.aborted) emit({ type:'guide_progress', step })
        }
        return handler(args, { ...ctx, report })
      }
      return handler(args, ctx)
    }
  })

  function subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }

  function markExternalChange(reason = 'ui') {
    stateVersion++
    emit({ type: 'state_changed', stateVersion, reason, state: getWorldState() })
    return stateVersion
  }

  return {
    getWorldState,
    getStateVersion: () => stateVersion,
    executeTool: kernel.executeTool,
    approve: kernel.approve,
    reject: kernel.reject,
    listPendingApprovals: kernel.listPendingApprovals,
    getRecentTrace: kernel.getRecentTrace,
    // In-page inspector only. Not part of the world or the MCP interface.
    resolveGuideShot: index => adapters.resolveGuideShot?.(index),
    canCaptureGuideFrame: lang => adapters.canCaptureGuideFrame?.(lang),
    readGuideActivity: lang => adapters.readGuideActivity?.(lang),
    currentGuideCode: () => adapters.currentGuideCode?.(),
    openLocalGuide(code) {
      const snapshot = adapters.captureSnapshot()
      try { adapters.loadLocalGuide(code) }
      catch(error) { adapters.restoreSnapshot(snapshot); throw error }
      pushUndo({tool:'guide.plan',summary:'恢复本机导览',snapshot})
      markExternalChange('open_local_guide')
    },
    getPolicy: () => BOUNDARIES_POLICY,
    subscribe,
    markExternalChange,
    getUndoDepth: () => undoStack.length,
    getRedoDepth: () => redoStack.length
  }
}
