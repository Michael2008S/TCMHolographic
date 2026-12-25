#!/usr/bin/env node
// Reusable Streamable HTTP MCP (/mcp) showcase client & CLI demo.
// Never prints the bridge token.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { request as httpRequest } from 'node:http'

function httpJson(url, { method = 'POST', headers = {}, body = null } = {}) {
  const u = new URL(url)
  const payload = body == null ? null : JSON.stringify(body)
  return new Promise((resolveReq, reject) => {
    const req = httpRequest({
      hostname: u.hostname,
      port: u.port || 80,
      path: u.pathname + u.search,
      method,
      headers: {
        ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers
      }
    }, res => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', c => { data += c })
      res.on('end', () => {
        let json = null
        try { json = data ? JSON.parse(data) : null } catch { /* empty/non-json */ }
        resolveReq({ status: res.statusCode, headers: res.headers, json })
      })
    })
    req.on('error', reject)
    req.setTimeout(30_000, () => req.destroy(new Error('HTTP MCP 请求超时')))
    if (payload) req.end(payload)
    else req.end()
  })
}

export async function runMcpHttpDemo({ baseUrl, token, onApprovalRequired = null }) {
  const u = new URL(baseUrl)
  if (!['127.0.0.1', 'localhost'].includes(u.hostname)) {
    throw new Error('仅允许连接本机回环地址 (127.0.0.1)。')
  }
  const endpoint = `${baseUrl.replace(/\/+$/, '')}/mcp`
  const authHeaders = { Authorization: `Bearer ${token}` }
  let seq = 0

  async function rpc(method, params = {}, sid = '') {
    const res = await httpJson(endpoint, {
      method: 'POST',
      headers: { ...authHeaders, ...(sid ? { 'Mcp-Session-Id': sid } : {}) },
      body: { jsonrpc: '2.0', id: ++seq, method, params }
    })
    if (res.status !== 200) throw new Error(`HTTP ${res.status} on ${method}: ${JSON.stringify(res.json)}`)
    if (res.json?.error) throw new Error(`MCP error on ${method}: ${res.json.error.message}`)
    return res
  }

  // 1. initialize
  const initRes = await rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'guanluo-mcp-demo', version: '0.1.0' }
  })
  const sid = initRes.headers['mcp-session-id']
  assert.ok(sid, 'expected Mcp-Session-Id header')
  await httpJson(endpoint, {
    method: 'POST',
    headers: { ...authHeaders, 'Mcp-Session-Id': sid },
    body: { jsonrpc: '2.0', method: 'notifications/initialized' }
  })

  // Open SSE stream to count state_changed notifications
  const sseNotifications = []
  let sseReq = null
  await new Promise(resolveSse => {
    const req = httpRequest({
      hostname: u.hostname,
      port: u.port || 80,
      path: '/mcp',
      method: 'GET',
      headers: { ...authHeaders, 'Mcp-Session-Id': sid, Accept: 'text/event-stream' }
    }, res => {
      let buf = ''
      res.setEncoding('utf8')
      res.on('data', chunk => {
        buf += chunk
        let idx
        while ((idx = buf.indexOf('\n\n')) >= 0) {
          const block = buf.slice(0, idx)
          buf = buf.slice(idx + 2)
          for (const line of block.split('\n')) {
            if (line.startsWith('data:')) {
              try { sseNotifications.push(JSON.parse(line.slice(5).trim())) } catch { /* ignore */ }
            }
          }
        }
      })
      resolveSse()
    })
    req.on('error', () => resolveSse())
    req.end()
    sseReq = req
  })

  const callTool = async (name, args = {}) => {
    const res = await rpc('tools/call', { name, arguments: args }, sid)
    return JSON.parse(res.json.result.content[0].text)
  }

  try {
    // 2. tools/list & resources/read
    const listedTools = (await rpc('tools/list', {}, sid)).json.result.tools
    assert.equal(listedTools.length, 18)
    const ws = JSON.parse((await rpc('resources/read', { uri: 'guanluo://world/state' }, sid)).json.result.contents[0].text)
    const policy = JSON.parse((await rpc('resources/read', { uri: 'guanluo://boundaries/policy' }, sid)).json.result.contents[0].text)
    assert.equal(policy.clinical, false)

    // 3. Plan HK 60s Traditional Chinese left-wrist guide
    const planned = await callTool('guide.plan', {
      prompt: '給第一次來香港中醫文化展的遊客做一段 60 秒繁體中文左腕導覽。',
      topic: 'wrist',
      side: 'L',
      lang: 'zh-Hant',
      seconds: 60
    })
    assert.equal(planned.ok, true)

    // 4. Advance to shot 4 & check exact classic quote
    for (let i = 0; i < 3; i++) assert.equal((await callTool('playback.control', { action: 'next' })).ok, true)
    assert.equal((await callTool('playback.control', { action: 'seek', progress: 0.6 })).ok, true)
    const cue = await callTool('evidence.get_active_cue', {})
    assert.ok(JSON.stringify(cue.data).includes('從腕後直出次指內廉'))

    // 5. L2 share triggers APPROVAL_REQUIRED (optionally approved in-page by caller)
    const shareReq = await callTool('delivery.prepare_share', { target: 'qr' })
    assert.equal(shareReq.ok, false)
    assert.equal(shareReq.error.code, 'APPROVAL_REQUIRED')
    let humanApproved = false
    if (onApprovalRequired && shareReq.approval?.approvalId) {
      await onApprovalRequired(shareReq.approval.approvalId)
      const trace = JSON.parse((await rpc('resources/read', { uri: 'guanluo://trace/recent' }, sid)).json.result.contents[0].text)
      humanApproved = trace.some(t => t.tool === 'delivery.prepare_share' && t.state === 'ok' && String(t.source).startsWith('human_approved:'))
    }

    // 6. Layer mutation + Undo round-trip
    const beforeBones = (await callTool('world.get_state', { includeVisibleParts: false })).data.viewport.layers.bones
    assert.equal((await callTool('viewport.set_layers', { bones: !beforeBones })).data.bones, !beforeBones)
    assert.equal((await callTool('session.undo', { steps: 1 })).ok, true)
    const afterBones = (await callTool('world.get_state', { includeVisibleParts: false })).data.viewport.layers.bones
    assert.equal(afterBones, beforeBones)

    // 7. Close session cleanly (releases single-controller lease)
    const del = await httpJson(endpoint, { method: 'DELETE', headers: { ...authHeaders, 'Mcp-Session-Id': sid } })
    assert.equal(del.status, 204)

    return {
      ok: true,
      sessionId: sid,
      schemaVersion: ws.schemaVersion,
      tools: listedTools.length,
      shots: planned.data.shots.length,
      exactQuoteVerified: true,
      humanApproved,
      sseNotifications: sseNotifications.length
    }
  } finally {
    sseReq?.destroy()
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const baseUrl = process.env.GUANLUO_BRIDGE_URL || 'http://127.0.0.1:4176'
  let token = process.env.GUANLUO_BRIDGE_TOKEN || ''
  if (!token) {
    token = (await readFile(new URL('../.work/agent-bridge.token', import.meta.url), 'utf8')).trim()
  }
  const summary = await runMcpHttpDemo({ baseUrl, token })
  console.log(JSON.stringify(summary, null, 2))
}
