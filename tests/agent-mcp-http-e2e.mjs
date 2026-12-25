// Real Chrome E2E covering:
//   1. Streamable HTTP MCP (/mcp) via tools/mcp-demo.mjs (18 tools, exact quote, L2 approve, SSE, DELETE)
//   2. Agent-First trilingual live switching (zh-CN -> zh-Hant -> en -> zh-CN)
//   3. Multi-turn coreference resolution & sanitized compliance audit report export
import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { createServer } from 'node:net'
import { request as httpRequest } from 'node:http'
import { fileURLToPath } from 'node:url'
import { preview } from './preview.mjs'
import { runMcpHttpDemo } from '../tools/mcp-demo.mjs'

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
    const timer = setTimeout(() => { child.kill(); reject(new Error('serve.mjs 启动超时')) }, 15_000)
    child.once('message', msg => {
      clearTimeout(timer)
      if (!msg?.ready || !msg?.bridgeEnabled || !msg?.bridgeToken) {
        child.kill(); reject(new Error('serve.mjs 未启用控制桥')); return
      }
      resolve({ child, bridgeToken: msg.bridgeToken })
    })
    child.once('exit', code => { clearTimeout(timer); reject(new Error(`serve.mjs 退出 (${code})`)) })
  })
}

function waitBridgeConnected(port, token, timeoutMs = 15_000) {
  const started = Date.now()
  return new Promise((resolve, reject) => {
    function poll() {
      const req = httpRequest({
        hostname: '127.0.0.1', port, path: '/agent-bridge/health', method: 'GET',
        headers: { 'X-Guanluo-Bridge-Token': token }
      }, res => {
        let data = ''
        res.setEncoding('utf8')
        res.on('data', c => { data += c })
        res.on('end', () => {
          try { if (JSON.parse(data).connected) return resolve(true) } catch { /* retry */ }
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

const port = await freePort()
const baseUrl = `http://127.0.0.1:${port}`
const { child: serverProc, bridgeToken } = await startServe(port)
const pageErrors = []

try {
  await preview(async ({ p }) => {
    p.on('pageerror', e => pageErrors.push(e.message))
    await waitBridgeConnected(port, bridgeToken)

    // 1. Run real Streamable HTTP MCP demo against the live browser page
    const demoSummary = await runMcpHttpDemo({
      baseUrl,
      token: bridgeToken,
      async onApprovalRequired(approvalId) {
        await p.waitForSelector(`[data-agent-approve="${approvalId}"]`)
        await p.click(`[data-agent-approve="${approvalId}"]`)
        await p.waitForSelector(`[data-agent-approve="${approvalId}"]`, { state: 'detached' })
      }
    })
    assert.equal(demoSummary.ok, true)
    assert.equal(demoSummary.tools, 18)
    assert.equal(demoSummary.exactQuoteVerified, true)
    assert.equal(demoSummary.humanApproved, true)

    // 2. Exit fullscreen tour bar, enter Agent-First mode & verify live trilingual switching
    if (await p.locator('#projectStop').isVisible()) {
      await p.click('#projectStop')
      await p.waitForSelector('body.focusViewer', { state: 'detached' }).catch(() => {})
    }
    const submitIntent = async text => {
      await p.fill('#agentIntentInput', text)
      await p.click('#agentIntentSend')
    }
    await p.click('#agentModeToggle')
    await p.waitForSelector('body.agentFirst #agentDock')

    await submitIntent('切换繁体')
    await p.waitForFunction(() => document.querySelector('#agentExitMode')?.textContent === '切回經典模式')
    await submitIntent('切换英文')
    await p.waitForFunction(() => document.querySelector('#agentExitMode')?.textContent === 'Back to Classic')
    await submitIntent('切换简体')
    await p.waitForFunction(() => document.querySelector('#agentExitMode')?.textContent === '切回经典模式')

    // 3. Stop active guide, test multi-turn coreference & sanitized audit export
    await submitIntent('停止导览')
    await p.waitForTimeout(100)
    await submitIntent('看看左侧肺经')
    await p.waitForFunction(() => window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.activeRoute === 'LU')
    await submitIntent('刚才那条经脉换到右侧')
    await p.waitForFunction(() => window.__guanluoAgent.getWorldState({ includeVisibleParts: false }).viewport.side === 'R')
    await submitIntent('看看刚才那个的图谱关系')
    await p.waitForSelector('#agentEvidenceDrawer:not([hidden])')

    await p.click('#agentExportAuditBtn')
    await p.waitForSelector('[data-audit-download="md"]')
    await p.waitForSelector('[data-audit-download="json"]')
    const previewText = await p.textContent('.agentAuditPreview')
    assert.ok(previewText.includes('guanluo.audit.v1'))
    assert.ok(!previewText.includes(bridgeToken), 'audit report must never leak bridgeToken')

    assert.deepEqual(pageErrors, [], `pageErrors: ${pageErrors.join('; ')}`)
    console.log('agent-mcp-http-e2e passed!', { ...demoSummary, pageErrors: 0 })
  }, { url: baseUrl + '/', phone: false, viewport: { width: 1280, height: 720 }, offline: false })
} finally {
  serverProc.kill()
}
