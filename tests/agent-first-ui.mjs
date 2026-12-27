// Browser E2E test for Phase 3 Agent-First minimalist UI mode against release/guide/local/.
// Covers desktop (1280x720), mobile (390x664), no-WebGL degradation, zero overlap, zero pageErrors.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { serve } from '../tools/pwa-server.mjs'
import { preview } from './preview.mjs'
import { openBrowser } from './browser-pool.mjs'
import { sources } from '../src/graphData.js'

function overlaps(a, b) {
  return !(a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top + 1 || a.top >= b.bottom - 1)
}

async function assertNoOverlap(p, selectors, label) {
  const rects = await p.evaluate(sels => {
    const out = []
    for (const sel of sels) {
      const el = document.querySelector(sel)
      if (!el || el.hidden) continue
      const style = getComputedStyle(el)
      if (style.display === 'none' || style.visibility === 'hidden') continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      out.push({ sel, left: r.left, top: r.top, right: r.right, bottom: r.bottom })
    }
    return { out, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth }
  }, selectors)
  assert.ok(rects.scrollW <= rects.innerW + 1, `${label}: horizontal overflow ${rects.scrollW} > ${rects.innerW}`)
  for (let i = 0; i < rects.out.length; i++) {
    for (let j = i + 1; j < rects.out.length; j++) {
      assert.equal(
        overlaps(rects.out[i], rects.out[j]),
        false,
        `${label}: overlap between ${rects.out[i].sel} and ${rects.out[j].sel}: ${JSON.stringify([rects.out[i], rects.out[j]])}`
      )
    }
  }
}

async function submitIntent(p, text) {
  await p.fill('#agentIntentInput', text)
  await p.click('#agentIntentSend')
}

