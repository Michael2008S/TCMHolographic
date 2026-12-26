// Browser E2E for pure-static custom Base URL + session-only BYOK System 2 planner.
// Uses 3 loopback servers:
//   A: static release/pwa/ build (local() === false) + real guide-v1.html check
//   B: OpenAI-compatible mock gateway WITH CORS headers
//   C: OpenAI-compatible mock gateway WITHOUT CORS headers (real browser CORS rejection)
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { serve } from '../tools/pwa-server.mjs'
import { openBrowser } from './browser-pool.mjs'

const SECRET_KEY = 'sk-byok-e2e-session-999999'

async function verifyZeroLeakFiles() {
  for (const rel of ['../release/site/guide-v1.html', '../.work/web/index.html']) {
    const html = await readFile(new URL(rel, import.meta.url), 'utf8')
    assert.equal(html.includes('api.deepseek.com'), false, `${rel} must not contain api.deepseek.com`)
    assert.equal(html.includes('data-models='), false, `${rel} must not contain data-models=`)
    assert.equal(html.includes('/agent-bridge'), false, `${rel} must not contain /agent-bridge`)
  }
}

function startStaticWithReceiver(pwaRoot, receiverHtml) {
  const mime = {
    'index.html': 'text/html; charset=utf-8',
    'guide-v1.html': 'text/html; charset=utf-8',
    'review-progress.json': 'application/json',
    'app.webmanifest': 'application/manifest+json',
    'sw.js': 'text/javascript',
    'icon-192.png': 'image/png',
    'icon-512.png': 'image/png'
  }
  const server = createServer(async (req, res) => {
    const file = (req.url || '/').split('?')[0].slice(1) || 'index.html'
    if (file === 'guide-v1.html') {
      res.writeHead(200, { 'Content-Type': mime[file], 'Cache-Control': 'no-cache' })
      return res.end(receiverHtml)
    }
    const chunk = /^mesh-[a-z]+-[0-9a-f]{16}\.bin$/.test(file)
    if (!chunk && !Object.hasOwn(mime, file)) {
      res.writeHead(404)
      return res.end()
    }
    try {
      const data = await readFile(new URL(file, pwaRoot))
      res.writeHead(200, { 'Content-Type': chunk ? 'application/octet-stream' : mime[file], 'Cache-Control': 'no-cache' })
      res.end(data)
    } catch {
      res.writeHead(500)
      res.end()
    }
  })
  return server.listen(0, '127.0.0.1')
}

