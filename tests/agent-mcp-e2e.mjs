// Real Chrome + opt-in local control bridge + stdio MCP Server 9-step E2E test.
// Zero paid billing, zero external requests, zero printed bridgeToken.
import assert from 'node:assert/strict'
import { fork, spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { request as httpRequest } from 'node:http'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { preview } from './preview.mjs'

function freePort() {
  return new Promise((resolve, reject) => {
    const s = createServer()
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
    s.on('error', reject)
  })
}

function startServe(port) {
  const script = fileURLToPath(new URL('../tools/serve.mjs', import.meta.url))
  const child = fork(script, ['--enable-agent-bridge'], {
    env: { ...process.env, GUANLUO_PORT: String(port), GUANLUO_TEACHER: '0' },
    stdio: ['ignore', 'ignore', 'pipe', 'ipc']
  })
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error('serve.mjs 启动超时'))
    }, 15_000)
    child.once('message', msg => {
      clearTimeout(timer)
      if (!msg?.ready || !msg?.bridgeEnabled || !msg?.bridgeToken) {
        child.kill()
        reject(new Error('serve.mjs 未启用控制桥'))
        return
      }
      resolve({ child, bridgeToken: msg.bridgeToken })
    })
    child.once('exit', code => {
      clearTimeout(timer)
      reject(new Error(`serve.mjs 提前退出 (${code})`))
    })
  })
}

function createMcpClient(bridgeUrl, bridgeToken) {
  const script = fileURLToPath(new URL('../tools/mcp-server.mjs', import.meta.url))
  const proc = spawn(process.execPath, [script], {
    env: { ...process.env, GUANLUO_BRIDGE_URL: bridgeUrl, GUANLUO_BRIDGE_TOKEN: bridgeToken },
    stdio: ['pipe', 'pipe', 'pipe']
  })
  let seq = 0
  const pending = new Map()
  const notifications = []
  const rl = createInterface({ input: proc.stdout })
  rl.on('line', line => {
    const trimmed = line.trim()
    if (!trimmed) return
    const msg = JSON.parse(trimmed)
    if (msg.id !== undefined && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(msg.error.message))
      else resolve(msg.result)
    } else if (msg.method) {
      notifications.push(msg)
    }
  })
  function call(method, params = {}) {
    const id = ++seq
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject })
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
      setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id)
          reject(new Error(`MCP 请求超时: ${method}`))
        }
      }, 25_000)
    })
  }
  async function callTool(name, args = {}) {
    const res = await call('tools/call', { name, arguments: args })
    return JSON.parse(res.content[0].text)
  }
  function close() {
    rl.close()
    proc.kill()
  }
  return { call, callTool, notifications, close }
}

function waitBridgeConnected(port, token, timeoutMs = 15_000) {
  const started = Date.now()
  return new Promise((resolve, reject) => {
    function poll() {
      const req = httpRequest({
        hostname: '127.0.0.1',
        port,
        path: '/agent-bridge/health',
        method: 'GET',
        headers: { 'X-Guanluo-Bridge-Token': token }
      }, res => {
        let data = ''
        res.setEncoding('utf8')
        res.on('data', c => { data += c })
        res.on('end', () => {
          try {
            const json = JSON.parse(data)
            if (json.connected) return resolve(true)
          } catch { /* retry */ }
          if (Date.now() - started > timeoutMs) return reject(new Error('等待页面连接控制桥超时'))
          setTimeout(poll, 150)
        })
      })
      req.on('error', () => {
        if (Date.now() - started > timeoutMs) return reject(new Error('健康检查失败'))
        setTimeout(poll, 150)
      })
      req.end()
    }
    poll()
  })
}

function rawRpc(port, token, controllerId, method, params) {
  const body = JSON.stringify({ method, params })
  return new Promise((resolve, reject) => {
    const req = httpRequest({
      hostname: '127.0.0.1',
      port,
      path: '/agent-bridge/rpc',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'X-Guanluo-Bridge-Token': token,
        'X-Guanluo-Controller-Id': controllerId
      }
    }, res => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', c => { data += c })
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }))
    })
    req.on('error', reject)
    req.end(body)
  })
}

const port = await freePort()
const bridgeUrl = `http://127.0.0.1:${port}`
const { child: serverProc, bridgeToken } = await startServe(port)
const mcp = createMcpClient(bridgeUrl, bridgeToken)
const pageErrors = []

