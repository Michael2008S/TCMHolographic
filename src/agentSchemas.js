// Single source of truth for GuanLuo Agent-Native WorldState, error codes,
// safety policy, MCP resources, and the 18 typed semantic tools.
// Pure ESM with zero DOM or Node dependencies so both browser agentBus and
// Node tools/mcp-server.mjs import the exact same definitions.

export const WORLD_SCHEMA_VERSION = 'guanluo.world.v1'

export const ERROR_CODES = Object.freeze({
  SAFETY_BLOCKED: 'SAFETY_BLOCKED',
  APPROVAL_REQUIRED: 'APPROVAL_REQUIRED',
  EVIDENCE_BOUNDARY_TEXT_ONLY: 'EVIDENCE_BOUNDARY_TEXT_ONLY',
  CAMERA_TWEEN_BUSY: 'CAMERA_TWEEN_BUSY',
  WEBGL_UNAVAILABLE: 'WEBGL_UNAVAILABLE',
  STALE_STATE_VERSION: 'STALE_STATE_VERSION',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  CONFLICT_UNSUPPORTED_REORDER: 'CONFLICT_UNSUPPORTED_REORDER',
  TOOL_NOT_FOUND: 'TOOL_NOT_FOUND',
  EXECUTION_FAILED: 'EXECUTION_FAILED'
})

export const BOUNDARIES_POLICY = Object.freeze({
  schemaVersion: WORLD_SCHEMA_VERSION,
  clinical: false,
  expertSignedOff: false,
  reviewStatus: 'pending',
  neijing3dExcluded: true,
  disclaimer: '观络仅提供中医药文化与解剖空间科普展示，不构成诊疗、处方、针刺或健康建议。',
  riskLevels: Object.freeze({
    L0: '只读观察或低风险镜头预设切换，无需审批，不修改教学内容。',
    L1: '可撤销的状态变更（聚焦、图层、导览生成/改稿、播控、测验、导出只读离线本）。',
    L2: '对外分享或审校意见写入，必须由用户在观络页面内亲自点击确认；禁止任何远程或 Agent 自审批。'
  }),
  hardRules: Object.freeze([
    '急症、开药、针刺、个人症状、隐私与注入请求在工具网关前置熔断（SAFETY_BLOCKED），0 次模型调用。',
    'C5 中焦等无可靠三维锚点概念严格保持 text_only，禁止在模型上伪造坐标或生成分享二维码。',
    'verifyGuide 与 prepareDelivery 双层校验不可绕过；官方专家复核签核态对 Agent 严格只读。',
    '原创代码适用 Apache-2.0；BodyParts3D 4.0（CC BY 4.0）与 Z-Anatomy（CC BY-SA 4.0）分层署名；默认排除 neijing-3d。'
  ]),
  licenses: Object.freeze({
    code: 'Apache-2.0',
    bodyParts3D: 'CC BY 4.0 (DBCLS)',
    zAnatomy: 'CC BY-SA 4.0 (separate pack)',
    neijing3d: 'excluded by default'
  })
})

export const AGENT_RESOURCES = Object.freeze([
  Object.freeze({
    uri: 'guanluo://world/state',
    name: 'WorldState Snapshot',
    description: '实时观络三维场景、导览、能力与安全边界 JSON 快照（guanluo.world.v1）。',
    mimeType: 'application/json'
  }),
  Object.freeze({
    uri: 'guanluo://trace/recent',
    name: 'Recent Tool Trace',
    description: '最近 50 条工具调用轨迹（脱敏，不含凭据与私钥）。',
    mimeType: 'application/json'
  }),
  Object.freeze({
    uri: 'guanluo://boundaries/policy',
    name: 'Boundaries & Safety Policy',
    description: '非诊疗声明、L0/L1/L2 分级审批策略、证据边界与素材许可分层。',
    mimeType: 'application/json'
  })
])

const stateVersionProp = {
  type: 'integer',
  minimum: 1,
  description: '可选乐观并发锁：须与最新 world.get_state 返回的 stateVersion 一致。'
}

const langEnum = ['zh-CN', 'zh-Hant', 'en']
const sideEnum = ['L', 'R', 'M']

function schema(properties, required = []) {
  return {
    type: 'object',
    properties: {
      ...properties,
      expectedStateVersion: stateVersionProp
    },
    ...(required.length ? { required } : {}),
    additionalProperties: false
  }
}

