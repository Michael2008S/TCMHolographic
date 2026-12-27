// Browser client connecting System 2 agentRouter to local /agent/step
// (mode: 'agent_native') or session-scoped pure-static BYOK CORS endpoints.
import { nodes } from './graphData.js'
import { local } from './models.js'
import { hasByokConfig, loadByokConfig, runByokAgentStep } from './agentByokClient.js'

export function availableLiveProviders() {
  if (typeof document === 'undefined') return []
  const list = []
  if (local()) {
    const allowed = new Set(['ollama', 'deepseek'])
    for (const raw of (document.body.dataset.planners || '').split(',')) {
      const s = raw.trim()
      if (allowed.has(s) && !list.includes(s)) list.push(s)
    }
  }
  if (hasByokConfig() && !list.includes('byok')) list.push('byok')
  return list
}

export function availableLiveProvider(preferred = null) {
  const list = availableLiveProviders()
  if (!list.length) return null
  if (preferred) return list.includes(preferred) ? preferred : null
  if (list.includes('deepseek')) return 'deepseek'
  if (list.includes('ollama')) return 'ollama'
  if (list.includes('byok')) return 'byok'
  return null
}

function compactState(state) {
  const vp = state?.viewport || {}
  const g = state?.guide || {}
  return {
    lang: state?.lang || 'zh-CN',
    ...(state?.relationEdgeIds ? {relationEdgeIds:state.relationEdgeIds} : {}),
    ...(state?.restoreLayer ? {restoreLayer:state.restoreLayer} : {}),
    ...(state?.previousSources ? {previousSources:state.previousSources} : {}),
    mode: state?.mode || 'atlas',
    viewport: {
      webglAvailable: vp.webglAvailable !== false,
      side: vp.side || 'L',
      viewPreset: vp.viewPreset || 'front',
      activeRoute: vp.activeRoute || null,
      layers: {
        particles: !!vp.layers?.particles,
        labels: !!vp.layers?.labels,
        organs: !!vp.layers?.organs,
        bones: !!vp.layers?.bones,
        stomach: !!vp.layers?.stomach,
        ink: !!vp.layers?.ink
      }
    },
    guide: {
      active: !!g.active,
      outcome: g.outcome || null,
      shareable: !!g.shareable,
      topic: g.topic || null,
      lang: g.lang || 'zh-CN',
      seconds: g.seconds || 0,
      shotIndex: g.shotIndex || 0,
      shotCount: g.shotCount || 0,
      playing: !!g.playing
    },
    undoDepth: state?.undoDepth || 0
  }
}

export function compactSources(items) {
  return items.slice(0, 3).map(({id,quote,ref,plain}) => ({
    ...(plain ? {plain:String(plain).slice(0,72)} : {}),
    id:String(id || '').slice(0,24), quote:String(quote || '').slice(0,72), ref:String(ref || '').slice(0,56)
  }))
}

export function summarizeData(data, tool) {
  if (tool === 'knowledge.query_graph' && Array.isArray(data?.edges)) {
    return {count:data.edges.length, edges:data.edges.slice(0,8).map(({id,from,relation,to,source,review}) =>
      ({id,from,relation,to,source,review,
        ...(source === 'PAIR' && relation === '属' ? {fromName:nodes.get(from)?.name} : {})}))}
  }
  if (tool === 'knowledge.search_classics' && Array.isArray(data?.items)) {
    return {count:data.items.length, items:compactSources(data.items)}
  }
  if (data == null) return null
  try {
    const raw = JSON.stringify(data)
    return raw.length > 240 ? raw.slice(0, 240) + '…' : JSON.parse(raw)
  } catch {
    return null
  }
}

function compactHistory(history) {
  return (Array.isArray(history) ? history.slice(-8) : []).map(item => ({
    tool: item?.tool || item?.invalid || 'unknown',
    ok: !!item?.ok,
    ...(item?.error?.code ? { code: item.error.code } : {}),
    summary: String(item?.traceEvent?.summary || item?.reason || item?.error?.message || '').slice(0, 120),
    ...(item?.data !== undefined ? { data: summarizeData(item.data, item.tool) } : {})
  }))
}

export function createLivePlanner() {
  async function livePlanner({ input, step, state, history, provider, session }, signal) {
    const chosen = session?.current() ? session.provider : null
    if (!chosen) throw new Error('当前未配置可用的规划模型（本机 DeepSeek / Ollama 或自定义 BYOK）。')
    if (chosen === 'byok') {
      return runByokAgentStep({
        fetchImpl: session.plannerFetch,
        input,
        step,
        state: compactState(state),
        history: compactHistory(history),
        signal
      })
    }
    const payload = {
      mode: 'agent_native',
      provider: chosen,
      consent: true,
      context: {
        goal: String(input || '').slice(0, 160),
        step,
        state: compactState(state),
        history: compactHistory(history)
      }
    }
    const res = await session.plannerFetch('/agent/step', {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'X-Guanluo': document.body.dataset.models || ''
      },
      body: JSON.stringify(payload)
    })
    if (!res.ok) {
      throw new Error(`规划服务暂不可用 (HTTP ${res.status})`)
    }
    const data = await res.json()
    if (data?.blocked) return { blocked: data.blocked }
    if (data?.invalid) return { invalid: data.invalid, reason: data.reason || '' }
    return data
  }
  // Keep authority in the caller's closure. Neither model JSON nor an MCP
  // tool argument can select or change the service for a nested request.
  livePlanner.supportsFlash = provider => provider === 'deepseek' &&
    availableLiveProviders().includes(provider) && document.body.dataset.sleepFlash === 'true'
  livePlanner.openSession = (preferred, signal, count) => {
    const providers = availableLiveProviders()
    const provider = preferred || (providers.length === 1 ? providers[0] : null)
    const config = provider === 'byok' ? loadByokConfig() : null
    const current = () => {
      if (!provider || signal.aborted || !availableLiveProviders().includes(provider)) return false
      if (provider !== 'byok') return true
      const active = loadByokConfig()
      return !!active && !!config && active.endpoint === config.endpoint &&
        active.model === config.model && active.apiKey === config.apiKey
    }
    const transport = kind => (url, options) => {
      if (!current()) throw Error('模型授权已变更，请重新选择')
      options.signal?.throwIfAborted()
      count(kind)
      return fetch(url, options)
    }
    return Object.freeze({provider, signal, current, plannerFetch: transport('planner'), guideFetch: transport('guide')})
  }
  return livePlanner
}
