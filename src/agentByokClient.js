// Pure-static browser session BYOK client for OpenAI-compatible CORS endpoints.
// Session-only storage (sessionStorage + in-memory fallback); NEVER writes to localStorage,
// URLs, logs, error messages, or audit reports. Disabled on QR guide receiver pages.
import { buildAgentNativePrompt, parseAgentNativeModelOutput } from './agentPlannerCore.js'
import { buildChatPrompt, buildPlanPrompt, parseJsonObject } from './chatPromptCore.js'
import { checked } from './chatKnowledge.js'
import { checkedPlan } from './shotOptions.js'
import { runGuideStepWithModel } from './guideStepCore.js'
import { guideSpec, guideText } from './guided.js'

export const BYOK_SESSION_KEY = 'guanluo.byok.session.v1'

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]'])
const MODEL_RE = /^[\x21-\x7e]{1,120}$/
const KEY_RE = /^[\x21-\x7e]{6,512}$/

let memoryConfig = null

function defaultStorage() {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null
  } catch {
    return null
  }
}

function defaultLocation() {
  try {
    return typeof location !== 'undefined' ? location : null
  } catch {
    return null
  }
}

function emitByokChange() {
  try {
    if (typeof document !== 'undefined' && typeof CustomEvent === 'function') {
      document.dispatchEvent(new CustomEvent('guanluo:byok'))
    }
  } catch {
    // ignore outside browser DOM
  }
}

export function isGuideReceiverPage(loc = defaultLocation()) {
  if (!loc) return false
  const pathname = String(loc.pathname || '')
  const hash = String(loc.hash || '')
  return /(?:^|\/)guide-v\d+\.html$/i.test(pathname) ||
    /(?:^|\/)guide-v(?:2(?:-plus)?|3)(?:\/(?:(?:index|atlas)\.html)?)?$/i.test(pathname) ||
    hash.startsWith('#guide/')
}

export function normalizeChatCompletionsUrl(baseUrl) {
  if (typeof baseUrl !== 'string') {
    throw Object.assign(new Error('请输入自定义 Base URL。'), { code: 'INVALID_URL' })
  }
  const trimmed = baseUrl.trim()
  if (!trimmed || trimmed.length > 300) {
    throw Object.assign(new Error('Base URL 长度须在 1 至 300 个字符之间。'), { code: 'INVALID_URL' })
  }
  let u
  try {
    u = new URL(trimmed)
  } catch {
    throw Object.assign(new Error('Base URL 格式无效，请填写完整 URL（如 https://your-cors-gateway.example/v1）。'), { code: 'INVALID_URL' })
  }
  if (u.username || u.password) {
    throw Object.assign(new Error('Base URL 中禁止嵌入用户名或密码凭据。'), { code: 'INVALID_URL' })
  }
  if (u.search || u.hash) {
    throw Object.assign(new Error('Base URL 不允许包含查询参数（?）或锚点（#）。'), { code: 'INVALID_URL' })
  }
  const isLoopback = LOOPBACK_HOSTS.has(u.hostname.toLowerCase())
  if (u.protocol === 'https:') {
    // allowed for any host
  } else if (u.protocol === 'http:' && isLoopback) {
    // allowed only for local loopback debugging
  } else {
    throw Object.assign(new Error('仅允许 https:// 端点，或本机回环 http://127.0.0.1 / localhost 调试地址。'), { code: 'INVALID_URL' })
  }
  const cleanPath = u.pathname.replace(/\/+$/, '')
  let endpointPath
  if (cleanPath.endsWith('/chat/completions')) {
    endpointPath = cleanPath
  } else if (!cleanPath) {
    endpointPath = '/v1/chat/completions'
  } else {
    endpointPath = `${cleanPath}/chat/completions`
  }
  const normalizedBase = `${u.origin}${cleanPath}`
  const endpoint = `${u.origin}${endpointPath}`
  return { endpoint, baseUrl: normalizedBase, isLoopback }
}

