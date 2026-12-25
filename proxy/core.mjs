// Minimal stateless CORS relay core for GuanLuo public BYOK usage.
// Zero storage, zero logging, zero API key persistence; forwards strictly
// allowed OpenAI-compatible fields over standard Web Fetch API.

const DEFAULT_UPSTREAM_BASE = 'https://api.deepseek.com'
const MAX_BODY_BYTES = 32768
const MAX_TOKENS_CAP = 1024
const TIMEOUT_MS = 28000
const ALLOWED_PATHS = new Set(['/v1/chat/completions', '/chat/completions'])
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]'])
const BEARER_RE = /^Bearer\s+([\x21-\x7e]{6,512})$/

export function resolveAllowedOrigin(origin, allowedOriginsEnv = '') {
  const raw = String(allowedOriginsEnv || '').trim()
  if (raw) {
    const entries = raw.split(',').map(s => s.trim()).filter(Boolean)
    if (entries.includes('*')) return '*'
    if (origin && entries.includes(origin)) return origin
    return null
  }
  if (!origin) return null
  try {
    const u = new URL(origin)
    if (u.protocol === 'http:' && LOOPBACK_HOSTS.has(u.hostname.toLowerCase())) return origin
  } catch {
    return null
  }
  return null
}

function corsHeaders(allowOrigin) {
  const headers = {
    'Cache-Control': 'no-store',
    Vary: 'Origin'
  }
  if (allowOrigin) {
    headers['Access-Control-Allow-Origin'] = allowOrigin
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    headers['Access-Control-Max-Age'] = '600'
  }
  return headers
}

function jsonResponse(status, data, allowOrigin = null) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(allowOrigin)
    }
  })
}

function resolveUpstreamUrl(rawBase) {
  const base = String(rawBase || DEFAULT_UPSTREAM_BASE).trim().replace(/\/+$/, '')
  let u
  try {
    u = new URL(base)
  } catch {
    throw Error('upstream')
  }
  const isLoopback = LOOPBACK_HOSTS.has(u.hostname.toLowerCase())
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && isLoopback)) {
    throw Error('upstream')
  }
  if (u.username || u.password || u.search || u.hash) throw Error('upstream')
  const cleanPath = u.pathname.replace(/\/+$/, '')
  const path = cleanPath.endsWith('/chat/completions')
    ? cleanPath
    : cleanPath
      ? `${cleanPath}/chat/completions`
      : '/v1/chat/completions'
  return `${u.origin}${path}`
}

async function readBoundedText(request, maxBytes) {
  const contentLength = Number(request.headers.get('content-length') || '0')
  if (contentLength > maxBytes) return { tooLarge: true }
  if (!request.body) return { text: '' }
  const reader = request.body.getReader()
  const chunks = []
  let total = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel()
        return { tooLarge: true }
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return { text: new TextDecoder().decode(merged) }
}

export async function handleProxyRequest(request, env = {}, fetchImpl = globalThis.fetch) {
  const origin = request.headers.get('origin') || ''
  const allowOrigin = resolveAllowedOrigin(origin, env?.ALLOWED_ORIGINS)
  if (origin && !allowOrigin) {
    return jsonResponse(403, { error: 'origin_not_allowed' }, null)
  }

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(allowOrigin) })
  }

  const url = new URL(request.url)
  if (!ALLOWED_PATHS.has(url.pathname)) {
    return jsonResponse(404, { error: 'not_found' }, allowOrigin)
  }
  if (request.method !== 'POST') {
    return jsonResponse(405, { error: 'method_not_allowed' }, allowOrigin)
  }

  const auth = request.headers.get('authorization') || ''
  if (!BEARER_RE.test(auth)) {
    return jsonResponse(401, { error: 'missing_bearer_token' }, allowOrigin)
  }

  const ct = (request.headers.get('content-type') || '').toLowerCase()
  if (!ct.includes('application/json')) {
    return jsonResponse(415, { error: 'unsupported_media_type' }, allowOrigin)
  }

  const { tooLarge, text } = await readBoundedText(request, MAX_BODY_BYTES)
  if (tooLarge) {
    return jsonResponse(413, { error: 'payload_too_large' }, allowOrigin)
  }

  let body
  try {
    body = JSON.parse(text)
  } catch {
    return jsonResponse(400, { error: 'invalid_json' }, allowOrigin)
  }
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    typeof body.model !== 'string' ||
    !body.model.trim() ||
    !Array.isArray(body.messages) ||
    body.messages.length === 0 ||
    body.messages.length > 24
  ) {
    return jsonResponse(400, { error: 'invalid_payload' }, allowOrigin)
  }

  const sanitized = {
    model: body.model.trim().slice(0, 120),
    messages: body.messages,
    stream: false,
    max_tokens: Math.min(MAX_TOKENS_CAP, Math.max(1, Math.floor(Number(body.max_tokens) || 600)))
  }
  if (typeof body.temperature === 'number' && Number.isFinite(body.temperature)) {
    sanitized.temperature = Math.max(0, Math.min(2, body.temperature))
  }
  if (body.response_format && typeof body.response_format === 'object' && !Array.isArray(body.response_format)) {
    sanitized.response_format = body.response_format
  }
  if (body.thinking && typeof body.thinking === 'object' && !Array.isArray(body.thinking)) {
    sanitized.thinking = body.thinking
  }

  let upstreamUrl
  try {
    upstreamUrl = resolveUpstreamUrl(env?.UPSTREAM_BASE_URL)
  } catch {
    return jsonResponse(500, { error: 'invalid_upstream_config' }, allowOrigin)
  }

  try {
    const upstreamRes = await fetchImpl(upstreamUrl, {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: auth
      },
      body: JSON.stringify(sanitized),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    const resText = await upstreamRes.text()
    return new Response(resText, {
      status: upstreamRes.status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ...corsHeaders(allowOrigin)
      }
    })
  } catch {
    return jsonResponse(502, { error: 'upstream_error' }, allowOrigin)
  }
}
