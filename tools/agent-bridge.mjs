// Opt-in authenticated local control bridge between stdio mcp-server.mjs and
// the single open GuanLuo browser page on 127.0.0.1.
// Reuses ws@8.22.1 with the same loopback, Host/Origin, and frame bounds as dictation.mjs.
import { WebSocketServer } from 'ws'
import { randomUUID, timingSafeEqual } from 'node:crypto'

const MAX_BODY_BYTES = 65_536
const AUTH_TIMEOUT_MS = 2_000
const DEFAULT_CONTROLLER_TTL_MS = 60_000
const DEFAULT_RPC_TIMEOUT_MS = 30_000
const ALLOWED_METHODS = new Set(['tools/call', 'resources/read'])

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const ba = Buffer.from(a, 'utf8')
  const bb = Buffer.from(b, 'utf8')
  if (ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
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
    req.on('data', chunk => {
      total += chunk.length
      if (total > maxBytes) {
        reject(Object.assign(new Error('请求体超过上限'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

export function attachAgentBridge(server, address, bridgeToken, {
  controllerTtlMs = DEFAULT_CONTROLLER_TTL_MS,
  rpcTimeoutMs = DEFAULT_RPC_TIMEOUT_MS,
  desktopSecret = process.env.GUANLUO_SECRET || ''
} = {}) {
  if (!bridgeToken || typeof bridgeToken !== 'string') {
    throw new Error('attachAgentBridge 需要有效的 bridgeToken。')
  }

  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_BODY_BYTES,
    perMessageDeflate: false
  })

  let pageWs = null
  let pageAuthed = false
  let busy = false
  let activeControllerId = null
  let controllerExpiresAt = 0
  const pending = new Map()
  const sseClients = new Set()
  const eventListeners = new Set()

  function clearPending(reason) {
    for (const [id, entry] of pending) {
      clearTimeout(entry.timer)
      entry.reject(Object.assign(new Error(reason), { status: 503, code: 'PAGE_NOT_CONNECTED' }))
      pending.delete(id)
    }
  }

  function broadcastSse(event, data) {
    const frame = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
    for (const res of sseClients) {
      try { res.write(frame) } catch { sseClients.delete(res) }
    }
  }

  function releaseExpiredLease() {
    if (activeControllerId && Date.now() >= controllerExpiresAt) {
      activeControllerId = null
      controllerExpiresAt = 0
    }
  }

  function onUpgrade(req, socket, head) {
    if (req.url !== '/agent-bridge') return false
    if (
      (desktopSecret && req.headers['x-desktop-session'] !== desktopSecret) ||
      req.headers.host !== address ||
      req.headers.origin !== 'http://' + address ||
      (pageWs && pageWs.readyState <= 1)
    ) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
      socket.destroy()
      return true
    }

    wss.handleUpgrade(req, socket, head, ws => {
      pageWs = ws
      pageAuthed = false
      const authTimer = setTimeout(() => {
        if (!pageAuthed) {
          try { ws.close(4401, 'auth_timeout') } catch { ws.terminate() }
        }
      }, AUTH_TIMEOUT_MS)

      ws.on('close', () => {
        clearTimeout(authTimer)
        if (pageWs === ws) {
          pageWs = null
          pageAuthed = false
          busy = false
          clearPending('观络页面连接已断开')
          broadcastSse('bridge_disconnected', { connected: false })
        }
      })

      ws.on('error', () => {
        clearTimeout(authTimer)
        try { ws.close() } catch { /* ignore */ }
      })

      ws.on('message', (data, isBinary) => {
        if (isBinary) {
          ws.close(1008, 'text_only')
          return
        }
        let msg
        try { msg = JSON.parse(data.toString('utf8')) } catch { return }

        if (!pageAuthed) {
          if (msg?.type === 'auth' && safeEqual(msg.token, bridgeToken)) {
            pageAuthed = true
            clearTimeout(authTimer)
            ws.send(JSON.stringify({ type: 'auth_ok' }))
            broadcastSse('bridge_connected', { connected: true })
          } else {
            clearTimeout(authTimer)
            ws.close(4401, 'unauthorized')
          }
          return
        }

        if (msg?.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }))
          return
        }
        if (msg?.type === 'event' && msg.event === 'state_changed') {
          const payload = {
            uri: msg.uri || 'guanluo://world/state',
            stateVersion: msg.stateVersion
          }
          broadcastSse('state_changed', payload)
          for (const fn of eventListeners) {
            try { fn('state_changed', payload) } catch { /* ignore listener errors */ }
          }
          return
        }
        if (msg?.type === 'rpc_result' && msg.id && pending.has(msg.id)) {
          const entry = pending.get(msg.id)
          clearTimeout(entry.timer)
          pending.delete(msg.id)
          entry.resolve(msg.result)
        }
      })
    })
    return true
  }

  server.on('upgrade', onUpgrade)

  function isConnected() {
    return Boolean(pageWs && pageWs.readyState === 1 && pageAuthed)
  }

  function authorizeHttp(req, res) {
    // Reject any browser Origin header on the HTTP RPC endpoint.
    if (req.headers.origin) {
      sendJson(res, 403, { ok: false, error: { code: 'FORBIDDEN_ORIGIN', message: 'HTTP 控制接口不接受浏览器 Origin 请求。' } })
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
    const provided = req.headers['x-guanluo-bridge-token']
    if (!safeEqual(provided, bridgeToken)) {
      sendJson(res, 403, { ok: false, error: { code: 'FORBIDDEN_TOKEN', message: 'Bridge token 校验失败。' } })
      return false
    }
    return true
  }

  async function callRpc(controllerId, method, params = {}) {
    if (typeof method !== 'string' || !ALLOWED_METHODS.has(method)) {
      throw Object.assign(new Error('控制桥严禁远程审批 L2 动作或调用非白名单方法。'), {
        status: 403,
        code: 'FORBIDDEN_REMOTE_APPROVAL'
      })
    }
    releaseExpiredLease()
    if (!controllerId || typeof controllerId !== 'string' || controllerId.length > 96) {
      throw Object.assign(new Error('缺少有效的 X-Guanluo-Controller-Id 请求头。'), {
        status: 400,
        code: 'MISSING_CONTROLLER_ID'
      })
    }
    if (activeControllerId && activeControllerId !== controllerId) {
      throw Object.assign(new Error(`已有其他控制器（${activeControllerId}）持有租约，拒绝并发抢占。`), {
        status: 409,
        code: 'CONTROLLER_LOCKED'
      })
    }
    activeControllerId = controllerId
    controllerExpiresAt = Date.now() + controllerTtlMs

    if (!isConnected()) {
      throw Object.assign(new Error('观络浏览器页面尚未连接或未完成鉴权。'), {
        status: 503,
        code: 'PAGE_NOT_CONNECTED'
      })
    }
    if (busy) {
      throw Object.assign(new Error('当前正在执行另一条控制指令，并发深度上限为 1。'), {
        status: 429,
        code: 'BUSY'
      })
    }

    busy = true
    const id = randomUUID()
    try {
      return await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id)
          reject(Object.assign(new Error('等待页面响应超时'), { status: 504, code: 'RPC_TIMEOUT' }))
        }, rpcTimeoutMs)
        pending.set(id, { resolve, reject, timer })
        pageWs.send(JSON.stringify({
          type: 'rpc',
          id,
          method,
          params: { ...(params && typeof params === 'object' ? params : {}), controllerId }
        }))
      })
    } finally {
      busy = false
    }
  }

  function releaseController(controllerId) {
    if (activeControllerId && activeControllerId === controllerId) {
      activeControllerId = null
      controllerExpiresAt = 0
      return true
    }
    return false
  }

  function subscribe(listener) {
    eventListeners.add(listener)
    return () => eventListeners.delete(listener)
  }

  async function handle(req, res) {
    if (!authorizeHttp(req, res)) return true

    if (req.method === 'GET' && req.url === '/agent-bridge/health') {
      releaseExpiredLease()
      sendJson(res, 200, {
        ok: true,
        connected: isConnected(),
        busy,
        activeControllerId
      })
      return true
    }

    if (req.method === 'GET' && req.url === '/agent-bridge/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store',
        Connection: 'keep-alive'
      })
      res.write(`event: hello\ndata: ${JSON.stringify({ connected: isConnected() })}\n\n`)
      sseClients.add(res)
      req.on('close', () => sseClients.delete(res))
      return true
    }

    if (req.method === 'POST' && req.url === '/agent-bridge/rpc') {
      let raw
      try {
        raw = await readBody(req, MAX_BODY_BYTES)
      } catch (err) {
        sendJson(res, err.status || 400, { ok: false, error: { code: 'BODY_INVALID', message: err.message } })
        return true
      }
      let payload
      try {
        payload = JSON.parse(raw)
      } catch {
        sendJson(res, 400, { ok: false, error: { code: 'INVALID_JSON', message: '请求体不是有效 JSON。' } })
        return true
      }

      const method = payload?.method
      const params = payload?.params && typeof payload.params === 'object' ? payload.params : {}
      const controllerId = req.headers['x-guanluo-controller-id']
      try {
        const result = await callRpc(controllerId, method, params)
        sendJson(res, 200, result)
      } catch (err) {
        sendJson(res, err.status || 500, {
          ok: false,
          error: { code: err.code || 'BRIDGE_ERROR', message: err.message }
        })
      }
      return true
    }

    sendJson(res, 404, { ok: false, error: { code: 'NOT_FOUND', message: '未知桥接端点。' } })
    return true
  }

  function close() {
    clearPending('控制桥已关闭')
    for (const res of sseClients) {
      try { res.end() } catch { /* ignore */ }
    }
    sseClients.clear()
    eventListeners.clear()
    try { pageWs?.close() } catch { /* ignore */ }
    server.off('upgrade', onUpgrade)
    wss.close()
  }

  return { handle, isConnected, callRpc, releaseController, subscribe, close }
}