export function validateByokConfig(raw = {}) {
  let urlInfo
  try {
    urlInfo = normalizeChatCompletionsUrl(raw?.baseUrl)
  } catch (err) {
    return { ok: false, code: err.code || 'INVALID_URL', error: err.message }
  }
  const model = typeof raw?.model === 'string' ? raw.model.trim() : ''
  if (!MODEL_RE.test(model)) {
    return { ok: false, code: 'INVALID_MODEL', error: '模型名称无效，须为 1 至 120 个非空白 ASCII 字符。' }
  }
  const apiKey = typeof raw?.apiKey === 'string' ? raw.apiKey.trim() : ''
  if (!urlInfo.isLoopback && !apiKey) {
    return { ok: false, code: 'INVALID_KEY', error: '远程 HTTPS 端点必须填写 API Key。' }
  }
  if (apiKey && !KEY_RE.test(apiKey)) {
    return { ok: false, code: 'INVALID_KEY', error: 'API Key 格式无效（须为 6 至 512 个非空白 ASCII 字符）。' }
  }
  return {
    ok: true,
    config: { baseUrl: urlInfo.baseUrl, model, apiKey },
    endpoint: urlInfo.endpoint,
    isLoopback: urlInfo.isLoopback
  }
}

export function loadByokConfig({ storage = defaultStorage(), loc = defaultLocation() } = {}) {
  if (isGuideReceiverPage(loc)) return null
  let raw = null
  if (storage) {
    try {
      const text = storage.getItem(BYOK_SESSION_KEY)
      if (text) raw = JSON.parse(text)
    } catch {
      raw = null
    }
  }
  if (!raw && memoryConfig) {
    raw = memoryConfig
  }
  if (!raw || typeof raw !== 'object') return null
  const validated = validateByokConfig(raw)
  if (!validated.ok) return null
  return {
    ...validated.config,
    endpoint: validated.endpoint,
    isLoopback: validated.isLoopback
  }
}

export function saveByokConfig(raw, { storage = defaultStorage(), loc = defaultLocation() } = {}) {
  if (isGuideReceiverPage(loc)) {
    throw Object.assign(new Error('扫码接收页禁止配置自定义 API。'), { code: 'RECEIVER_DISABLED' })
  }
  const validated = validateByokConfig(raw)
  if (!validated.ok) {
    throw Object.assign(new Error(validated.error), { code: validated.code })
  }
  memoryConfig = { ...validated.config }
  if (storage) {
    try {
      storage.setItem(BYOK_SESSION_KEY, JSON.stringify(validated.config))
    } catch {
      // keep in-memory fallback when sessionStorage is blocked
    }
  }
  emitByokChange()
  return {
    ...validated.config,
    endpoint: validated.endpoint,
    isLoopback: validated.isLoopback
  }
}

export function clearByokConfig({ storage = defaultStorage() } = {}) {
  memoryConfig = null
  if (storage) {
    try {
      storage.removeItem(BYOK_SESSION_KEY)
    } catch {
      // ignore storage errors
    }
  }
  emitByokChange()
}

export function hasByokConfig(opts = {}) {
  return Boolean(loadByokConfig(opts))
}

function httpError(status) {
  if (status === 401) return Object.assign(new Error('鉴权失败（HTTP 401），请检查 API Key 是否正确。'), { code: 'AUTH_FAILED', status })
  if (status === 402) return Object.assign(new Error('账户余额不足（HTTP 402），请检查上游配额。'), { code: 'INSUFFICIENT_BALANCE', status })
  if (status === 403) return Object.assign(new Error('端点拒绝访问（HTTP 403），请检查权限或来源限制。'), { code: 'FORBIDDEN', status })
  if (status === 404) return Object.assign(new Error('未找到 chat/completions 路径（HTTP 404），请检查 Base URL。'), { code: 'ENDPOINT_NOT_FOUND', status })
  if (status === 429) return Object.assign(new Error('请求过于频繁或触发限流（HTTP 429），请稍后重试。'), { code: 'RATE_LIMITED', status })
  if (status >= 500) return Object.assign(new Error(`上游服务异常（HTTP ${status}），请稍后重试。`), { code: 'UPSTREAM_ERROR', status })
  return Object.assign(new Error(`请求失败（HTTP ${status}），请检查端点配置与模型名称。`), { code: 'HTTP_ERROR', status })
}

