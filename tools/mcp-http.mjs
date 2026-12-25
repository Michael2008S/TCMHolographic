// Authenticated local Streamable HTTP MCP endpoint (/mcp) sharing the exact
// single-controller lease lock, zero-Origin guard, and L2 approval sovereignty
// as tools/agent-bridge.mjs. Strictly opt-in (default OFF in serve.mjs).
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { AGENT_TOOLS, AGENT_RESOURCES, BOUNDARIES_POLICY } from '../src/agentSchemas.js'

const MAX_BODY_BYTES = 65_536
const PROTOCOL_VERSION = '2025-03-26'
const SERVER_INFO = { name: 'guanluo-mcp-http', version: '0.1.0' }

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const ba = Buffer.from(a, 'utf8')
  const bb = Buffer.from(b, 'utf8')
  if (ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders
  })
  res.end(body)
}

function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers['content-length'])
    if (declared > maxBytes) {
      reject(Object.assign(new Error('请求体超过上限'), { status: 413 }))
      req.resume()
      return
    }
    const chunks = []
    let total = 0
    req.on('data', c => {
      total += c.length
      if (total > maxBytes) {
        reject(Object.assign(new Error('请求体超过上限'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

export function createMcpHttpHandler({
  bridge,
  address,
  bridgeToken,
  desktopSecret = process.env.GUANLUO_SECRET || ''
}) {
  const sessions = new Set()
  const sseStreams = new Map() // sid -> Set<res>

  function authorize(req, res) {
    if (req.headers.origin) {
      sendJson(res, 403, { ok: false, error: { code: 'FORBIDDEN_ORIGIN', message: 'HTTP MCP 端点不接受浏览器 Origin 请求。' } })
      return false
    }
    if (req.headers.host !== address) {
      sendJson(res, 403, { ok: false, error: { code: 'FORBIDDEN_HOST', message: 'Host 校验失败。' } })
      return false
    }
    if (desktopSecret && req.headers['x-desktop-session'] !== desktopSecret) {
      sendJson(res, 403, { ok: false, error: { code: 'FORBIDDEN_SECRET', message: '会话凭据校验失败。' } })
      return false
    }
    const authHeader = String(req.headers.authorization || '')
    const bearer = /^Bearer\s+(.+)$/i.exec(authHeader)?.[1]?.trim() || ''
    const headerToken = String(req.headers['x-guanluo-bridge-token'] || '')
    const provided = bearer || headerToken
    if (!safeEqual(provided, bridgeToken)) {
      sendJson(res, 403, { ok: false, error: { code: 'FORBIDDEN_TOKEN', message: 'MCP 鉴权令牌无效。' } })
      return false
    }
    return true
  }

  const unsubscribeBridge = bridge.subscribe((event, payload) => {
    if (event !== 'state_changed') return
    const frame = `event: message\ndata: ${JSON.stringify({
      jsonrpc: '2.0',
      method: 'notifications/resources/updated',
      params: { uri: payload?.uri || 'guanluo://world/state' }
    })}\n\n`
    for (const set of sseStreams.values()) {
      for (const res of set) {
        try { res.write(frame) } catch { set.delete(res) }
      }
    }
  })

  function closeSessionStreams(sid) {
    const set = sseStreams.get(sid)
    if (!set) return
    for (const res of set) {
      try { res.end() } catch { /* ignore */ }
    }
    sseStreams.delete(sid)
  }

  async function handle(req, res) {
    if (!authorize(req, res)) return true

    const sid = String(req.headers['mcp-session-id'] || '')

    if (req.method === 'DELETE') {
      if (!sid || !sessions.has(sid)) {
        sendJson(res, 404, { ok: false, error: { code: 'SESSION_NOT_FOUND', message: 'MCP 会话不存在。' } })
        return true
      }
      sessions.delete(sid)
      closeSessionStreams(sid)
      bridge.releaseController(sid)
      res.writeHead(204, { 'Cache-Control': 'no-store' })
      res.end()
      return true
    }

    if (req.method === 'GET') {
      if (!sid || !sessions.has(sid)) {
        sendJson(res, 400, { ok: false, error: { code: 'MISSING_SESSION_ID', message: '缺少有效的 Mcp-Session-Id。' } })
        return true
      }
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store',
        Connection: 'keep-alive',
        'Mcp-Session-Id': sid
      })
      res.write(`: connected\n\n`)
      if (!sseStreams.has(sid)) sseStreams.set(sid, new Set())
      sseStreams.get(sid).add(res)
      req.on('close', () => sseStreams.get(sid)?.delete(res))
      return true
    }

    if (req.method !== 'POST') {
      sendJson(res, 405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: '仅支持 POST / GET / DELETE。' } })
      return true
    }

    let raw
    try {
      raw = await readBody(req, MAX_BODY_BYTES)
    } catch (err) {
      sendJson(res, err.status || 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } })
      return true
    }

    let msg
    try {
      msg = JSON.parse(raw)
    } catch {
      sendJson(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })
      return true
    }

    const { id, method, params } = msg || {}

    if (typeof method === 'string' && /^(?:approval|confirm)\//i.test(method)) {
      sendJson(res, 403, {
        jsonrpc: '2.0',
        id: id ?? null,
        error: { code: -32003, message: '禁止通过远程 MCP 审批 L2 动作。', data: { code: 'FORBIDDEN_REMOTE_APPROVAL' } }
      })
      return true
    }

    if (method === 'initialize') {
      const nextSid = 'mcp-http-' + randomUUID()
      sessions.add(nextSid)
      sendJson(res, 200, {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: true, listChanged: false }
          },
          serverInfo: SERVER_INFO
        }
      }, { 'Mcp-Session-Id': nextSid })
      return true
    }

    if (method === 'notifications/initialized') {
      res.writeHead(202, { 'Cache-Control': 'no-store' })
      res.end()
      return true
    }

    if (method === 'ping') {
      sendJson(res, 200, { jsonrpc: '2.0', id, result: {} })
      return true
    }

    if (method === 'tools/list') {
      sendJson(res, 200, {
        jsonrpc: '2.0',
        id,
        result: {
          tools: AGENT_TOOLS.map(t => ({
            name: t.name,
            description: `[${t.risk}] ${t.description}`,
            inputSchema: t.inputSchema
          }))
        }
      })
      return true
    }

    if (method === 'resources/list') {
      sendJson(res, 200, { jsonrpc: '2.0', id, result: { resources: AGENT_RESOURCES } })
      return true
    }

    if (!sid || !sessions.has(sid)) {
      sendJson(res, 400, {
        jsonrpc: '2.0',
        id: id ?? null,
        error: { code: -32000, message: '请先调用 initialize 并携带有效的 Mcp-Session-Id。' }
      })
      return true
    }

    if (method === 'resources/read') {
      const uri = params?.uri
      if (uri === 'guanluo://boundaries/policy') {
        sendJson(res, 200, {
          jsonrpc: '2.0',
          id,
          result: { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(BOUNDARIES_POLICY) }] }
        })
        return true
      }
      try {
        const result = await bridge.callRpc(sid, 'resources/read', { uri })
        if (!result?.ok) {
          sendJson(res, 200, {
            jsonrpc: '2.0',
            id,
            error: { code: -32002, message: result?.error?.message || `无法读取资源: ${uri}`, data: result?.error }
          })
          return true
        }
        sendJson(res, 200, {
          jsonrpc: '2.0',
          id,
          result: { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(result.data) }] }
        })
      } catch (err) {
        sendJson(res, err.status || 500, {
          jsonrpc: '2.0',
          id,
          error: { code: -32000, message: err.message, data: { code: err.code || 'BRIDGE_ERROR' } }
        })
      }
      return true
    }

    if (method === 'tools/call') {
      const name = params?.name
      const args = params?.arguments || {}
      try {
        const result = await bridge.callRpc(sid, 'tools/call', { name, arguments: args })
        sendJson(res, 200, {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(result) }],
            isError: !result?.ok
          }
        })
      } catch (err) {
        sendJson(res, err.status || 500, {
          jsonrpc: '2.0',
          id,
          error: { code: -32000, message: err.message, data: { code: err.code || 'BRIDGE_ERROR' } }
        })
      }
      return true
    }

    sendJson(res, 200, {
      jsonrpc: '2.0',
      id: id ?? null,
      error: { code: -32601, message: `Method not found: ${method}` }
    })
    return true
  }

  function close() {
    unsubscribeBridge()
    for (const sid of [...sseStreams.keys()]) closeSessionStreams(sid)
    sessions.clear()
  }

  return { handle, close }
}