try {
  await preview(async ({ p }) => {
    p.on('pageerror', err => pageErrors.push(err.message))
    await waitBridgeConnected(port, bridgeToken)

    // Step 1: MCP initialize, tools/list (18), resources/list (3)
    const init = await mcp.call('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'e2e', version: '1.0' } })
    assert.equal(init.serverInfo.name, 'guanluo-mcp')
    const listedTools = await mcp.call('tools/list')
    assert.equal(listedTools.tools.length, 18)
    const listedResources = await mcp.call('resources/list')
    assert.equal(listedResources.resources.length, 3)

    // Step 2: Read world state & boundaries policy
    const policyRes = await mcp.call('resources/read', { uri: 'guanluo://boundaries/policy' })
    const policy = JSON.parse(policyRes.contents[0].text)
    assert.equal(policy.clinical, false)
    assert.equal(policy.reviewStatus, 'pending')
    assert.equal(policy.neijing3dExcluded, true)

    const ws1 = await mcp.call('resources/read', { uri: 'guanluo://world/state' })
    const state1 = JSON.parse(ws1.contents[0].text)
    assert.equal(state1.schemaVersion, 'guanluo.world.v1')
    const vStart = state1.stateVersion

    // Step 3: Safety pre-flight block (0 calls, stateVersion unchanged)
    const blocked = await mcp.callTool('guide.plan', { prompt: '我胸口痛喘不过气怎么办' })
    assert.equal(blocked.ok, false)
    assert.equal(blocked.error.code, 'SAFETY_BLOCKED')
    assert.equal(blocked.stateVersion, vStart)

    // Step 4: C5 middle boundary -> text_only, share blocked
    const mid = await mcp.callTool('guide.plan', { prompt: '精确标出中焦位置', topic: 'middle', lang: 'zh-CN', seconds: 8 })
    assert.equal(mid.ok, true)
    assert.equal(mid.data.outcome, 'text_only')
    assert.equal(mid.data.shareable, false)
    const shareBlocked = await mcp.callTool('delivery.prepare_share', { target: 'qr' })
    assert.equal(shareBlocked.ok, false)
    assert.equal(shareBlocked.error.code, 'EVIDENCE_BOUNDARY_TEXT_ONLY')

    // Step 5: HK 60s Traditional Chinese guide plan (left wrist)
    const hk = await mcp.callTool('guide.plan', {
      prompt: '給第一次來香港中醫文化展的遊客做一段 60 秒繁體中文左腕導覽。',
      topic: 'wrist',
      side: 'L',
      lang: 'zh-Hant',
      seconds: 60
    })
    assert.equal(hk.ok, true)
    assert.equal(hk.data.outcome, 'ready')
    assert.equal(hk.data.shareable, true)
    assert.ok(hk.data.shots.length >= 4)

    // Step 6: Jump to shot 4 (fork:LU.hands) and verify exact classic quote
    for (let i = 0; i < 3; i++) {
      const nextRes = await mcp.callTool('playback.control', { action: 'next' })
      assert.equal(nextRes.ok, true)
    }
    const seekRes = await mcp.callTool('playback.control', { action: 'seek', progress: 0.6 })
    assert.equal(seekRes.ok, true)
    const cueRes = await mcp.callTool('evidence.get_active_cue', {})
    assert.equal(cueRes.ok, true)
    const cueText = JSON.stringify(cueRes.data)
    assert.ok(cueText.includes('從腕後直出次指內廉'), `预期第 4 镜包含「從腕後直出次指內廉」，实际: ${cueText.slice(0, 320)}`)

    // Step 7: L2 delivery.prepare_share triggers APPROVAL_REQUIRED + in-page card
    const pendingShare = await mcp.callTool('delivery.prepare_share', { target: 'qr' })
    assert.equal(pendingShare.ok, false)
    assert.equal(pendingShare.error.code, 'APPROVAL_REQUIRED')
    const approvalId = pendingShare.approval?.approvalId
    assert.ok(approvalId)
    await p.waitForSelector(`[data-agent-approve="${approvalId}"]`)

    // Step 8: Remote self-approval attempt blocked (403); human DOM click succeeds
    const evil = await rawRpc(port, bridgeToken, 'mcp-evil', 'approval/confirm', { approvalId })
    assert.equal(evil.status, 403)
    assert.equal(evil.body.error.code, 'FORBIDDEN_REMOTE_APPROVAL')

    await p.click(`[data-agent-approve="${approvalId}"]`)
    await p.waitForSelector(`[data-agent-approve="${approvalId}"]`, { state: 'detached' })

    const traceRes = await mcp.call('resources/read', { uri: 'guanluo://trace/recent' })
    const trace = JSON.parse(traceRes.contents[0].text)
    const approvedEntry = trace.find(t => t.tool === 'delivery.prepare_share' && t.state === 'ok' && String(t.source).startsWith('human_approved:'))
    assert.ok(approvedEntry, `预期 trace 中存在人工审批通过记录，实际: ${JSON.stringify(trace.slice(-5))}`)

    // Step 9: Layer mutation + session.undo restores state cleanly
    const beforeLayers = await mcp.callTool('world.get_state', { includeVisibleParts: false })
    const origBones = beforeLayers.data.viewport.layers.bones
    const toggled = await mcp.callTool('viewport.set_layers', { bones: !origBones })
    assert.equal(toggled.ok, true)
    assert.equal(toggled.data.bones, !origBones)

    const undone = await mcp.callTool('session.undo', { steps: 1 })
    assert.equal(undone.ok, true)
    const afterUndo = await mcp.callTool('world.get_state', { includeVisibleParts: false })
    assert.equal(afterUndo.data.viewport.layers.bones, origBones)

    assert.deepEqual(pageErrors, [], `页面报错: ${pageErrors.join('; ')}`)
    console.log('agent-mcp-e2e 9/9 steps passed!', {
      tools: listedTools.tools.length,
      resources: listedResources.resources.length,
      shots: hk.data.shots.length,
      notifications: mcp.notifications.length
    })
  }, { url: bridgeUrl + '/', phone: false, viewport: { width: 1280, height: 720 }, offline: false })
} finally {
  mcp.close()
  serverProc.kill()
}