export async function callByokChatCompletions({
  config,
  messages,
  maxTokens = 600,
  disableThinking = false,
  fetchImpl = globalThis.fetch,
  signal = null,
  timeoutMs = 28000
} = {}) {
  const validated = validateByokConfig(config)
  if (!validated.ok) {
    throw Object.assign(new Error(validated.error), { code: validated.code })
  }
  if (typeof fetchImpl !== 'function') {
    throw Object.assign(new Error('当前环境不支持 fetch 请求。'), { code: 'FETCH_UNAVAILABLE' })
  }
  const { model, apiKey } = validated.config
  const headers = {
    'Content-Type': 'application/json',
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
  }
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const linkedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  const doPost = async includeResponseFormat => {
    const body = {
      model,
      messages,
      temperature: 0,
      max_tokens: maxTokens,
      ...(disableThinking ? { thinking: { type: 'disabled' } } : {}),
      stream: false,
      ...(includeResponseFormat ? { response_format: { type: 'json_object' } } : {})
    }
    return fetchImpl(validated.endpoint, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      headers,
      body: JSON.stringify(body),
      signal: linkedSignal
    })
  }

  let response
  try {
    response = await doPost(true)
    if (response.status === 400) {
      try { await response.body?.cancel?.() } catch { /* ignore */ }
      response = await doPost(false)
    }
  } catch (err) {
    if (signal?.aborted) {
      const abortErr = new Error('已取消请求。')
      abortErr.name = 'AbortError'
      throw abortErr
    }
    if (timeoutSignal.aborted || err?.name === 'TimeoutError') {
      throw Object.assign(new Error('请求超时，请检查自定义 Base URL 网络与响应速度。'), { code: 'TIMEOUT' })
    }
    if (err instanceof TypeError) {
      throw Object.assign(
        new Error('浏览器直连失败（可能被 CORS 跨域策略拦截或端点不可达）。请确认 Base URL 已返回 Access-Control-Allow-Origin，或改用支持 CORS 的兼容网关。'),
        { code: 'CORS_OR_NETWORK' }
      )
    }
    throw Object.assign(new Error('网络连接失败，请检查 Base URL 是否可访问。'), { code: 'NETWORK_ERROR' })
  }

  if (!response.ok) {
    try { await response.body?.cancel?.() } catch { /* ignore */ }
    throw httpError(response.status)
  }

  let json
  try {
    json = await response.json()
  } catch {
    throw Object.assign(new Error('端点返回内容不是有效 JSON。'), { code: 'INVALID_RESPONSE' })
  }
  const content = json?.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) {
    throw Object.assign(new Error('响应缺少 choices[0].message.content 文本内容。'), { code: 'INVALID_RESPONSE' })
  }
  return { content, status: 200 }
}

export async function testByokConnection(rawConfig, { fetchImpl = globalThis.fetch, signal = null } = {}) {
  const validated = validateByokConfig(rawConfig)
  if (!validated.ok) {
    return { ok: false, code: validated.code, message: validated.error }
  }
  const started = Date.now()
  try {
    await callByokChatCompletions({
      config: validated.config,
      messages: [
        { role: 'system', content: '只返回 JSON 对象 {"ok":true}，不要输出其他文字。' },
        { role: 'user', content: '连通性测试（非诊疗科普）。' }
      ],
      maxTokens: 64,
      fetchImpl,
      signal,
      timeoutMs: 20000
    })
    return {
      ok: true,
      model: validated.config.model,
      endpoint: validated.endpoint,
      ms: Math.max(0, Date.now() - started)
    }
  } catch (err) {
    return {
      ok: false,
      code: err?.code || 'ERROR',
      message: err?.message || '连接测试失败。'
    }
  }
}

