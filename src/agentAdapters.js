// Browser adapter layer mapping GuanLuo's existing modules onto the 18-tool
// headless agentBus contract, plus the compact in-page L2 approval host.
import { ERROR_CODES } from './agentSchemas.js'
import { nodes, edges } from './graph.js'
import { channels } from './routes.js'
import { pointIndex } from './atlasProgress.js'
import { parseTask, preflightTask } from './guideTask.js'
import { runGuide } from './guideRunner.js'
import { evidenceIds, queryKnowledge } from './guideTools.js'
import { simplifiedCommand } from './chineseScript.js'
import { sourceEdition } from './readingEdition.js'
import { tourIntent, reviseGuide, confirmRevision, cueEvidence, cueSource } from './guidePlayback.js'
import { verifyGuide } from './guideVerify.js'
import {guideActivity,guideStep} from './guideTrace.js'
import { prepareDelivery, guideReader, deliveryPreview, importGuide } from './guideDelivery.js'
import { formatCueEvidence } from './guideUI.js'
import { otherShotSources } from './guideEvidence.js'
import { sceneBasis, feedback, review } from './reviewPanel.js'
import { createGuideClock } from './guideTiming.js'
import { describeShare } from './shareLink.js'
import { activeLanguage } from './studyLanguages.js'
import { agentCopy } from './agentLocale.js'
import { snapshotLayers } from './viewState.js'
import { hasByokConfig, runByokGuideStep } from './agentByokClient.js'
import { creatorClip } from './creatorClip.js'
import { fromStep, validatePack } from './extensionPacks.js'
import { worksKey, collection, checkedWorks } from './workArchive.js'

function agentError(code, message) {
  const err = new Error(message)
  err.agentCode = code
  return err
}

function draftOutcome(draft) {
  if (!draft) return null
  if (draft.outcome === 'text_only' || draft.shareable === false) return 'text_only'
  if (draft.outcome && draft.outcome !== 'complete') return draft.outcome
  return 'ready'
}

function isShareableDraft(draft) {
  return Boolean(draft && draft.shareable !== false && (!draft.outcome || draft.outcome === 'complete'))
}

function draftMeta(draft) {
  if (!draft) return { active: false, outcome: null, shareable: false }
  return {
    outcome: draftOutcome(draft),
    shareable: isShareableDraft(draft),
    topic: draft.task?.topic || null,
    lang: draft.task?.lang || 'zh-CN',
    seconds: draft.task?.seconds || 0,
    shotCount: draft.rows?.length || 0,
    side: draft.task?.side || null
  }
}

// Even reading the storage property can throw in privacy-restricted tabs.
function defaultWorksStorage() {
  try { return globalThis.localStorage ?? null } catch { return null }
}

