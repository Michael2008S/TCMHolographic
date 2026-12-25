// Optional Agent-First minimalist UI mode (default OFF; Classic UI preserved).
// Reuses trace badge colors from guideUI.css and connects strictly through bus/router.
import css from './agentMode.css'
import { classifyTraceEvent } from './guideUI.js'
import { availableLiveProviders } from './agentPlannerClient.js'

const PROVIDER_LABELS = { ollama: '本机 Ollama', deepseek: 'DeepSeek Flash' }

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

function mapTraceBadge(event) {
  if (!event) return { kind: 'local', badge: '就绪' }
  if (event.state === 'blocked') return { kind: 'error', badge: '拦截' }
  if (event.state === 'approval') return { kind: 'retry', badge: '待确认' }
  if (event.state === 'narrowed') return { kind: 'narrow', badge: '收窄' }
  if (event.state === 'rejected') return { kind: 'fallback', badge: '已拒绝' }
  if (String(event.source || '').endsWith(':s2') && event.state === 'ok') return { kind: 'model', badge: '模型规划' }
  return classifyTraceEvent(event)
}

function quickChipsFor(state) {
  if (!state?.viewport?.webglAvailable) {
    return ['中焦', '查原文', '列出审校依据']
  }
  if (state?.guide?.active) {
    return ['下一镜', '查看本镜出处', '分享二维码']
  }
  return ['60秒繁体左腕导览', '看手腕背面', '查原文']
}

