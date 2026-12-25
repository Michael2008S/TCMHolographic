// Sanitized compliance audit report builder (JSON / Markdown) with zero-PII enforcement.
// Pure ESM with zero DOM or Node dependencies.
import { BOUNDARIES_POLICY } from './agentSchemas.js'
import { guard } from './chatKnowledge.js'
import { normAgentLang } from './agentLocale.js'

const SECRET_PATTERNS = [
  /sk[-_][a-z0-9_-]{5,}/gi,
  /Bearer\s+[A-Za-z0-9._~+/=-]{8,}/gi,
  /x-guanluo-bridge-token\s*[:=]\s*\S+/gi,
  /\b[a-f0-9]{24,}\b/gi,
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
  /(?:\d[\s-]*){7,}/g
]

export function sanitizeAuditText(value) {
  if (value == null) return ''
  let text = String(value).normalize('NFKC')
  for (const re of SECRET_PATTERNS) {
    text = text.replace(re, '[REDACTED]')
  }
  if (guard(text) === 'private') return '[REDACTED_PRIVATE]'
  return text
}

export function assertAuditClean(serialized) {
  const s = String(serialized || '')
  const forbidden = [
    /sk[-_][a-z0-9_-]{5,}/i,
    /Bearer\s+[A-Za-z0-9._~+/=-]{8,}/i,
    /x-guanluo-bridge-token/i,
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
    /\b\d{11,}\b/
  ]
  for (const re of forbidden) {
    if (re.test(s)) {
      throw new Error(`审计报告脱敏校验失败（命中敏感模式 ${re.source}）`)
    }
  }
  return true
}

export function buildAuditReport({ bus, memory = null, lang = 'zh-CN', now = () => Date.now() }) {
  const l = normAgentLang(lang)
  const state = bus.getWorldState({ includeVisibleParts: false })
  const rawTrace = bus.getRecentTrace(50)
  const mem = memory?.snapshot?.() || null

  const events = rawTrace.map(evt => ({
    seq: evt.seq,
    tool: evt.tool,
    source: sanitizeAuditText(evt.source),
    risk: evt.risk,
    state: evt.state,
    ms: evt.ms,
    summary: sanitizeAuditText(evt.summary)
  }))

  const stats = {
    totalEvents: events.length,
    okCount: events.filter(e => e.state === 'ok').length,
    blockedCount: events.filter(e => e.state === 'blocked').length,
    approvalRequestedCount: events.filter(e => e.state === 'approval').length,
    humanApprovedCount: events.filter(e => e.state === 'ok' && e.source.startsWith('human_approved:')).length,
    humanRejectedCount: events.filter(e => e.state === 'rejected').length,
    system2Count: events.filter(e => e.source.includes(':s2')).length
  }

  const approvals = events.filter(
    e => e.state === 'approval' || e.state === 'rejected' || e.source.startsWith('human_approved:')
  )

  const evidenceRefs = (mem?.evidenceRefs || []).map(e => ({
    id: sanitizeAuditText(e.id),
    quote: sanitizeAuditText(e.quote),
    ref: sanitizeAuditText(e.ref),
    url: /^https?:\/\//i.test(String(e.url || '')) ? String(e.url) : '',
    reviewStatus: e.reviewStatus || 'pending'
  }))

  return {
    schemaVersion: 'guanluo.audit.v1',
    generatedAt: new Date(now()).toISOString(),
    lang: l,
    piiClean: true,
    boundaries: BOUNDARIES_POLICY,
    worldSummary: {
      stateVersion: state.stateVersion,
      lang: state.lang,
      mode: state.mode,
      uiMode: state.uiMode,
      webglAvailable: state.viewport?.webglAvailable !== false,
      activeRoute: state.viewport?.activeRoute || null,
      guideActive: Boolean(state.guide?.active),
      guideOutcome: state.guide?.outcome || null,
      shareable: Boolean(state.guide?.shareable),
      undoDepth: state.undoDepth || 0
    },
    stats,
    approvals,
    evidenceRefs,
    events
  }
}

export function formatAuditMarkdown(report, lang = report?.lang || 'zh-CN') {
  const l = normAgentLang(lang)
  const title = l === 'en'
    ? '# GuanLuo Agent Compliance Audit Report'
    : l === 'zh-Hant'
      ? '# 觀絡 Agent 合規審計軌跡報告'
      : '# 观络 Agent 合规审计轨迹报告'
  const lines = [
    title,
    '',
    `- **Schema**: \`${report.schemaVersion}\``,
    `- **Generated**: \`${report.generatedAt}\``,
    `- **PII Clean**: \`${report.piiClean}\``,
    `- **Clinical / Diagnosis**: \`false\``,
    `- **Expert Signed-Off**: \`false\` (\`${report.boundaries.reviewStatus}\`)`,
    `- **neijing-3d Excluded**: \`${report.boundaries.neijing3dExcluded}\``,
    '',
    l === 'en' ? '## Summary Metrics' : l === 'zh-Hant' ? '## 統計摘要' : '## 统计摘要',
    `- Total events: ${report.stats.totalEvents}`,
    `- OK: ${report.stats.okCount}`,
    `- Blocked (0-call guard): ${report.stats.blockedCount}`,
    `- L2 approval requested: ${report.stats.approvalRequestedCount}`,
    `- L2 human approved: ${report.stats.humanApprovedCount}`,
    `- L2 human rejected: ${report.stats.humanRejectedCount}`,
    `- System 2 events: ${report.stats.system2Count}`,
    '',
    l === 'en' ? '## License Layers' : l === 'zh-Hant' ? '## 授權分層' : '## 授权分层',
    `- Original code: ${report.boundaries.licenses.code}`,
    `- BodyParts3D 4.0: ${report.boundaries.licenses.bodyParts3D}`,
    `- Z-Anatomy: ${report.boundaries.licenses.zAnatomy}`,
    `- neijing-3d: ${report.boundaries.licenses.neijing3d}`,
    '',
    l === 'en' ? '## Tool Execution Trace' : l === 'zh-Hant' ? '## 工具執行軌跡' : '## 工具执行轨迹',
    '| seq | tool | risk | state | source | ms | summary |',
    '|---:|---|---|---|---|---:|---|'
  ]
  for (const e of report.events) {
    lines.push(`| ${e.seq} | \`${e.tool}\` | ${e.risk} | ${e.state} | \`${e.source}\` | ${e.ms} | ${e.summary.replaceAll('|', '\\|')} |`)
  }
  lines.push('')
  lines.push(l === 'en' ? '## Evidence References' : l === 'zh-Hant' ? '## 原典與審校依據' : '## 原典与审校依据')
  if (!report.evidenceRefs.length) {
    lines.push(l === 'en' ? '- (None recorded in this session)' : l === 'zh-Hant' ? '- （本會話暫無記錄）' : '- （本会话暂无记录）')
  } else {
    for (const ref of report.evidenceRefs) {
      lines.push(`- **${ref.id || ref.ref}** (${ref.reviewStatus}): ${ref.quote || ref.ref}${ref.url ? ` — ${ref.url}` : ''}`)
    }
  }
  lines.push('')
  return lines.join('\n')
}