export const AGENT_TOOLS = Object.freeze([
  // Domain 1: Spatial & Viewport (5 tools)
  Object.freeze({
    name: 'world.get_state',
    domain: 'viewport',
    title: '读取世界状态',
    description: '读取当前观络完整 WorldState 快照（相机、图层、导览、证据边界、待审批项与 stateVersion）。',
    risk: 'L0',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: [],
    inputSchema: schema({
      includeVisibleParts: { type: 'boolean', description: '是否包含当前聚焦/可见部件 ID 摘要（最多 32 项）。' }
    })
  }),
  Object.freeze({
    name: 'viewport.set_camera',
    domain: 'viewport',
    title: '设置三维视角',
    description: '切换预设视角（front/side/rear/oblique/wrist/reset）或恢复指定相机位置与缩放。',
    risk: 'L0',
    undoable: false,
    requiresWebgl: true,
    freeTextFields: [],
    inputSchema: schema({
      preset: { type: 'string', enum: ['front', 'side', 'rear', 'oblique', 'wrist', 'reset'] },
      zoom: { type: 'number', minimum: 0.4, maximum: 6 },
      eye: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
      target: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 }
    })
  }),
  Object.freeze({
    name: 'viewport.focus_target',
    domain: 'viewport',
    title: '聚焦解剖或经脉目标',
    description: '在三维场景中聚焦经脉、穴位、解剖部件或专题。C5 无锚点概念（如 middle）会被证据边界拒绝。',
    risk: 'L1',
    undoable: true,
    requiresWebgl: true,
    freeTextFields: [],
    inputSchema: schema({
      kind: { type: 'string', enum: ['route', 'point', 'part', 'topic'] },
      id: { type: 'string', minLength: 1, maxLength: 64 },
      side: { type: 'string', enum: sideEnum }
    }, ['kind', 'id'])
  }),
  Object.freeze({
    name: 'viewport.set_layers',
    domain: 'viewport',
    title: '切换渲染图层',
    description: '按需切换循行粒子、穴位标签、脏腑、胸廓骨骼、食管与胃、水墨视觉、透视或剖面图层。',
    risk: 'L1',
    undoable: true,
    requiresWebgl: true,
    freeTextFields: [],
    inputSchema: schema({
      particles: { type: 'boolean' },
      labels: { type: 'boolean' },
      organs: { type: 'boolean' },
      bones: { type: 'boolean' },
      stomach: { type: 'boolean' },
      ink: { type: 'boolean' },
      xray: { type: ['string', 'null'], maxLength: 32 },
      slice: {
        type: ['object', 'null'],
        properties: {
          axis: { type: 'string', enum: ['x', 'y', 'z'] },
          depth: { type: 'number', minimum: 0, maximum: 100 }
        },
        required: ['axis', 'depth'],
        additionalProperties: false
      }
    })
  }),
  Object.freeze({
    name: 'spatial.query',
    domain: 'viewport',
    title: '空间位置查询',
    description: '查询当前三维人体中部件或锚点的相对方位与可见性，仅返回已加载模型依据。',
    risk: 'L0',
    undoable: false,
    requiresWebgl: true,
    freeTextFields: ['relation'],
    inputSchema: schema({
      relation: { type: 'string', minLength: 1, maxLength: 120 },
      targetId: { type: 'string', minLength: 1, maxLength: 64 },
      side: { type: 'string', enum: sideEnum }
    }, ['relation'])
  }),

  // Domain 2: Knowledge & Evidence (3 tools)
  Object.freeze({
    name: 'knowledge.search_classics',
    domain: 'knowledge',
    title: '检索古籍原典依据',
    description: '检索《灵枢·经脉》等已校录原典条目与链接，支持三语阅读版。',
    risk: 'L0',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: ['query'],
    inputSchema: schema({
      query: { type: 'string', minLength: 1, maxLength: 120 },
      lang: { type: 'string', enum: langEnum },
      topic: { type: 'string', enum: ['wrist', 'digits', 'breath', 'middle'] }
    }, ['query'])
  }),
  Object.freeze({
    name: 'knowledge.query_graph',
    domain: 'knowledge',
    title: '查询知识图谱关系',
    description: '读取经脉、脏腑、穴位与出处节点及边关系（默认 R03/R04/R05 或指定节点邻域）。',
    risk: 'L0',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: [],
    inputSchema: schema({
      nodeId: { type: 'string', minLength: 1, maxLength: 64 },
      edgeIds: { type: 'array', items: { type: 'string', minLength: 1, maxLength: 32 }, maxItems: 20 },
      depth: { type: 'integer', minimum: 1, maximum: 2 }
    })
  }),
  Object.freeze({
    name: 'evidence.get_active_cue',
    domain: 'knowledge',
    title: '读取当前讲稿依据',
    description: '返回当前导览镜头与字幕对应的原典引文、图示参照与待专业复核状态。',
    risk: 'L0',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: [],
    inputSchema: schema({
      shotUid: { type: 'string', minLength: 1, maxLength: 96 },
      cueIndex: { type: 'integer', minimum: 0, maximum: 20 }
    })
  }),

  // Domain 3: Guide & Playback (5 tools)
  Object.freeze({
    name: 'guide.plan',
    domain: 'guide',
    title: '规划并生成导览',
    description: '按需求规划文化科普导览，默认使用本机规则模式（0 云端调用）。中焦等无锚点主题会诚实返回 text_only。',
    risk: 'L1',
    undoable: true,
    requiresWebgl: false,
    freeTextFields: ['prompt'],
    inputSchema: schema({
      prompt: { type: 'string', minLength: 1, maxLength: 160 },
      topic: { type: 'string', enum: ['wrist', 'digits', 'breath', 'frame', 'middle'] },
      lang: { type: 'string', enum: langEnum },
      seconds: { type: 'integer', minimum: 4, maximum: 120 },
      side: { type: 'string', enum: ['L', 'R'] },
      audience: { type: 'string', enum: ['visitor', 'child'] },
      mode: { type: 'string', enum: ['local', 'model'] }
    }, ['prompt'])
  }),
  Object.freeze({
    name: 'guide.revise',
    domain: 'guide',
    title: '改稿或局部重排',
    description: '调整现有导览的语言、时长或腕侧。含不支持重排约束时自动升为 L2 confirm_edit 交由页面内人工确认。',
    risk: 'L1',
    undoable: true,
    requiresWebgl: false,
    freeTextFields: ['prompt'],
    inputSchema: schema({
      scope: { type: 'string', enum: ['whole', 'tail'] },
      fromShotIndex: { type: 'integer', minimum: 0, maximum: 5 },
      prompt: { type: 'string', minLength: 1, maxLength: 160 },
      lang: { type: 'string', enum: langEnum },
      seconds: { type: 'integer', minimum: 4, maximum: 120 },
      side: { type: 'string', enum: ['L', 'R'] },
      confirmToken: { type: 'string', minLength: 1, maxLength: 64 }
    }, ['scope'])
  }),
  Object.freeze({
    name: 'playback.control',
    domain: 'guide',
    title: '控制导览播放',
    description: '控制当前三维导览的播放、暂停、上/下镜、进度跳转或退出。',
    risk: 'L1',
    undoable: true,
    requiresWebgl: true,
    freeTextFields: [],
    inputSchema: schema({
      action: { type: 'string', enum: ['play', 'pause', 'next', 'prev', 'seek', 'stop'] },
      progress: { type: 'number', minimum: 0, maximum: 1 }
    }, ['action'])
  }),
  Object.freeze({
    name: 'quiz.answer',
    domain: 'guide',
    title: '作答随堂互动题',
    description: '提交当前导览互动题选项索引；答错时可选择自动回看对应证据镜头。',
    risk: 'L1',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: [],
    inputSchema: schema({
      choiceIndex: { type: 'integer', minimum: 0, maximum: 5 },
      autoReviewOnWrong: { type: 'boolean' }
    }, ['choiceIndex'])
  }),
  Object.freeze({
    name: 'session.undo',
    domain: 'guide',
    title: '撤销或重做操作',
    description: '从 30 步事务撤销/重做栈回退或重做最近的可撤销操作（恢复视角、图层与导览状态）；direction 默认为 undo，可传 redo 重做。',
    risk: 'L1',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: [],
    inputSchema: schema({
      steps: { type: 'integer', minimum: 1, maximum: 5 },
      direction: { type: 'string', enum: ['undo', 'redo'] }
    })
  }),

  // Domain 4: Creation & Delivery (3 tools)
  Object.freeze({
    name: 'creator.capture_frame',
    domain: 'delivery',
    title: '采集当前分镜画面',
    description: '采集当前公开三维场景快照并记录至创作草稿清单（可撤销）。',
    risk: 'L1',
    undoable: true,
    requiresWebgl: true,
    freeTextFields: ['label'],
    inputSchema: schema({
      label: { type: 'string', minLength: 1, maxLength: 60 }
    })
  }),
  Object.freeze({
    name: 'delivery.prepare_share',
    domain: 'delivery',
    title: '准备公开分享二维码或链接',
    description: '经 verifyGuide/prepareDelivery 双层核验后准备分享链接或二维码。属于 L2 动作，须由页面内用户亲自确认；text_only 不可分享。',
    risk: 'L2',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: [],
    inputSchema: schema({
      target: { type: 'string', enum: ['qr', 'link'] },
      includeOfflineHint: { type: 'boolean' }
    }, ['target'])
  }),
  Object.freeze({
    name: 'delivery.export_offline_reader',
    domain: 'delivery',
    title: '生成零脚本离线读本',
    description: '导出当前已核验导览的三语零脚本离线 HTML 读本（只读字符串，不改动签核态）。',
    risk: 'L1',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: [],
    inputSchema: schema({
      lang: { type: 'string', enum: langEnum }
    }, ['lang'])
  }),

  // Domain 5: Review & Governance (2 tools)
  Object.freeze({
    name: 'review.list_basis',
    domain: 'review',
    title: '列出当前审校依据',
    description: '只读列出当前画面或指定 key 的证据条目与待复核状态（官方签核态严格只读）。',
    risk: 'L0',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: [],
    inputSchema: schema({
      key: { type: 'string', minLength: 1, maxLength: 96 }
    })
  }),
  Object.freeze({
    name: 'review.propose_note',
    domain: 'review',
    title: '提交待审纠错笔记',
    description: '起草本机待审读者纠错笔记（L2 需页面内人工确认）；永不修改官方专家签核态。',
    risk: 'L2',
    undoable: false,
    requiresWebgl: false,
    freeTextFields: ['comment'],
    inputSchema: schema({
      key: { type: 'string', minLength: 1, maxLength: 96 },
      comment: { type: 'string', minLength: 1, maxLength: 160 }
    }, ['key', 'comment'])
  })
])

