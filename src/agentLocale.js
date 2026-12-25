// Pure ESM trilingual localization dictionary for Agent-First UI and L2 approval cards.
// Keeps zh-CN copy backward-compatible with existing E2E tests.

export function normAgentLang(lang) {
  if (lang === 'en') return 'en'
  if (lang === 'zh-Hant') return 'zh-Hant'
  return 'zh-CN'
}

const COPY = {
  'zh-CN': {
    toggleAgent: 'Agent 模式',
    toggleClassic: '经典模式',
    toggleTitle: '切换为 Agent 极简操作模式',
    brandTitle: '观络 · Agent 模式',
    boundaryPill: '非诊疗科普 · 待复核',
    exitClassic: '切回经典模式',
    noWebglBanner: '当前设备无 WebGL：三维视角工具已禁用，文字对读、原典查证与审校依据仍可正常使用。',
    defaultStatus: '输入自然语言指令，例如「60秒繁体左腕导览」「看背面」「查原文」。',
    inputPlaceholder: '输入指令，例如：60秒繁体左腕导览 / 看背面 / 查看本镜出处',
    mic: '听写',
    send: '执行',
    running: t => `执行中：${t}`,
    done: '已完成',
    blockedPrefix: '已拦截：',
    approvalPrefix: '待人工确认：',
    consentLabel: '授权多步规划',
    providerAria: '多步规划模型提供商',
    providerLabels: { ollama: '本机 Ollama', deepseek: 'DeepSeek Flash', byok: '自定义 API (BYOK)' },
    undo: '撤销',
    undoneFallback: '已撤销',
    undoFailFallback: '无法撤销',
    pauseTakeover: '暂停 / 接管',
    resumePlay: '继续播放',
    pausedTakeover: '已暂停并接管控制权',
    resumedPlay: '已继续播放',
    stoppedAuto: '已停止自动任务，可手动操作三维画布。',
    actionFail: '操作失败',
    errorFallback: '指令执行异常',
    exportAudit: '导出审计',
    drawerTitle: '依据与出处',
    drawerClose: '收起',
    drawerEmpty: '暂无可展示的原典或审校条目。',
    reviewLabel: s => `复核状态：${s}`,
    viewSource: '查看原典来源 ↗',
    classicsHeading: n => `古籍检索（${n} 条）`,
    basisHeading: '审校依据（官方签核态只读）',
    textOnlyHeading: '文字边界 · text_only（不可分享）',
    textOnlyFallback: '当前概念无可靠三维锚点，仅保留文字对读。',
    textOnlyTitleFallback: '中焦文字说明',
    traceReady: '轨迹就绪',
    shotCaption: (topic, idx, total, playing) => `导览 ${topic || ''} · 第 ${idx + 1}/${Math.max(1, total)} 镜 · ${playing ? '播放中' : '已暂停'}`,
    textOnlyCaption: topic => `文字边界 · ${topic || 'text_only'}（不可分享）`,
    evidenceHeading: (shotNum, title) => `第 ${shotNum} 镜出处 · ${title || ''}`,
    approvalBadge: tool => `L2 人工确认 · ${tool}`,
    approvalReject: '拒绝',
    approvalApprove: '允许执行',
    noWebglEnter: '进入 Agent 文字模式',
    auditHeading: '合规审计轨迹报告（已脱敏 · 零 PII）',
    auditSummary: s => `共 ${s.totalEvents} 条轨迹 · 成功 ${s.okCount} · 拦截 ${s.blockedCount} · L2 审批 ${s.humanApprovedCount} 通过 / ${s.humanRejectedCount} 拒绝`,
    auditDownloadMd: '下载 Markdown',
    auditDownloadJson: '下载 JSON',
    auditExported: '已生成脱敏合规审计报告（不含密钥、令牌或个人身份信息）。',
    clarifyNoReferent: '当前没有可指代的上一目标，请先说明具体的经脉、部位或图层。',
    byokBtn: '自定义 API',
    byokBtnActive: '自定义 API · 已配置',
    byokHeading: '自定义 API（BYOK · 会话级）',
    byokPrivacyNote: 'API Key 仅保存在当前标签页 sessionStorage（关闭标签页即清除），绝不写入 localStorage、URL 或审计报告。浏览器直连要求目标端点已开启 CORS（Access-Control-Allow-Origin）。',
    byokBaseUrlLabel: 'Base URL（OpenAI 兼容，仅限 HTTPS 或本机回环 HTTP）',
    byokBaseUrlPlaceholder: 'https://your-cors-gateway.example/v1',
    byokModelLabel: '模型名称（Model）',
    byokModelPlaceholder: 'deepseek-flash',
    byokKeyLabel: 'API Key（本机回环 HTTP 可留空）',
    byokKeyPlaceholder: '粘贴你的 API Key',
    byokKeySavedPlaceholder: '已保存在当前会话，留空沿用原密钥',
    byokTest: '测试连接',
    byokTesting: '正在测试连接…',
    byokTestOk: (model, ms) => `连接成功 · ${model} · ${ms} ms（测试不会自动保存）`,
    byokSave: '保存至当前会话',
    byokSaved: '已保存至当前标签页会话。请勾选「授权多步规划」后使用。',
    byokClear: '清除密钥',
    byokCleared: '已清除当前会话的自定义 API 配置与密钥。',
    byokNeedKey: '请先填写 API Key。',
    chips: {
      noWebgl: ['中焦', '查原文', '列出审校依据'],
      guideActive: ['下一镜', '查看本镜出处', '分享二维码'],
      idle: ['60秒繁体左腕导览', '看手腕背面', '查原文']
    }
  },
  'zh-Hant': {
    toggleAgent: 'Agent 模式',
    toggleClassic: '經典模式',
    toggleTitle: '切換為 Agent 極簡操作模式',
    brandTitle: '觀絡 · Agent 模式',
    boundaryPill: '非診療科普 · 待複核',
    exitClassic: '切回經典模式',
    noWebglBanner: '目前裝置無 WebGL：三維視角工具已停用，文字對讀、原典查證與審校依據仍可正常使用。',
    defaultStatus: '輸入自然語言指令，例如「60秒繁體左腕導覽」「看背面」「查原文」。',
    inputPlaceholder: '輸入指令，例如：60秒繁體左腕導覽 / 看背面 / 查看本鏡出處',
    mic: '聽寫',
    send: '執行',
    running: t => `執行中：${t}`,
    done: '已完成',
    blockedPrefix: '已攔截：',
    approvalPrefix: '待人工確認：',
    consentLabel: '授權多步規劃',
    providerAria: '多步規劃模型供應商',
    providerLabels: { ollama: '本機 Ollama', deepseek: 'DeepSeek Flash', byok: '自訂 API (BYOK)' },
    undo: '撤銷',
    undoneFallback: '已撤銷',
    undoFailFallback: '無法撤銷',
    pauseTakeover: '暫停 / 接管',
    resumePlay: '繼續播放',
    pausedTakeover: '已暫停並接管控制權',
    resumedPlay: '已繼續播放',
    stoppedAuto: '已停止自動任務，可手動操作三維畫布。',
    actionFail: '操作失敗',
    errorFallback: '指令執行異常',
    exportAudit: '匯出審計',
    drawerTitle: '依據與出處',
    drawerClose: '收起',
    drawerEmpty: '暫無可展示的原典或審校條目。',
    reviewLabel: s => `複核狀態：${s}`,
    viewSource: '查看原典來源 ↗',
    classicsHeading: n => `古籍檢索（${n} 條）`,
    basisHeading: '審校依據（官方簽核態唯讀）',
    textOnlyHeading: '文字邊界 · text_only（不可分享）',
    textOnlyFallback: '目前概念無可靠三維錨點，僅保留文字對讀。',
    textOnlyTitleFallback: '中焦文字說明',
    traceReady: '軌跡就緒',
    shotCaption: (topic, idx, total, playing) => `導覽 ${topic || ''} · 第 ${idx + 1}/${Math.max(1, total)} 鏡 · ${playing ? '播放中' : '已暫停'}`,
    textOnlyCaption: topic => `文字邊界 · ${topic || 'text_only'}（不可分享）`,
    evidenceHeading: (shotNum, title) => `第 ${shotNum} 鏡出處 · ${title || ''}`,
    approvalBadge: tool => `L2 人工確認 · ${tool}`,
    approvalReject: '拒絕',
    approvalApprove: '允許執行',
    noWebglEnter: '進入 Agent 文字模式',
    auditHeading: '合規審計軌跡報告（已脫敏 · 零 PII）',
    auditSummary: s => `共 ${s.totalEvents} 條軌跡 · 成功 ${s.okCount} · 攔截 ${s.blockedCount} · L2 審批 ${s.humanApprovedCount} 通過 / ${s.humanRejectedCount} 拒絕`,
    auditDownloadMd: '下載 Markdown',
    auditDownloadJson: '下載 JSON',
    auditExported: '已生成脫敏合規審計報告（不含密鑰、權杖或個人身份資訊）。',
    clarifyNoReferent: '目前沒有可指代的上一目標，請先說明具體的經脈、部位或圖層。',
    byokBtn: '自訂 API',
    byokBtnActive: '自訂 API · 已設定',
    byokHeading: '自訂 API（BYOK · 會話級）',
    byokPrivacyNote: 'API Key 僅保存在目前分頁 sessionStorage（關閉分頁即清除），絕不寫入 localStorage、URL 或審計報告。瀏覽器直連要求目標端點已開啟 CORS（Access-Control-Allow-Origin）。',
    byokBaseUrlLabel: 'Base URL（OpenAI 相容，僅限 HTTPS 或本機迴環 HTTP）',
    byokBaseUrlPlaceholder: 'https://your-cors-gateway.example/v1',
    byokModelLabel: '模型名稱（Model）',
    byokModelPlaceholder: 'deepseek-flash',
    byokKeyLabel: 'API Key（本機迴環 HTTP 可留空）',
    byokKeyPlaceholder: '貼上你的 API Key',
    byokKeySavedPlaceholder: '已保存在目前會話，留空沿用原密鑰',
    byokTest: '測試連線',
    byokTesting: '正在測試連線…',
    byokTestOk: (model, ms) => `連線成功 · ${model} · ${ms} ms（測試不會自動儲存）`,
    byokSave: '儲存至目前會話',
    byokSaved: '已儲存至目前分頁會話。請勾選「授權多步規劃」後使用。',
    byokClear: '清除密鑰',
    byokCleared: '已清除目前會話的自訂 API 設定與密鑰。',
    byokNeedKey: '請先填寫 API Key。',
    chips: {
      noWebgl: ['中焦', '查原文', '列出審校依據'],
      guideActive: ['下一鏡', '查看本鏡出處', '分享二維碼'],
      idle: ['60秒繁體左腕導覽', '看手腕背面', '查原文']
    }
  },
  en: {
    toggleAgent: 'Agent Mode',
    toggleClassic: 'Classic',
    toggleTitle: 'Switch to minimalist Agent-First mode',
    brandTitle: 'GuanLuo · Agent Mode',
    boundaryPill: 'Non-clinical · Pending review',
    exitClassic: 'Back to Classic',
    noWebglBanner: 'WebGL is unavailable on this device. 3D camera tools are disabled, while text reading, classic citations, and review basis remain available.',
    defaultStatus: 'Enter a natural command, e.g. "60s English left wrist tour", "Wrist rear view", or "Search classics".',
    inputPlaceholder: 'Enter command: 60s English left wrist tour / rear view / show sources',
    mic: 'Dictate',
    send: 'Run',
    running: t => `Running: ${t}`,
    done: 'Done',
    blockedPrefix: 'Blocked: ',
    approvalPrefix: 'Approval required: ',
    consentLabel: 'Allow multi-step planner',
    providerAria: 'Multi-step planner provider',
    providerLabels: { ollama: 'Local Ollama', deepseek: 'DeepSeek Flash', byok: 'Custom API (BYOK)' },
    undo: 'Undo',
    undoneFallback: 'Undone',
    undoFailFallback: 'Cannot undo',
    pauseTakeover: 'Pause / Take over',
    resumePlay: 'Resume',
    pausedTakeover: 'Paused — manual control active',
    resumedPlay: 'Resumed playback',
    stoppedAuto: 'Automatic task stopped. You can control the 3D canvas manually.',
    actionFail: 'Action failed',
    errorFallback: 'Command execution error',
    exportAudit: 'Audit log',
    drawerTitle: 'Evidence & Sources',
    drawerClose: 'Close',
    drawerEmpty: 'No classic passage or review entry to display.',
    reviewLabel: s => `Review status: ${s}`,
    viewSource: 'Open source ↗',
    classicsHeading: n => `Classics search (${n})`,
    basisHeading: 'Review basis (official sign-off read-only)',
    textOnlyHeading: 'Text boundary · text_only (not shareable)',
    textOnlyFallback: 'No reliable 3D anchor exists for this concept; text reading only.',
    textOnlyTitleFallback: 'Middle Jiao reading note',
    traceReady: 'Trace ready',
    shotCaption: (topic, idx, total, playing) => `Tour ${topic || ''} · Shot ${idx + 1}/${Math.max(1, total)} · ${playing ? 'Playing' : 'Paused'}`,
    textOnlyCaption: topic => `Text boundary · ${topic || 'text_only'} (not shareable)`,
    evidenceHeading: (shotNum, title) => `Shot ${shotNum} evidence · ${title || ''}`,
    approvalBadge: tool => `L2 Human Approval · ${tool}`,
    approvalReject: 'Reject',
    approvalApprove: 'Approve',
    noWebglEnter: 'Enter Agent text mode',
    auditHeading: 'Compliance Audit Report (Sanitized · Zero PII)',
    auditSummary: s => `${s.totalEvents} events · ${s.okCount} ok · ${s.blockedCount} blocked · L2 approvals: ${s.humanApprovedCount} approved / ${s.humanRejectedCount} rejected`,
    auditDownloadMd: 'Download Markdown',
    auditDownloadJson: 'Download JSON',
    auditExported: 'Generated sanitized compliance audit report (no secrets, tokens, or PII).',
    clarifyNoReferent: 'No prior referent is available. Please specify a meridian, anatomical part, or layer.',
    byokBtn: 'Custom API',
    byokBtnActive: 'Custom API · Ready',
    byokHeading: 'Custom API (BYOK · Session-only)',
    byokPrivacyNote: 'Your API key is kept only in this tab\'s sessionStorage (cleared when the tab closes) and is never written to localStorage, URLs, or audit logs. Direct browser calls require CORS (Access-Control-Allow-Origin) on your endpoint.',
    byokBaseUrlLabel: 'Base URL (OpenAI-compatible HTTPS or loopback HTTP)',
    byokBaseUrlPlaceholder: 'https://your-cors-gateway.example/v1',
    byokModelLabel: 'Model name',
    byokModelPlaceholder: 'deepseek-flash',
    byokKeyLabel: 'API Key (optional for loopback HTTP)',
    byokKeyPlaceholder: 'Paste your API key',
    byokKeySavedPlaceholder: 'Saved for this session — leave blank to keep',
    byokTest: 'Test connection',
    byokTesting: 'Testing connection…',
    byokTestOk: (model, ms) => `Connected · ${model} · ${ms} ms (test does not save)`,
    byokSave: 'Save for this session',
    byokSaved: 'Saved for this tab session. Check "Allow multi-step planner" to run.',
    byokClear: 'Clear key',
    byokCleared: 'Cleared session custom API config and key.',
    byokNeedKey: 'Please enter an API key first.',
    chips: {
      noWebgl: ['Middle Jiao', 'Search classics', 'Review basis'],
      guideActive: ['Next shot', 'Show sources', 'Share QR'],
      idle: ['60s English left wrist tour', 'Wrist rear view', 'Search classics']
    }
  }
}

