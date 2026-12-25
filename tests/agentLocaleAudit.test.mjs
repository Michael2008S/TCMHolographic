import test from 'node:test'
import assert from 'node:assert/strict'
import { agentCopy, localizeTraceBadge, normAgentLang } from '../src/agentLocale.js'
import { createAgentMemory } from '../src/agentMemory.js'
import { sanitizeAuditText, assertAuditClean, buildAuditReport, formatAuditMarkdown } from '../src/agentAudit.js'
import { createAgentBus } from '../src/agentBus.js'
import { createAgentRouter } from '../src/agentRouter.js'

const stubClassify = () => ({ kind: 'local', badge: '本机规则' })

test('agentLocale provides complete trilingual parity and parses all localized quick chips', () => {
  assert.equal(normAgentLang('zh-TW'), 'zh-CN')
  assert.equal(normAgentLang('zh-Hant'), 'zh-Hant')
  assert.equal(normAgentLang('en'), 'en')

  const bus = createAgentBus({ readWorld: () => ({ lang: 'zh-CN', viewport: { webglAvailable: true } }) })
  const router = createAgentRouter({ bus })

  for (const lang of ['zh-CN', 'zh-Hant', 'en']) {
    const c = agentCopy(lang)
    for (const key of ['brandTitle', 'boundaryPill', 'exitClassic', 'undo', 'exportAudit', 'approvalApprove', 'approvalReject', 'auditHeading']) {
      assert.ok(typeof c[key] === 'string' && c[key].length > 0, `${lang}.${key}`)
    }
    for (const state of [
      { viewport: { webglAvailable: false } },
      { viewport: { webglAvailable: true }, guide: { active: true } },
      { viewport: { webglAvailable: true }, guide: { active: false } }
    ]) {
      const chips = c.quickChips(state)
      assert.equal(chips.length, 3)
      for (const chip of chips) {
        const routed = router.classifySystem1(chip, { lang, ...state })
        assert.equal(routed.routed, 'system1', `${lang} chip "${chip}" should route via System 1, got ${JSON.stringify(routed)}`)
      }
    }
  }

  assert.equal(localizeTraceBadge({ state: 'blocked' }, 'en', stubClassify).badge, 'Blocked')
  assert.equal(localizeTraceBadge({ state: 'approval' }, 'zh-Hant', stubClassify).badge, '待確認')
  assert.equal(localizeTraceBadge({ state: 'ok', source: 'agent_ui:s2' }, 'zh-CN', stubClassify).badge, '模型规划')
})

test('agentMemory resolves multi-turn coreferences, clarifies when empty, and never stores blocked inputs', async () => {
  const mem = createAgentMemory()
  // Empty memory clarifies honestly
  assert.equal(mem.resolveReference('把它再打开', {}).routed, 'clarify')
  assert.equal(mem.resolveReference('换到另一侧', { viewport: {} }).routed, 'clarify')
  assert.equal(mem.resolveReference('看看刚才那个的图谱关系', { viewport: {} }).routed, 'clarify')

  let state = { lang: 'zh-CN', viewport: { webglAvailable: true, side: 'L', activeRoute: null, layers: { bones: true } }, guide: { active: false } }
  const bus = createAgentBus({
    readWorld: () => state,
    tools: {
      'viewport.focus_target'(args) {
        state.viewport.activeRoute = args.id
        state.viewport.side = args.side || 'L'
        return { summary: `focus ${args.id}`, data: args }
      },
      'viewport.set_layers'(args) {
        Object.assign(state.viewport.layers, args)
        return { summary: 'layers', data: { ...state.viewport.layers } }
      },
      'knowledge.query_graph'(args) {
        return { mutates: false, summary: `graph ${args.nodeId}`, data: { edges: [] } }
      }
    }
  })
  const exported = []
  const router = createAgentRouter({ bus, memory: mem, onExportAudit: fmt => exported.push(fmt) })

  // Blocked input must never enter memory
  const blk = await router.handle('我胸口痛喘不过气，我的身份证 110101199001011234')
  assert.equal(blk.ok, false)
  assert.equal(mem.snapshot().turnCount, 0)

  // Focus LU then switch side & inspect its graph relations
  assert.equal((await router.handle('看看左侧肺经')).ok, true)
  const swap = await router.handle('刚才那条经脉换到右侧')
  assert.equal(swap.ok, true)
  assert.equal(swap.fromMemory, true)
  assert.equal(swap.results[0].data.side, 'R')

  const rel = await router.handle('看看刚才那个的图谱关系')
  assert.equal(rel.ok, true)
  assert.equal(rel.fromMemory, true)
  assert.equal(rel.results[0].data.edges.length, 0)

  // Toggle bones off then "把它再打开"
  assert.equal((await router.handle('关闭骨骼图层')).ok, true)
  assert.equal(state.viewport.layers.bones, false)
  const reopen = await router.handle('把它再打开')
  assert.equal(reopen.ok, true)
  assert.equal(state.viewport.layers.bones, true)

  // Export audit UI action
  const exp = await router.handle('把上一步的依据导出成审计记录 JSON')
  assert.equal(exp.ok, true)
  assert.equal(exp.action, 'export_audit')
  assert.deepEqual(exported, ['json'])
})

test('agentAudit redacts secrets/PII, enforces assertAuditClean, and outputs trilingual Markdown', async () => {
  const dirty = 'key=sk-abc123456789 token=Bearer secretTokenValue99 email=a@b.com phone=13800138000 hex=0123456789abcdef0123456789abcdef'
  const clean = sanitizeAuditText(dirty)
  assert.equal(assertAuditClean(clean), true)
  assert.ok(!clean.includes('sk-abc'))
  assert.ok(!clean.includes('a@b.com'))
  assert.ok(!clean.includes('13800138000'))
  assert.throws(() => assertAuditClean('leak sk-secret123456'))

  const bus = createAgentBus({
    readWorld: () => ({ lang: 'en', viewport: { webglAvailable: true, activeRoute: 'LU' }, guide: { active: false } })
  })
  const report = buildAuditReport({ bus, lang: 'en' })
  assert.equal(report.schemaVersion, 'guanluo.audit.v1')
  assert.equal(report.piiClean, true)
  assert.equal(report.boundaries.clinical, false)
  assert.equal(report.boundaries.neijing3dExcluded, true)

  for (const lang of ['zh-CN', 'zh-Hant', 'en']) {
    const md = formatAuditMarkdown(report, lang)
    assert.equal(assertAuditClean(md), true)
    assert.ok(md.includes('guanluo.audit.v1'))
  }
})
