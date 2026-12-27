// Bounded multi-turn context memory & deterministic offline coreference resolver.
// Never stores safety-blocked or PII inputs. Pure ESM with zero DOM deps.
import { simplifiedCommand } from './chineseScript.js'

function oppositeSide(side) {
  return side === 'R' ? 'L' : 'R'
}

export function createAgentMemory({ maxTurns = 20, now = () => Date.now() } = {}) {
  const turns = []
  let lastTarget = null       // { kind, id, side }
  let lastLayerChange = null  // { key, value }
  let lastGuide = null        // { topic, side, lang, seconds }
  const evidenceRefs = []     // bounded sanitized evidence items collected this session

  function pushEvidence(entry) {
    if (!entry) return
    const sig = `${entry.id || ''}|${entry.quote || ''}|${entry.ref || ''}`
    if (evidenceRefs.some(e => `${e.id || ''}|${e.quote || ''}|${e.ref || ''}` === sig)) return
    evidenceRefs.push(entry)
    if (evidenceRefs.length > 40) evidenceRefs.splice(0, evidenceRefs.length - 40)
  }

  function record({ input, tier, results = [], ok = false }) {
    const cleanInput = typeof input === 'string' ? input.trim().slice(0, 160) : ''
    turns.push({
      ts: now(),
      tier: tier || 'system1',
      ok: Boolean(ok),
      input: cleanInput,
      tools: results.map(r => r?.tool).filter(Boolean)
    })
    if (turns.length > maxTurns) turns.splice(0, turns.length - maxTurns)

    for (const r of results) {
      if (!r?.ok) continue
      if (r.tool === 'viewport.focus_target' && r.data?.id) {
        lastTarget = {
          kind: r.data.kind || 'route',
          id: r.data.id,
          side: r.data.side || lastTarget?.side || 'L'
        }
      } else if (r.tool === 'viewport.set_layers' && r.data && typeof r.data === 'object') {
        const argKeys = Object.keys(r.data).filter(k => typeof r.data[k] === 'boolean')
        if (argKeys.length === 1) {
          lastLayerChange = { key: argKeys[0], value: r.data[argKeys[0]] }
        } else if (r.args && typeof r.args === 'object') {
          const changed = Object.keys(r.args).filter(k => typeof r.args[k] === 'boolean')
          if (changed.length) lastLayerChange = { key: changed[0], value: r.args[changed[0]] }
        }
      } else if (r.tool === 'guide.plan' || r.tool === 'guide.revise') {
        const t = r.data?.task
        if (t) {
          lastGuide = {
            topic: t.topic || null,
            side: t.side || lastGuide?.side || 'L',
            lang: t.lang || 'zh-CN',
            seconds: t.seconds || 0
          }
          if (t.topic === 'wrist') {
            lastTarget = { kind: 'topic', id: 'wrist', side: lastGuide.side }
          }
        }
        if (r.data?.outcome === 'text_only' && r.data?.shots?.[0]) {
          pushEvidence({
            id: r.data.shots[0].uid || 'text_only',
            quote: r.data.shots[0].citation || '',
            ref: r.data.shots[0].title || 'text_only',
            reviewStatus: 'pending'
          })
        }
      } else if (r.tool === 'evidence.get_active_cue' && r.data?.evidence?.items) {
        for (const it of r.data.evidence.items) {
          pushEvidence({
            id: it.id || '',
            quote: it.quote || '',
            ref: it.ref || '',
            url: it.url || '',
            reviewStatus: it.reviewStatus || r.data.reviewStatus || 'pending'
          })
        }
      } else if (r.tool === 'knowledge.search_classics' && Array.isArray(r.data?.items)) {
        for (const it of r.data.items.slice(0, 6)) {
          pushEvidence({
            id: it.id || '',
            quote: it.quote || '',
            ref: it.ref || '',
            url: it.url || '',
            reviewStatus: 'pending'
          })
        }
      } else if (r.tool === 'review.list_basis' && Array.isArray(r.data?.entries)) {
        for (const e of r.data.entries.slice(0, 8)) {
          pushEvidence({
            id: e.id || '',
            quote: '',
            ref: e.name || e.id || '',
            reviewStatus: e.reviewStatus || 'pending'
          })
        }
      }
    }
  }

  function recordLayerChange(key, value) {
    if (typeof key === 'string' && typeof value === 'boolean') {
      lastLayerChange = { key, value }
    }
  }

  function resolveReference(rawInput, state = {}) {
    if (typeof rawInput !== 'string') return null
    const raw = rawInput.normalize('NFKC').trim()
    const simple = simplifiedCommand(raw)
    const q = simple.replace(/[。,，、！？?!；;\s]/g, '')
    const en = raw.toLowerCase().replace(/[.!?,;:]+$/g, '').replace(/\s+/g, ' ').trim()

    // 1. Explicit compliance audit export request
    if (
      /^(?:导出|生成|下载)?(?:本次|当前|刚才|上一步的?)?(?:合规)?(?:审计|轨迹)(?:报告|记录|日志|json|md|markdown)?$/i.test(q) ||
      /把?(?:上一步|刚才|这次|本次)的?(?:依据|轨迹|记录)(?:导出|生成)(?:成|为)?(?:审计|合规)?(?:报告|记录|日志|json|md)?/i.test(q) ||
      /^(?:export|download)\s+(?:the\s+)?(?:compliance\s+)?audit(?:\s+(?:report|log|json|md|markdown))?$/i.test(en)
    ) {
      return {
        routed: 'ui_action',
        action: 'export_audit',
        format: /\bjson\b/i.test(raw) ? 'json' : 'markdown'
      }
    }

    // 2. Side switch on previous referent ("刚才那条经脉换到右侧", "换到另一侧", "switch it to the right side")
    const zhSideRef = /^(?:刚才那[条个幅]?|上一个?|它|这条(?:经脉?)?|这个)?(?:经脉?|穴位?|部位)?(?:换到|切到|切换到|转到|改成|改到|看)(左|右)(?:侧|边|手|腕)?$|^(?:换到|切到|切换到|转到|看)(?:另一侧|对侧|另一边|另一只手)$/.exec(q)
    const enSideRef = /^(?:switch|change|move|turn)\s+(?:it|that|this)\s+to\s+(?:the\s+)?(left|right|other)\s*(?:side|hand|wrist)?$|^(?:show|view)\s+(?:the\s+)?(other|opposite)\s+(?:side|hand|wrist)$/i.exec(en)
    if (zhSideRef || enSideRef) {
      const explicit = zhSideRef?.[1]
        ? (zhSideRef[1] === '右' ? 'R' : 'L')
        : enSideRef?.[1] === 'right'
          ? 'R'
          : enSideRef?.[1] === 'left'
            ? 'L'
            : null
      const activeWrist = state?.guide?.active && state.guide.topic === 'wrist'
      const curSide = (activeWrist && state.guide.side) || lastTarget?.side || state?.viewport?.side || 'L'
      const targetSide = explicit || oppositeSide(curSide)

      const explicitMeridian = /经脉?/.test(q)
      if (!explicitMeridian && state?.guide?.active && state.guide.topic === 'wrist') {
        return {
          routed: 'system1',
          fromMemory: true,
          calls: [{ tool: 'guide.revise', args: { scope: 'whole', side: targetSide } }]
        }
      }
      if (lastTarget) {
        return {
          routed: 'system1',
          fromMemory: true,
          calls: [{ tool: 'viewport.focus_target', args: { kind: lastTarget.kind, id: lastTarget.id, side: targetSide } }]
        }
      }
      if (state?.viewport?.activeRoute) {
        return {
          routed: 'system1',
          fromMemory: true,
          calls: [{ tool: 'viewport.focus_target', args: { kind: 'route', id: state.viewport.activeRoute, side: targetSide } }]
        }
      }
      return { routed: 'clarify', reason: 'no_referent' }
    }

    // 3. Reverse last layer change ("把它再打开", "恢复刚才关掉的图层", "turn it back on")
    if (
      /^(?:把它|将它)?再(?:打开|开启|显示|关闭|隐藏)$|^(?:恢复|还原)刚才(?:关掉|关闭|隐藏|打开|开启)的?图层$/.test(q) ||
      /^(?:turn|switch)\s+it\s+back\s+(?:on|off)$|^re-?enable\s+(?:that|the)\s+layer$/i.test(en)
    ) {
      if (!lastLayerChange) return { routed: 'clarify', reason: 'no_layer_change' }
      return {
        routed: 'system1',
        fromMemory: true,
        calls: [{ tool: 'viewport.set_layers', args: { [lastLayerChange.key]: !lastLayerChange.value } }]
      }
    }

    // 4. Inspect graph relations of previous referent ("看看刚才那个的图谱关系", "show its relations")
    if (
      /^(?:看|查看|看看|查)?(?:刚才那个?|上一个?|它|这条经脉?)的?(?:知识)?(?:图谱|关系)(?:图谱|关系)?$/.test(q) ||
      /^(?:show|query|inspect)\s+its\s+(?:knowledge\s+)?(?:graph|relations?)$/i.test(en)
    ) {
      const nodeId = (lastTarget?.id && lastTarget.id !== 'wrist' ? lastTarget.id : null) || state?.viewport?.activeRoute
      if (!nodeId) return { routed: 'clarify', reason: 'no_graph_target' }
      return {
        routed: 'system1',
        fromMemory: true,
        calls: [{ tool: 'knowledge.query_graph', args: { nodeId, depth: 1 } }]
      }
    }

    return null
  }

  function snapshot() {
    return {
      turnCount: turns.length,
      lastTarget: lastTarget ? { ...lastTarget } : null,
      lastLayerChange: lastLayerChange ? { ...lastLayerChange } : null,
      lastGuide: lastGuide ? { ...lastGuide } : null,
      evidenceCount: evidenceRefs.length,
      evidenceRefs: evidenceRefs.map(e => ({ ...e })),
      turns: turns.map(t => ({ ...t, tools: [...t.tools] }))
    }
  }

  return { record, recordLayerChange, resolveReference, snapshot }
}
