// Browser WebSocket client connecting agentBus to the opt-in local agent-bridge.
// Strictly inert unless body.dataset.agentBridge is set on 127.0.0.1.
import { ERROR_CODES } from './agentSchemas.js'

const HEARTBEAT_MS = 15_000
const MIN_BACKOFF_MS = 500
const MAX_BACKOFF_MS = 5_000

export function connectAgentBridge(bus) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null
  const token = document.body.dataset.agentBridge
  if (!token || location.protocol !== 'http:' || location.hostname !== '127.0.0.1') return null

  const path = document.body.dataset.controlPath
  if (!/^\/[a-z][a-z0-9-]*$/.test(path || '')) return null
  const url = `ws://${location.host}${path}`
  let ws = null
  let closed = false
  let backoff = MIN_BACKOFF_MS
  let heartbeatTimer = null
  let reconnectTimer = null
  let unsubscribe = null

  function send(msg) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg))
    }
  }

  function clearTimers() {
    if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null }
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null }
  }

  function readResource(uri) {
    if (uri === 'guanluo://world/state') return bus.getWorldState()
    if (uri === 'guanluo://trace/recent') return bus.getRecentTrace(50)
    if (uri === 'guanluo://boundaries/policy') return bus.getPolicy()
    return null
  }

  function scheduleReconnect() {
    if (closed || reconnectTimer) return
    const wait = backoff
    backoff = Math.min(MAX_BACKOFF_MS, backoff * 2)
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null
      connect()
    }, wait)
  }

  function connect() {
    if (closed) return
    try {
      ws = new WebSocket(url)
    } catch {
      scheduleReconnect()
      return
    }

    ws.addEventListener('open', () => {
      backoff = MIN_BACKOFF_MS
      send({ type: 'auth', token })
      heartbeatTimer = setInterval(() => send({ type: 'ping' }), HEARTBEAT_MS)
    })

    ws.addEventListener('message', async event => {
      let msg
      try { msg = JSON.parse(String(event.data)) } catch { return }
      if (msg.type === 'pong' || msg.type === 'auth_ok') return
      if (msg.type !== 'rpc' || !msg.id) return

      const { id, method, params } = msg
      try {
        if (method === 'tools/call') {
          const name = params?.name
          const args = params?.arguments || {}
          const result = await bus.executeTool(name, args, { source: params?.controllerId || 'mcp' })
          send({ type: 'rpc_result', id, result })
          return
        }
        if (method === 'resources/read') {
          const uri = params?.uri
          const data = readResource(uri)
          if (data === null) {
            send({
              type: 'rpc_result',
              id,
              result: { ok: false, error: { code: ERROR_CODES.VALIDATION_FAILED, message: `未知资源: ${uri}` } }
            })
            return
          }
          send({ type: 'rpc_result', id, result: { ok: true, uri, mimeType: 'application/json', data } })
          return
        }
        // Hard block any unknown or approve/confirm RPC method over the bridge.
        send({
          type: 'rpc_result',
          id,
          result: {
            ok: false,
            error: { code: 'FORBIDDEN_METHOD', message: `控制桥禁止远程调用方法: ${method}` }
          }
        })
      } catch (err) {
        send({
          type: 'rpc_result',
          id,
          result: { ok: false, error: { code: ERROR_CODES.EXECUTION_FAILED, message: err?.message || 'RPC 失败' } }
        })
      }
    })

    ws.addEventListener('close', () => {
      clearTimers()
      ws = null
      scheduleReconnect()
    })

    ws.addEventListener('error', () => {
      try { ws?.close() } catch { /* close handler will reconnect */ }
    })
  }

  unsubscribe = bus.subscribe(evt => {
    if (evt.type === 'state_changed' || evt.type === 'approval_resolved') {
      send({
        type: 'event',
        event: 'state_changed',
        stateVersion: bus.getStateVersion(),
        uri: 'guanluo://world/state'
      })
    }
  })

  connect()
  return () => {
    closed = true
    clearTimers()
    unsubscribe?.()
    ws?.close()
  }
}