export function agentCopy(lang) {
  const l = normAgentLang(lang)
  const dict = COPY[l]
  return {
    ...dict,
    lang: l,
    quickChips(state) {
      if (state?.viewport?.webglAvailable === false) return dict.chips.noWebgl
      if (state?.guide?.active) return dict.chips.guideActive
      return dict.chips.idle
    }
  }
}

const BADGE_MAP = {
  'zh-Hant': {
    就绪: '就緒', 拦截: '攔截', 待确认: '待確認', 收窄: '收窄', 已拒绝: '已拒絕',
    模型规划: '模型規劃', 安全中止: '安全中止', 异常: '異常', 依据缺口: '依據缺口',
    模型决策: '模型決策', 模型组稿: '模型組稿', 复核版本: '複核版本', 重排修正: '重排修正',
    本机回退: '本機回退', 切换主题: '切換主題', 缩小范围: '縮小範圍', 核验依据: '核驗依據',
    本机规则: '本機規則'
  },
  en: {
    就绪: 'Ready', 拦截: 'Blocked', 待确认: 'Approval', 收窄: 'Narrowed', 已拒绝: 'Rejected',
    模型规划: 'Planner', 安全中止: 'Stopped', 异常: 'Error', 依据缺口: 'Gap',
    模型决策: 'Model', 模型组稿: 'Script', 复核版本: 'Recheck', 重排修正: 'Retry',
    本机回退: 'Fallback', 切换主题: 'Switch', 缩小范围: 'Narrowed', 核验依据: 'Verified',
    本机规则: 'Local rule'
  }
}

export function localizeTraceBadge(event, lang, classifyTraceEvent) {
  const l = normAgentLang(lang)
  let base
  if (!event) base = { kind: 'local', badge: '就绪' }
  else if (event.state === 'blocked') base = { kind: 'error', badge: '拦截' }
  else if (event.state === 'approval') base = { kind: 'retry', badge: '待确认' }
  else if (event.state === 'narrowed') base = { kind: 'narrow', badge: '收窄' }
  else if (event.state === 'rejected') base = { kind: 'fallback', badge: '已拒绝' }
  else if (String(event.source || '').endsWith(':s2') && event.state === 'ok') base = { kind: 'model', badge: '模型规划' }
  else base = classifyTraceEvent(event)
  if (l === 'zh-CN') return base
  return { kind: base.kind, badge: BADGE_MAP[l]?.[base.badge] || base.badge }
}
