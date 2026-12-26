import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { request as httpRequest } from 'node:http'
import WebSocket from 'ws'
import { attachAgentBridge } from '../tools/agent-bridge.mjs'

function startBridgeServer(opts = {}) {
  const token = 'test-bridge-token-0123456789abcdef'
  let address = ''
  let bridge = null
  const server = createServer((req, res) => {
    if (req.url.startsWith('/agent-bridge/')) {
      bridge.handle(req, res)
      return
    }
    res.writeHead(404)
    res.end()
  })
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      address = `127.0.0.1:${port}`
      bridge = attachAgentBridge(server, address, token, opts)
      resolve({
        server,
        port,
        address,
        token,
        close: () => new Promise(r => { bridge.close(); server.close(() => r()) })
      })
    })
  })
}

function httpCall(port, path, { method = 'GET', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ hostname: '127.0.0.1', port, path, method, headers }, res => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', c => { data += c })
      res.on('end', () => resolve({ status: res.statusCode, json: data ? JSON.parse(data) : null }))
    })
    req.on('error', reject)
    if (body !== null) req.write(body)
    req.end()
  })
}

function connectAuthedPage(address, token) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://${address}/agent-bridge`, { origin: `http://${address}` })
    ws.on('open', () => ws.send(JSON.stringify({ type: 'auth', token })))
    ws.on('message', raw => {
      const msg = JSON.parse(raw.toString())
      if (msg.type === 'auth_ok') resolve(ws)
    })
    ws.on('error', reject)
  })
}

test('bridge enforces Origin rejection, token auth, and 503 when page disconnected', async () => {
  const srv = await startBridgeServer()
  try {
    const badOrigin = await httpCall(srv.port, '/agent-bridge/health', {
      headers: { Origin: 'https://evil.example', 'X-Guanluo-Bridge-Token': srv.token }
    })
    assert.equal(badOrigin.status, 403)

    const badToken = await httpCall(srv.port, '/agent-bridge/health', {
      headers: { 'X-Guanluo-Bridge-Token': 'wrong-token' }
    })
    assert.equal(badToken.status, 403)

    const health = await httpCall(srv.port, '/agent-bridge/health', {
      headers: { 'X-Guanluo-Bridge-Token': srv.token }
    })
    assert.equal(health.status, 200)
    assert.equal(health.json.connected, false)

    const rpcNoPage = await httpCall(srv.port, '/agent-bridge/rpc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Guanluo-Bridge-Token': srv.token,
        'X-Guanluo-Controller-Id': 'ctrl-a'
      },
      body: JSON.stringify({ method: 'tools/call', params: { name: 'world.get_state', arguments: {} } })
    })
    assert.equal(rpcNoPage.status, 503)
    assert.equal(rpcNoPage.json.error.code, 'PAGE_NOT_CONNECTED')
  } finally {
    await srv.close()
  }
})

test('bridge hard-blocks remote L2 approval methods and enforces single-controller lease + concurrency=1', async () => {
  const srv = await startBridgeServer()
  let ws = null
  try {
    ws = await connectAuthedPage(srv.address, srv.token)
    ws.on('message', raw => {
      const msg = JSON.parse(raw.toString())
      if (msg.type === 'rpc') {
        const delay = msg.params?.name === 'slow.op' ? 120 : 5
        setTimeout(() => {
          ws.send(JSON.stringify({ type: 'rpc_result', id: msg.id, result: { ok: true, echoed: msg.params?.name } }))
        }, delay)
      }
    })

    // Hard-block remote approve
    const forbidden = await httpCall(srv.port, '/agent-bridge/rpc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Guanluo-Bridge-Token': srv.token,
        'X-Guanluo-Controller-Id': 'ctrl-a'
      },
      body: JSON.stringify({ method: 'approval/confirm', params: { approvalId: 'apr_1' } })
    })
    assert.equal(forbidden.status, 403)
    assert.equal(forbidden.json.error.code, 'FORBIDDEN_REMOTE_APPROVAL')

    // Valid round-trip acquires lease for ctrl-a
    const ok = await httpCall(srv.port, '/agent-bridge/rpc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Guanluo-Bridge-Token': srv.token,
        'X-Guanluo-Controller-Id': 'ctrl-a'
      },
      body: JSON.stringify({ method: 'tools/call', params: { name: 'world.get_state', arguments: {} } })
    })
    assert.equal(ok.status, 200)
    assert.equal(ok.json.ok, true)

    // Second controller is rejected with 409 CONTROLLER_LOCKED
    const locked = await httpCall(srv.port, '/agent-bridge/rpc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Guanluo-Bridge-Token': srv.token,
        'X-Guanluo-Controller-Id': 'ctrl-b'
      },
      body: JSON.stringify({ method: 'tools/call', params: { name: 'world.get_state', arguments: {} } })
    })
    assert.equal(locked.status, 409)
    assert.equal(locked.json.error.code, 'CONTROLLER_LOCKED')

    // Concurrency = 1 returns 429 BUSY
    const p1 = httpCall(srv.port, '/agent-bridge/rpc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Guanluo-Bridge-Token': srv.token,
        'X-Guanluo-Controller-Id': 'ctrl-a'
      },
      body: JSON.stringify({ method: 'tools/call', params: { name: 'slow.op', arguments: {} } })
    })
    await new Promise(r => setTimeout(r, 20))
    const p2 = await httpCall(srv.port, '/agent-bridge/rpc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Guanluo-Bridge-Token': srv.token,
        'X-Guanluo-Controller-Id': 'ctrl-a'
      },
      body: JSON.stringify({ method: 'tools/call', params: { name: 'world.get_state', arguments: {} } })
    })
    assert.equal(p2.status, 429)
    assert.equal(p2.json.error.code, 'BUSY')
    const r1 = await p1
    assert.equal(r1.status, 200)
  } finally {
    ws?.close()
    await srv.close()
  }
})

test('browser sources contain no private endpoint or server-injected attributes', async () => {
  const { readdir, readFile } = await import('node:fs/promises')
  const src = new URL('../src/', import.meta.url)
  for (const file of await readdir(src, { recursive: true })) {
    if (!/\.(?:m?js|css|html)$/.test(file)) continue
    const source = await readFile(new URL(file, src), 'utf8')
    for (const forbidden of ['api.deepseek.com', '/agent-bridge', 'data-agent-bridge=', 'data-models=']) {
      assert.equal(source.includes(forbidden), false, file + ' ' + forbidden)
    }
  }
})