const TOOL_MAP = new Map(AGENT_TOOLS.map(t => [t.name, t]))

export function getToolSpec(name) {
  return TOOL_MAP.get(name) || null
}

function matchesType(value, expected) {
  if (Array.isArray(expected)) return expected.some(t => matchesType(value, t))
  if (expected === 'null') return value === null
  if (expected === 'array') return Array.isArray(value)
  if (expected === 'integer') return typeof value === 'number' && Number.isInteger(value)
  if (expected === 'number') return typeof value === 'number' && Number.isFinite(value)
  if (expected === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value)
  return typeof value === expected
}

function validateNode(value, spec, path, errors) {
  if (spec.type && !matchesType(value, spec.type)) {
    errors.push(`${path} 类型应为 ${Array.isArray(spec.type) ? spec.type.join('|') : spec.type}`)
    return
  }
  if (spec.enum && !spec.enum.includes(value)) {
    errors.push(`${path} 取值不在允许范围内 (${spec.enum.join(', ')})`)
    return
  }
  if (typeof value === 'string') {
    if (spec.minLength != null && value.length < spec.minLength) errors.push(`${path} 长度不得小于 ${spec.minLength}`)
    if (spec.maxLength != null && value.length > spec.maxLength) errors.push(`${path} 长度不得大于 ${spec.maxLength}`)
  }
  if (typeof value === 'number') {
    if (spec.minimum != null && value < spec.minimum) errors.push(`${path} 不得小于 ${spec.minimum}`)
    if (spec.maximum != null && value > spec.maximum) errors.push(`${path} 不得大于 ${spec.maximum}`)
  }
  if (Array.isArray(value)) {
    if (spec.minItems != null && value.length < spec.minItems) errors.push(`${path} 元素数量不得少于 ${spec.minItems}`)
    if (spec.maxItems != null && value.length > spec.maxItems) errors.push(`${path} 元素数量不得超过 ${spec.maxItems}`)
    if (spec.items) {
      for (let i = 0; i < value.length; i++) {
        validateNode(value[i], spec.items, `${path}[${i}]`, errors)
      }
    }
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const props = spec.properties || {}
    for (const req of spec.required || []) {
      if (!Object.hasOwn(value, req) || value[req] === undefined) {
        errors.push(`缺少必填字段 ${path}.${req}`)
      }
    }
    for (const key of Object.keys(value)) {
      if (!Object.hasOwn(props, key)) {
        if (spec.additionalProperties === false) errors.push(`禁止未声明字段 ${path}.${key}`)
        continue
      }
      if (value[key] === undefined) continue
      validateNode(value[key], props[key], `${path}.${key}`, errors)
    }
  }
}

export function validateToolArgs(name, args) {
  const spec = getToolSpec(name)
  if (!spec) return { ok: false, code: ERROR_CODES.TOOL_NOT_FOUND, errors: [`未知工具: ${name}`] }
  const input = args === undefined ? {} : args
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, code: ERROR_CODES.VALIDATION_FAILED, errors: ['参数必须是 JSON 对象'] }
  }
  const errors = []
  validateNode(input, spec.inputSchema, 'args', errors)
  if (errors.length) {
    return { ok: false, code: ERROR_CODES.VALIDATION_FAILED, errors }
  }
  return { ok: true, spec, args: input }
}