export async function runByokAgentStep({
  input,
  step,
  state,
  history,
  config = null,
  fetchImpl = globalThis.fetch,
  signal = null
} = {}) {
  const built = buildAgentNativePrompt({ goal: input, step, state, history })
  if (built.blocked) return { blocked: built.blocked }

  const resolved = config || loadByokConfig()
  if (!resolved) {
    throw Object.assign(new Error('未配置当前会话的自定义 API（BYOK）。'), { code: 'BYOK_NOT_CONFIGURED' })
  }
  const { content } = await callByokChatCompletions({
    config: resolved,
    messages: built.messages,
    maxTokens: 600,
    fetchImpl,
    signal
  })
  return parseAgentNativeModelOutput(content)
}

export async function runByokChat({
  entry,
  question,
  scene = 'none',
  history = [],
  config = null,
  fetchImpl = globalThis.fetch,
  signal = null
} = {}) {
  const built = buildChatPrompt({ entry, question, scene, history, consent: true }, checked)
  if (built.insufficient) return { insufficient: true }

  const resolved = config || loadByokConfig()
  if (!resolved) {
    throw Object.assign(new Error('未配置当前会话的自定义 API（BYOK）。'), { code: 'BYOK_NOT_CONFIGURED' })
  }
  const { content } = await callByokChatCompletions({
    config: resolved,
    messages: built.messages,
    maxTokens: 600,
    fetchImpl,
    signal
  })
  const data = parseJsonObject(content)
  if (!data) {
    throw Object.assign(new Error('问答返回内容不符合 JSON 格式。'), { code: 'INVALID_RESPONSE' })
  }
  if (data.insufficient === true) return { insufficient: true }
  return checked(data, built.cards)
}

export async function runByokPlan({
  keys,
  config = null,
  fetchImpl = globalThis.fetch,
  signal = null
} = {}) {
  const built = buildPlanPrompt(keys)
  const resolved = config || loadByokConfig()
  if (!resolved) {
    throw Object.assign(new Error('未配置当前会话的自定义 API（BYOK）。'), { code: 'BYOK_NOT_CONFIGURED' })
  }
  const { content } = await callByokChatCompletions({
    config: resolved,
    messages: built.messages,
    maxTokens: 600,
    fetchImpl,
    signal
  })
  const data = parseJsonObject(content)
  if (!data || !Array.isArray(data.shots)) {
    throw Object.assign(new Error('分镜编排返回内容无效。'), { code: 'INVALID_RESPONSE' })
  }
  checkedPlan(keys, data.shots)
  return data.shots.map(({ index, seconds, view, axis }) => ({ index, seconds, view, axis }))
}

export async function runByokGuideStep({
  context,
  config = null,
  fetchImpl = globalThis.fetch,
  signal = null
} = {}) {
  const resolved = config || loadByokConfig()
  if (!resolved) {
    throw Object.assign(new Error('未配置当前会话的自定义 API（BYOK）。'), { code: 'BYOK_NOT_CONFIGURED' })
  }
  return runGuideStepWithModel(
    context,
    async ({ messages }, sig) => {
      const { content } = await callByokChatCompletions({
        config: resolved,
        messages,
        maxTokens: 600,
        fetchImpl,
        signal: sig
      })
      return parseJsonObject(content)
    },
    signal
  )
}

export async function runByokGuideCard({
  refs,
  config = null,
  fetchImpl = globalThis.fetch,
  signal = null
} = {}) {
  const spec = guideSpec(refs)
  const resolved = config || loadByokConfig()
  if (!resolved) {
    throw Object.assign(new Error('未配置当前会话的自定义 API（BYOK）。'), { code: 'BYOK_NOT_CONFIGURED' })
  }
  const { content } = await callByokChatCompletions({
    config: resolved,
    messages: spec.messages,
    maxTokens: 600,
    fetchImpl,
    signal
  })
  const picks = parseJsonObject(content)
  if (!picks) {
    throw Object.assign(new Error('导读返回内容不符合 JSON 格式。'), { code: 'INVALID_RESPONSE' })
  }
  const guide = guideText(refs, picks)
  return { picks, guide }
}
