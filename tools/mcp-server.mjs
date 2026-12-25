#!/usr/bin/env node
// Standard MCP JSON-RPC 2.0 stdio server for GuanLuo Agent-Native control.
// Imports tool & resource schemas directly from src/agentSchemas.js (Single Source of Truth).
// NEVER write diagnostic logs to stdout; stdout is reserved strictly for JSON-RPC frames.
import { createInterface } from 'node:readline'
import { randomUUID } from 'node:crypto'
import { request as httpRequest } from 'node:http'
import { AGENT_TOOLS, AGENT_RESOURCES, BOUNDARIES_POLICY } from '../src/agentSchemas.js'

const BRIDGE_URL = new URL(process.env.GUANLUO_BRIDGE_URL || 'http://127.0.0.1:4176')
const BRIDGE_TOKEN = process.env.GUANLUO_BRIDGE_TOKEN || ''
const DESKTOP_SECRET = process.env.GUANLUO_SECRET || ''
const CONTROLLER_ID = 'mcp-' + randomUUID()
const SERVER_INFO = { name: 'guanluo-mcp', version: '0.1.0' }
const PROTOCOL_VERSION = '2024-11-05'

if (!['127.0.0.1', 'localhost'].includes(BRIDGE_URL.hostname)) {
  process.stderr.write('GUANLUO_BRIDGE_URL 仅允许本机回环地址 (127.0.0.1)。\n')
  process.exit(1)
}
if (!BRIDGE_TOKEN) {
  process.stderr.write('缺少 GUANLUO_BRIDGE_TOKEN 环境变量。\n')
  process.exit(1)
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n')
}

function sendResult(id, result) {
  send({ jsonrpc: '2.0', id, result })
}

function sendError(id, code, message, data) {
  send({ jsonrpc: '2.0', id, error: { code, message, ...(data !== undefined ? { data } : {}) } })
}

function bridgeHeaders(extra = {}) {
  return {
    'X-Guanluo-Bridge-Token': BRIDGE_TOKEN,
    'X-Guanluo-Controller-Id': CONTROLLER_ID,
    ...(DESKTOP_SECRET ? { 'X-Desktop-Session': DESKTOP_SECRET } : {}),
    ...extra
  }
}

function bridgeRpc(method, params = {}) {
  const body = JSON.stringify({ method, params })
  return new Promise((resolve, reject) => {
    const req = httpRequest({
      hostname: BRIDGE_URL.hostname,
      port: BRIDGE_URL.port || 80,
      path: '/agent-bridge/rpc',
      method: 'POST',
      headers: bridgeHeaders({
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      })
    }, res => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', chunk => { data += chunk })
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data)
          resolve({ status: res.statusCode, body: parsed })
        } catch {
          reject(new Error(`控制桥返回非 JSON (HTTP ${res.statusCode})`))
        }
      })
    })
    req.on('error', reject)
    req.setTimeout(35_000, () => req.destroy(new Error('控制桥请求超时')))
    req.end(body)
  })
}

let sseReq = null
let closed = false

function subscribeEvents() {
  if (closed || sseReq) return
  sseReq = httpRequest({
    hostname: BRIDGE_URL.hostname,
    port: BRIDGE_URL.port || 80,
    path: '/agent-bridge/events',
    method: 'GET',
    headers: bridgeHeaders({ Accept: 'text/event-stream' })
  }, res => {
    if (res.statusCode !== 200) {
      res.resume()
      sseReq = null
      return
    }
    let buf = ''
    res.setEncoding('utf8')
    res.on('data', chunk => {
      buf += chunk
      let idx
      while ((idx = buf.indexOf('\n\n')) >= 0) {
        const block = buf.slice(0, idx)
        buf = buf.slice(idx + 2)
        let event = 'message'
        let data = ''
        for (const line of block.split('\n')) {
          if (line.startsWith('event:')) event = line.slice(6).trim()
          else if (line.startsWith('data:')) data += line.slice(5).trim()
        }
        if (event === 'state_changed') {
          try {
            const info = JSON.parse(data)
            send({
              jsonrpc: '2.0',
              method: 'notifications/resources/updated',
              params: { uri: info.uri || 'guanluo://world/state' }
            })
          } catch { /* ignore malformed SSE payload */ }
        }
      }
    })
    res.on('end', () => { sseReq = null })
  })
  sseReq.on('error', () => { sseReq = null })
  sseReq.end()
}

async function handleRequest(msg) {
  const { id, method, params } = msg
  if (method === 'initialize') {
    subscribeEvents()
    sendResult(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {
        tools: { listChanged: false },
        resources: { subscribe: true, listChanged: false }
      },
      serverInfo: SERVER_INFO
    })
    return
  }
  if (method === 'notifications/initialized') return
  if (method === 'ping') {
    sendResult(id, {})
    return
  }
  if (method === 'tools/list') {
    sendResult(id, {
      tools: AGENT_TOOLS.map(t => ({
        name: t.name,
        description: `[${t.risk}] ${t.description}`,
        inputSchema: t.inputSchema
      }))
    })
    return
  }
  if (method === 'resources/list') {
    sendResult(id, { resources: AGENT_RESOURCES })
    return
  }
  if (method === 'resources/read') {
    const uri = params?.uri
    if (uri === 'guanluo://boundaries/policy') {
      sendResult(id, {
        contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(BOUNDARIES_POLICY) }]
      })
      return
    }
    try {
      const { body } = await bridgeRpc('resources/read', { uri })
      if (!body?.ok) {
        sendError(id, -32002, body?.error?.message || `无法读取资源: ${uri}`, body?.error)
        return
      }
      sendResult(id, {
        contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(body.data) }]
      })
    } catch (err) {
      sendError(id, -32000, err.message)
    }
    return
  }
  if (method === 'tools/call') {
    const name = params?.name
    const args = params?.arguments || {}
    try {
      const { body } = await bridgeRpc('tools/call', { name, arguments: args })
      sendResult(id, {
        content: [{ type: 'text', text: JSON.stringify(body) }],
        isError: !body?.ok
      })
    } catch (err) {
      sendResult(id, {
        content: [{ type: 'text', text: JSON.stringify({ ok: false, error: { code: 'BRIDGE_ERROR', message: err.message } }) }],
        isError: true
      })
    }
    return
  }
  if (id !== undefined) {
    sendError(id, -32601, `Method not found: ${method}`)
  }
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity })
rl.on('line', line => {
  const trimmed = line.trim()
  if (!trimmed) return
  let msg
  try {
    msg = JSON.parse(trimmed)
  } catch {
    sendError(null, -32700, 'Parse error')
    return
  }
  handleRequest(msg).catch(err => {
    if (msg?.id !== undefined) sendError(msg.id, -32603, err?.message || 'Internal error')
  })
})
rl.on('close', () => {
  closed = true
  sseReq?.destroy()
})