export function mountAgentModeUI({ bus, router, local = () => false, getDictation = () => 'off' }) {
  if (typeof document === 'undefined') return null

  if (!document.getElementById('agentModeStyle')) {
    const style = document.createElement('style')
    style.id = 'agentModeStyle'
    style.textContent = css
    document.head.appendChild(style)
  }

  // Toggle button inside existing header tools
  const headTools = document.querySelector('.headTools')
  const toggleBtn = document.getElementById('agentModeToggle') || el('button', {
    id: 'agentModeToggle',
    type: 'button',
    'data-agent-mode-toggle': '',
    'aria-pressed': 'false',
    title: '切换为 Agent 极简操作模式'
  }, 'Agent 模式')
  if (headTools && !toggleBtn.parentNode) {
    const helpBtn = document.getElementById('help')
    if (helpBtn) headTools.insertBefore(toggleBtn, helpBtn)
    else headTools.appendChild(toggleBtn)
  }

  // Secondary compact entry inside #pocket header so ultra-narrow (<=380px) phones can also enter Agent Mode.
  const pocketDialog = document.getElementById('pocket')
  const pocketHead = pocketDialog?.querySelector('.dialogHead')
  if (pocketHead && !document.getElementById('agentModePocketBtn')) {
    const pocketBtn = el('button', {
      id: 'agentModePocketBtn',
      type: 'button',
      title: '切换为 Agent 极简操作模式'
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
  const root = el('div', { id: 'agentFirstRoot', 'aria-label': 'Agent 极简操作模式' })

  const brandBar = el('div', { id: 'agentBrandBar' })
  const brandTitle = el('strong', {}, '观络 · Agent 模式')
  const boundaryPill = el('span', { className: 'agentBoundaryPill' }, '非诊疗科普 · 待复核')
  const exitBtn = el('button', { id: 'agentExitMode', type: 'button' }, '切回经典模式')
  brandBar.append(brandTitle, boundaryPill, exitBtn)

  const tracePill = el('details', { id: 'agentTracePill' })
  const traceSummary = el('summary', {})
  const traceList = el('div', { id: 'agentTraceList' })
  tracePill.append(traceSummary, traceList)

  const bottomStack = el('div', { id: 'agentBottomStack' })

  const drawer = el('section', { id: 'agentEvidenceDrawer', hidden: '', 'aria-label': '原文与审校依据' })
  const drawerHead = el('div', { className: 'agentDrawerHead' })
  const drawerTitle = el('strong', {}, '依据与出处')
  const drawerClose = el('button', { type: 'button', className: 'agentDrawerClose' }, '收起')
  drawerClose.onclick = () => { drawer.hidden = true }
  drawerHead.append(drawerTitle, drawerClose)
  const drawerBody = el('div', { id: 'agentEvidenceBody' })
  drawer.append(drawerHead, drawerBody)

  const dock = el('section', { id: 'agentDock', 'aria-label': '意图指令条' })
  const noWebglBanner = el('div', { id: 'agentNoWebglBanner', hidden: '' }, '当前设备无 WebGL：三维视角工具已禁用，文字对读、原典查证与审校依据仍可正常使用。')
  const liveCaption = el('div', { id: 'agentLiveCaption', hidden: '' })
  const statusLine = el('div', { id: 'agentStatusLine', role: 'status', 'aria-live': 'polite' }, '输入自然语言指令，例如「60秒繁体左腕导览」「看背面」「查原文」。')
  const quickChips = el('div', { id: 'agentQuickChips' })

  const form = el('form', { id: 'agentIntentForm' })
  const input = el('input', {
    id: 'agentIntentInput',
    type: 'text',
    maxlength: '160',
    autocomplete: 'off',
    'aria-label': '输入操作意图',
    placeholder: '输入指令，例如：60秒繁体左腕导览 / 看背面 / 查看本镜出处'
  })
  const micAvailable = Boolean(local() && getDictation() === 'mac')
  const micBtn = el('button', { id: 'agentMicBtn', type: 'button', ...(micAvailable ? {} : { hidden: '' }) }, '听写')
  micBtn.onclick = () => {
    const cmdBtn = document.getElementById('commandBtn')
    if (cmdBtn) cmdBtn.click()
  }
  const sendBtn = el('button', { id: 'agentIntentSend', type: 'submit' }, '执行')
  form.append(input, micBtn, sendBtn)

  const dockActions = el('div', { id: 'agentDockActions' })
  const s2ConsentLabel = el('label', { id: 'agentS2ConsentLabel', hidden: '' })
  const s2ConsentInput = el('input', { id: 'agentS2Consent', type: 'checkbox' })
  const s2ConsentText = el('span', {}, '授权多步规划')
  s2ConsentLabel.append(s2ConsentInput, s2ConsentText)
  const s2ProviderSelect = el('select', { id: 'agentS2Provider', 'aria-label': '多步规划模型提供商', hidden: '' })
  const undoBtn = el('button', { id: 'agentUndoBtn', type: 'button' }, '撤销')
  const takeoverBtn = el('button', { id: 'agentPauseTakeoverBtn', type: 'button' }, '暂停 / 接管')
  dockActions.append(s2ConsentLabel, s2ProviderSelect, undoBtn, takeoverBtn)

  dock.append(noWebglBanner, liveCaption, statusLine, quickChips, form, dockActions)
  bottomStack.append(drawer, dock)
  root.append(brandBar, tracePill, bottomStack)
  document.body.appendChild(root)

  function setStatus(text, tone = 'info') {
    statusLine.textContent = text
    statusLine.dataset.tone = tone
  }

  function renderEvidence(title, items = []) {
    drawerTitle.textContent = title
    drawerBody.replaceChildren()
    if (!items.length) {
      drawerBody.append(el('small', {}, '暂无可展示的原典或审校条目。'))
      drawer.hidden = false
      return
    }
    for (const item of items) {
      const box = el('article', { className: 'agentEvidenceItem' })
      if (item.heading) box.append(el('strong', {}, item.heading))
      if (item.quote) {
        const bq = el('blockquote', { lang: 'zh-Hant' }, item.quote)
        box.append(bq)
      }
      if (item.text) box.append(el('small', {}, item.text))
      if (item.ref) box.append(el('small', {}, item.ref))
      if (item.reviewStatus) box.append(el('small', {}, `复核状态：${item.reviewStatus}`))
      if (item.url && /^https?:\/\//i.test(item.url)) {
        const a = el('a', { href: item.url, target: '_blank', rel: 'noreferrer' }, '查看原典来源 ↗')
        box.append(a)
      }
      drawerBody.append(box)
    }
    drawer.hidden = false
  }

  function maybeShowEvidenceFromResults(results) {
    for (const res of results || []) {
      if (!res?.ok) continue
      if (res.tool === 'evidence.get_active_cue') {
        const ev = res.data?.evidence
        const items = (ev?.items || []).map(it => ({
          heading: `${it.category || '依据'}${it.id ? ' · ' + it.id : ''}`,
          quote: it.quote,
          text: it.note,
          ref: it.ref,
          url: it.url,
          reviewStatus: it.reviewStatus || res.data?.reviewStatus || 'pending'
        }))
        renderEvidence(`第 ${(res.data?.shotIndex ?? 0) + 1} 镜出处 · ${res.data?.title || ''}`, items)
        return
      }
      if (res.tool === 'knowledge.search_classics') {
        const items = (res.data?.items || []).map(it => ({
          heading: it.id || '原典条目',
          quote: it.quote,
          text: it.plain,
          ref: it.ref,
          url: it.url,
          reviewStatus: 'pending'
        }))
        renderEvidence(`古籍检索（${res.data?.count ?? items.length} 条）`, items)
        return
      }
      if (res.tool === 'review.list_basis') {
        const items = (res.data?.entries || []).map(e => ({
          heading: e.name || e.id,
          text: `条目 ${e.id}`,
          reviewStatus: e.reviewStatus || 'pending'
        }))
        renderEvidence('审校依据（官方签核态只读）', items)
        return
      }
      if (res.tool === 'guide.plan' && res.data?.outcome === 'text_only') {
        const shot = res.data.shots?.[0]
        renderEvidence('文字边界 · text_only（不可分享）', [{
          heading: shot?.title || '中焦文字说明',
          quote: shot?.citation || '',
          text: res.data.notice || '当前概念无可靠三维锚点，仅保留文字对读。',
          reviewStatus: 'pending'
        }])
        return
      }
    }
  }

  function renderTrace() {
    const events = bus.getRecentTrace(12)
    const latest = events.at(-1)
    const meta = mapTraceBadge(latest)
    traceSummary.replaceChildren(
      el('span', { className: 'traceBadge', 'data-trace-kind': meta.kind }, meta.badge),
      document.createTextNode(latest ? ` ${latest.tool} · ${latest.ms} ms` : ' 轨迹就绪')
    )
    traceList.replaceChildren()
    for (const evt of [...events].reverse()) {
      const m = mapTraceBadge(evt)
      const row = el('div', { className: 'agentTraceRow' })
      row.append(
        el('span', { className: 'traceBadge', 'data-trace-kind': m.kind }, m.badge),
        el('span', {}, `${evt.tool} · ${evt.ms} ms — ${evt.summary}`)
      )
      traceList.append(row)
    }
  }

  function renderState() {
    const state = bus.getWorldState({ includeVisibleParts: false })
    noWebglBanner.hidden = state.viewport.webglAvailable !== false
    const providers = availableLiveProviders()
    const hasLivePlanner = providers.length > 0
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
        s2ProviderSelect.replaceChildren()
        for (const id of providers) {
          s2ProviderSelect.append(new Option(PROVIDER_LABELS[id] || id, id))
        }
        if (providers.includes(prev)) s2ProviderSelect.value = prev
        else if (providers.includes('deepseek')) s2ProviderSelect.value = 'deepseek'
      }
    }
    undoBtn.disabled = state.undoDepth <= 0
    if (state.guide.active) {
      liveCaption.hidden = false
      liveCaption.textContent = state.guide.outcome === 'text_only'
        ? `文字边界 · ${state.guide.topic || 'text_only'}（不可分享）`
        : `导览 ${state.guide.topic || ''} · 第 ${state.guide.shotIndex + 1}/${Math.max(1, state.guide.shotCount)} 镜 · ${state.guide.playing ? '播放中' : '已暂停'}`
      takeoverBtn.textContent = state.guide.playing ? '暂停 / 接管' : '继续播放'
    } else {
      liveCaption.hidden = true
      takeoverBtn.textContent = '暂停 / 接管'
    }

    const chips = quickChipsFor(state)
    quickChips.replaceChildren()
    for (const label of chips) {
      const b = el('button', { type: 'button', 'data-agent-chip': label }, label)
      b.onclick = () => runIntent(label)
      quickChips.append(b)
    }
    renderTrace()
  }

  function setMode(agentFirst, notify = true) {
    const changed = document.body.classList.contains('agentFirst') !== agentFirst
    document.body.classList.toggle('agentFirst', agentFirst)
    toggleBtn.setAttribute('aria-pressed', String(agentFirst))
    toggleBtn.textContent = agentFirst ? '经典模式' : 'Agent 模式'
    if (notify) {
      try {
        localStorage.setItem(UI_MODE_KEY, agentFirst ? 'agent_first' : 'classic')
      } catch { /* ignore storage errors */ }
      if (changed) bus.markExternalChange('ui_mode')
    }
    renderState()
  }

  async function runIntent(text) {
    const trimmed = String(text || '').trim()
    if (!trimmed) return
    sendBtn.disabled = true
    setStatus(`执行中：${trimmed}`, 'info')
    try {
      const out = await router.handle(trimmed, {
        consent: Boolean(s2ConsentInput?.checked),
        provider: s2ProviderSelect?.value || null,
        source: 'agent_ui'
      })
      if (out.ok) {
        setStatus(out.message || '已完成', 'info')
        maybeShowEvidenceFromResults(out.results)
      } else if (out.code === 'SAFETY_BLOCKED') {
        setStatus(`已拦截：${out.message}`, 'blocked')
      } else if (out.code === 'APPROVAL_REQUIRED' || out.code === 'CONFLICT_UNSUPPORTED_REORDER') {
        setStatus(`待人工确认：${out.message}`, 'approval')
      } else {
        setStatus(`${out.code ? out.code + '：' : ''}${out.message}`, 'error')
      }
    } catch (err) {
      setStatus(err?.message || '指令执行异常', 'error')
    } finally {
      sendBtn.disabled = false
      renderState()
    }
  }

  toggleBtn.onclick = () => setMode(!document.body.classList.contains('agentFirst'))
  exitBtn.onclick = () => setMode(false)

  form.onsubmit = e => {
    e.preventDefault()
    const val = input.value
    input.value = ''
    runIntent(val)
  }

  undoBtn.onclick = async () => {
    const res = await bus.executeTool('session.undo', { steps: 1 }, { source: 'agent_ui' })
    setStatus(res.ok ? (res.traceEvent?.summary || '已撤销') : (res.error?.message || '无法撤销'), res.ok ? 'info' : 'error')
    renderState()
  }

  takeoverBtn.onclick = async () => {
    router.cancel()
    const state = bus.getWorldState({ includeVisibleParts: false })
    if (state.guide.active) {
      const action = state.guide.playing ? 'pause' : 'play'
      const res = await bus.executeTool('playback.control', { action }, { source: 'agent_ui' })
      setStatus(res.ok ? (action === 'pause' ? '已暂停并接管控制权' : '已继续播放') : (res.error?.message || '操作失败'), res.ok ? 'info' : 'error')
    } else {
      setStatus('已停止自动任务，可手动操作三维画布。', 'info')
    }
    renderState()
  }

  bus.subscribe(() => renderState())

  // Provide an explicit escape hatch into Agent-First text/evidence mode when WebGL fails.
  const issueDialog = document.getElementById('displayIssue')
  const issueFooter = issueDialog?.querySelector('footer')
  if (issueFooter && !document.getElementById('agentNoWebglEnter')) {
    const enterBtn = el('button', { id: 'agentNoWebglEnter', type: 'button' }, '进入 Agent 文字模式')
    enterBtn.onclick = () => {
      try { if (issueDialog.open) issueDialog.close() } catch { /* ignore */ }
      setMode(true)
    }
    issueFooter.appendChild(enterBtn)
  }

  let savedMode = 'classic'
  try {
    if (localStorage.getItem(UI_MODE_KEY) === 'agent_first') savedMode = 'agent_first'
  } catch { /* default to classic */ }
  setMode(savedMode === 'agent_first', false)

  return { setMode, runIntent, root }
}