const loopback = serve(new URL('../release/guide/local/', import.meta.url), 0)
try {
  await once(loopback, 'listening')
  const url = 'http://127.0.0.1:' + loopback.address().port + '/index.html'

  // 1. Desktop 1280x720 full flow
  const desktopErrors = []
  await preview(async ({ p }) => {
    p.on('pageerror', e => desktopErrors.push(e.message))
    assert.equal(await p.evaluate(() => document.body.classList.contains('agentFirst')), false, 'classic mode must be default')
    assert.equal(await p.locator('#agentMicBtn').isVisible(), false, 'mic button must stay hidden on static build')

    await p.click('#agentModeToggle')
    await p.waitForSelector('body.agentFirst #agentDock')
    await assertNoOverlap(p, ['#agentBrandBar', '#agentTracePill', '#agentDock'], 'desktop-idle')

    await p.click('#agentWorkshopOpen')
    await p.selectOption('#agentWorkshop [name=exhibit]','breath')
    await p.selectOption('#agentWorkshop [name=audience]','child')
    await p.selectOption('#agentWorkshop [name=language]','zh-Hant')
    assert.equal(await p.inputValue('#agentWorkshop [name=seconds]'),'30')
    await p.click('#agentWorkshop button')
    await p.waitForFunction(()=>document.querySelector('#agentStatusLine').textContent.includes('zh-Hant · 30s'))
    await p.click('#agentToursOpen')
    await p.click('#agentSaveGuide')
    const library = () => p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.localGuides.v1')))
    assert.match((await library())[0].code,/breath\/zh-Hant\/child/)
    await p.click('[data-open-tour]')
    await p.waitForSelector('#agentEvidenceDrawer[hidden]',{state:'attached'})
    assert.match(await p.innerText('#agentLiveCaption'), /1\/6/)
    await p.click('#agentToursOpen')
    await p.click('.guideEdition summary')
    assert.equal(await p.isDisabled('.guideEdition button:last-child'),true)
    const checks=p.locator('.guideEdition input[type=checkbox]')
    assert.equal(await checks.count(),6)
    for(const input of await checks.all())await input.check()
    await p.selectOption('.guideEdition .localChecker','B')
    await p.click('.guideEdition button:last-child')
    assert.equal((await library())[0].reviewer,'B')
    assert.ok((await library())[0].reviewed)
    await p.click('.guideEdition summary')
    await p.selectOption('.guideEdition [aria-label=语言]','en')
    await p.locator('.guideEdition input[type=number]').first().fill('9')
    await p.click('.guideEdition button:first-child')
    const [edition,original]=await library()
    assert.equal(edition.parent,original.id)
    assert.equal(edition.reviewed,null)
    assert.ok(original.reviewed)
    assert.match(edition.code,/breath\/en\/child/)
    await p.locator('[data-open-tour]').first().click()
    assert.equal(await p.getAttribute('#agentGuideSubtitle','lang'),'en')
    await p.click('#agentToursOpen')
    const latest=p.locator('.guideEdition').first()
    await latest.locator('summary').click()
    await latest.locator('.editionWording').first().selectOption('b')
    await latest.locator('button:first-child').click()
    assert.match((await library())[0].code,/^#guide\/3.*\/e1-b/)
    await p.locator('[data-open-tour]').first().click()
    await submitIntent(p,'分享二维码')
    await p.click('#agentApprovalHost [data-agent-approve]')
    assert.match(await p.innerText('.agentShareUrl'),/guide-v3.*\/e1-b/)
    assert.equal(await p.locator('.agentShareCard .guideReceiverChoice').count(),0)
    await p.click('.agentDrawerClose')
    await submitIntent(p,'帮我比较古籍中的手大指和足大指。')
    const pair=p.locator('#agentReadings article')
    assert.equal(await pair.count(),2)
    assert.deepEqual(await p.locator('#agentReadings blockquote').allTextContents(),['起於大指之端','循魚際，出大指之端'])
    assert.match(await pair.first().innerText(),/足的大趾/)
    assert.match(await pair.last().innerText(),/拇指/)
    assert.equal(await pair.first().getAttribute('aria-current'),'step')
    await submitIntent(p,'下一镜')
    assert.equal(await pair.last().getAttribute('aria-current'),'step')
    await submitIntent(p,'查看本镜出处')
    assert.match(await p.innerText('#agentEvidenceBody'),/循魚際/)
    await p.click('.agentDrawerClose')
    await submitIntent(p,'分享二维码')
    await p.click('#agentApprovalHost [data-agent-approve]')
    assert.match(await p.innerText('.agentShareUrl'),/guide-v2-plus.*digits/)
    await p.click('.agentDrawerClose')
    await submitIntent(p, '给外国游客制作一份英文中医文化导览。')
    await p.click('[data-agent-chip="右腕 · 腕后两线"]')
    await p.waitForFunction(() => document.querySelector('#agentStatusLine').textContent.includes('en · 60s'))
    assert.equal(await p.isVisible('#agentReadings'),false)
    await p.waitForSelector('#agentGuideSubtitle:visible')
    await p.click('#agentTracePill > summary')
    assert.ok(await p.locator('#agentGuideSteps details').count()>=6)
    await p.click('#agentGuideSteps details[data-step$=search_classics] summary')
    assert.match(await p.innerText('#agentGuideSteps'),/循魚際/)
    assert.match(await p.textContent('#agentGuideSteps'),/verify_evidence/)
    await p.click('#agentTracePill > summary')
    assert.equal(await p.textContent('#agentGuideSubtitle'),await p.textContent('#projectLine'))
    assert.equal(await p.getAttribute('#agentGuideSubtitle','lang'),'en')
    await p.click('#agentQuizBtn')
    assert.deepEqual(await p.locator('#agentQuizChoices strong[lang=en]').allTextContents(),['Solid gold line','Dashed teal line'])
    assert.deepEqual(await p.locator('#agentQuizChoices span[lang=zh-Hant]').allTextContents(),['循魚際，出大指之端','從腕後直出次指內廉'])
    await p.click('.agentDrawerClose')
    const previous=await p.innerText('#agentGuideSubtitle')
    for(const [prompt,notice] of [
      ['請用日語製作右腕後兩線的30秒導覽','繁體中文'],
      ['整課改成廣東話','粵語'],
      ['請製作一份右腕後兩線的三十秒導覽，先不要測驗。','測驗']
    ]){
      await submitIntent(p,prompt)
      await p.waitForFunction(text=>document.querySelector('#agentStatusLine').textContent.includes(text),notice)
      assert.equal(await p.innerText('#agentGuideSubtitle'),previous)
      assert.equal(await p.isVisible('#agentApprovalHost [data-agent-approve]'),false)
    }
    await submitIntent(p,'不要英文，請用繁體中文做30秒右腕後導覽。')
    await p.waitForFunction(()=>document.querySelector('#agentStatusLine').textContent.includes('zh-Hant · 30s'))
    assert.equal(await p.getAttribute('#agentGuideSubtitle','lang'),'zh-Hant')
    await submitIntent(p,'暂停')
    for (let n=0;n<3;n++) await submitIntent(p,'下一镜')
    await submitIntent(p,'查看本镜出处')
    const main=p.locator('#agentEvidenceBody article').filter({hasText:'R03'})
    assert.equal(await main.locator('a').getAttribute('href'),sources.GX.url)
    assert.equal(await main.locator('blockquote').innerText(),'循魚際，出大指之端')
    for(const id of ['R04','R05']){
      const rel=p.locator('#agentEvidenceBody article').filter({hasText:id})
      assert.equal(await rel.locator('a').getAttribute('href'),sources.CLASSIC.url)
      assert.equal(await rel.locator('blockquote').innerText(),'從腕後直出次指內廉')
      assert.match(await rel.innerText(),/頁碼待核/)
    }
    await p.click('.agentDrawerClose')
    const localTurn=async(text,expected)=>{
      await submitIntent(p,text)
      await p.waitForSelector('#agentIntentSend:enabled')
      const status=await p.innerText('#agentStatusLine')
      assert.match(status,expected,text+' → '+status)
      assert.equal(await p.isVisible('#agentApprovalHost [data-agent-approve]'),false)
    }
    await localTurn('製作60秒繁體中文右腕後兩線導賞。',/導覽已就緒 · 右腕 · zh-Hant · 60s · 4 鏡/)
    const sourceCaption=()=>p.locator('#projectTitle').evaluate(e=>getComputedStyle(e,'::after').content)
    assert.match(await sourceCaption(),/出處 ↗/)
    await localTurn('Next shot, please.',/Shot 2/)
    await localTurn('繼續導賞。',/播放中 · 第 2 鏡/)
    await localTurn('等一下，我沒看清楚手腕這裏。',/放大手腕/)
    assert.match(await p.innerText('#agentLiveCaption'),/第 2\/4/)
    await localTurn('Continue the tour, please.',/Playing · Shot 2/)
    await localTurn('Please pause the tour.',/Paused · Shot 2/)
    await localTurn('Show me the source for this shot.',/Sources for shot 2/)
    assert.match(await p.innerText('#agentEvidenceBody'),/循魚際/)
    assert.match(await p.innerText('#agentEvidenceDrawer'),/第 2 鏡出處/)
    assert.match(await p.innerText('#agentEvidenceBody a'),/查看原典來源/)
    await p.click('.agentDrawerClose')
    await localTurn('請顯示第 4 鏡出處。',/第 4 鏡出處/)
    assert.match(await p.innerText('#agentEvidenceDrawer'),/第 4 鏡出處/)
    assert.match(await p.innerText('#agentEvidenceBody'),/從腕後直出次指內廉/)
    assert.match(await p.innerText('#agentLiveCaption'),/第 2\/4/)
    await p.click('.agentDrawerClose')
    await localTurn('How about the other hand?',/Left wrist/)
    assert.match(await p.innerText('#projectTitle'),/左/)
    await localTurn('撤销',/已撤销/)
    assert.match(await p.innerText('#projectTitle'),/右/)
    await localTurn('How about the other hand?',/Left wrist/)
    assert.match(await p.innerText('#agentLiveCaption'),/第 2\/4/)
    const before=await p.innerText('#agentGuideSubtitle')
    await localTurn('Please make me a 10-second tour of the diaphragm for kids.',/20 to 120 seconds/)
    assert.ok(await p.isVisible('[data-agent-chip="20 s"]'))
    await localTurn('Create a 30-second tour of both wrists.',/one wrist/)
    for(const side of ['Left','Right'])assert.ok(await p.isVisible('[data-agent-chip="'+side+' wrist"]'))
    await localTurn('請用十秒製作呼吸導賞。',/導覽需要 20 至 120 秒/)
    await localTurn('Repeat this shot in English.',/entire tour or the remaining part/)
    assert.equal(await p.innerText('#agentGuideSubtitle'),before)
    await localTurn('Repeat the whole thing in English in 30 seconds.',/Left wrist · en · 30s · 4 shots/)
    assert.match(await sourceCaption(),/Sources ↗/)
    assert.match(await p.innerText('#agentLiveCaption'),/第 1\/4/)
    await localTurn('Next shot',/Shot 2/)
    await localTurn('Can you show me where this quote is from?',/Sources for shot 2/)
    const evidence=await p.innerText('#agentEvidenceDrawer')
    for(const part of ['Shot 2 evidence','循魚際，出大指之端','Zhongyi Dianji transcription','4.31 / 1',
      'Pending specialist review','Editorial note','Open source'])assert.ok(evidence.includes(part),part)
    assert.doesNotMatch(evidence,/编者说明|查看原典来源|待专业复核/)
    await p.click('.agentDrawerClose')
    await localTurn('Shorten the remaining shots to 24 seconds in English.',/Left wrist · en · 24s · 3 shots/)
    assert.match(await p.innerText('#agentLiveCaption'),/第 1\/3/)
    await localTurn('Show sources for shot 4.',/3 shots/)
    await localTurn('Show me the source for the third shot.',/Sources for shot 3/)
    assert.match(await p.innerText('#agentEvidenceDrawer'),/Shot 3 evidence/)
    assert.match(await p.innerText('#agentLiveCaption'),/第 1\/3/)
    await p.click('.agentDrawerClose')
    await submitIntent(p, '制作180秒儿童呼吸导览')
    await p.click('[data-agent-chip="120 s"]')
    await p.waitForFunction(() => document.querySelector('#agentStatusLine').textContent.includes('breath'))
    await submitIntent(p, '分享二维码')
    await p.click('#agentApprovalHost [data-agent-approve]')
    await p.waitForSelector('#agentCopyShareUrl')
    assert.equal(await p.locator('.agentShareQr').count(),1)
    const popupUrl=await p.innerText('.agentShareUrl')
    assert.match(popupUrl,/guide-v2-plus\/#guide\/2\/1\/breath\/zh-CN\/child\//)
    await p.selectOption('.agentShareCard .guideReceiverChoice','fast')
    assert.equal(await p.getAttribute('.agentShareUrl','href'),popupUrl.replace('guide-v2-plus/','guide-v3/'))
    assert.match(await p.innerText('.agentShareUrl'),/guide-v3\/#guide\/2\/1\/breath\/zh-CN\/child\//)
    const received = p.waitForEvent('download')
    await p.click('#agentDownloadOfflineReader')
    const artifact = await received
    const offline = await (await import('node:fs/promises')).readFile(await artifact.path(),'utf8')
    assert.ok(offline.includes(new URL(popupUrl).hash))
    assert.doesNotMatch(offline,/<script/i)
    await p.click('#agentUndoBtn')
    assert.equal(await p.locator('.agentShareQr').count(),0)
    await p.click('#agentRedoBtn')
    assert.equal(await p.locator('#agentCopyShareUrl').count(),0)
    await submitIntent(p, '分享二维码')
    await p.click('#agentApprovalHost [data-agent-reject]')
    assert.equal(await p.locator('.agentShareQr').count(),0)

    await submitIntent(p, '60秒繁体左腕导览')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption')?.textContent?.includes('wrist'))

    await submitIntent(p, '查看本镜出处')
    await p.waitForSelector('#agentEvidenceDrawer:not([hidden])')
    await submitIntent(p, '继续')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption').textContent.includes('播放中'))
    assert.equal(await p.isVisible('#agentEvidenceDrawer'),false)
    await submitIntent(p, '等一下，我没看清楚手腕这里。')
    await p.waitForFunction(() => document.querySelector('#agentStatusLine').textContent.includes('放大手腕'))
    assert.match(await p.innerText('#agentLiveCaption'), /第 1\/4.*已暂停/)
    await submitIntent(p, '查看本镜出处')
    await p.waitForSelector('#agentEvidenceDrawer:not([hidden])')
    await p.click('#agentPauseTakeoverBtn')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption').textContent.includes('播放中'))
    assert.equal(await p.isVisible('#agentEvidenceDrawer'),false)
    await submitIntent(p, '暂停')
    for (let i = 0; i < 3; i++) {
      await submitIntent(p, '下一镜')
      const expected = `第 ${i + 2}/`
      await p.waitForFunction(()=>document.querySelector('#agentGuideSubtitle').textContent===document.querySelector('#projectLine').textContent)
      await p.waitForFunction(exp => document.querySelector('#agentLiveCaption')?.textContent?.includes(exp), expected)
    }

    await submitIntent(p, '查看本镜出处')
    await p.waitForSelector('#agentEvidenceDrawer:not([hidden])')
    await assertNoOverlap(p, ['#agentBrandBar', '#agentTracePill', '#agentEvidenceDrawer', '#agentDock'], 'desktop-evidence')
    await p.click('.agentDrawerClose')
    await p.waitForSelector('#agentEvidenceDrawer[hidden]', { state: 'attached' })

    await submitIntent(p, '分享二维码')
    await p.waitForSelector('#agentApprovalHost [data-agent-approve]')
    await assertNoOverlap(p, ['#agentBrandBar', '#agentTracePill', '#agentApprovalHost', '#agentDock'], 'desktop-approval')
    await p.click('#agentApprovalHost [data-agent-approve]')
    await p.waitForSelector('#agentApprovalHost [data-agent-approve]', { state: 'detached' })

    await submitIntent(p, '关闭骨骼图层')
    await p.waitForFunction(() => !document.querySelector('#agentUndoBtn')?.disabled)
    await p.click('#agentUndoBtn')
    await p.waitForFunction(() => document.querySelector('#agentStatusLine')?.textContent?.includes('已撤销'))

    await submitIntent(p, '制作60秒繁体中文右腕后两线导览')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption').textContent.includes('第 1/4'))
    for (const step of [2,3]) {
      await submitIntent(p, '下一镜')
      await p.waitForFunction(n => document.querySelector('#agentLiveCaption').textContent.includes('第 ' + n + '/4'),step)
    }
    await submitIntent(p, '换到左手，从背面看。')
    await p.waitForFunction(() => document.querySelector('#agentStatusLine').textContent.includes('L · 第 3 镜 · rear'))
    assert.match(await p.innerText('#agentLiveCaption'), /第 3\/4/)
    await submitIntent(p, '剩下的改成英文')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption').textContent.includes('第 1/2'))
    assert.match(await p.innerText('#agentStatusLine'), /en.*30s/)

    await submitIntent(p, '请在人体模型上精确标出中焦的位置。')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption').dataset.topic==='middle')
    assert.equal(await p.locator('#projection').isVisible(), false)
    assert.match(await p.innerText('#agentEvidenceBody'),/灵枢|靈樞/)
    assert.match(await p.innerText('#agentEvidenceBody'),/待专业复核/)
    assert.equal(await p.locator('#agentEvidenceBody a[href^="https://"]').count(),1)
    assert.equal(await p.locator('[data-agent-chip="分享二维码"]').count(),0)
    assert.equal(await p.locator('#agentCopyShareUrl').count(), 0)
    await submitIntent(p, '分享二维码')
    await p.waitForFunction(() => document.querySelector('#agentStatusLine').dataset.errorCode==='EVIDENCE_BOUNDARY_TEXT_ONLY')
    assert.equal(await p.locator('#agentApprovalHost [data-agent-approve]').count(), 0)
    await submitIntent(p, '撤销')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption').textContent.includes('第 1/2'))
    await p.click('#agentExitMode')
    assert.equal(await p.evaluate(() => document.body.classList.contains('agentFirst')), false)
    assert.deepEqual(desktopErrors, [])
  }, { url, phone: false, viewport: { width: 1280, height: 720 }, offline: false })

  // 2. Mobile 390x664 layout & non-overlap (enter via #pocket -> #agentModePocketBtn)
  const mobileErrors = []
  await preview(async ({ p }) => {
    p.on('pageerror', e => mobileErrors.push(e.message))
    const openBtn = await p.locator('#openPocket').isVisible() ? '#openPocket' : '#startAsk'
    await p.click(openBtn)
    await p.waitForSelector('#pocket[open]')
    await p.click('#agentModePocketBtn')
    await p.waitForSelector('body.agentFirst #agentDock')
    await assertNoOverlap(p, ['#agentBrandBar', '#agentTracePill', '#agentDock'], 'mobile-idle')

    await submitIntent(p, '60秒繁体左腕导览')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption')?.textContent?.includes('wrist'))
    await submitIntent(p, '分享二维码')
    await p.waitForSelector('#agentApprovalHost [data-agent-reject]')
    await assertNoOverlap(p, ['#agentBrandBar', '#agentTracePill', '#agentApprovalHost', '#agentDock'], 'mobile-approval')
    await p.click('#agentApprovalHost [data-agent-reject]')
    await p.waitForSelector('#agentApprovalHost [data-agent-reject]', { state: 'detached' })

    await submitIntent(p,'分享二维码')
    await p.click('#agentApprovalHost [data-agent-approve]')
    await p.waitForSelector('canvas.agentShareQr')
    for(const size of [{width:390,height:664},{width:320,height:568},{width:706,height:390}]){
      await p.setViewportSize(size)
      await p.click('#agentCopyShareUrl')
      await p.waitForFunction(()=>{
        const qr=document.querySelector('.agentShareQr').getBoundingClientRect()
        return [qr.left+1,qr.right-1].every(x=>[qr.top+1,qr.bottom-1].every(y=>
          document.elementFromPoint(x,y)?.classList.contains('agentShareQr')))
      })
    }
    await p.click('.agentDrawerClose')
    await p.setViewportSize({width:390,height:664})
    await p.click('#agentExitMode')
    assert.equal(await p.evaluate(() => document.body.classList.contains('agentFirst')), false)
    assert.deepEqual(mobileErrors, [])
  }, { url, phone: false, viewport: { width: 390, height: 664 }, offline: false })

  // A trial link must not change saved preferences, run a query, or
  // authorize a model. Guide links always keep the receiving UI.
  await preview(async ({p})=>{
    await p.waitForSelector('body.agentFirst #agentWorkshopOpen')
    assert.match(await p.innerText('#agentStatusLine'),/本机规则/)
    assert.equal(await p.inputValue('#agentIntentInput'),'')
    assert.equal(await p.evaluate(()=>localStorage.getItem('guanluo.uiMode.v1')),null)
    assert.equal(await p.isChecked('#agentDock input[type=checkbox]'),false)
    await submitIntent(p,'将当前三维画面制作成一段可以分享的科普内容。')
    await p.waitForSelector('[data-agent-chip="右侧脾经 · 图示卡"]')
    assert.match(await p.innerText('#agentStatusLine'),/当前画面不能直接/)
    assert.equal(await p.locator('canvas.agentShareQr, [data-agent-approve]').count(),0)
    await p.click('[data-agent-chip="右侧脾经 · 图示卡"]')
    await p.waitForFunction(()=>document.querySelector('#agentStatusLine').textContent.includes('frame'))
    await submitIntent(p,'分享二维码')
    await p.click('#agentApprovalHost [data-agent-approve]')
    assert.ok((await p.innerText('.agentShareUrl')).includes('route%3ASP%3AR'))
    await p.click('.agentDrawerClose')
    for(const [scene,token] of [['spleenL','route%3ASP%3AL'],['mitral','frame%3Acardiac.4.eject']]){
      await p.click('#agentWorkshopOpen')
      await p.selectOption('#agentWorkshop [name=exhibit]',scene)
      assert.equal(await p.inputValue('#agentWorkshop [name=seconds]'),'8')
      await p.click('#agentWorkshop button')
      await p.waitForFunction(()=>document.querySelector('#agentStatusLine').textContent.includes('frame'))
      await submitIntent(p,'分享二维码')
      await p.click('#agentApprovalHost [data-agent-approve]')
      assert.ok((await p.innerText('.agentShareUrl')).includes(token))
      await p.click('.agentDrawerClose')
    }
    await p.goto(url)
    await p.waitForSelector('#loading',{state:'hidden'})
    assert.equal(await p.locator('body.agentFirst').count(),0)
  },{url:url+'?agent=1&consent=1&prompt=share',phone:false,offline:false})

  // 3. No-WebGL graceful degradation (run with openBrowser directly since preview.mjs fails on intentional WebGL error logs)
  const noGlErrors = []
  const browser = await openBrowser(process.env.GUANLUO_GROUP_BROWSER)
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, offline: false })
    const p = await context.newPage()
    p.setDefaultTimeout(16000)
    p.on('pageerror', e => noGlErrors.push(e.message))
    await p.addInitScript(() => {
      if (window === top) localStorage.setItem('guanluo:flash-chat', 'off')
      const orig = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null
        return orig.call(this, type, ...args)
      }
    })
    await p.goto(url, { timeout: 100000 })
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.waitForSelector('#displayIssue[open]')
    await p.click('#agentNoWebglEnter')
    await p.waitForSelector('body.agentFirst #agentNoWebglBanner:not([hidden])')

    await submitIntent(p, '查原文')
    await p.waitForFunction(() => document.querySelector('#agentEvidenceDrawer')?.textContent?.includes('古籍检索'))

    await submitIntent(p, '中焦')
    await p.waitForFunction(() => document.querySelector('#agentLiveCaption')?.dataset.outcome==='text_only')

    await submitIntent(p, '看背面')
    await p.waitForFunction(() => document.querySelector('#agentStatusLine')?.textContent?.includes('WEBGL_UNAVAILABLE'))
    assert.deepEqual(noGlErrors, [])
  } finally {
    await browser.close()
  }

  console.log('agent-first-ui: desktop, mobile, and no-WebGL degradation all passed!')
} finally {
  loopback.close()
}
