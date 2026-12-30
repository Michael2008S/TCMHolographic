// Optional Agent-First minimalist UI mode (default OFF; Classic UI preserved).
// Full trilingual (zh-CN / zh-Hant / en), multi-turn memory, sanitized audit export.
import css from './agentMode.css'
import { shelfTitle, showShelf } from './guideShelf.js'
import { importGuide } from './guideDelivery.js'
import { quizCaptions, showQuizChoice } from './guideQuiz.js'
import { guideChoice } from './agentRouter.js'
import { requestLanguage } from './guideConstraints.js'
import { exhibitFrames } from './guideTask.js'
import { guideRanges } from './guideDecision.js'
import { classifyTraceEvent } from './guideUI.js'
import { availableLiveProviders } from './agentPlannerClient.js'
import { activeLanguage } from './studyLanguages.js'
import { agentCopy, localizeTraceBadge } from './agentLocale.js'
import { buildAuditReport, assertAuditClean, formatAuditMarkdown } from './agentAudit.js'
import { isGuideReceiverPage, loadByokConfig, saveByokConfig, clearByokConfig, testByokConnection } from './agentByokClient.js'
import { drawQr, receiverChoice } from './localQr.js'
import { localVoices, splitSpeech, recordedLines } from './voice.js'
import {
  createStaticClipPlayer,
  formatSpokenSegment,
  isBrowserNeuralVoiceEnabled,
  isNativeSpeechSynthesis,
  lookupStaticClip,
  selectVoices,
  setBrowserNeuralVoiceEnabled
} from './staticSpeech.js'

const UI_MODE_KEY = 'guanluo.uiMode.v1'