function startMockGateway({ cors }) {
  const requests = []
  let plannerStep = 0
  const server = createServer(async (req, res) => {
    if (cors) {
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204)
      return res.end()
    }
    if (req.method !== 'POST' || req.url !== '/v1/chat/completions') {
      res.writeHead(404)
      return res.end()
    }
    let raw = ''
    req.setEncoding('utf8')
    for await (const part of req) raw += part
    const body = JSON.parse(raw)
    requests.push({ auth: req.headers.authorization || '', body })
    if (req.headers.authorization !== `Bearer ${SECRET_KEY}`) {
      res.writeHead(401, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: { message: 'unauthorized' } }))
    }

    const systemText = body.messages?.[0]?.content || ''
    let content
    if (systemText.includes('{"ok":true}')) {
      content = JSON.stringify({ ok: true })
    } else if (systemText.includes('中文科普老师')) {
      const user = JSON.parse(body.messages?.[1]?.content || '{}')
      const first = user.passages?.[0] || { id: 'LU', scene: 'none' }
      content = JSON.stringify({
        lines: ['这是经由会话 BYOK 跨源中转生成的科普说明。'],
        refs: [first.id],
        scene: first.scene
      })
    } else if (systemText.includes('编排三维科普分镜')) {
      const choices = JSON.parse(body.messages?.[1]?.content || '[]')
      const shots = choices.filter(c => c.required).map(c => ({ index: c.index, seconds: 11, view: 'front', axis: 'z' }))
      content = JSON.stringify({ shots })
    } else if (systemText.includes('为三维导览选择这轮要执行的资料工具')) {
      const ctx = JSON.parse(body.messages?.[1]?.content || '{}')
      content = JSON.stringify({ tools: ctx.pending || [] })
    } else if (systemText.includes('按主题、受众及镜头顺序选节奏')) {
      content = JSON.stringify({ pace: 'P0', focus: 'contrast' })
    } else if (systemText.includes('观络导览撰稿人')) {
      const payload = JSON.parse(body.messages?.[1]?.content || '{}')
      const picks = Object.fromEntries(Object.keys(payload.shots || {}).map(k => [k, 'A']))
      content = JSON.stringify(picks)
    } else if (systemText.includes('为待审图谱编排通俗导读')) {
      const payload = JSON.parse(body.messages?.[1]?.content || '{}')
      const count = (payload.triples || []).length || 1
      const picks = { intro: 0, focus: 0, ask: 0 }
      for (let i = 0; i < count; i++) picks['line' + i] = 0
      content = JSON.stringify(picks)
    } else {
      plannerStep++
      if (plannerStep === 1) {
        content = JSON.stringify({ action: 'tool', tool: 'viewport.set_layers', arguments: { bones: false } })
      } else if (plannerStep === 2) {
        content = JSON.stringify({ action: 'tool', tool: 'creator.capture_frame', arguments: { label: 'E2E 采集分镜' } })
      } else if (plannerStep === 3) {
        content = JSON.stringify({ action: 'tool', tool: 'knowledge.search_classics', arguments: { query: '肺经', lang: 'zh-CN' } })
      } else {
        content = JSON.stringify({ action: 'done', reply: '已隐藏骨骼图层、采集分镜并检索肺经古籍，内容仅供科普参考，待专业复核。' })
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ choices: [{ message: { content } }] }))
  })
  return { server, requests, resetSteps: () => { plannerStep = 0 } }
}

await verifyZeroLeakFiles()
const pwaRoot = new URL('../release/pwa/', import.meta.url)
const receiverHtml = await readFile(new URL('../release/site/guide-v1.html', import.meta.url), 'utf8')
const serverA = startStaticWithReceiver(pwaRoot, receiverHtml)
const gwB = startMockGateway({ cors: true })
const gwC = startMockGateway({ cors: false })
gwB.server.listen(0, '127.0.0.1')
gwC.server.listen(0, '127.0.0.1')
// Unused import check safeguard for pwa-server
assert.equal(typeof serve, 'function')