export function createAgentAdapters(env) {
  const {
    getVisual,
    showcase,
    getState,
    layers,
    sync,
    go,
    dissect,
    setInk,
    getInk,
    runPlan,
    guideMaker,
    capturePublicScene,
    local,
    getDictation,
    guideModelStep = null,
    storage = defaultWorksStorage()
  } = env

  function safeGetWorksRaw() {
    if (!storage) return null
    try { return storage.getItem(worksKey) } catch { return null }
  }

  function safeRestoreWorksRaw(raw) {
    if (!storage) return
    try {
      if (raw == null) storage.removeItem(worksKey)
      else storage.setItem(worksKey, raw)
    } catch { /* ignore storage errors */ }
  }

  function cleanPackLabel(value, fallback) {
    const cleaned = String(value || '')
      .replace(/[<>&\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '')
      .trim()
      .slice(0, 50)
    return cleaned || fallback
  }

  function resolveGuideDecider(session) {
    if (!session?.current()) return null
    if (typeof guideModelStep === 'function') return guideModelStep
    const chosen = session.provider
    if (!chosen) return null
    if (chosen === 'byok') {
      return (context, signal, ms) => {
        if (!session.current()) throw Error('provider unavailable')
        const timeout = AbortSignal.timeout(Math.max(1, Math.floor(ms ?? 28000)))
        const linked = AbortSignal.any([session.signal, timeout, signal].filter(Boolean))
        return runByokGuideStep({ context, signal: linked, fetchImpl: session.guideFetch })
      }
    }
    if (local?.() && (chosen === 'deepseek' || chosen === 'ollama') && typeof fetch === 'function') {
      return async (context, signal, ms) => {
        if (!session.current()) throw Error('provider unavailable')
        const timeout = AbortSignal.timeout(Math.max(1, Math.floor(ms ?? 28000)))
        const linked = AbortSignal.any([session.signal, timeout, signal].filter(Boolean))
        const res = await session.guideFetch('/agent/step', {
          method: 'POST',
          signal: linked,
          redirect: 'error',
          headers: {
            'Content-Type': 'application/json',
            'X-Guanluo': typeof document !== 'undefined' ? (document.body.dataset.models || '') : ''
          },
          body: JSON.stringify({ consent: true, provider: chosen, context })
        })
        if (!res.ok) throw Error(res.status === 429 ? 'busy' : 'service')
        return await res.json()
      }
    }
    return null
  }

  let lastDraft = null
  let lastViewPreset = 'front'
  let wristPreview = null
  let pendingConfirmEdit = null
  const capturedFrames = []
  const localReviewNotes = []

  function currentDraft() {
    if (showcase?.active) return showcase.tour || null
    return lastDraft || null
  }

  function currentShotContext(requestedUid, requestedCueIndex) {
    const draft = currentDraft()
    if (!draft || !Array.isArray(draft.rows) || !draft.rows.length) return null
    const snap = showcase?.active ? showcase.snapshot() : { index: 0, t: 0 }
    let shotIndex = snap.index || 0
    if (requestedUid) {
      const idx = draft.rows.findIndex(r => r.uid === requestedUid)
      if (idx < 0) return null
      shotIndex = idx
    }
    shotIndex = Math.max(0, Math.min(draft.rows.length - 1, shotIndex))
    const row = draft.rows[shotIndex]
    const t = requestedCueIndex != null && Array.isArray(row.cues) && row.cues[requestedCueIndex]
      ? row.cues[requestedCueIndex][0]
      : (showcase?.active ? snap.t || 0 : 0)
    const rawEv = cueEvidence(draft, shotIndex, t)
    const src = cueSource(draft, shotIndex, t)
    const formatted = formatCueEvidence(src, row, draft.task?.lang || activeLanguage(), rawEv)
    return { draft, row, shotIndex, t, rawEv, src, formatted }
  }

  function readWorld({ includeVisibleParts = true } = {}) {
    const visual = getVisual()
    const st = getState()
    const snap = showcase?.active ? showcase.snapshot() : { steps: [], index: 0, t: 0 }
    const draft = currentDraft()
    const activeCue = currentShotContext()
    const bar = typeof document !== 'undefined' ? document.getElementById('projection') : null
    const speechState = bar?.dataset?.audioState || 'captions_only'
    const visibleParts = includeVisibleParts && Array.isArray(layers.selected)
      ? layers.selected.slice(0, 32).map(String)
      : []

    const meta = draftMeta(draft)
    const webglAvailable = Boolean(visual)
    const view = visual ? visual.view() : { eye: [0, 0, 3], target: [0, 0, 0], zoom: 1 }

    return {
      lang: activeLanguage(),
      uiMode: typeof document !== 'undefined' && document.body.classList.contains('agentFirst') ? 'agent_first' : 'classic',
      mode: showcase?.active
        ? (showcase.paused ? 'guide_paused' : 'guide_playing')
        : (draft?.outcome === 'text_only' ? 'guide_text_only' : 'atlas'),
      viewport: {
        ready: visual ? !(() => { try { return !visual.captureReady() } catch { return true } })() : false,
        webglAvailable,
        camera: view,
        side: st.side || 'L',
        viewPreset: lastViewPreset,
        activeRoute: st.routeId || null,
        activePoint: st.pointId || null,
        layers: {
          particles: !!layers.particles,
          labels: !!layers.labels,
          organs: !!layers.organs,
          bones: !!layers.bones,
          stomach: !!layers.stomach,
          xray: layers.xray?.label || (typeof layers.xray === 'string' ? layers.xray : null),
          slice: layers.slice ? { axis: layers.slice.axis, depth: layers.slice.depth } : null,
          ink: !!getInk()
        },
        visibleParts
      },
      guide: {
        active: Boolean(showcase?.active || draft),
        outcome: meta.outcome,
        shareable: meta.shareable,
        topic: meta.topic,
        side: draft?.task?.side || null,
        lang: meta.lang,
        seconds: meta.seconds,
        shotIndex: snap.index || 0,
        shotCount: showcase?.active ? (snap.steps?.length || 0) : meta.shotCount,
        shotUid: activeCue?.row?.uid || null,
        progress: Number((snap.t || 0).toFixed(4)),
        playing: Boolean(showcase?.active && !showcase.paused),
        speechState,
        activeCueEvidence: activeCue ? {
          cueIndex: activeCue.rawEv?.cueIndex ?? 0,
          hasClassic: !!activeCue.formatted?.hasCitation,
          reviewStatus: activeCue.rawEv?.reviewStatus || 'pending',
          ids: (activeCue.rawEv?.items || []).map(it => it.id).filter(Boolean)
        } : null,
        pendingConfirmEdit: pendingConfirmEdit ? {
          reason: pendingConfirmEdit.reason,
          confirmPrompt: pendingConfirmEdit.confirmPrompt,
          unsupported: pendingConfirmEdit.unsupported
        } : null,
        quiz: draft?.quiz ? {
          prompt: draft.quiz.prompt,
          choices: [...draft.quiz.choices],
          hasTarget: Boolean(draft.quiz.target)
        } : null
      },
      capabilities: {
        localService: Boolean(local?.()),
        agentBridge: Boolean(typeof document !== 'undefined' && document.body.dataset.agentBridge),
        providers: [
          'local',
          ...(typeof document !== 'undefined' && document.body.dataset.planners ? document.body.dataset.planners.split(',').filter(Boolean) : []),
          ...(hasByokConfig() ? ['byok'] : [])
        ].filter((v, i, a) => a.indexOf(v) === i),
        dictation: getDictation?.() || 'off',
        offline: typeof navigator !== 'undefined' ? !navigator.onLine : false
      },
      boundaries: {
        clinical: false,
        expertSignedOff: false,
        reviewStatus: 'pending',
        neijing3dExcluded: true
      }
    }
  }

  function captureSnapshot() {
    const visual = getVisual()
    const st = getState()
    return {
      camera: visual ? visual.view() : null,
      layers: snapshotLayers(layers),
      ink: !!getInk(),
      side: st.side,
      routeId: st.routeId,
      pointIndex: st.pointIndex,
      lastViewPreset,
      wristPreviewIndex: wristPreview?.tour === showcase?.tour ? wristPreview?.index : undefined,
      lastDraft: lastDraft ? structuredClone(lastDraft) : null,
      capturedCount: capturedFrames.length,
      worksRaw: safeGetWorksRaw(),
      guideSnap: showcase?.active ? { ...showcase.snapshot(), paused: showcase.paused, tour: showcase.tour } : null
    }
  }

  function restoreSnapshot(snap) {
    if (!snap) return
    const visual = getVisual()
    Object.assign(layers, snap.layers || {})
    if (typeof snap.ink === 'boolean') setInk(snap.ink)
    if (snap.lastViewPreset) lastViewPreset = snap.lastViewPreset
    lastDraft = snap.lastDraft ? structuredClone(snap.lastDraft) : null
    if (capturedFrames.length !== (snap.capturedCount ?? capturedFrames.length)) {
      while (capturedFrames.length > (snap.capturedCount ?? capturedFrames.length)) {
        capturedFrames.pop()
      }
      if (Object.hasOwn(snap, 'worksRaw')) safeRestoreWorksRaw(snap.worksRaw)
    }
    if (snap.guideSnap?.tour && snap.guideSnap.steps?.length && visual) {
      const d = snap.guideSnap.tour
      runPlan(
        snap.guideSnap.steps,
        false,
        true,
        {
          author: d.script ? '观络 · AI 依据式组稿' : '观络 · 编者示意',
          clock: createGuideClock(),
          complete: guideMaker?.complete,
          notes: (d.rows || []).map(r => r.citationData?.quote || ''),
          tour: d
        },
        d.task?.lang,
        snap.guideSnap.index || 0,
        snap.guideSnap.t || 0
      )
    } else if (showcase?.active && !snap.guideSnap) {
      showcase.stop()
    }
    wristPreview = showcase?.tour && Number.isInteger(snap.wristPreviewIndex)
      ? {tour:showcase.tour,index:snap.wristPreviewIndex} : null
    sync()
    if (snap.camera && visual) visual.restoreView(snap.camera)
  }

  function isTweenBusy() {
    const visual = getVisual()
    if (!visual) return false
    try { return !visual.captureReady() } catch { return false }
  }

  async function preCheckRisk(tool, args) {
    if (tool === 'delivery.prepare_share' && isShareableDraft(currentDraft())) {
      const { code, url, received, options } = prepareDelivery(currentDraft())
      const { summary, detail } = deliveryPreview(received, activeLanguage(), options[0]?.receiver)
      return {
        risk: 'L2', summary, diff: { target: args.target, detail, qr: Boolean(url) },
        // Keep the exact approved content private to this pending action.
        // A playhead change is harmless, a changed recipient experience is not.
        stillValid: () => isShareableDraft(currentDraft()) && prepareDelivery(currentDraft()).code === code
      }
    }
    if (tool !== 'guide.revise' || !args.prompt) return null
    const intent = tourIntent(args.prompt)
    if (intent?.op === 'confirm_edit') {
      pendingConfirmEdit = {
        reason: ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER,
        confirmPrompt: intent.confirmPrompt,
        unsupported: intent.unsupported,
        edit: intent.edit
      }
      return {
        risk: 'L2',
        reason: ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER,
        message: intent.issue,
        summary: `确认改稿：${intent.confirmPrompt}`,
        diff: {
          confirmPrompt: intent.confirmPrompt,
          edit: intent.edit,
          unsupported: intent.unsupported,
          preserved: intent.preserved
        }
      }
    }
    return null
  }

  function captureFrameHash() {
    const scene = capturePublicScene?.()
    if (!scene) return null
    try { return describeShare(scene)?.hash || null } catch { return null }
  }

  function recordShotView(draft, index) {
    // The planner must see the orientation of the active shot, not the
    // previous tour or the temporary wrist close-up it just replaced.
    const step = draft?.rows?.[index]?.step
    lastViewPreset = draft?.task?.wristView || step?.view || (step?.kind === 'fork' ? 'wrist' : 'front')
    wristPreview = null
  }

  function playDraft(draft, { index = 0, t = 0, paused = true } = {}) {
    const visual = getVisual()
    if (!visual || !draft?.rows?.length || draft.outcome === 'text_only') return false
    const steps = draft.rows.map(r => r.step)
    const author = draft.script ? '观络 · AI 依据式组稿' : '观络 · 编者示意'
    const notes = draft.rows.map(r => r.citationData?.quote || '')
    runPlan(
      steps,
      false,
      paused,
      { author, clock: createGuideClock(), complete: guideMaker?.complete, notes, tour: draft },
      draft.task?.lang,
      index,
      t
    )
    recordShotView(draft,index)
    return true
  }

  const tools = {
    'viewport.set_camera'(args) {
      const visual = getVisual()
      if (args.preset) {
        if (args.preset === 'wrist') visual.wrist()
        else if (args.preset === 'oblique') visual.oblique()
        else if (args.preset === 'reset') visual.reset()
        else visual.portrait(args.preset)
        lastViewPreset = args.preset
      }
      if (args.eye && args.target) {
        const current = visual.view()
        const ok = visual.restoreView({ eye: args.eye, target: args.target, zoom: args.zoom ?? current.zoom })
        if (!ok) throw agentError(ERROR_CODES.VALIDATION_FAILED, '相机参数超出允许范围。')
      } else if (args.zoom != null && !args.preset) {
        const current = visual.view()
        visual.restoreView({ ...current, zoom: args.zoom })
      }
      return {
        summary: `切换视角 ${args.preset || 'custom'}`,
        data: { viewPreset: lastViewPreset, camera: visual.view() }
      }
    },

    'viewport.focus_target'(args) {
      const side = args.side || getState().side || 'L'
      if (args.kind === 'route') {
        if (!Object.hasOwn(channels, args.id)) throw agentError(ERROR_CODES.VALIDATION_FAILED, `未知经脉: ${args.id}`)
        go(args.id, null, side, 'agent')
        return { summary: `聚焦经脉 ${args.id} (${side})`, data: { kind: 'route', id: args.id, side } }
      }
      if (args.kind === 'point') {
        const item = pointIndex.get(args.id)
        if (!item) throw agentError(ERROR_CODES.VALIDATION_FAILED, `未知穴位: ${args.id}`)
        go(item.id, item.index, side, item.name)
        return { summary: `聚焦穴位 ${args.id} (${side})`, data: { kind: 'point', id: args.id, route: item.id, side } }
      }
      if (args.kind === 'part') {
        dissect([args.id], '', side)
        return { summary: `聚焦部位 ${args.id}`, data: { kind: 'part', id: args.id, side } }
      }
      if (args.kind === 'topic') {
        if (args.id === 'wrist') {
          const tour = showcase?.active && showcase.tour
          if (tour?.task?.topic === 'wrist' && tour.task.side === side) {
            // Calling go() here would stop the projector and lose the cursor.
            showcase.pause(true)
            const {index,t} = showcase.snapshot()
            wristPreview = {tour,index}
            const visual = getVisual()
            visual.wrist()
            if (tour.task.wristView) visual.portrait(tour.task.wristView)
            lastViewPreset = 'wrist'
            return {summary:'已暂停并放大手腕，继续时回到原镜。',data:{side,index,progress:t,temporary:true}}
          }
          go('LU', null, side, 'agent')
          layers.fork = true
          layers.forkTime = 0
          sync()
          getVisual()?.wrist()
          lastViewPreset = 'wrist'
          return { summary: `聚焦腕后双线 (${side})`, data: { kind: 'topic', id: 'wrist', side } }
        }
        if (args.id === 'breath') {
          dissect(['heart', 'lungs', 'diaphragm', 'airway'], '', side)
          return { summary: '聚焦呼吸与膈肌', data: { kind: 'topic', id: 'breath', side } }
        }
        throw agentError(ERROR_CODES.VALIDATION_FAILED, `不支持的专题聚焦: ${args.id}`)
      }
      throw agentError(ERROR_CODES.VALIDATION_FAILED, `不支持的目标类型: ${args.kind}`)
    },

    'viewport.set_layers'(args) {
      for (const k of ['particles', 'labels', 'organs', 'bones', 'stomach']) {
        if (typeof args[k] === 'boolean') layers[k] = args[k]
      }
      if (typeof args.ink === 'boolean') setInk(args.ink)
      if (args.xray !== undefined) layers.xray = args.xray
      if (args.slice !== undefined) layers.slice = args.slice
      sync()
      const changed = Object.keys(args).join(', ')
      return {
        summary: `更新图层 (${changed || '无变化'})`,
        data: {
          particles: !!layers.particles,
          labels: !!layers.labels,
          organs: !!layers.organs,
          bones: !!layers.bones,
          stomach: !!layers.stomach,
          ink: !!getInk(),
          xray: layers.xray ?? null,
          slice: layers.slice ?? null
        }
      }
    },

    'spatial.query'(args) {
      const visual = getVisual()
      const res = visual.spatial({ text: args.relation, target: args.targetId, side: args.side })
      return { summary: `空间查询：${args.relation}`, data: res }
    },

    'knowledge.search_classics'(args) {
      const lang = args.lang || activeLanguage()
      const list = sourceEdition(lang)
      const needle = simplifiedCommand(args.query.trim().toLowerCase())
      let hits = list
      if (args.topic && evidenceIds[args.topic]) {
        const allow = new Set(evidenceIds[args.topic])
        hits = hits.filter(s => allow.has(s.id))
      }
      const results = hits.filter(s =>
        [s.id, s.quote, s.plain, s.ref].some(v => simplifiedCommand(String(v || '').toLowerCase()).includes(needle))
      )
      return {
        mutates: false,
        summary: `检索原典「${args.query}」命中 ${results.length} 条`,
        data: { lang, query: args.query, count: results.length, items: results }
      }
    },

    'knowledge.query_graph'(args) {
      if (args.edgeIds?.length) {
        const want = new Set(args.edgeIds)
        const list = edges.filter(e => want.has(e.id))
        return { mutates: false, summary: `查询边 ${list.length} 条`, data: { edges: list } }
      }
      if (args.nodeId) {
        const depth = args.depth || 1
        const visited = new Set([args.nodeId])
        const collected = []
        let frontier = new Set([args.nodeId])
        for (let d = 0; d < depth; d++) {
          const next = new Set()
          for (const e of edges) {
            if (frontier.has(e.from) || frontier.has(e.to)) {
              if (!collected.includes(e)) collected.push(e)
              for (const id of [e.from, e.to]) {
                if (!visited.has(id)) { visited.add(id); next.add(id) }
              }
            }
          }
          frontier = next
        }
        const matchedNodes = [...visited].map(id => nodes.get(id)).filter(Boolean)
        return { mutates: false, summary: `查询节点 ${args.nodeId} 邻域`, data: { nodes: matchedNodes, edges: collected } }
      }
      const list = queryKnowledge()
      return { mutates: false, summary: `查询默认关系 ${list.length} 条`, data: { edges: list } }
    },

    'evidence.get_active_cue'(args) {
      const ctx = currentShotContext(args.shotUid, args.cueIndex)
      if (!ctx) {
        return { mutates: false, summary: '当前无活动导览镜头', data: { active: false, items: [] } }
      }
      const lang = ctx.draft.task?.lang || activeLanguage()
      const extra = otherShotSources(ctx.row,ctx.rawEv)
      return {
        mutates: false,
        summary: `读取第 ${ctx.shotIndex + 1} 镜依据`,
        data: {
          active: true,
          shotIndex: ctx.shotIndex,
          shotUid: ctx.row.uid,
          lang,
          title: ctx.row.title,
          cues: ctx.row.cues,
          reviewStatus: ctx.rawEv?.reviewStatus || 'pending',
          evidence: ctx.formatted,
          ...(extra.length ? {shotSources:formatCueEvidence(null,ctx.row,lang,{items:extra}).items} : {})
        }
      }
    },

    async 'guide.plan'(args, ctx = {}) {
      const parsed = parseTask(args.prompt, {
        lang: args.lang || activeLanguage(),
        side: args.side,
        hash: args.topic === 'frame' ? captureFrameHash() : undefined
      })
      if (parsed.blocked) {
        throw agentError(ERROR_CODES.SAFETY_BLOCKED, parsed.issue || '请求已被安全内核拦截。')
      }
      const task = {
        ...parsed,
        ...(args.topic ? { topic: args.topic } : {}),
        ...(args.lang ? { lang: args.lang } : {}),
        ...(args.seconds != null ? { seconds: args.seconds } : {}),
        ...(args.side ? { side: args.side } : {}),
        ...(args.audience ? { audience: args.audience } : {}),
        ...(args.topic === 'frame' && !parsed.hash ? { hash: captureFrameHash() } : {})
      }
      delete task.dualSide
      const requestedMode = args.mode === 'model' ? 'model' : 'local'
      const decider = requestedMode === 'model' && task.topic !== 'middle' ? resolveGuideDecider(ctx.session) : null
      const draft = await runGuide(task, {
        signal: ctx.signal,
        report: event => ctx.report?.(guideStep(event,activeLanguage())),
        ...(decider ? { decide: decider, write: decider } : {})
      })
      ctx.signal?.throwIfAborted()
      const fallbackReason = requestedMode === 'model' && task.topic !== 'middle' && !decider ? 'no_live_provider' : null
      const outcome = draftOutcome(draft)
      const shareable = isShareableDraft(draft)
      // Retain the previous tour in the undo snapshot only. Leaving playback
      // attached would expose its quiz, citations and share code on a text task.
      if (!shareable && showcase?.active) showcase.stop()
      lastDraft = draft
      pendingConfirmEdit = wristPreview = null
      const started = shareable ? playDraft(draft, { paused: true }) : false
      return {
        summary: outcome === 'text_only'
          ? `已收窄为文字对读（${draft.task.topic}，不可分享）`
          : `已规划 ${draft.task.topic} 导览（${draft.task.lang} · ${draft.task.seconds}s · ${draft.rows.length} 镜${draft.mode === 'model' ? ' · 模型' : ''}）`,
        data: {
          outcome,
          shareable,
          mode: draft.mode,
          requestedMode,
          ...(fallbackReason ? { fallbackReason } : {}),
          ...(draft.script ? { script: draft.script } : {}),
          playingOnCanvas: started && draft.task.topic !== 'digits',
          task: draft.task,
          notice: draft.notice || null,
          shots: draft.rows.map((r, i) => ({
            index: i,
            uid: r.uid,
            key: r.key,
            title: r.title,
            seconds: r.seconds,
            cues: r.cues,
            ...(outcome === 'text_only' && r.citationData ? {
              reference:r.citationData.ref, edition:r.citationData.edition, sourceUrl:r.citationData.url
            } : {}),
            citation: r.citationData?.quote || null
          })),
          quiz: draft.quiz ? { prompt: draft.quiz.prompt, choices: draft.quiz.choices } : null,
          trace: draft.trace
        }
      }
    },

    async 'guide.revise'(args, ctx) {
      const draft = currentDraft()
      if (!draft) throw agentError(ERROR_CODES.VALIDATION_FAILED, '当前没有可改稿的导览，请先调用 guide.plan。')
      if (draft.outcome === 'text_only') {
        throw agentError(ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY, 'text_only 边界说明不支持重排或改稿为三维分镜。')
      }
      let view
      let edit = {
        ...(args.lang ? { lang: args.lang } : {}),
        ...(args.seconds != null ? { seconds: args.seconds } : {}),
        ...(args.side ? { side: args.side } : {}),
        whole: args.scope === 'whole'
      }
      if (args.prompt) {
        const intent = tourIntent(args.prompt)
        if ((intent?.whole || intent?.edit?.whole) && args.scope !== 'whole') {
          throw agentError(ERROR_CODES.VALIDATION_FAILED,'请求要改整课，请从第一镜重排。')
        }
        if (intent?.op === 'confirm_edit') {
          if (!ctx.approved) {
            throw agentError(ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER, intent.issue)
          }
          edit = { ...intent.edit, ...edit, whole: intent.edit.whole || args.scope === 'whole' }
        } else if (intent?.op === 'side' && intent.other) {
          const current=draft.task.side
          if(draft.task.topic!=='wrist'||!['L','R'].includes(current)||edit.side!==(current==='L'?'R':'L')){
            throw agentError(ERROR_CODES.VALIDATION_FAILED,'请确认当前腕侧。')
          }
        } else if (intent?.op === 'side' && intent.side === edit.side) {
          view = intent.view
          if (view) edit.view = view
        } else if (intent?.op === 'edit') {
          edit = { ...intent, ...edit }
        } else if (intent?.issue) {
          throw agentError(ERROR_CODES.VALIDATION_FAILED, intent.issue)
        }
      }
      const cursor = showcase?.active && showcase.tour === draft ? showcase.snapshot() : null
      const from = args.scope === 'whole' ? 0 : (args.fromShotIndex ?? cursor?.index ?? 0)
      const preview = await reviseGuide(draft, edit, from)
      ctx.signal?.throwIfAborted()
      const next = await confirmRevision(preview)
      ctx.signal?.throwIfAborted()
      verifyGuide(next)
      lastDraft = next
      pendingConfirmEdit = null
      const switching = draft.task.topic === 'wrist' && edit.side && !edit.seconds && !edit.lang
      const index = switching && cursor ? cursor.index : 0
      const t = switching && cursor ? cursor.t : 0
      const started = playDraft(next, { paused: true, index, t })
      // The storyboard initiates its own camera transition. Apply the requested
      // portrait to that target in the same undoable change, just like classic mode.
      if (!started || !getVisual()?.portrait) view = undefined
      if (switching && view) {
        const visual = getVisual()
        visual.portrait(view)
        const until = performance.now() + 3000
        while (!visual.captureReady()) {
          if (performance.now() >= until) throw Error('未能确认新机位。')
          await new Promise(resolve => setTimeout(resolve, 32))
          ctx.signal?.throwIfAborted()
        }
        const {eye,target} = visual.view()
        const dx = eye[0]-target[0], dz = eye[2]-target[2]
        if (getState().side !== edit.side || (view === 'rear' && dz >= 0) ||
          (view === 'front' && dz <= 0) || (view === 'side' && Math.abs(dx) < Math.abs(dz))) {
          throw Error('腕侧或机位不符，已恢复原稿。')
        }
        lastViewPreset = view
      }
      return {
        summary: switching ? `已切换腕侧 ${edit.side} · 第 ${index + 1} 镜${view ? " · " + view : ""}` : `已改稿（${next.task.lang} · ${next.task.seconds}s · ${next.rows.length} 镜）`,
        data: {
          outcome: draftOutcome(next),
          shareable: isShareableDraft(next),
          task: next.task,
          shots: next.rows.map((r, i) => ({ index: i, uid: r.uid, title: r.title, seconds: r.seconds })),
          verified: true
        }
      }
    },

    'playback.control'(args) {
      if (!showcase?.active) {
        throw agentError(ERROR_CODES.VALIDATION_FAILED, '当前没有正在播放或已载入的三维导览。')
      }
      const snap = showcase.snapshot()
      if (!['play','pause'].includes(args.action)) wristPreview = null
      switch (args.action) {
        case 'play':
          if (wristPreview && wristPreview.tour === showcase.tour && wristPreview.index === snap.index) {
            showcase.jump(snap.index, snap.t)
            recordShotView(showcase.tour,snap.index)
          }
          wristPreview = null
          showcase.pause(false)
          break
        case 'pause': showcase.pause(true); break
        case 'next': showcase.jump(Math.min(snap.steps.length - 1, snap.index + 1)); break
        case 'prev': showcase.jump(Math.max(0, snap.index - 1)); break
        case 'seek': showcase.jump(snap.index, args.progress ?? 0); break
        case 'stop': showcase.stop(); break
      }
      const after = showcase.active ? showcase.snapshot() : { index: 0, t: 0, steps: [] }
      if (showcase.tour && ['next','prev','seek'].includes(args.action)) recordShotView(showcase.tour,after.index)
      return {
        summary: `播控 ${args.action}`,
        data: {
          action: args.action,
          active: showcase.active,
          paused: showcase.paused,
          shotIndex: after.index,
          progress: after.t
        }
      }
    },

    'quiz.answer'(args) {
      const draft = currentDraft()
      const quiz = draft?.quiz
      if (!quiz) throw agentError(ERROR_CODES.VALIDATION_FAILED, '当前导览没有随堂互动题。')
      const correct = args.choiceIndex === quiz.answer
      const reviewShotIndex = quiz.target ? draft.rows.findIndex(r => r.uid === quiz.target) : -1
      if (!correct && args.autoReviewOnWrong && reviewShotIndex >= 0 && showcase?.active) {
        showcase.pause(true)
        showcase.jump(reviewShotIndex, 0)
      }
      return {
        summary: correct ? '互动题回答正确' : '互动题回答有误，可回看对应镜头',
        data: {
          correct,
          choiceIndex: args.choiceIndex,
          answer: quiz.answer,
          reviewShotIndex: reviewShotIndex >= 0 ? reviewShotIndex : null
        }
      }
    },

    'creator.capture_frame'(args) {
      const scene = capturePublicScene?.()
      if (!scene) throw agentError(ERROR_CODES.VALIDATION_FAILED, '当前场景无法采集分镜快照。')
      const st = getState()
      let hash = null
      try { hash = describeShare(scene)?.hash || null } catch { hash = null }
      const clip = hash ? creatorClip(hash) : null
      const step = clip || { kind: 'route', id: st.routeId || 'LU', side: st.side || 'L', seconds: 10 }
      const sceneEntry = fromStep(step)
      const safeLabel = cleanPackLabel(args.label, `分镜 ${capturedFrames.length + 1}`)
      const packId = `cap-${Date.now().toString(36)}-${(capturedFrames.length + 1).toString(36)}`
      const pack = validatePack({
        format: 'guanluo-pack',
        api: 1,
        requires: '3.0',
        kind: 'story',
        id: packId,
        version: '1.0.0',
        title: safeLabel,
        author: '观络 Agent',
        license: 'CC-BY-4.0',
        source: '依据观络内置公开三维场景采集。仅供科普，待专业复核。',
        data: { scenes: [sceneEntry] }
      })
      let persisted = false
      let worksCount = null
      if (storage) {
        try {
          const rows = collection(storage)
          const next = checkedWorks([...rows, { name: safeLabel, item: pack }])
          storage.setItem(worksKey, JSON.stringify(next))
          persisted = true
          worksCount = next.length
        } catch {
          persisted = false
        }
      }
      const entry = {
        id: pack.id,
        label: safeLabel,
        timestamp: new Date().toISOString(),
        sceneKey: sceneEntry.key,
        scene,
        pack
      }
      capturedFrames.push(entry)
      return {
        summary: `采集分镜「${entry.label}」${persisted ? '（已持久化）' : ''}`,
        data: { id: entry.id, label: entry.label, sceneKey: sceneEntry.key, persisted, worksCount, count: capturedFrames.length }
      }
    },

    'delivery.prepare_share'(args) {
      const draft = currentDraft()
      if (!draft || !isShareableDraft(draft)) {
        throw agentError(ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY, '当前导览未处于可分享的已核验状态，禁止生成分享二维码或链接。')
      }
      verifyGuide(draft)
      const delivery = prepareDelivery(draft)
      return {
        mutates: false,
        summary: delivery.url ? `已核验并生成 ${args.target} 分享载荷` : '已生成同版编号。公网接收页无法保证保真，已停用扫码。',
        data: {
          target: args.target,
          lang: draft.task.lang,
          verified: true,
          code: delivery.code,
          preview: deliveryPreview(delivery.received, activeLanguage(), delivery.options[0]?.receiver),
          options: delivery.options.map(option => ({...option, preview: deliveryPreview(delivery.received, activeLanguage(), option.receiver)})),
          url: delivery.url,
          offlineHint: args.includeOfflineHint !== false
            ? '离线读本不含三维模型，粘贴编号可在同版观络中还原导览。'
            : null,
          reviewStatus: 'pending'
        }
      }
    },

    async 'delivery.export_offline_reader'(args) {
      const draft = currentDraft()
      if (!draft || !isShareableDraft(draft)) {
        throw agentError(ERROR_CODES.EVIDENCE_BOUNDARY_TEXT_ONLY, '当前导览不可导出三维分享离线本，请先生成已核验导览。')
      }
      const targetLang = args.lang || draft.task.lang
      const localized = targetLang !== draft.task.lang
        ? await reviseGuide(draft, { lang: targetLang, whole: true }, 0)
        : draft
      const delivery = prepareDelivery(localized)
      const html = guideReader(delivery.code)
      return {
        mutates: false,
        summary: `已生成零脚本离线读本（${targetLang} · ${html.length} 字符）`,
        data: { lang: targetLang, code: delivery.code, bytes: html.length, html }
      }
    },

    'review.list_basis'(args) {
      const st = getState()
      const basis = sceneBasis({
        action: st.action,
        key: args.key || st.cardKey,
        route: st.routeId,
        point: st.pointIndex,
        selected: layers.selected || [],
        ink: !!getInk()
      })
      const entries = (basis.entries || []).map(e => ({
        ...e,
        reviewStatus: review && Object.hasOwn(review.status, e.id) && review.status[e.id] === 1 ? 'checked' : 'pending'
      }))
      return {
        mutates: false,
        summary: `列出审校依据 ${entries.length} 项`,
        data: { entries, sources: basis.sources || [], officialSignoffEditable: false }
      }
    },

    'review.propose_note'(args) {
      const entry = {
        key: args.key,
        comment: args.comment,
        updated: Date.now(),
        reviewStatus: 'pending'
      }
      let exported = null
      if (review && Object.hasOwn(review.status, args.key)) {
        exported = feedback(review, args.key, args.comment, entry.updated)
      }
      localReviewNotes.push(entry)
      return {
        mutates: false,
        summary: `已记录待审笔记（${args.key}，官方签核态未变更）`,
        data: { key: args.key, reviewStatus: 'pending', officialSignoffUnchanged: true, exported: !!exported, noteCount: localReviewNotes.length }
      }
    }
  }

  return { readWorld, captureSnapshot, restoreSnapshot, isTweenBusy, preCheckRisk, tools,
    resolveGuideShot(index) {
      return currentDraft()?.rows?.[index]?.uid
    },
    canCaptureGuideFrame(lang) {
      const check = preflightTask({topic:'frame', hash:captureFrameHash(), seconds:8, lang})
      return Boolean(check?.steps?.length)
    },
    readGuideActivity: lang => guideActivity(currentDraft(),lang),
    currentGuideCode() {
      const draft = currentDraft()
      return isShareableDraft(draft) ? prepareDelivery(draft).code : null
    },
    loadLocalGuide(code) {
      const draft = importGuide(code)
      verifyGuide(draft)
      lastDraft = draft
      pendingConfirmEdit = wristPreview = null
      playDraft(draft, { paused:true })
    }
  }
}

// Compact in-page human approval host for L2 actions. Only real DOM clicks
// inside the GuanLuo page can invoke bus.approve(id) / bus.reject(id).
export function mountApprovalHost(bus) {
  if (typeof document === 'undefined') return null
  let host = document.getElementById('agentApprovalHost')
  if (!host) {
    host = document.createElement('aside')
    host.id = 'agentApprovalHost'
    host.setAttribute('aria-live', 'polite')
    host.hidden = true
    host.style.cssText = 'position:fixed;right:16px;bottom:84px;z-index:10020;display:flex;flex-direction:column;gap:8px;max-width:min(360px,calc(100vw - 32px));pointer-events:auto;'
    document.body.appendChild(host)
  }

  function render() {
    const c = agentCopy(activeLanguage())
    const list = bus.listPendingApprovals()
    host.replaceChildren()
    host.hidden = !list.length
    for (const item of list) {
      const card = document.createElement('div')
      card.dataset.agentApprovalCard = item.approvalId
      card.style.cssText = 'background:#132624;color:#f4f3ec;border:1px solid #4ca694;border-radius:12px;padding:12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.35);font:13px/1.5 system-ui,-apple-system,sans-serif;'

      const badge = document.createElement('div')
      badge.textContent = c.approvalBadge(item.tool)
      badge.style.cssText = 'font-size:11px;font-weight:600;color:#8ee0cc;margin-bottom:4px;letter-spacing:.02em;'

      const summary = document.createElement('div')
      summary.textContent = item.summary
      summary.style.cssText = 'font-weight:600;margin-bottom:6px;'

      const detail = document.createElement('pre')
      detail.textContent = item.tool === 'delivery.prepare_share' && item.diff?.detail
        ? item.diff.detail + (item.diff.qr ? '' : ' · ' + c.shareLocalOnly)
        : JSON.stringify(item.diff, null, 2)
      detail.style.cssText = 'margin:0 0 10px;padding:6px 8px;background:rgba(0,0,0,.28);border-radius:6px;font:11px/1.4 ui-monospace,monospace;max-height:110px;overflow:auto;white-space:pre-wrap;word-break:break-word;color:#d6e7e3;'

      const actions = document.createElement('div')
      actions.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;'

      const rejectBtn = document.createElement('button')
      rejectBtn.type = 'button'
      rejectBtn.textContent = c.approvalReject
      rejectBtn.dataset.agentReject = item.approvalId
      rejectBtn.style.cssText = 'padding:6px 12px;border-radius:8px;border:1px solid #6b807c;background:transparent;color:#e0ece9;cursor:pointer;'
      rejectBtn.onclick = () => {
        bus.reject(item.approvalId)
        render()
      }

      const approveBtn = document.createElement('button')
      approveBtn.type = 'button'
      approveBtn.textContent = c.approvalApprove
      approveBtn.dataset.agentApprove = item.approvalId
      approveBtn.style.cssText = 'padding:6px 12px;border-radius:8px;border:none;background:#2f8f7c;color:#fff;font-weight:600;cursor:pointer;'
      approveBtn.onclick = async () => {
        approveBtn.disabled = true
        rejectBtn.disabled = true
        await bus.approve(item.approvalId)
        render()
      }

      actions.append(rejectBtn, approveBtn)
      card.append(badge, summary, detail, actions)
      host.appendChild(card)
    }
  }

  bus.subscribe(evt => {
    if (evt.type === 'approval_request' || evt.type === 'approval_resolved') render()
  })
  document.addEventListener('guanluo:language', render)
  render()
  return host
}