function el(tag, attrs = {}, text = '') {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue
    if (k === 'className') node.className = v
    else node.setAttribute(k, String(v))
  }
  if (text) node.textContent = text
  return node
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function mountAgentModeUI({ bus, router, local = () => false, getDictation = () => 'off' }) {
  if (typeof document === 'undefined') return null
  const c0 = agentCopy(activeLanguage())

  if (!document.getElementById('agentModeStyle')) {
    const style = document.createElement('style')
    style.id = 'agentModeStyle'
    style.textContent = css
    document.head.appendChild(style)
  }

  // Toggle button inside existing header tools (hidden on <=820px via CSS)
  const headTools = document.querySelector('.headTools')
  const toggleBtn = document.getElementById('agentModeToggle') || el('button', {
    id: 'agentModeToggle',
    type: 'button',
    'data-agent-mode-toggle': '',
    'aria-pressed': 'false',
    title: c0.toggleTitle
  }, c0.toggleAgent)
  if (headTools && !toggleBtn.parentNode) {
    const helpBtn = document.getElementById('help')
    if (helpBtn) headTools.insertBefore(toggleBtn, helpBtn)
    else headTools.appendChild(toggleBtn)
  }

  // Secondary compact entry inside #pocket header for <=820px mobile/tablet viewports
  const pocketDialog = document.getElementById('pocket')
  const pocketHead = pocketDialog?.querySelector('.dialogHead')
  if (pocketHead && !document.getElementById('agentModePocketBtn')) {
    const pocketBtn = el('button', {
      id: 'agentModePocketBtn',
      type: 'button',
      title: c0.toggleTitle
    }, 'Agent')
    pocketBtn.onclick = () => {
      try { if (pocketDialog.open) pocketDialog.close() } catch { /* ignore */ }
      setMode(true)
    }
    const closeBtn = document.getElementById('pocketClose')
    if (closeBtn) pocketHead.insertBefore(pocketBtn, closeBtn)
    else pocketHead.appendChild(pocketBtn)
  }

  // Build Agent-First root overlay
  const root = el('div', { id: 'agentFirstRoot', 'aria-label': c0.brandTitle })

  const brandBar = el('div', { id: 'agentBrandBar' })
  const brandTitle = el('strong', {}, c0.brandTitle)
  const boundaryPill = el('span', { className: 'agentBoundaryPill' }, c0.boundaryPill)
  const exitBtn = el('button', { id: 'agentExitMode', type: 'button' }, c0.exitClassic)
  brandBar.append(brandTitle, boundaryPill, exitBtn)

  const tracePill = el('details', { id: 'agentTracePill' })
  const traceSummary = el('summary', {})
  const traceList = el('div', { id: 'agentTraceList' })
  tracePill.append(traceSummary, traceList)

  const bottomStack = el('div', { id: 'agentBottomStack' })

  const drawer = el('section', { id: 'agentEvidenceDrawer', hidden: '', 'aria-label': c0.drawerTitle })
  const drawerHead = el('div', { className: 'agentDrawerHead' })
  const drawerTitle = el('strong', {}, c0.drawerTitle)
  const drawerClose = el('button', { type: 'button', className: 'agentDrawerClose' }, c0.drawerClose)
  drawerClose.onclick = () => {
    const keyField = drawerBody.querySelector('#agentByokKey')
    if (keyField) keyField.value = ''
    drawer.hidden = true
  }
  drawerHead.append(drawerTitle, drawerClose)
  const drawerBody = el('div', { id: 'agentEvidenceBody' })
  drawer.append(drawerHead, drawerBody)

  const dock = el('section', { id: 'agentDock', 'aria-label': c0.brandTitle })
  const noWebglBanner = el('div', { id: 'agentNoWebglBanner', hidden: '' }, c0.noWebglBanner)
  const liveCaption = el('div', { id: 'agentLiveCaption', hidden: '' })
  const subtitle = el('div', { id: 'agentGuideSubtitle', hidden: '', dir: 'auto' })
  const projectLine = document.getElementById('projectLine')
  const projection = document.getElementById('projection')
  const statusLine = el('div', { id: 'agentStatusLine', role: 'status', 'aria-live': 'polite' }, c0.defaultStatus)
  let guideChoices = null
  const quickChips = el('div', { id: 'agentQuickChips' })

  const form = el('form', { id: 'agentIntentForm' })
  const input = el('input', {
    id: 'agentIntentInput',
    type: 'text',
    maxlength: '160',
    autocomplete: 'off',
    'aria-label': c0.inputPlaceholder,
    placeholder: c0.inputPlaceholder
  })
  const micAvailable = Boolean(local() && getDictation() === 'mac')
  const micBtn = el('button', { id: 'agentMicBtn', type: 'button', ...(micAvailable ? {} : { hidden: '' }) }, c0.mic)
  micBtn.onclick = () => {
    const cmdBtn = document.getElementById('commandBtn')
    if (cmdBtn) cmdBtn.click()
  }
  const sendBtn = el('button', { id: 'agentIntentSend', type: 'submit' }, c0.send)
  form.append(input, micBtn, sendBtn)

  const dockActions = el('div', { id: 'agentDockActions' })
  const s2ConsentLabel = el('label', { id: 'agentS2ConsentLabel', hidden: '' })
  const s2ConsentInput = el('input', { id: 'agentS2Consent', type: 'checkbox' })
  const s2ConsentText = el('span', {}, c0.consentLabel)
  s2ConsentLabel.append(s2ConsentInput, s2ConsentText)
  const disclosure = el('small', { id: 'agentConsentDetail', hidden: '' }, c0.consentDetail)
  s2ConsentInput.setAttribute('aria-describedby', disclosure.id)
  const revokePlanner = () => { s2ConsentInput.checked = false; router.cancel() }
  s2ConsentInput.onchange = () => { if (!s2ConsentInput.checked) router.cancel() }
  const s2ProviderSelect = el('select', { id: 'agentS2Provider', 'aria-label': c0.providerAria, hidden: '' })
  s2ProviderSelect.onchange = revokePlanner
  const byokBtn = el('button', {
    id: 'agentByokBtn',
    type: 'button',
    ...(isGuideReceiverPage() ? { hidden: '' } : {})
  }, c0.byokBtn)
  const quizBtn = el('button', { id: 'agentQuizBtn', type: 'button', hidden: '' }, c0.quizBtn)
  const auditBtn = el('button', { id: 'agentExportAuditBtn', type: 'button' }, c0.exportAudit)
  const undoBtn = el('button', { id: 'agentUndoBtn', type: 'button' }, c0.undo)
  const redoBtn = el('button', { id: 'agentRedoBtn', type: 'button', disabled: '' }, c0.redo)
  const neuralVoiceBtn = el('button', {
    id: 'agentNeuralVoiceBtn',
    type: 'button',
    'aria-pressed': String(isBrowserNeuralVoiceEnabled()),
    title: c0.neuralVoiceTitle
  }, isBrowserNeuralVoiceEnabled() ? c0.neuralVoiceOn : c0.neuralVoiceOff)
  const speakBtn = el('button', { id: 'agentSpeakBtn', type: 'button', 'aria-pressed': 'false' }, c0.speak)
  const takeoverBtn = el('button', { id: 'agentPauseTakeoverBtn', type: 'button' }, c0.pauseTakeover)
  dockActions.append(s2ConsentLabel, s2ProviderSelect, byokBtn, quizBtn, auditBtn, undoBtn, redoBtn, neuralVoiceBtn, speakBtn, takeoverBtn)

  dock.append(noWebglBanner, liveCaption, subtitle, statusLine, quickChips, form, dockActions, disclosure)
  const readings=el('section',{id:'agentReadings',hidden:'',tabindex:0})
  bottomStack.append(readings, drawer, dock)
  root.append(brandBar, tracePill, bottomStack)
  document.body.appendChild(root)

  let noWebglEnterBtn = null
  let statusCustomized = false
  let speaking = false
  let speakToken = 0
  let speakTimer = null
  let activeUtterance = null
  const staticClips = createStaticClipPlayer()

  function curCopy() {
    return agentCopy(activeLanguage())
  }

  function syncNeuralVoiceBtn() {
    const c = curCopy()
    const enabled = isBrowserNeuralVoiceEnabled()
    neuralVoiceBtn.setAttribute('aria-pressed', String(enabled))
    neuralVoiceBtn.textContent = enabled ? c.neuralVoiceOn : c.neuralVoiceOff
    neuralVoiceBtn.title = c.neuralVoiceTitle
  }

  function stopSpeaking(silent = true) {
    speakToken++
    speaking = false
    clearTimeout(speakTimer)
    speakTimer = null
    staticClips.stop()
    if (activeUtterance) {
      activeUtterance = null
      try { window.speechSynthesis?.cancel?.() } catch { /* ignore */ }
    }
    speakBtn.setAttribute('aria-pressed', 'false')
    speakBtn.textContent = curCopy().speak
    if (!silent) setStatus(curCopy().speakStopped, 'info')
  }

  function readSpeakableSegments() {
    const state = bus.getWorldState({ includeVisibleParts: false })
    const segments = []
    if (state.guide?.active) {
      const projLine = document.getElementById('projectLine')?.textContent?.trim()
      if (projLine) segments.push({ text: projLine, publicText: true, isClassical: false })
      else if (!liveCaption.hidden && liveCaption.textContent?.trim()) {
        segments.push({ text: liveCaption.textContent.trim(), publicText: true, isClassical: false })
      }
    }
    if (!segments.length && !drawer.hidden && !drawerBody.querySelector('.agentByokForm')) {
      const firstItem = drawerBody.querySelector('.agentEvidenceItem')
      const quote = firstItem?.querySelector('blockquote')?.textContent?.trim()
      const plain = firstItem?.querySelector('p')?.textContent?.trim()
      const heading = firstItem?.querySelector('strong')?.textContent?.trim()
      if (quote) {
        segments.push({ text: quote, publicText: true, isClassical: true })
        if (plain) segments.push({ text: plain, publicText: true, isClassical: false })
      } else {
        if (heading) segments.push({ text: heading, publicText: true, isClassical: false })
        if (plain) segments.push({ text: plain, publicText: true, isClassical: false })
      }
    }
    if (!segments.length && statusLine.textContent?.trim()) {
      segments.push({ text: statusLine.textContent.trim(), publicText: false, isClassical: false })
    }
    return segments
  }

  function startSpeaking() {
    const c = curCopy()
    if (speaking) { stopSpeaking(false); return }
    const rawSegments = readSpeakableSegments()
    const queue = []
    for (const seg of rawSegments) {
      for (const line of (seg.publicText && staticClips.supported() ? recordedLines : splitSpeech)(seg.text)) {
        if (queue.length < 16) queue.push({ text: line, publicText: seg.publicText, isClassical: seg.isClassical })
      }
    }
    if (!queue.length) { setStatus(c.speakEmpty, 'info'); return }

    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
    const useEnhanced = isNativeSpeechSynthesis()
    const allowNeural = useEnhanced && isBrowserNeuralVoiceEnabled()
    const hasStatic = staticClips.supported()
    const token = ++speakToken
    let spokeAny = false
    speaking = true
    speakBtn.setAttribute('aria-pressed', 'true')
    speakBtn.textContent = c.stopSpeak
    setStatus(c.speaking, 'info')

    const pickVoice = (lang, allowRemote) => {
      if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return null
      const list = synth.getVoices() || []
      return allowRemote ? selectVoices(list, lang, { allowBrowserNeural: true })[0] : localVoices(list, lang)[0]
    }

    const next = () => {
      if (token !== speakToken) return
      const item = queue.shift()
      if (!item) {
        stopSpeaking(true)
        if (!spokeAny) setStatus(curCopy().speakNoVoice, 'info')
        return
      }
      const hasHan = /\p{Script=Han}/u.test(item.text)
      const lang = !hasHan && /[A-Za-z]{3,}/.test(item.text)
        ? 'en'
        : activeLanguage() === 'en' && hasHan
          ? 'zh-CN'
          : activeLanguage()
      const phrase = useEnhanced
        ? formatSpokenSegment(item.text, { language: lang, rate: 1, sectionEnd: !queue.length, isClassical: item.isClassical })
        : { text: item.text, rate: 0.98, pitch: 1, pause: 160 }
      const clipUrl = hasStatic && item.publicText ? lookupStaticClip(lang, item.text) : null
      const speakWithSynth = () => {
        if (token !== speakToken) return
        const voice = pickVoice(lang, allowNeural && item.publicText)
        if (!voice) {
          if (queue.length) { next(); return }
          stopSpeaking(true)
          if (!spokeAny) setStatus(curCopy().speakNoVoice, 'info')
          return
        }
        spokeAny = true
        const u = new SpeechSynthesisUtterance(phrase.text)
        activeUtterance = u
        u.voice = voice
        u.lang = voice.lang
        u.rate = phrase.rate
        if (useEnhanced && typeof phrase.pitch === 'number') u.pitch = phrase.pitch
        u.onend = () => {
          if (token !== speakToken || activeUtterance !== u) return
          activeUtterance = null
          if (queue.length && useEnhanced) speakTimer = setTimeout(next, phrase.pause)
          else next()
        }
        u.onerror = () => {
          if (token === speakToken && activeUtterance === u) {
            stopSpeaking(true)
            setStatus(curCopy().speakNoVoice, 'info')
          }
        }
        try { synth.speak(u) } catch { stopSpeaking(true); setStatus(curCopy().speakNoVoice, 'info') }
      }
      if (clipUrl) {
        const nextUrl = queue[0] && queue[0].publicText ? lookupStaticClip(lang, queue[0].text) : null
        staticClips.playClip(clipUrl, {
          rate: 1,
          nextUrl,
          onStart() {
            if (token === speakToken) spokeAny = true
          },
          onEnd() {
            if (token !== speakToken) return
            if (queue.length) speakTimer = setTimeout(next, phrase.pause)
            else next()
          }
        }).catch(err => {
          if (token !== speakToken || err?.name === 'AbortError') return
          speakWithSynth()
        })
        return
      }
      speakWithSynth()
    }
    next()
  }

  function applyLocale() {
    const c = curCopy()
    const isAgent = document.body.classList.contains('agentFirst')
    toggleBtn.textContent = isAgent ? c.toggleClassic : c.toggleAgent
    toggleBtn.title = c.toggleTitle
    brandTitle.textContent = c.brandTitle
    boundaryPill.textContent = c.boundaryPill
    exitBtn.textContent = c.exitClassic
    noWebglBanner.textContent = c.noWebglBanner
    input.placeholder = c.inputPlaceholder
    input.setAttribute('aria-label', c.inputPlaceholder)
    micBtn.textContent = c.mic
    sendBtn.textContent = c.send
    s2ConsentText.textContent = c.consentLabel
    s2ProviderSelect.setAttribute('aria-label', c.providerAria)
    for (const opt of s2ProviderSelect.options) {
      opt.textContent = c.providerLabels[opt.value] || opt.value
    }
    const byokCfg = loadByokConfig()
    byokBtn.textContent = byokCfg ? c.byokBtnActive : c.byokBtn
    quizBtn.textContent = c.quizBtn
    auditBtn.textContent = c.exportAudit
    undoBtn.textContent = c.undo
    redoBtn.textContent = c.redo
    syncNeuralVoiceBtn()
    speakBtn.textContent = speaking ? c.stopSpeak : c.speak
    drawerClose.textContent = c.drawerClose
    root.setAttribute('aria-label', c.brandTitle)
    if (noWebglEnterBtn) noWebglEnterBtn.textContent = c.noWebglEnter
    if (!statusCustomized) statusLine.textContent = c.defaultStatus
    const byokForm = drawerBody.querySelector('.agentByokForm')
    if (byokForm && !drawer.hidden) {
      drawerTitle.textContent = c.byokHeading
      const note = byokForm.querySelector('.agentByokNote')
      if (note) note.textContent = c.byokPrivacyNote
      const labels = byokForm.querySelectorAll('.agentByokField > span')
      if (labels[0]) labels[0].textContent = c.byokBaseUrlLabel
      if (labels[1]) labels[1].textContent = c.byokModelLabel
      if (labels[2]) labels[2].textContent = c.byokKeyLabel
      const baseInput = byokForm.querySelector('#agentByokBaseUrl')
      if (baseInput) baseInput.placeholder = c.byokBaseUrlPlaceholder
      const modelInput = byokForm.querySelector('#agentByokModel')
      if (modelInput) modelInput.placeholder = c.byokModelPlaceholder
      const keyInput = byokForm.querySelector('#agentByokKey')
      if (keyInput) keyInput.placeholder = byokCfg?.apiKey ? c.byokKeySavedPlaceholder : c.byokKeyPlaceholder
      const testBtn = byokForm.querySelector('#agentByokTest')
      if (testBtn) testBtn.textContent = c.byokTest
      const saveBtn = byokForm.querySelector('#agentByokSave')
      if (saveBtn) saveBtn.textContent = c.byokSave
      const clearBtn = byokForm.querySelector('#agentByokClear')
      if (clearBtn) clearBtn.textContent = c.byokClear
    }
  }

  function setStatus(text, tone = 'info') {
    statusCustomized = true
    statusLine.textContent = text
    statusLine.dataset.tone = tone
    delete statusLine.dataset.errorCode
  }

  function renderEvidence(title, items = [], c = curCopy()) {
    drawerTitle.textContent = title
    drawerBody.replaceChildren()
    if (!items.length) {
      drawerBody.append(el('small', {}, c.drawerEmpty))
      drawer.hidden = false
      return
    }
    for (const item of items) {
      if (item.section) drawerBody.append(el('strong', {}, item.section))
      const box = el('article', { className: 'agentEvidenceItem' })
      box.dataset.playbackEvidence = ''
      if (item.heading) box.append(el('strong', {}, item.heading))
      if (item.quote) box.append(el('blockquote', { lang: 'zh-Hant' }, item.quote))
      if (item.text) box.append(el('small', {}, item.text))
      if (item.ref) box.append(el('small', {}, item.ref))
      if (item.reviewStatus) box.append(el('small', {}, c.reviewLabel(item.reviewStatus)))
      if (item.url && /^https?:\/\//i.test(item.url)) {
        box.append(el('a', { href: item.url, target: '_blank', rel: 'noreferrer' }, c.viewSource))
      }
      drawerBody.append(box)
    }
    drawer.hidden = false
  }

  function showAuditExport() {
    const c = curCopy()
    const report = buildAuditReport({
      bus,
      memory: router.getMemory?.() || null,
      lang: c.lang
    })
    const jsonText = JSON.stringify(report, null, 2)
    const mdText = formatAuditMarkdown(report, c.lang)
    assertAuditClean(jsonText)
    assertAuditClean(mdText)

    drawerTitle.textContent = c.auditHeading
    drawerBody.replaceChildren()
    const summary = el('article', { className: 'agentEvidenceItem' })
    summary.append(el('strong', {}, c.auditSummary(report.stats)))
    summary.append(el('small', {}, `Schema: ${report.schemaVersion} · piiClean: ${report.piiClean} · evidence: ${report.evidenceRefs.length}`))

    const actions = el('div', { className: 'agentAuditActions' })
    const dlMd = el('button', { type: 'button', 'data-audit-download': 'md' }, c.auditDownloadMd)
    dlMd.onclick = () => triggerDownload(`guanluo-audit-${Date.now()}.md`, mdText, 'text/markdown;charset=utf-8')
    const dlJson = el('button', { type: 'button', 'data-audit-download': 'json' }, c.auditDownloadJson)
    dlJson.onclick = () => triggerDownload(`guanluo-audit-${Date.now()}.json`, jsonText, 'application/json;charset=utf-8')
    actions.append(dlMd, dlJson)
    summary.append(actions)

    const preview = el('pre', { className: 'agentAuditPreview' }, mdText.slice(0, 1200))
    drawerBody.append(summary, preview)
    drawer.hidden = false
    setStatus(c.auditExported, 'info')
  }

  function openByokDrawer() {
    if (isGuideReceiverPage()) return
    const c = curCopy()
    const saved = loadByokConfig()
    drawerTitle.textContent = c.byokHeading
    drawerBody.replaceChildren()

    const formBox = el('div', { className: 'agentByokForm' })
    formBox.append(el('small', { className: 'agentByokNote' }, c.byokPrivacyNote))

    const baseWrap = el('label', { className: 'agentByokField' })
    baseWrap.append(el('span', {}, c.byokBaseUrlLabel))
    const baseInput = el('input', {
      id: 'agentByokBaseUrl',
      type: 'url',
      autocomplete: 'off',
      spellcheck: 'false',
      maxlength: '300',
      placeholder: c.byokBaseUrlPlaceholder
    })
    baseInput.value = saved?.baseUrl || ''
    baseWrap.append(baseInput)

    const modelWrap = el('label', { className: 'agentByokField' })
    modelWrap.append(el('span', {}, c.byokModelLabel))
    const modelInput = el('input', {
      id: 'agentByokModel',
      type: 'text',
      autocomplete: 'off',
      spellcheck: 'false',
      maxlength: '120',
      placeholder: c.byokModelPlaceholder
    })
    modelInput.value = saved?.model || ''
    modelWrap.append(modelInput)

    const keyWrap = el('label', { className: 'agentByokField' })
    keyWrap.append(el('span', {}, c.byokKeyLabel))
    const keyInput = el('input', {
      id: 'agentByokKey',
      type: 'password',
      autocomplete: 'new-password',
      spellcheck: 'false',
      autocorrect: 'off',
      autocapitalize: 'off',
      maxlength: '512',
      placeholder: saved?.apiKey ? c.byokKeySavedPlaceholder : c.byokKeyPlaceholder
    })
    keyWrap.append(keyInput)

    const result = el('output', { id: 'agentByokResult', role: 'status', 'aria-live': 'polite' })
    const setResult = (text, tone = 'info') => {
      result.textContent = text
      result.dataset.tone = tone
    }

    const actions = el('div', { className: 'agentByokActions' })
    const testBtn = el('button', { id: 'agentByokTest', type: 'button' }, c.byokTest)
    const saveBtn = el('button', { id: 'agentByokSave', type: 'button' }, c.byokSave)
    const clearBtn = el('button', { id: 'agentByokClear', type: 'button' }, c.byokClear)
    clearBtn.hidden = !saved
    actions.append(testBtn, saveBtn, clearBtn)

    const readPayload = () => {
      const current = loadByokConfig()
      return {
        baseUrl: baseInput.value.trim(),
        model: modelInput.value.trim(),
        apiKey: keyInput.value.trim() || current?.apiKey || ''
      }
    }

    testBtn.onclick = async () => {
      const copy = curCopy()
      const payload = readPayload()
      testBtn.disabled = true
      saveBtn.disabled = true
      setResult(copy.byokTesting, 'info')
      try {
        const res = await testByokConnection(payload)
        if (res.ok) setResult(copy.byokTestOk(res.model, res.ms), 'ok')
        else setResult(res.message || copy.errorFallback, 'error')
      } finally {
        testBtn.disabled = false
        saveBtn.disabled = false
      }
    }

    saveBtn.onclick = () => {
      const copy = curCopy()
      try {
        const stored = saveByokConfig(readPayload())
        keyInput.value = ''
        keyInput.placeholder = stored.apiKey ? copy.byokKeySavedPlaceholder : copy.byokKeyPlaceholder
        clearBtn.hidden = false
        setResult(copy.byokSaved, 'ok')
        renderState()
      } catch (err) {
        setResult(err?.message || copy.errorFallback, 'error')
      }
    }

    clearBtn.onclick = () => {
      const copy = curCopy()
      clearByokConfig()
      baseInput.value = ''
      modelInput.value = ''
      keyInput.value = ''
      keyInput.placeholder = copy.byokKeyPlaceholder
      clearBtn.hidden = true
      setResult(copy.byokCleared, 'info')
      renderState()
    }

    formBox.append(baseWrap, modelWrap, keyWrap, actions, result)
    drawerBody.append(formBox)
    drawer.hidden = false
  }

  function renderShareDrawer(data) {
    if (!data?.code) return
    window.dispatchEvent(new Event('guanluo:guide_share'))
    const c = curCopy()
    drawerTitle.textContent = c.shareHeading
    drawerBody.replaceChildren()
    const card = el('article', { className: 'agentEvidenceItem agentShareCard' })
    const detail = el('small', {}, data.preview?.detail)
    if (data.preview) card.append(el('strong', {}, data.preview.summary), detail)
    let currentUrl = data.url
    if (data.url) {
      const canvas = el('canvas', { className: 'agentShareQr', 'aria-label': c.shareHeading })
      try {
        // Keep each module an integer number of CSS pixels on the sender.
        drawQr(canvas, data.url, window.innerWidth <= 640 ? 160 : 216)
        card.append(canvas)
      } catch {
        card.append(el('small', {}, data.url))
      }
      card.append(el('small', {}, c.shareCodeLabel))
      const address = el('a', { className: 'agentShareUrl', href: data.url, target: '_blank', rel: 'noopener noreferrer' }, data.url)
      card.append(address)
      receiverChoice(card, data.options, c.lang, option => {
        drawQr(canvas, option.url, window.innerWidth <= 640 ? 160 : 216)
        currentUrl = address.href = address.textContent = option.url
        detail.textContent = option.preview.detail
        copyBtn.textContent = c.shareCopyLink
      })
    } else {
      card.append(el('small', {}, c.shareLocalOnly), el('small', { className: 'agentShareUrl' }, data.code))
    }
    if (data.offlineHint) card.append(el('small', {}, data.offlineHint))

    const actions = el('div', { className: 'agentAuditActions' })
    const copyBtn = el('button', { id: data.url ? 'agentCopyShareUrl' : 'agentCopyShareCode', type: 'button' }, data.url ? c.shareCopyLink : c.shareCopyCode)
    copyBtn.onclick = async () => {
      const copy = curCopy()
      try {
        await navigator.clipboard.writeText(currentUrl || data.code)
        drawer.scrollTop = 0
        copyBtn.textContent = copy.shareCopied
        setStatus(copy.shareCopied, 'info')
      } catch {
        setStatus(copy.shareCopyFailed, 'error')
      }
    }
    const dlOffline = el('button', { id: 'agentDownloadOfflineReader', type: 'button' }, c.shareDownloadOffline)
    dlOffline.onclick = async () => {
      const copy = curCopy()
      dlOffline.disabled = true
      try {
        const res = await bus.executeTool('delivery.export_offline_reader', { lang: data.lang || activeLanguage() }, { source: 'agent_ui' })
        // Delayed actions must stay tied to the exact edition approved above.
        if (res.ok && res.data?.html && res.data.code === data.code && card.isConnected) {
          triggerDownload(`guanluo-reader-${res.data.lang}-${Date.now()}.html`, res.data.html, 'text/html;charset=utf-8')
          setStatus(copy.shareOfflineDownloaded, 'info')
        } else {
          setStatus(res.error?.message || copy.actionFail, 'error')
        }
      } finally {
        dlOffline.disabled = false
      }
    }
    actions.append(copyBtn, dlOffline)
    card.append(actions)
    drawerBody.append(card)
    drawer.hidden = false
    drawer.scrollTop = 0
  }

  function openWorkshop() {
    const c = curCopy()
    const [title,subject,audience,language,time,visitor,child,create] = c.workshop
    drawerTitle.textContent = title
    drawerBody.replaceChildren()
    const pane = el('form', { id: 'agentWorkshop' })
    function field(key, caption, choices) {
      const label = el('label', {}, caption)
      const field = el('select', { name: key })
      for (const [value, text] of Object.entries(choices)) field.add(new Option(text, value))
      label.append(field)
      pane.append(label)
      return field
    }
    const labels = c.guideLabels
    const topic = field('exhibit', subject, {
      R: labels.R + ' · ' + labels.wrist, L: labels.L + ' · ' + labels.wrist,
      breath: labels.breath, digits: labels.digits,
      ...c.sceneCards, frame: labels.frame
    })
    const people = field('audience', audience, { visitor, child })
    const lang = field('language', language, { 'zh-CN':'简体中文', 'zh-Hant':'繁體中文', en:'English' })
    lang.value = c.lang
    const duration = el('label', {}, time)
    const seconds = el('input', { name:'seconds', type:'number', step:'1', required:'' })
    const limits = el('small')
    duration.append(seconds, limits)
    const key = () => ['L','R'].includes(topic.value) ? 'wrist' :
      Object.hasOwn(exhibitFrames, topic.value) ? 'frame' : topic.value
    topic.onchange = () => {
      const range = guideRanges[key()]
      seconds.min = range.min
      seconds.max = range.max
      seconds.value = range.default
      limits.textContent = range.min + '–' + range.max + ' s'
    }
    topic.onchange()
    pane.append(duration, el('button', { type:'submit' }, create))
    pane.onsubmit = event => {
      event.preventDefault()
      if (!pane.reportValidity() || sendBtn.disabled) return
      const { prompt } = guideChoice({topic:key(), side:topic.value, exhibit:topic.value, seconds:seconds.valueAsNumber,
        lang:lang.value, audience:people.value}, title)
      drawer.hidden = true
      runIntent(prompt)
    }
    drawerBody.append(pane)
    drawer.hidden = false
    topic.focus()
  }

  function openQuizDrawer() {
    const c = curCopy()
    const state = bus.getWorldState({ includeVisibleParts: false })
    const quiz = state.guide?.quiz
    if (!quiz || !Array.isArray(quiz.choices) || !quiz.choices.length) return
    drawerTitle.textContent = c.quizHeading
    drawerBody.replaceChildren()
    const card = el('article', { className: 'agentEvidenceItem' })
    card.append(el('strong', { className: 'agentQuizPrompt' }, quiz.prompt))
    const choicesWrap = el('div', { id: 'agentQuizChoices' })
    const resultOut = el('output', { id: 'agentQuizResult', role: 'status', 'aria-live': 'polite' })
    const captions = quizCaptions(state.guide, quiz)
    quiz.choices.forEach((label, idx) => {
      const btn = el('button', { type: 'button', 'data-agent-quiz-choice': String(idx) })
      showQuizChoice(btn, label, captions[idx])
      btn.onclick = async () => {
        const copy = curCopy()
        const res = await bus.executeTool('quiz.answer', { choiceIndex: idx, autoReviewOnWrong: true }, { source: 'agent_ui' })
        if (!res.ok) {
          resultOut.textContent = res.error?.message || copy.actionFail
          resultOut.dataset.tone = 'error'
          return
        }
        if (res.data?.correct) {
          resultOut.textContent = copy.quizCorrect
          resultOut.dataset.tone = 'ok'
          setStatus(copy.quizCorrect, 'info')
        } else {
          const msg = res.data?.reviewShotIndex != null
            ? copy.quizWrong(res.data.reviewShotIndex + 1)
            : copy.quizNoReview
          resultOut.textContent = msg
          resultOut.dataset.tone = 'error'
          setStatus(msg, 'info')
        }
        renderState()
      }
      choicesWrap.append(btn)
    })
    card.append(choicesWrap, resultOut)
    drawerBody.append(card)
    drawer.hidden = false
  }

  function dismissPlaybackEvidence(result) {
    if (result?.ok && result.tool === 'playback.control' && result.data?.action !== 'pause' &&
        !drawer.hidden && drawerBody.querySelector('[data-playback-evidence]')) {
      drawer.hidden = true
      drawerBody.replaceChildren()
    }
  }

  function maybeShowEvidenceFromResults(results) {
    results?.forEach(dismissPlaybackEvidence)
    const c = curCopy()
    if (results?.some(r => r.ok && ['guide.plan','guide.revise','session.undo'].includes(r.tool))) {
      stopSpeaking(true)
      drawer.hidden = true
      drawerBody.replaceChildren()
    }
    // An explicit shot lookup supersedes the research used to build that guide.
    const list = results || []
    const changed = list.findLastIndex(r => r.ok && ['guide.plan','guide.revise','session.undo'].includes(r.tool))
    const playback = list.findLastIndex(r => r.ok && r.tool === 'playback.control' && r.data?.action !== 'pause')
    const cue = list.findLast((r,i) => i > Math.max(changed, playback) && r.ok && r.tool === 'evidence.get_active_cue' && r.data?.active)
    for (const [index,res] of list.entries()) {
      if (index < playback && ['evidence.get_active_cue','knowledge.search_classics','knowledge.query_graph','review.list_basis'].includes(res?.tool)) continue
      if (!res?.ok || (cue && res !== cue && !res.tool.startsWith('delivery.'))) continue
      if (res.tool === 'delivery.prepare_share' && res.data?.code) {
        renderShareDrawer(res.data)
        return
      }
      if (res.tool === 'delivery.export_offline_reader' && res.data?.html) {
        drawerTitle.textContent = c.shareHeading
        drawerBody.replaceChildren()
        const card = el('article', { className: 'agentEvidenceItem' })
        card.append(el('strong', {}, `${c.shareDownloadOffline} · ${res.data.lang} (${res.data.bytes} B)`))
        const actions = el('div', { className: 'agentAuditActions' })
        const dlBtn = el('button', { id: 'agentDownloadOfflineReader', type: 'button' }, c.shareDownloadOffline)
        dlBtn.onclick = () => {
          triggerDownload(`guanluo-reader-${res.data.lang}-${Date.now()}.html`, res.data.html, 'text/html;charset=utf-8')
          setStatus(curCopy().shareOfflineDownloaded, 'info')
        }
        actions.append(dlBtn)
        card.append(actions)
        drawerBody.append(card)
        drawer.hidden = false
        return
      }
      if (res.tool === 'evidence.get_active_cue') {
        const ev = res.data?.evidence
        // Match the edition of the displayed tour, even when the operator
        // asks in another language or keeps the app UI in Chinese.
        const copy = res.data?.lang ? agentCopy(res.data.lang) : c
        const current = ev?.items || []
        const items = current.concat(res.data?.shotSources || []).map((it,i) => ({
          section: i === current.length ? copy.otherShotSources : '',
          heading: `${it.category || copy.drawerTitle}${it.id ? ' · ' + it.id : ''}`,
          quote: it.quote,
          text: it.note,
          ref: [it.ref,it.edition,it.revision].filter(Boolean).join(' · '),
          url: it.url,
          reviewStatus: it.reviewStatus || res.data?.reviewStatus || 'pending'
        }))
        renderEvidence(copy.evidenceHeading((res.data?.shotIndex ?? 0) + 1, res.data?.title), items, copy)
        return
      }
      if (res.tool === 'knowledge.search_classics') {
        const items = (res.data?.items || []).map(it => ({
          heading: it.id || c.drawerTitle,
          quote: it.quote,
          text: it.plain,
          ref: it.ref,
          url: it.url,
          reviewStatus: 'pending'
        }))
        renderEvidence(c.classicsHeading(res.data?.count ?? items.length), items)
        return
      }
      if (res.tool === 'review.list_basis') {
        const items = (res.data?.entries || []).map(e => ({
          heading: e.name || e.id,
          text: e.id,
          reviewStatus: e.reviewStatus || 'pending'
        }))
        renderEvidence(c.basisHeading, items)
        return
      }
      if (res.tool === 'knowledge.query_graph') {
        const edgeList = res.data?.edges || []
        const items = edgeList.slice(0, 12).map(e => ({
          heading: `${e.id} · ${e.relation}`,
          text: `${e.from} → ${e.to}`,
          ref: e.source || ''
        }))
        renderEvidence(c.basisHeading, items)
        return
      }
      if (res.tool === 'guide.plan' && res.data?.outcome === 'text_only') {
        const shot = res.data.shots?.[0]
        renderEvidence(c.textOnlyHeading, [{
          heading: shot?.title || c.textOnlyTitleFallback,
          quote: shot?.citation || '',
          text: res.data.notice || c.textOnlyFallback,
          ref: [shot?.reference,shot?.edition].filter(Boolean).join(' · '),
          url: shot?.sourceUrl,
          reviewStatus: 'pending'
        }])
        return
      }
    }
  }

  let lastUsage
  let inProgress = []
  function renderActivity(c) {
    const current = inProgress.length ? null : bus.readGuideActivity?.(c.lang)
    const steps = current?.events || inProgress
    if (!steps.length) return
    const en = c.lang === 'en', tw = c.lang === 'zh-Hant'
    const section = el('section', { id:'agentGuideSteps' })
    const mode = current?.mode === 'model' ? (en?'Model plan':tw?'模型編排':'模型编排') :
      current?.mode === 'received' ? (en?'Received':'接收') : (en?'Local rules':tw?'本機規則':'本机规则')
    const title = current ? [c.guideLabels[current.topic] || current.topic, current.language,
      current.audience === 'child' ? c.workshop[6] : c.workshop[5], current.seconds + 's', mode].join(' · ')
      : (en?'Working…':tw?'正在執行…':'正在执行…')
    section.append(el('strong',{},title))
    const expanded = new Set([...traceList.querySelectorAll('[data-step][open]')].map(node=>node.dataset.step))
    steps.forEach((step,index) => {
      const key = index+'-'+step.tool
      const line = el('details', { 'data-step':key, 'data-state':step.state })
      line.open = expanded.has(key)
      const badge = localizeTraceBadge(step,c.lang,classifyTraceEvent)
      const head = el('summary', {})
      head.append(el('span',{},(index+1)+'. '+step.name),
        el('span',{ className:'traceBadge','data-trace-kind':badge.kind },badge.badge),
        el('small',{},step.ms+' ms'))
      line.append(head,el('code',{},step.tool),el('p',{},step.detail))
      if (step.tool==='search_classics' && current) for(const source of current.sources){
        line.append(el('small',{},[source.id,source.ref,source.revision].filter(Boolean).join(' · ')))
      }
      section.append(line)
    })
    section.append(el('small',{},c.boundaryPill))
    return section
  }
  function renderTrace() {
    const c = curCopy()
    const events = bus.getRecentTrace(12)
    const latest = events.at(-1)
    const meta = localizeTraceBadge(latest, c.lang, classifyTraceEvent)
    traceSummary.replaceChildren(
      el('span', { className: 'traceBadge', 'data-trace-kind': meta.kind }, meta.badge),
      document.createTextNode(latest ? ` ${latest.tool} · ${latest.ms} ms` : ` ${c.traceReady}`)
    )
    const activity = renderActivity(c)
    traceList.replaceChildren()
    if (activity) {
      traceSummary.append(el('span',{className:'agentStepCount'},activity.querySelectorAll('details').length + (c.lang==='en'?' steps':' 步')))
      traceList.append(activity)
    }
    if (lastUsage) traceList.append(el('div', {}, c.requestsLabel + ' · ' + lastUsage.planner + ' / ' + lastUsage.guide))
    for (const evt of [...events].reverse()) {
      const m = localizeTraceBadge(evt, c.lang, classifyTraceEvent)
      const row = el('div', { className: 'agentTraceRow' })
      row.append(
        el('span', { className: 'traceBadge', 'data-trace-kind': m.kind }, m.badge),
        el('span', {}, `${evt.tool} · ${evt.ms} ms — ${evt.summary}`)
      )
      traceList.append(row)
    }
  }

  // The classic projection toolbar is hidden in Agent mode. Mirror its
  // current cue on actual projector changes, including auto-advance.
  let comparisonCode=null
  function syncReadings(g) {
    const code=g.active&&g.topic==='digits'?bus.currentGuideCode?.():null
    if(code!==comparisonCode){
      readings.replaceChildren()
      comparisonCode=code
      if(code){
        const {task,rows}=importGuide(code)
        const en=task.lang==='en',tw=task.lang==='zh-Hant'
        readings.lang=task.lang
        readings.setAttribute('aria-label',en?'Two readings of 大指':tw?'手足大指對讀':'手足大指对读')
        for(const row of rows){
          const source=row.citationData
          if(!source)continue
          const item=el('article')
          item.append(el('a',{href:source.url,rel:'noreferrer',target:'_blank'},source.ref+' ↗'),
            el('blockquote',{lang:'zh-Hant'},source.quote),
            el('p',{},(en?'Editorial note · ':tw?'編者說明 · ':'编者说明 · ')+source.plain))
          readings.append(item)
        }
      }
      readings.hidden=!readings.childElementCount
      readings.scrollTop=0
    }
    if(!readings.hidden){
      for(const [i,item] of Array.from(readings.children).entries()){
        const current=i===g.shotIndex
        if(current&&item.getAttribute('aria-current')!=='step')readings.scrollTop=item.offsetTop-readings.firstElementChild.offsetTop
        if(current)item.setAttribute('aria-current','step')
        else item.removeAttribute('aria-current')
      }
    }
  }
  function syncCaption(state) {
    syncReadings(state.guide)
    const c = curCopy()
    const g = state.guide
    const active = g.active && g.outcome !== 'text_only'
    const text = active && projection && !projection.hidden ? projectLine?.textContent || '' : ''
    subtitle.hidden = !text
    if (text !== subtitle.textContent) subtitle.textContent = text
    subtitle.lang = g.lang || c.lang
    liveCaption.hidden = !g.active
    liveCaption.dataset.outcome = g.outcome || ''
    liveCaption.dataset.topic = g.topic || ''
    if (g.active) {
      const title = c.guideLabels[g.topic]
      liveCaption.textContent = !active ? c.textOnlyCaption(g.topic) :
        c.shotCaption(title ? title + ' · ' + g.topic : g.topic, g.shotIndex, g.shotCount, g.playing)
      takeoverBtn.textContent = g.playing ? c.pauseTakeover : c.resumePlay
    } else takeoverBtn.textContent = c.pauseTakeover
  }
  if (projectLine && projection) {
    const observer = new MutationObserver(() => {
      if (document.body.classList.contains('agentFirst')) syncCaption(bus.getWorldState({ includeVisibleParts: false }))
    })
    observer.observe(projectLine, { childList:true, characterData:true, subtree:true })
    observer.observe(projection, { attributes:true, attributeFilter:['hidden'] })
  }

  function renderState() {
    const c = curCopy()
    const state = bus.getWorldState({ includeVisibleParts: false })
    noWebglBanner.hidden = state.viewport.webglAvailable !== false
    const receiver = isGuideReceiverPage()
    const byokCfg = receiver ? null : loadByokConfig()
    byokBtn.hidden = receiver
    byokBtn.textContent = byokCfg ? c.byokBtnActive : c.byokBtn
    byokBtn.dataset.active = String(Boolean(byokCfg))

    const providers = receiver ? [] : availableLiveProviders()
    const hasLivePlanner = providers.length > 0
    disclosure.hidden = !hasLivePlanner
    disclosure.textContent = c.consentDetail
    s2ConsentLabel.hidden = !hasLivePlanner
    s2ProviderSelect.hidden = !hasLivePlanner
    if (!hasLivePlanner) {
      s2ConsentInput.checked = false
      s2ProviderSelect.replaceChildren()
    } else {
      const existing = [...s2ProviderSelect.options].map(o => o.value).join(',')
      const nextKey = providers.join(',')
      if (existing !== nextKey) {
        const prev = s2ProviderSelect.value
        if (prev && !providers.includes(prev)) s2ConsentInput.checked = false
        s2ProviderSelect.replaceChildren()
        for (const id of providers) {
          s2ProviderSelect.append(new Option(c.providerLabels[id] || id, id))
        }
        if (providers.includes(prev)) s2ProviderSelect.value = prev
        else if (providers.includes('deepseek')) s2ProviderSelect.value = 'deepseek'
        else if (providers.includes('ollama')) s2ProviderSelect.value = 'ollama'
        else s2ProviderSelect.value = providers[0]
      }
    }
    takeoverBtn.hidden = state.guide.outcome === 'text_only'
    quizBtn.hidden = !(state.guide.active && state.guide.quiz && state.guide.outcome !== 'text_only')
    undoBtn.disabled = state.undoDepth <= 0
    redoBtn.disabled = state.redoDepth <= 0
    syncCaption(state)

    const chips = guideChoices?.length ? guideChoices : c.quickChips(state).map(label => ({ label, prompt: label }))
    quickChips.replaceChildren()
    if (!guideChoices?.length && !receiver && state.viewport.webglAvailable !== false) {
      const choose = el('button', { id:'agentWorkshopOpen', type:'button' }, c.workshop[0])
      choose.onclick = openWorkshop
      const saved = el('button', { id:'agentToursOpen', type:'button' }, shelfTitle(c.lang))
      saved.onclick = () => {
        interruptIntent()
        drawerTitle.textContent = shelfTitle(c.lang)
        drawer.hidden = false
        showShelf({host:drawerBody,lang:c.lang,bus,el,opened:message=>{
          drawer.hidden = true
          drawerBody.replaceChildren()
          tracePill.open = false
          setStatus(message,'info')
          renderState()
        }})
      }
      quickChips.append(choose,saved)
    }
    for (const { label, prompt, seconds, language } of chips) {
      const detail = language && !label.endsWith(' s') ? ' · ' + language + ' ' + seconds + 's' : ''
      const b = el('button', { type: 'button', 'data-agent-chip': label }, label + detail)
      b.onclick = () => runIntent(prompt)
      quickChips.append(b)
    }
    renderTrace()
  }

  let intentVersion = 0
  function interruptIntent() {
    intentVersion++
    sendBtn.disabled = false
    router.cancel()
  }

  function setMode(agentFirst, notify = true) {
    if (!agentFirst) interruptIntent()
    const changed = document.body.classList.contains('agentFirst') !== agentFirst
    document.body.classList.toggle('agentFirst', agentFirst)
    toggleBtn.setAttribute('aria-pressed', String(agentFirst))
    const c = curCopy()
    toggleBtn.textContent = agentFirst ? c.toggleClassic : c.toggleAgent
    if (notify) {
      try {
        localStorage.setItem(UI_MODE_KEY, agentFirst ? 'agent_first' : 'classic')
      } catch { /* ignore storage errors */ }
      if (changed) bus.markExternalChange('ui_mode')
    }
    if (!agentFirst) { guideChoices = null; stopSpeaking(true) }
    if (agentFirst && changed) window.dispatchEvent(new Event('guanluo:agent_mode_enter'))
    renderState()
  }

  async function runIntent(text) {
    const trimmed = String(text || '').trim()
    if (!trimmed) return
    window.dispatchEvent(new Event('guanluo:ai_interaction'))
    const c = agentCopy(requestLanguage(trimmed.normalize('NFKC'),undefined,curCopy().lang))
    const version = ++intentVersion
    sendBtn.disabled = true
    guideChoices = null
    inProgress = []
    setStatus(c.running(trimmed), 'info')
    try {
      const out = await router.handle(trimmed, {
        consent: Boolean(s2ConsentInput?.checked),
        provider: s2ProviderSelect?.value || null,
        source: 'agent_ui'
      })
      if (version !== intentVersion) return
      lastUsage = out.requests
      if (out.ok) {
        if (out.action === 'export_audit') {
          showAuditExport()
        } else {
          const reading = out.results?.some(r=>r.tool==='guide.plan' && r.ok && r.data?.outcome==='text_only')
          setStatus(reading ? c.textOnlyFallback : out.message || c.done, 'info')
          maybeShowEvidenceFromResults(out.results)
        }
      } else if (out.code === 'EVIDENCE_BOUNDARY_TEXT_ONLY') {
        setStatus(c.boundaryExplain, 'blocked')
        statusLine.dataset.errorCode = out.code
      } else if (out.code === 'SAFETY_BLOCKED') {
        setStatus(`${c.blockedPrefix}${out.message}`, 'blocked')
      } else if (out.code === 'CLARIFICATION_NEEDED') {
        guideChoices = out.choices || null
        setStatus(guideChoices || out.reason === 'missing_passage' ? out.message : c.clarifyNoReferent, 'info')
      } else if (out.code === 'APPROVAL_REQUIRED' || out.code === 'CONFLICT_UNSUPPORTED_REORDER') {
        setStatus(`${c.approvalPrefix}${out.message}`, 'approval')
      } else {
        setStatus(`${out.code ? out.code + '：' : ''}${out.message}`, 'error')
      }
    } catch (err) {
      if (version === intentVersion) setStatus(err?.message || c.errorFallback, 'error')
    } finally {
      if (version === intentVersion) sendBtn.disabled = false
      renderState()
    }
  }

  toggleBtn.onclick = () => setMode(!document.body.classList.contains('agentFirst'))
  exitBtn.onclick = () => setMode(false)
  byokBtn.onclick = () => openByokDrawer()
  quizBtn.onclick = () => openQuizDrawer()
  auditBtn.onclick = () => showAuditExport()

  form.onsubmit = e => {
    e.preventDefault()
    const val = input.value
    input.value = ''
    runIntent(val)
  }

  undoBtn.onclick = async () => {
    const c = curCopy()
    const res = await bus.executeTool('session.undo', { steps: 1 }, { source: 'agent_ui' })
    setStatus(res.ok ? (res.traceEvent?.summary || c.undoneFallback) : (res.error?.message || c.undoFailFallback), res.ok ? 'info' : 'error')
    renderState()
  }

  redoBtn.onclick = async () => {
    const c = curCopy()
    const res = await bus.executeTool('session.undo', { steps: 1, direction: 'redo' }, { source: 'agent_ui' })
    setStatus(res.ok ? (res.traceEvent?.summary || c.redoneFallback) : (res.error?.message || c.redoFailFallback), res.ok ? 'info' : 'error')
    renderState()
  }

  neuralVoiceBtn.onclick = () => {
    setBrowserNeuralVoiceEnabled(!isBrowserNeuralVoiceEnabled())
    syncNeuralVoiceBtn()
  }
  speakBtn.onclick = () => startSpeaking()

  takeoverBtn.onclick = async () => {
    stopSpeaking(true)
    const c = curCopy()
    interruptIntent()
    const state = bus.getWorldState({ includeVisibleParts: false })
    if (state.guide.active) {
      const action = state.guide.playing ? 'pause' : 'play'
      const res = await bus.executeTool('playback.control', { action }, { source: 'agent_ui' })
      dismissPlaybackEvidence(res)
      setStatus(res.ok ? (action === 'pause' ? c.pausedTakeover : c.resumedPlay) : (res.error?.message || c.actionFail), res.ok ? 'info' : 'error')
    } else {
      setStatus(c.stoppedAuto, 'info')
    }
    renderState()
  }

  bus.subscribe(evt => {
    if (evt?.type === 'guide_progress') {
      inProgress.push(evt.step)
      renderTrace()
      return
    }
    if (evt?.type === 'trace' && evt.event.tool === 'guide.plan') inProgress = []
    if (evt?.type === 'approval_request') tracePill.open = false
    // Toolbar undo/redo and control-bridge edits can bypass runIntent().
    // A previous QR must not remain attached to the new tour or to a
    // pending request that the user might decline.
    if (drawerBody.querySelector('.agentShareCard') &&
        (evt?.type === 'approval_request' || evt?.type === 'trace' && evt.event.state === 'ok' &&
         ['guide.plan','guide.revise','session.undo'].includes(evt.event.tool) ||
         evt?.type === 'state_changed' && evt.reason === 'open_local_guide')) {
      drawer.hidden = true
      drawerBody.replaceChildren()
    }
    if (evt?.type === 'approval_completed' && evt.tool === 'delivery.prepare_share' && !evt.result?.ok) {
      setStatus(evt.result?.error?.message || curCopy().actionFail, 'error')
    }
    if (evt?.type === 'approval_completed' && evt.result?.ok && evt.tool === 'delivery.prepare_share' && evt.result.data?.code) {
      setStatus(evt.result.traceEvent?.summary || curCopy().done, 'info')
      renderShareDrawer(evt.result.data)
    }
    renderState()
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeaking(true) })
  window.addEventListener('pagehide', () => stopSpeaking(true))
  document.addEventListener('guanluo:byok', () => renderState())
  document.addEventListener('guanluo:voice-prefs', () => syncNeuralVoiceBtn())
  window.addEventListener('hashchange', () => renderState())
  document.addEventListener('guanluo:language', () => {
    applyLocale()
    renderState()
  })

  // Explicit escape hatch into Agent-First text/evidence mode when WebGL fails.
  const issueDialog = document.getElementById('displayIssue')
  const issueFooter = issueDialog?.querySelector('footer')
  if (issueFooter && !document.getElementById('agentNoWebglEnter')) {
    noWebglEnterBtn = el('button', { id: 'agentNoWebglEnter', type: 'button' }, curCopy().noWebglEnter)
    noWebglEnterBtn.onclick = () => {
      try { if (issueDialog.open) issueDialog.close() } catch { /* ignore */ }
      setMode(true)
    }
    issueFooter.appendChild(noWebglEnterBtn)
  }

  let savedMode = 'classic'
  try {
    if (localStorage.getItem(UI_MODE_KEY) === 'agent_first') savedMode = 'agent_first'
  } catch { /* default to classic */ }
  applyLocale()
  // An explicit demo link only selects the UI for this visit. Never use
  // query parameters as commands, keys, provider choices or consent.
  const demo = !location.hash && new URLSearchParams(location.search).get('agent') === '1'
  setMode(!isGuideReceiverPage() && (savedMode === 'agent_first' || demo), false)

  return { setMode, runIntent, showAuditExport, root }
}