let browser
try {
  await Promise.all([once(serverA, 'listening'), once(gwB.server, 'listening'), once(gwC.server, 'listening')])
  const originA = `http://127.0.0.1:${serverA.address().port}`
  const baseB = `http://127.0.0.1:${gwB.server.address().port}/v1`
  const baseC = `http://127.0.0.1:${gwC.server.address().port}/v1`

  browser = await openBrowser(process.env.GUANLUO_GROUP_BROWSER)
  const pageErrors = []
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, offline: false })
  const p = await context.newPage()
  p.setDefaultTimeout(20000)
  p.on('pageerror', e => pageErrors.push(e.message))

  // 1. QR guide receiver page MUST hide #agentByokBtn
  await p.goto(`${originA}/guide-v1.html`, { timeout: 100000 })
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.click('#agentModeToggle')
  await p.waitForSelector('body.agentFirst #agentDock')
  assert.equal(await p.locator('#agentByokBtn').isVisible(), false, 'BYOK button must stay hidden on guide-v1.html')
  await p.click('#agentExitMode')

  // 2. Pure-static public build (local() === false)
  await p.goto(`${originA}/index.html`, { timeout: 100000 })
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.click('#agentModeToggle')
  await p.waitForSelector('body.agentFirst #agentByokBtn:not([hidden])')
  assert.equal(await p.locator('#agentS2ConsentLabel').isVisible(), false, 'consent must be hidden before BYOK config')

  // 3. Test CORS-blocked gateway C -> clear diagnostic, key never echoed
  await p.click('#agentByokBtn')
  await p.waitForSelector('.agentByokForm')
  await p.fill('#agentByokBaseUrl', baseC)
  await p.fill('#agentByokModel', 'deepseek-flash')
  await p.fill('#agentByokKey', SECRET_KEY)
  await p.click('#agentByokTest')
  await p.waitForFunction(() => document.querySelector('#agentByokResult')?.dataset?.tone === 'error')
  const corsText = await p.textContent('#agentByokResult')
  assert.match(corsText, /CORS/)
  assert.equal(corsText.includes(SECRET_KEY), false, 'error text must never echo API key')

  // 4. Test CORS-enabled gateway B -> succeeds without auto-saving
  await p.fill('#agentByokBaseUrl', baseB)
  await p.click('#agentByokTest')
  await p.waitForFunction(() => document.querySelector('#agentByokResult')?.dataset?.tone === 'ok')
  assert.equal(await p.locator('#agentS2ConsentLabel').isVisible(), false, 'test connection must not auto-save')
  assert.equal(gwB.requests.length, 1)

  // 5. Save to sessionStorage only (never localStorage), consent defaults unchecked
  await p.click('#agentByokSave')
  await p.waitForFunction(() => !document.querySelector('#agentS2ConsentLabel')?.hidden)
  const storageCheck = await p.evaluate(() => ({
    sessionVal: sessionStorage.getItem('guanluo.byok.session.v1'),
    localKeys: Object.keys(localStorage).filter(k => /byok|key|secret/i.test(k)),
    keyInputVal: document.querySelector('#agentByokKey')?.value || '',
    checked: Boolean(document.querySelector('#agentS2Consent')?.checked),
    provider: document.querySelector('#agentS2Provider')?.value || ''
  }))
  assert.ok(storageCheck.sessionVal, 'config must be saved to sessionStorage')
  assert.deepEqual(storageCheck.localKeys, [], 'BYOK must never write to localStorage')
  assert.equal(storageCheck.keyInputVal, '', 'password input must be cleared after save')
  assert.equal(storageCheck.checked, false, 'S2 consent must default unchecked')
  assert.equal(storageCheck.provider, 'byok', 'provider select must default to byok on static build')

  // 6. Safety guard blocks urgent query with 0 gateway calls
  await p.check('#agentS2Consent')
  const countBeforeGuard = gwB.requests.length
  await p.fill('#agentIntentInput', '我胸口痛喘不过气怎么办')
  await p.click('#agentIntentSend')
  await p.waitForFunction(() => document.querySelector('#agentStatusLine')?.dataset?.tone === 'blocked')
  assert.equal(gwB.requests.length, countBeforeGuard, 'safety-blocked input must make 0 BYOK calls')

  // 7. Multi-step cross-origin BYOK System 2 flow + Undo
  gwB.resetSteps()
  await p.fill('#agentIntentInput', '打开骨骼图层')
  await p.click('#agentIntentSend')
  await p.waitForFunction(() => document.querySelector('#agentStatusLine')?.textContent?.includes('bones'))
  const bonesBefore = await p.evaluate(() => {
    const evt = document.querySelector('#agentTracePill')
    return Boolean(evt)
  })
  assert.equal(bonesBefore, true)

  const countBeforeS2 = gwB.requests.length
  await p.fill('#agentIntentInput', '准备展馆演示：先隐藏骨骼图层，再检索肺经古籍，最后用一句中文总结并提示待复核。')
  await p.click('#agentIntentSend')
  await p.waitForFunction(
    () => document.querySelector('#agentStatusLine')?.textContent?.includes('待专业复核'),
    null,
    { timeout: 25000 }
  )
  assert.equal(gwB.requests.length - countBeforeS2, 4, 'expected 4 cross-origin BYOK calls (layers -> capture -> classics -> done)')
  const persistedWorks = await p.evaluate(() => JSON.parse(localStorage.getItem('guanluo.works.v1') || '[]'))
  assert.equal(persistedWorks.some(w => w.name === 'E2E 采集分镜'), true, 'creator.capture_frame must persist to guanluo.works.v1')

  // 7a. Local TTS button responds safely (no pageErrors; friendly fallback when headless has no local voice)
  await p.click('#agentSpeakBtn')
  const speakStatus = await p.textContent('#agentStatusLine')
  assert.ok(speakStatus.includes('朗读') || speakStatus.includes('未检测到本机音色'), `unexpected TTS status: ${speakStatus}`)
  if (await p.getAttribute('#agentSpeakBtn', 'aria-pressed') === 'true') {
    await p.click('#agentSpeakBtn')
  }

  // 7b. Verify Undo + Redo buttons round-trip
  assert.equal(await p.locator('#agentUndoBtn').isDisabled(), false, 'Undo button should be enabled after layers edit')
  await p.click('#agentUndoBtn')
  await p.waitForFunction(() => document.querySelector('#agentStatusLine')?.textContent?.includes('已撤销'))
  assert.equal(await p.locator('#agentRedoBtn').isDisabled(), false, 'Redo button should be enabled after undo')
  await p.click('#agentRedoBtn')
  await p.waitForFunction(() => document.querySelector('#agentStatusLine')?.textContent?.includes('已重做'))

  // 7c. Plan 60s Traditional Chinese wrist guide -> L2 share QR drawer + offline reader download + quiz card
  await p.fill('#agentIntentInput', '60秒繁体左腕导览')
  await p.click('#agentIntentSend')
  await p.waitForFunction(() => document.querySelector('#agentLiveCaption')?.textContent?.includes('wrist'))
  await p.waitForSelector('#agentQuizBtn:not([hidden])')

  await p.fill('#agentIntentInput', '分享二维码')
  await p.click('#agentIntentSend')
  await p.waitForSelector('#agentApprovalHost [data-agent-approve]')
  await p.click('#agentApprovalHost [data-agent-approve]')
  await p.waitForSelector('.agentShareQr')
  const qrSize = await p.evaluate(() => {
    const c = document.querySelector('.agentShareQr')
    return { w: c?.width || 0, h: c?.height || 0 }
  })
  assert.ok(qrSize.w > 0 && qrSize.h > 0, 'QR canvas must be rendered with non-zero dimensions')
  assert.equal(await p.locator('#agentCopyShareUrl').isVisible(), true)
  const dlPromise = p.waitForEvent('download')
  await p.click('#agentDownloadOfflineReader')
  const dl = await dlPromise
  assert.match(dl.suggestedFilename(), /^guanluo-reader-.*\.html$/)

  // Quiz card: wrong option triggers review notice -> correct option passes
  await p.click('#agentQuizBtn')
  await p.waitForSelector('#agentQuizChoices button')
  await p.click('[data-agent-quiz-choice="0"]')
  await p.waitForFunction(() => document.querySelector('#agentQuizResult')?.dataset?.tone === 'error')
  await p.click('[data-agent-quiz-choice="1"]')
  await p.waitForFunction(() => document.querySelector('#agentQuizResult')?.dataset?.tone === 'ok')

  // 8. Export sanitized compliance audit report -> zero key / Bearer leak
  await p.click('#agentExportAuditBtn')
  await p.waitForSelector('.agentAuditPreview')
  const previewText = await p.textContent('.agentAuditPreview')
  assert.equal(previewText.includes(SECRET_KEY), false, 'audit preview must not contain API key')
  assert.equal(/Bearer\s+/i.test(previewText), false, 'audit preview must not contain Bearer token')

  // 8b. Classic mode reuses the exact same session BYOK config for Ask AI & planCard
  await p.click('#agentExitMode')
  await p.waitForSelector('body:not(.agentFirst)')
  if (await p.locator('#projectStop').isVisible()) await p.click('#projectStop')
  const openPocketBtn = await p.locator('#startAsk').isVisible() ? '#startAsk' : '#openPocket'
  await p.click(openPocketBtn)
  await p.waitForSelector('#pocket[open]')
  await p.waitForSelector('#pocketCloud:not([hidden])')
  await p.click('#pocketCloud > summary')
  await p.click('#pocketAgree')
  const beforeClassicChat = gwB.requests.length
  await p.fill('#pocketQuery', '为什么说肺和大肠相表里？')
  await p.click('#pocketForm button[type="submit"], #pocketForm button:last-of-type')
  await p.waitForFunction(() => document.querySelector('#pocketAnswer')?.textContent?.includes('BYOK 跨源中转生成的科普说明'), null, { timeout: 20000 })
  assert.ok(gwB.requests.length > beforeClassicChat, 'classic chat should call BYOK gateway')

  await p.fill('#pocketQuery', '用一分钟讲解当前画面')
  await p.click('#pocketForm button[type="submit"], #pocketForm button:last-of-type')
  await p.waitForSelector('.planCard summary:has-text("可选模型编排")')
  await p.click('.planCard summary:has-text("可选模型编排")')
  await p.click('.planCard button:has-text("BYOK")')
  await p.waitForFunction(() => document.querySelector('.planCard')?.textContent?.includes('11秒'), null, { timeout: 20000 })

  // 8c. Classic guideCard reuses session BYOK
  await p.fill('#pocketQuery', '肺经和大肠经的表里关系')
  await p.click('#pocketForm button[type="submit"], #pocketForm button:last-of-type')
  const hasGuideCard = await p.locator('.modelGuide summary').count()
  if (hasGuideCard > 0) {
    await p.click('.modelGuide summary')
    await p.click('.modelGuide button:has-text("BYOK")')
    await p.waitForFunction(() => document.querySelector('.modelGuide')?.textContent?.includes('图谱导读 · 待复核'), null, { timeout: 20000 })
  }

  // 8d. Classic #guideMaker uses session BYOK for model orchestration + s1 script
  await p.click('#guideDoor')
  await p.waitForSelector('#guideMaker[open]')
  await p.selectOption('#guideMaker select', 'byok')
  await p.fill('#guideMaker textarea', '用60秒讲解左腕后两线')
  await p.click('#guideMaker form button')
  await p.waitForFunction(() => document.querySelector('#guideRun')?.dataset?.mode === 'model', null, { timeout: 25000 })
  await p.click('#guideClose')

  await p.click('#agentModeToggle')
  await p.waitForSelector('body.agentFirst #agentDock')

  // 9. Clear key removes sessionStorage and hides S2 consent
  await p.click('#agentByokBtn')
  await p.waitForSelector('#agentByokClear:not([hidden])')
  await p.click('#agentByokClear')
  await p.waitForFunction(() => document.querySelector('#agentS2ConsentLabel')?.hidden === true)
  const afterClear = await p.evaluate(() => ({
    sessionVal: sessionStorage.getItem('guanluo.byok.session.v1'),
    checked: Boolean(document.querySelector('#agentS2Consent')?.checked)
  }))
  assert.equal(afterClear.sessionVal, null)
  assert.equal(afterClear.checked, false)
  assert.deepEqual(pageErrors, [])

  console.log(JSON.stringify({
    ok: true,
    corsBlockedDiagnosed: true,
    receiverIsolated: true,
    sessionOnlyStorage: true,
    guardZeroCall: true,
    byokCalls: gwB.requests.length,
    undoRedoVerified: true,
    shareQrAndOfflineVerified: true,
    quizVerified: true,
    classicByokVerified: true,
    auditClean: true,
    pageErrors: pageErrors.length
  }, null, 2))
} finally {
  if (browser) await browser.close()
  serverA.close()
  gwB.server.close()
  gwC.server.close()
}
