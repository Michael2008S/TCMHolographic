import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { createServer, request as httpRequest } from 'node:http'
import WebSocket from 'ws'
import { attachAgentBridge } from '../tools/agent-bridge.mjs'
import { createMcpHttpHandler } from '../tools/mcp-http.mjs'
import { generateClientConfig } from '../tools/mcp-config.mjs'

function startMcpHttpServer() {
  const token = 'test-http-mcp-token-0123456789abcdef'
  let address = ''
  let bridge = null
  let mcpHttp = null
  const server = createServer((req, res) => {
    if (req.url === '/mcp') { mcpHttp.handle(req, res); return }
    if (req.url.startsWith('/agent-bridge/')) { bridge.handle(req, res); return }
    res.writeHead(404)
    res.end()
  })
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      address = `127.0.0.1:${server.address().port}`
      bridge = attachAgentBridge(server, address, token)
      mcpHttp = createMcpHttpHandler({ bridge, address, bridgeToken: token })
      resolve({
        port: server.address().port,
        address,
        token,
        close: () => new Promise(r => { mcpHttp.close(); bridge.close(); server.close(() => r()) })
      })
    })
  })
}

function mcpReq(port, { method = 'POST', headers = {}, body = null } = {}) {
  const payload = body == null ? null : JSON.stringify(body)
  return new Promise((resolve, reject) => {
    const req = httpRequest({
      hostname: '127.0.0.1',
      port,
      path: '/mcp',
      method,
      headers: {
        ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers
      }
    }, res => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', c => { data += c })
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, json: data ? JSON.parse(data) : null }))
    })
    req.on('error', reject)
    if (payload) req.end(payload)
    else req.end()
  })
}

function connectPage(address, token) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://${address}/agent-bridge`, { origin: `http://${address}` })
    ws.on('open', () => ws.send(JSON.stringify({ type: 'auth', token })))
    ws.on('message', raw => {
      const msg = JSON.parse(raw.toString())
      if (msg.type === 'auth_ok') resolve(ws)
      if (msg.type === 'rpc') {
        ws.send(JSON.stringify({ type: 'rpc_result', id: msg.id, result: { ok: true, echoed: msg.params?.name || msg.params?.uri } }))
      }
    })
    ws.on('error', reject)
  })
}

test('Streamable HTTP /mcp enforces Origin, Bearer auth, single-controller lock, L2 block, and DELETE release', async () => {
  const srv = await startMcpHttpServer()
  let ws = null
  try {
    const badOrigin = await mcpReq(srv.port, {
      headers: { Origin: 'https://evil.example', Authorization: `Bearer ${srv.token}` },
      body: { jsonrpc: '2.0', id: 1, method: 'ping' }
    })
    assert.equal(badOrigin.status, 403)

    const badToken = await mcpReq(srv.port, {
      headers: { Authorization: 'Bearer wrong-token' },
      body: { jsonrpc: '2.0', id: 1, method: 'ping' }
    })
    assert.equal(badToken.status, 403)

    ws = await connectPage(srv.address, srv.token)

    // Session 1 initialize
    const init1 = await mcpReq(srv.port, {
      headers: { Authorization: `Bearer ${srv.token}` },
      body: { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }
    })
    assert.equal(init1.status, 200)
    const sid1 = init1.headers['mcp-session-id']
    assert.ok(sid1)

    const toolsRes = await mcpReq(srv.port, {
      headers: { Authorization: `Bearer ${srv.token}`, 'Mcp-Session-Id': sid1 },
      body: { jsonrpc: '2.0', id: 2, method: 'tools/list' }
    })
    assert.equal(toolsRes.json.result.tools.length, 18)

    const resList = await mcpReq(srv.port, {
      headers: { Authorization: `Bearer ${srv.token}`, 'Mcp-Session-Id': sid1 },
      body: { jsonrpc: '2.0', id: 3, method: 'resources/list' }
    })
    assert.equal(resList.json.result.resources.length, 3)

    // Hard-block remote L2 approval
    const evil = await mcpReq(srv.port, {
      headers: { Authorization: `Bearer ${srv.token}`, 'Mcp-Session-Id': sid1 },
      body: { jsonrpc: '2.0', id: 4, method: 'approval/confirm', params: { approvalId: 'apr_1' } }
    })
    assert.equal(evil.status, 403)

    // Valid call acquires lease
    const okCall = await mcpReq(srv.port, {
      headers: { Authorization: `Bearer ${srv.token}`, 'Mcp-Session-Id': sid1 },
      body: { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'world.get_state', arguments: {} } }
    })
    assert.equal(okCall.status, 200)
    assert.equal(JSON.parse(okCall.json.result.content[0].text).ok, true)

    // Session 2 blocked by 409 CONTROLLER_LOCKED
    const init2 = await mcpReq(srv.port, {
      headers: { Authorization: `Bearer ${srv.token}` },
      body: { jsonrpc: '2.0', id: 6, method: 'initialize', params: {} }
    })
    const sid2 = init2.headers['mcp-session-id']
    const locked = await mcpReq(srv.port, {
      headers: { Authorization: `Bearer ${srv.token}`, 'Mcp-Session-Id': sid2 },
      body: { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'world.get_state', arguments: {} } }
    })
    assert.equal(locked.status, 409)

    // DELETE session 1 releases lease so session 2 succeeds
    const del1 = await mcpReq(srv.port, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${srv.token}`, 'Mcp-Session-Id': sid1 }
    })
    assert.equal(del1.status, 204)

    const unlocked = await mcpReq(srv.port, {
      headers: { Authorization: `Bearer ${srv.token}`, 'Mcp-Session-Id': sid2 },
      body: { jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'world.get_state', arguments: {} } }
    })
    assert.equal(unlocked.status, 200)
  } finally {
    ws?.close()
    await srv.close()
  }
})

test('generateClientConfig produces clean Claude/Cursor/HTTP snippets with zero real secrets', () => {
  const claude = generateClientConfig({ client: 'claude', port: 4176 })
  const serverPath = fileURLToPath(new URL('../tools/mcp-server.mjs', import.meta.url))
  assert.deepEqual(claude.mcpServers.guanluo.args, [serverPath])
  assert.ok(claude.mcpServers.guanluo.env.GUANLUO_BRIDGE_TOKEN.includes('<paste'))

  const cursor = generateClientConfig({ client: 'cursor', port: 4188 })
  assert.deepEqual(cursor.mcpServers.guanluo.args, [serverPath])
  assert.equal(cursor.mcpServers.guanluo.env.GUANLUO_BRIDGE_URL, 'http://127.0.0.1:4188')

  const http = generateClientConfig({ client: 'http', port: 4176 })
  assert.equal(http.url, 'http://127.0.0.1:4176/mcp')
  assert.equal(http.headers.Authorization, 'Bearer ${GUANLUO_BRIDGE_TOKEN}')
  assert.throws(() => generateClientConfig({ client: 'unknown' }))
})
