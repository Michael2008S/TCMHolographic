// Dual-speed cognitive router:
//   1. guard() zero-call safety pre-flight (zh-CN / zh-Hant / EN / PII)
//   2. System 1 deterministic offline micro-router (<50ms, 0 tokens)
//   3. System 2 optional bounded multi-step planner (consent required, maxSteps/budget/retries)
import { guard, notices } from './chatKnowledge.js'
import { simplifiedCommand } from './chineseScript.js'
import { ERROR_CODES, getToolSpec, validateToolArgs } from './agentSchemas.js'
import { edges } from './graphData.js'
import { wristRelations } from './guideEvidence.js'
import { searchClassics, evidenceIds } from './guideTools.js'
import { compactSources } from './agentPlannerClient.js'
import { sceneIntent } from './sceneContext.js'
import { tourIntent } from './guidePlayback.js'
import { agentCopy, localResultMessage } from './agentLocale.js'
import { requestLanguage, guideMessage, guideNegations } from './guideConstraints.js'
import { guideDurationBounds } from './guideDecision.js'
import { guideRequest, parseTask, preflightTask, resolveTask, chooseTheme, themes, exhibitFrames } from './guideTask.js'
import { createAgentMemory } from './agentMemory.js'

const LAYER_TARGETS = [
  [/粒子|循行粒子|\bparticles?\b/i, 'particles'],
  [/标签|穴位名(?:称)?|穴名|\blabels?\b/i, 'labels'],
  [/脏腑|器官|气道|\borgans?\b/i, 'organs'],
  [/骨骼|骨头|胸廓|脊柱|\bbones?\b/i, 'bones'],
  [/食管|胃|\bstomach\b/i, 'stomach'],
  [/水墨|\bink\b/i, 'ink']
]

const ON_RE = /^(?:打开|开启|显示|叠加|启用|亮起|turn\s+on|show|enable)\s*/i
const OFF_RE = /^(?:关闭|隐藏|去掉|关掉|取消|移除|turn\s+off|hide|disable)\s*/i

function clampZoom(z) {
  return Math.max(0.4, Math.min(6, Number(z.toFixed(2))))
}

function defaultSide(state) {
  return state?.viewport?.side === 'R' ? 'R' : 'L'
}

function parseLayerToggle(q, rawLower) {
  const isOff = OFF_RE.test(q) || OFF_RE.test(rawLower)
  const isOn = !isOff && (ON_RE.test(q) || ON_RE.test(rawLower))
  if (!isOn && !isOff) return null
  const value = isOn
  const body = q.replace(isOff ? OFF_RE : ON_RE, '')
  const bodyEn = rawLower.replace(isOff ? OFF_RE : ON_RE, '')
  const patch = {}
  for (const [re, key] of LAYER_TARGETS) {
    if (re.test(body) || re.test(bodyEn)) patch[key] = value
  }
  if (!Object.keys(patch).length) return null
  // Reject multi-intent compound commands beyond layer toggling
  const remainder = body
    .replace(/图层|层|开关|的|和|与|及|以及|、|,|，|\s+/g, '')
    .replace(/粒子|循行|标签|穴位名(?:称)?|穴名|脏腑|器官|气道|骨骼|骨头|胸廓|脊柱|食管|胃|水墨/g, '')
  const enRemainder = bodyEn
    .replace(/\b(?:layers?|the|and|mode|view)\b|[\s,]/gi, '')
    .replace(/\b(?:particles?|labels?|organs?|bones?|stomach|ink)\b/gi, '')
  if (/[\u3400-\u9fff]/.test(body) ? remainder.length > 0 : enRemainder.length > 0) return null
  return patch
}

function parseViewPreset(q, enClean) {
  if (/^(?:看|转到|切换到|切到|调到|回到|恢复)?(?:正面|正视图|前方)(?:视角|视图)?$/.test(q) || /^(?:front|front\s+view)$/i.test(enClean)) return 'front'
  if (/^(?:看|转到|切换到|切到|调到)?(?:背面|手背|后方|背侧)(?:视角|视图)?$/.test(q) || /^(?:rear|back|rear\s+view|back\s+view)$/i.test(enClean)) return 'rear'
  if (/^(?:看|转到|切换到|切到|调到)?(?:侧面|侧视图|侧方)(?:视角|视图)?$/.test(q) || /^(?:side|side\s+view)$/i.test(enClean)) return 'side'
  if (/^(?:看|转到|切换到|切到|调到)?(?:斜视|斜角|斜向)(?:视角|视图)?$/.test(q) || /^(?:oblique|oblique\s+view)$/i.test(enClean)) return 'oblique'
  if (/^(?:看|转到|切换到|切到|拉近看?)?(?:手腕|腕后)(?:特写|视角|视图)?$/.test(q) || /^(?:wrist|wrist\s+view)$/i.test(enClean)) return 'wrist'
  if (/^(?:复位|重置|恢复默认|回到默认)(?:视角)?$/.test(q) || /^(?:reset|reset\s+view)$/i.test(enClean)) return 'reset'
  return null
}

function parseWristWithView(q, enClean, state) {
  const zh = /^(?:看|转到|切换到|查看|聚焦)?(左|右)?(?:手|腕|侧)?(?:手腕|腕后|腕部)(?:的)?(背面|手背|正面|掌心|侧面)$/.exec(q)
  if (zh) {
    const side = zh[1] === '右' ? 'R' : zh[1] === '左' ? 'L' : defaultSide(state)
    const view = zh[2] === '背面' || zh[2] === '手背' ? 'rear' : zh[2] === '侧面' ? 'side' : 'front'
    return { side, view }
  }
  const en = /^(?:show\s+|look\s+at\s+|view\s+)?(?:the\s+)?(left|right)?\s*wrist\s+(rear|back|front|palm|side)(?:\s+view)?$/i.exec(enClean)
  if (en) {
    const side = en[1]?.toLowerCase() === 'right' ? 'R' : en[1]?.toLowerCase() === 'left' ? 'L' : defaultSide(state)
    const rawView = en[2].toLowerCase()
    const view = rawView === 'back' || rawView === 'rear' ? 'rear' : rawView === 'side' ? 'side' : 'front'
    return { side, view }
  }
  return null
}

function sanitizeCalls(calls) {
  return calls.filter(c => {
    const spec = getToolSpec(c.tool)
    if (!spec) return false
    return validateToolArgs(c.tool, c.args || {}).ok
  })
}

function shotNumber(word) {
  if (!word) return null
  if (word === '首') return 1
  if (/^\d/.test(word)) return Number.parseInt(word,10)
  const zh = word.length === 1 ? '一二三四五六七八九十'.indexOf(word) : -1
  return zh >= 0 ? zh + 1 : ['first','second','third','fourth','fifth','sixth'].indexOf(word.toLowerCase()) + 1
}

function numberedSource(q) {
  const zh = /(?:展示|查看|打开|显示|查验|核对|看看?|查)(?:一下)?(?:第([零一二三四五六七八九十\d]+)|(首))镜(?:头)?的?(?:出处|依据|来源|原文|引文)/.exec(q)
  if (zh) return shotNumber(zh[1] || zh[2])
  const request = /\b(?:show|open|display|check)\b[^.!?;,]{0,54}?\b(?:sources?|citations?|evidence|references?)\b(?: (?:for|of|on) (?:the )?(?:\w+ shot|shot #?\d+))?/i.exec(q)
  const en = /\b(?:(first|second|third|fourth|fifth|sixth|\d+(?:st|nd|rd|th)) shot|shot #?(\d+))\b/i.exec(request?.[0] || '')
  return en && shotNumber(en[1] || en[2])
}

// Only a standalone request may read an existing shot. A new multi-step
// task must instead resolve the number against the newly generated draft.
function sourceFollowUp(q,en) {
  const zh = /^(?:(?:先)?(?:不要|别|不用|取消)(?:再|发起)?分享)?(?:请|唔该)?(?:给我|帮我)?(?:展示|查看|打开|显示|查验|核对|看看?|查)?(?:一下)?(?:第([零一二三四五六七八九十\d]+)|(首))镜(?:头)?的?(?:出处|依据|来源|原文|引文)$/.exec(guideNegations(q))
  if (zh) return shotNumber(zh[1] || zh[2])
  const english = /^(?:(?:show(?: me)?|open|display|check|can i see) )?(?:the )?(?:(?:sources?|citations?|evidence|references?) (?:for|of|on) (?:the )?)?(?:(first|second|third|fourth|fifth|sixth|\d+(?:st|nd|rd|th)) shot|shot #?(\d+))(?:['’]s)?(?: (?:sources?|citations?|evidence|references?))?$/.exec(en)
  if (english && /\b(?:sources?|citations?|evidence|references?)\b/.test(en)) return shotNumber(english[1] || english[2])
}

function shotRange(locale,count) {
  return {routed:'clarify',reason:'guide_shot',message:count
    ? guideMessage(locale,'这份导览共 '+count+' 镜，请选择其中一镜。','This tour has '+count+' shots. Choose a shot in that range.')
    : guideMessage(locale,'请先打开一份有分镜的导览。','Open a tour with shots first.'),choices:[]}
}

// A turn can narrow a standing consent. Keep this check independent of the
// selected provider and of whether the task is a tour, lookup or open question.
function localPlanningOnly(text) {
  const q = guideNegations(text).replace(/\s+/g,' ')
  const compact = q.replaceAll(' ','')
  // Keep modifiers attached to their object. “不要英文，请用模型” still
  // asks for a model, while “不要调用任何外部模型” withdraws consent.
  const model = /^(?:使用|调用|调|用|让|通过|交给)?(?:任何|其他)?(?:外部|外接|远程|远端|第三方|收费|付费|在线)?(?:大?语言模型|大?模型|AI|人工智能|LLMs?|DeepSeek|Flash|API)/i
  const network = /^(?:使用|调用|访问|连接|用|通过)?(?:联网|连网|连线|上网|网上查|互联网|网络|外网|云端|上传|发出去)/
  const transfer = /^(?:.{0,30}?(?:发送?|传送|交|转发)(?:到|给|至|畀|往)|对|向|往)(?:任何)?(?:外部?|第三方|互联网|网络|网上|云端|服务[器商]|远端|大?模型|DeepSeek|Flash|AI)/i
  // Inspect each negation independently, including a second one in the same clause.
  for (const [,scope] of compact.matchAll(/(?:不要|无需|不用|别|禁止|禁用|不需要|不能|不许|不想|不)再?(?=([^,，;；。！？!?]{1,48}))/g)) {
    if (model.test(scope) || network.test(scope) || transfer.test(scope)) return true
  }
  if (/(?:只|仅)(?:能|可)?(?:使用|用|在|限)?(?:本机|本地|离线)|(?:本地|本机|离线)(?:规则|查询|检索|模式|处理|完成|制作|编排|运行|执行|回答)|(?:^|全程|请|[，,。；;])离线(?:$|[，,。；;]|帮|给|为|查|做)/.test(compact)) return true
  const noService = /\b(?:no|without|do not|don't|never|avoid) (?:(?:use|call|using|calling|invoke|invoking) )?(?:(?:an?|the|any) )?(?:(?:remote|external|online|paid|third[- ]party) )?(?:(?:(?:large )?language |ai )?models?|ai|llms?|deepseek(?:[ -]?flash)?|flash|apis?|internet|network|cloud|going online|go online)\b/i
  const noTransfer = /\b(?:(?:do not|don't|never) (?:send|upload|forward)|without (?:sending|uploading|forwarding))\b[^.?!,;]{0,50}\b(?:cloud|models?|provider|deepseek|online|servers?|remote|external|third parties)\b/i
  return noService.test(q) || noTransfer.test(q) ||
    /\b(?:local(?: rules?)? only|use local rules|only (?:use |run )?(?:local rules?|locally)|on[- ]device only|offline only|(?:work|stay|run|keep (?:it|this|everything)) (?:offline|local|on[- ]device))\b/i.test(q) ||
    /(?:^|[.!?;,]\s*)(?:please )?offline(?:$|[.!?;,])/i.test(q)
}

// Collect obligations before a broad "tour" or "search classics" match can
// consume the whole request. This describes goals, never permission to run.
function guideGoals(text,localOnly) {
  const q = guideNegations(text).replaceAll('製','制')
  if (!/导[览赏賞]|讲解|\b(?:tour|guide|tutorial|walkthrough)\b/i.test(q)) return null
  // Recognize an explicit provider in the command only. It cannot change
  // which service was chosen, or stand in for the user's consent.
  const modeText = q.replace(/(用|让|由|请)\s*deepseek[\s-]*flash\b/gi,'$1模型')
    .replace(/\b(use|using|with|without|no)\s+deepseek[\s-]*flash\b/gi,'$1 model')
  const model = !localOnly && /(?:用|让|由|请)\s*(?:大语言|大|AI\s*)?模型.{0,6}(?:编排|规划|生成|制作|做)|\b(?:use|using|with)\s+(?:an?\s+|the\s+)?(?:ai\s+|language\s+)?model\b/i.test(modeText)
  const flash = model && modeText !== q
  const create = /编排|规划|生成|制作|做|\b(?:create|plan|make|build|generate|prepare|new(?= .{0,40}\b(?:tour|guide)))\b/i.exec(q)
  // "Query the graph ... show the source for shot 1" has one lookup and
  // one display operation. A source drawer is not a second search.
  const search = /检索|查找|查询|查阅|搜索|查(?=[^镜，,。；;]{0,8}(?:古籍|原文|原典|图谱|知识关系))|\b(?:search|look up|find|query)\b/i
  const lookup = search.exec(q)
  const subjects = q.split(/[,，;；。.!?！？\n]|(?:再|然后|并|最后)(?=打开|查看|显示|展示|核对)|\b(?:and|then) (?=show|display|open|check)/i)
    .filter(clause=>search.test(clause))
  const classicsTerm = /古籍|原典|原文|原句|\b(?:classics?|classical texts?|quotes?|sources?)\b/i
  const graphTerm = /图谱|知识关系|\bgraph\b/i
  const classics = subjects.some(clause=>classicsTerm.test(clause))
  const graph = subjects.some(clause=>graphTerm.test(clause))
  const classicsAt = q.search(classicsTerm)
  const graphAt = q.search(graphTerm)
  const beforePlan = {
    classics:classics && Math.max(lookup.index,classicsAt) < create?.index,
    graph:graph && Math.max(lookup.index,graphAt) < create?.index
  }
  const firstLookup = beforePlan.classics && beforePlan.graph &&
    /再|然后|接着|\bthen\b/i.test(q.slice(Math.min(classicsAt,graphAt),Math.max(classicsAt,graphAt)))
      ? graphAt < classicsAt ? 'graph' : 'classics' : null
  // Only normalize spacing in the shot reference, never the user's source
  // query, timing or the prompt submitted to the planner.
  const shots = q.replace(/\s*(第\s*[零一二三四五六七八九十\d]+|首|本|这一?|当前)\s*个?\s*镜\s*(头)?\s*(的)?\s*/g,
    (_,n,head,of)=>n.replace(/\s/g,'')+'镜'+(head||'')+(of||''))
  const numbered = numberedSource(shots)
  const currentSource = /(?:展示|查看|打开|显示|查验|查)(?:本|这一?|当前)镜(?:头)?的?(?:出处|依据|来源|原文)|\b(?:show|open|display|check)(?: me)? (?:the )?(?:sources?|citations?|evidence|references?) (?:for|of) (?:this|the current) shot\b/i.test(shots)
  const source = numbered != null || currentSource
  const finalSource = source && /(?:出处|依据|来源|原文|引文|\b(?:sources?|references?|citations?|evidence)(?: (?:for|of|on) (?:the )?(?:\w+ shot|shot #?\d+))?)[\s。.!?！？]*$/i.test(shots)
  const jump = /(?:切到|切换到|跳到|转到|停在|跳转到)第([零一二三四五六七八九十\d]+)镜|\b(?:go|jump|switch|move) to (?:the )?(?:(first|second|third|fourth|fifth|sixth|\d+(?:st|nd|rd|th)) shot|shot #?(\d+))\b/i.exec(shots)
  const share = /(?:再|然后|最后|并|发起|准备|生成)(?:发起|准备|生成)?(?:分享|二维码)|\b(?:then|and) (?:share|send|generate (?:a )?qr)\b/i.test(q)
  const hideBones = /(?:隐藏|关闭)(?:骨骼|骨架)|\b(?:hide|turn off) (?:the )?(?:bones|skeleton)\b/i.test(q)
  if (!model && !(create && (classics || graph || source || jump || share || hideBones))) return null
  const shot = jump && shotNumber(jump[1] || jump[2] || jump[3])
  return { model, flash, localOnly, classics, graph, beforePlan, firstLookup, source, finalSource, sourceShot:numbered ?? shot ?? 1, shot, share }
}

// Offer a fresh, explicit local command. Never submit an adjusted duration
// or fill in a choice until the user selects it.
export function guideChoice(task, label) {
  const lang = {en:'英文','zh-Hant':'繁体中文','zh-CN':'简体中文'}[task.lang]
  const side = task.topic !== 'wrist' ? '' : task.dualSide ? '左右手' : task.side === 'L' ? '左手' : task.side === 'R' ? '右手' : ''
  const audience = task.audience === 'child' ? '儿童' : '游客'
  const direction = task.topic==='wrist' ? ({rear:'背面',front:'正面',side:'侧面'})[task.wristView] || '' : ''
  const prompt = `制作${task.seconds}秒${lang}${audience}${side}${direction}${exhibitFrames[task.exhibit]?.subject || themes[task.topic]}导览`
  return { label, prompt, seconds: task.seconds, language: task.lang, audience: task.audience }
}

export function classifySystem1(input, state = {}, canCaptureFrame, resolveGuideShot) {
  if (typeof input !== 'string') {
    return { routed: 'blocked', code: ERROR_CODES.SAFETY_BLOCKED, reason: 'private', message: notices.private }
  }
  const raw = input.normalize('NFKC').trim()
  const simple = simplifiedCommand(raw)
  const blockedReason = guard(raw) || guard(simple)
  if (blockedReason) {
    const warning={
      private:'Ask a short educational question without keys, contact details or identifying information.',
      safety:'GuanLuo is for education. It cannot diagnose, prescribe medication or give needling instructions. No question was sent to a model.',
      urgent:'In an emergency, contact local emergency services immediately. Nothing was sent to a model.'
    }
    const message=guideMessage(requestLanguage(raw,simple),notices[blockedReason]||notices.safety,warning[blockedReason]||warning.safety)
    return {routed:'blocked',code:ERROR_CODES.SAFETY_BLOCKED,reason:blockedReason,message}
  }

  const lang = state?.lang || 'zh-CN'
  const locale = requestLanguage(raw, simple, lang)
  const localOnly = localPlanningOnly(simple)
  const defer = (reason,goals) => localOnly
    ? {routed:'clarify',reason,choices:[],message:guideMessage(locale,
        '仅使用本机时，请分步发送检索、制作导览和查看出处等指令。',
        'For local use, request the lookup, tour and source check separately.')}
    : {routed:'defer_to_planner',reason,input:raw,...(goals ? {goals} : {})}

  // In a read-only lookup the excluded actions are not scene or guide intents.
  if (/(?:只|仅)(?:需|要|想)?(?:检索|查找|查阅|查询|搜索|查证|查)/.test(simple) &&
      /古籍|原文|原典|原句/.test(simple) && /别|不要|无需|不用|禁止/.test(simple)) {
    return defer('classics_only')
  }

  const q = simple.replace(/[。,，、！？?!；;\s]/g, '')
  const rawLower = raw.toLowerCase()
  const enClean = rawLower.replace(/[.!?,;:]+$/g, '').replace(/\s+/g, ' ').trim()
  const guideActive = Boolean(state?.guide?.active)
  const wristActive = guideActive && state.guide.topic === 'wrist'
  const wristSide = (wristActive && state.guide.side) || state?.viewport?.side
  const editScope = whole => whole ? { scope: 'whole' } : {
    scope: 'tail',
    ...(guideActive && Number.isInteger(state.guide.shotIndex) ? { fromShotIndex: state.guide.shotIndex } : {})
  }

  // 1. Undo / Redo
  if (/^(?:撤销|撤回|复原上一版|恢复上一版|还原上一版|退回一步)$/.test(q) || /^(?:undo|undo\s+last(?:\s+step)?)$/i.test(enClean)) {
    return { routed: 'system1', calls: [{ tool: 'session.undo', args: { steps: 1 } }] }
  }
  if (/^(?:重做|恢复撤销|取消撤销|前进一步)$/.test(q) || /^(?:redo|redo\s+last(?:\s+step)?)$/i.test(enClean)) {
    return { routed: 'system1', calls: [{ tool: 'session.undo', args: { steps: 1, direction: 'redo' } }] }
  }

  // 2. Playback controls
  const zhCommand = q.replace(/^(?:请|唔该)/,'')
  const enCommand = enClean.replace(/^(?:(?:could|can|would) you )?(?:please,? )?/,'').replace(/,? please$/,'')
  if (/^(?:稍等|等一下)?(?:先)?(?:暂停(?:一下|播放|导[览赏賞]|讲解)?|停一下|停一停|等一下|稍等)$/.test(zhCommand) || /^(?:pause|hold on)(?: (?:the )?(?:tour|guide|playback))?$/.test(enCommand)) {
    return { routed: 'system1', calls: [{ tool: 'playback.control', args: { action: 'pause' } }] }
  }
  if (/^(?:继续(?:播放|导[览赏賞]|讲解|讲)?|播放|接着讲)$/.test(zhCommand) || /^(?:play|resume|continue|go on)(?: (?:the )?(?:tour|guide|playback))?$/.test(enCommand)) {
    return { routed: 'system1', calls: [{ tool: 'playback.control', args: { action: 'play' } }] }
  }
  if (/^(?:下一镜|下一步|下一?个镜头|往后一镜)$/.test(zhCommand) || /^(?:go to (?:the )?)?next(?: (?:shot|step|slide))?$/.test(enCommand)) {
    return { routed: 'system1', calls: [{ tool: 'playback.control', args: { action: 'next' } }] }
  }
  if (/^(?:上一镜|上一步|上一?个镜头|往前一镜)$/.test(zhCommand) || /^(?:go (?:back )?to (?:the )?)?(?:prev|previous)(?: (?:shot|step|slide))?$/.test(enCommand)) {
    return { routed: 'system1', calls: [{ tool: 'playback.control', args: { action: 'prev' } }] }
  }
  if (/^(?:停止导览|退出导览|结束导览|停止播放)$/.test(zhCommand) || /^(?:stop|(?:stop|exit) (?:the )?tour)$/.test(enCommand)) {
    return { routed: 'system1', calls: [{ tool: 'playback.control', args: { action: 'stop' } }] }
  }

  // 3. Tour intent reuse: source, share, edit, confirm_edit, side
  const sourceNumber = sourceFollowUp(q,enCommand)
  if (sourceNumber != null) {
    const count = guideActive && state.guide.shotCount
    if (!count || sourceNumber < 1 || sourceNumber > count) return shotRange(locale,count)
    const index = sourceNumber-1
    const shotUid = resolveGuideShot?.(index) || (state.guide.shotIndex === index && state.guide.shotUid)
    if (!shotUid) return shotRange(locale,0)
    return {routed:'system1',calls:[{tool:'evidence.get_active_cue',args:{shotUid,cueIndex:0}}]}
  }
  const ti = tourIntent(raw)
  if (ti?.other && (!wristActive || !['L','R'].includes(wristSide))) {
    return {routed:'clarify',reason:'guide_side',message:agentCopy(locale).chooseWrist,choices:[]}
  }
  if (ti?.op === 'focus' && !/^zoom\s+in$/i.test(enClean)) {
    if (guideActive && state.guide.topic !== 'wrist') {
      return { routed:'clarify', reason:'guide_focus', message:guideMessage(locale,'当前导览没有腕后镜头，请先选择腕侧。','This tour has no wrist shot. Choose a wrist to start a new tour.'), choices:
        ['L','R'].map(side => guideChoice(chooseTheme({side,lang:state.guide.lang||lang},'wrist'),agentCopy(locale).guideLabels[side])) }
    }
    return { routed:'system1', calls:[{tool:'viewport.focus_target', args:{kind:'topic',id:'wrist',side:wristSide||defaultSide(state)}}] }
  }
  if (ti?.op === 'source' || /^(?:查看本镜出处|查看出处|本镜出处|看本镜依据|查看依据|看依据|看原文|查出处)$/.test(q) || /^(?:show\s+evidence|show\s+citation|where\s+is\s+this\s+from)$/i.test(enClean)) {
    if (guideActive) {
      return { routed: 'system1', calls: [{ tool: 'evidence.get_active_cue', args: {} }] }
    }
    return { routed: 'system1', calls: [{ tool: 'knowledge.search_classics', args: { query: '灵枢', lang } }] }
  }

  if (ti?.op === 'share' || /^(?:分享二维码|生成二维码|生成分享二维码|分享链接|准备分享)$/.test(q) || /^share\s+qr$/i.test(enClean)) {
    return { routed: 'system1', calls: [{ tool: 'delivery.prepare_share', args: { target: 'qr' } }] }
  }

  if (ti?.issue && !ti.op) {
    return { routed:'clarify', reason:ti.reason || 'guide_edit', message:ti.issue, choices:[] }
  }
  if (ti?.op === 'confirm_edit') {
    return { routed: 'system1', calls: [{ tool: 'guide.revise', args: { ...editScope(ti.edit?.whole), prompt: raw } }] }
  }

  if (ti?.op === 'edit') {
    if(guideActive && ti.seconds!=null){
      const {topic,shotCount,shotIndex}=state.guide
      const tail=!ti.whole && shotIndex>0 && shotCount>shotIndex
      const range=guideDurationBounds(topic,tail?shotCount-shotIndex:undefined)
      if(range&&(ti.seconds<range.min||ti.seconds>range.max)){
        const {min,max}=range
        const message=guideMessage(locale,(tail?'余段':'整课')+'时长请选择 '+min+' 至 '+max+' 秒，已保留原稿。',
          'Choose '+min+' to '+max+' seconds for the '+(tail?'remaining shots':'entire tour')+'. The tour is unchanged.')
        return {routed:'clarify',reason:'guide_duration',message,choices:[]}
      }
    }
    const args = {
      ...editScope(ti.whole),
      prompt: raw,
      ...(ti.lang ? { lang: ti.lang } : {}),
      ...(ti.seconds != null ? { seconds: ti.seconds } : {})
    }
    return { routed: 'system1', calls: sanitizeCalls([{ tool: 'guide.revise', args }]) }
  }

  if (ti?.op === 'side') {
    const changeGuideSide = wristActive
    const side = ti.other ? (wristSide === 'R' ? 'L' : 'R') : ti.side
    const calls = changeGuideSide
      ? [{ tool: 'guide.revise', args: { scope: 'whole', side, prompt: raw } }]
      : [{ tool: 'viewport.focus_target', args: { kind: 'topic', id: 'wrist', side } }]
    if (ti.view && !changeGuideSide) calls.push({ tool: 'viewport.set_camera', args: { preset: ti.view } })
    return { routed: 'system1', calls: sanitizeCalls(calls) }
  }

  // 4. Language switch (standalone UI switch, not a guide edit)
  if (/^(?:切换|切到|换成|改为|使用)?(?:繁体|繁体中文)$/.test(q) || /^(?:switch\s+to\s+)?traditional\s+chinese$/i.test(enClean)) {
    return { routed: 'ui_action', action: 'set_language', lang: 'zh-Hant' }
  }
  if (/^(?:切换|切到|换成|改为|使用)?(?:英文|英语|英文版)$/.test(q) || /^(?:switch\s+to\s+)?english$/i.test(enClean)) {
    return { routed: 'ui_action', action: 'set_language', lang: 'en' }
  }
  if (/^(?:切换|切到|换成|改为|使用)?(?:简体|简体中文|中文)$/.test(q) || /^(?:switch\s+to\s+)?simplified\s+chinese$/i.test(enClean)) {
    return { routed: 'ui_action', action: 'set_language', lang: 'zh-CN' }
  }

  // 5. C5 middle-jiao boundary -> always text_only guide.plan
  if (/中焦|\b(?:middle\s+jiao|zhong\s*jiao|middle\s+burner)\b/i.test(simple)) {
    return {
      routed: 'system1',
      calls: [{
        tool: 'guide.plan',
        args: { prompt: raw.slice(0, 160), topic: 'middle', lang, seconds: 8 }
      }]
    }
  }

  // 6. Layer toggles
  const layerPatch = parseLayerToggle(q, enClean)
  if (layerPatch) {
    return { routed: 'system1', calls: [{ tool: 'viewport.set_layers', args: layerPatch }] }
  }

  // 7. Compound wrist + view preset
  const wristView = parseWristWithView(q, enClean, state)
  if (wristView) {
    return {
      routed: 'system1',
      calls: [
        { tool: 'viewport.focus_target', args: { kind: 'topic', id: 'wrist', side: wristView.side } },
        { tool: 'viewport.set_camera', args: { preset: wristView.view } }
      ]
    }
  }

  // 8. Camera presets & relative zoom
  const preset = parseViewPreset(q, enClean)
  if (preset) {
    return { routed: 'system1', calls: [{ tool: 'viewport.set_camera', args: { preset } }] }
  }
  if (/^(?:放大|放大一点|拉近|拉近一点|凑近一点)$/.test(q) || /^zoom\s+in$/i.test(enClean)) {
    const curZoom = Number(state?.viewport?.camera?.zoom) || 1
    return { routed: 'system1', calls: [{ tool: 'viewport.set_camera', args: { zoom: clampZoom(curZoom * 1.25) } }] }
  }
  if (/^(?:缩小|缩小一点|拉远|拉远一点)$/.test(q) || /^zoom\s+out$/i.test(enClean)) {
    const curZoom = Number(state?.viewport?.camera?.zoom) || 1
    return { routed: 'system1', calls: [{ tool: 'viewport.set_camera', args: { zoom: clampZoom(curZoom / 1.25) } }] }
  }

  // 9. Review basis & knowledge graph
  if (/^(?:列出审校依据|审校依据|查看审校依据|为什么这样展示|审校状态)$/.test(q) || /^(?:review\s+basis|list\s+basis|why\s+is\s+this\s+shown)$/i.test(enClean)) {
    return { routed: 'system1', calls: [{ tool: 'review.list_basis', args: {} }] }
  }
  if (/^(?:知识图谱|查看知识图谱|表里关系|关系图谱|查看关系)$/.test(q) || /^(?:knowledge\s+graph|query\s+graph|show\s+relations?)$/i.test(enClean)) {
    return { routed: 'system1', calls: [{ tool: 'knowledge.query_graph', args: {} }] }
  }

  const goals = guideGoals(simple,localOnly)
  if (goals) {
    if (localOnly) return defer('guide_steps')
    const task = parseTask(raw,{lang})
    if (!task.topic && !task.alternatives && /左腕|右腕|手腕|腕部|\bwrist\b/i.test(simple)) task.topic = 'wrist'
    const check = preflightTask(task,locale)
    const copy = agentCopy(locale)
    const issue = check?.choose === 'side' ? copy.chooseWrist
      : check?.choose === 'topic' ? (task.alternatives ? copy.chooseOneTopic : copy.chooseGuideTopic)
      : task.issue || (!check?.missingScene && check?.issue)
    if (issue) return {routed:'clarify',reason:'guide_steps',message:issue,choices:[]}
    if (goals.source || goals.shot != null) {
      const count = resolveTask(task).steps?.length
      if (count && [goals.shot,goals.sourceShot].some(n => n != null && (n < 1 || n > count))) {
        return shotRange(locale,count)
      }
    }
    const expected = {}
    if (task.topic) expected.topic = task.topic
    if (task.side && task.topic === 'wrist') expected.side = task.side
    if (task.wristView) expected.wristView = task.wristView
    if (task.explicit) expected.seconds = task.seconds
    if (task.audience === 'child') expected.audience = task.audience
    if (task.lang) expected.lang = task.lang
    return defer('guide_steps',{...goals,expected})
  }

  // 10. Classics search
  const classicsMatch = /^(?:查原文|检索古籍|搜索古籍|查古籍|搜原典|查灵枢|检索原典)(.*)$/.exec(q)
  if (classicsMatch || /^(?:search\s+classics?|find\s+quote)(?:\s+(.+))?$/i.test(enClean)) {
    const enQ = /^(?:search\s+classics?|find\s+quote)(?:\s+(.+))?$/i.exec(enClean)?.[1]
    const term = (classicsMatch?.[1] || enQ || '灵枢').replace(/[《》「」"'“”]/g, '').trim() || '灵枢'
    return { routed: 'system1', calls: [{ tool: 'knowledge.search_classics', args: { query: term.slice(0, 120), lang } }] }
  }

  // 11. Guide creation (wrist / digits / breath / frame)
  const isGuidePrompt = guideRequest(raw) || /(?:导[览赏賞]|\btour\b|\bguide\b)/i.test(simple)
  if (isGuidePrompt) {
    const parsed = parseTask(raw, { lang })
    if (parsed.issue) return { routed:'clarify', reason:parsed.reason || 'guide_duration', message:parsed.issue, choices:[] }
    const topic = parsed?.topic || (/(?:左腕|右腕|手腕|腕部|\bwrist\b)/i.test(simple) ? 'wrist' : null)
    const copy = agentCopy(locale)
    // A request to inspect an existing tour (e.g. approval/readiness) is not creation.
    if (parsed.alternatives || !topic && (guideRequest(raw) || /^(?:导[览赏賞]|tour|guide)$/i.test(q))) {
      const choices = (parsed.alternatives || Object.keys(themes)).flatMap(key => {
        const task = chooseTheme(parsed, key)
        if (key === 'frame' && canCaptureFrame?.(task.lang) === false) return []
        if (key !== 'wrist') return [guideChoice(task, copy.guideLabels[key])]
        // Include the wrist side in this very choice, without assuming one.
        const sides = task.side ? [task.side] : ['L','R']
        return sides.map(side => guideChoice({ ...task, side, dualSide:false },
          copy.guideLabels[side] + ' · ' + copy.guideLabels.wrist))
      })
      return { routed:'clarify', reason:'guide_topic', message:parsed.alternatives?copy.chooseOneTopic:copy.chooseGuideTopic, choices }
    }
    if (topic && ['wrist', 'digits', 'breath', 'frame', 'middle'].includes(topic)) {
      const task = { ...parsed, topic }
      const check = preflightTask(task,locale)
      if (check?.choose === 'side') {
        const choices = ['L','R'].map(side => guideChoice({ ...task, side, dualSide:false }, copy.guideLabels[side]))
        return { routed:'clarify', reason:'guide_side', message:task.dualSide ? copy.chooseOneWrist : copy.chooseWrist, choices }
      }
      if (check?.issue && !check.missingScene) {
        const choices = check.suggest ? [guideChoice({ ...task, seconds:check.suggest }, check.suggest + ' s')] : []
        return { routed:'clarify', reason:'guide_duration', message:check.issue, choices }
      }
      // Check the actual public scene only when needed. Never silently
      // replace an unshareable view with a different exhibit.
      if (check?.missingScene && !task.exhibit && canCaptureFrame?.(task.lang) === false) {
        const choices = Object.entries(copy.sceneCards).map(([exhibit,label]) =>
          guideChoice({...task,exhibit},label))
        return {routed:'clarify', reason:'guide_frame', message:copy.chooseFrame, choices}
      }
      const args = {
        prompt: raw.slice(0, 160),
        topic,
        lang: parsed?.lang || lang,
        ...(topic !== 'middle' ? { seconds: parsed.seconds } : {}),
        audience: parsed?.audience || 'visitor',
        mode: 'local'
      }
      if (topic === 'wrist') {
        args.side = task.side
      }
      return { routed: 'system1', calls: sanitizeCalls([{ tool: 'guide.plan', args }]) }
    }
  }

  // 12. Reuse existing sceneIntent for organ / point / route focus
  const si = sceneIntent(raw, true)
  if (si?.op === 'locate' && si.id) {
    const isPoint = si.point != null
    const focusArgs = {
      kind: isPoint ? 'point' : 'route',
      id: si.id,
      ...(si.side ? { side: si.side } : {})
    }
    const calls = sanitizeCalls([{ tool: 'viewport.focus_target', args: focusArgs }])
    if (calls.length) return { routed: 'system1', calls }
  }
  if (si?.op === 'select' && si.id) {
    const calls = sanitizeCalls([{ tool: 'viewport.focus_target', args: { kind: 'part', id: si.id } }])
    if (calls.length) return { routed: 'system1', calls }
  }

  // 13. Defer everything open-ended / multi-step to System 2
  return defer('multi_step_or_open_query')
}

// A planner's final sentence cannot substitute for a tool result or a human approval.
// Resolve candidate ids only. The planner still has to retrieve the facts.
function pairIds(input) {
  const text = simplifiedCommand(input)
  if (!/关系|表里/.test(text)) return []
  const pairs = edges.filter(e => e.source === 'PAIR')
  const links = pairs.filter(e => e.relation === '属' && text.includes(e.to + '经'))
  if (links.length !== 2) return []
  const organs = links.map(e => e.to)
  const pair = pairs.find(e => e.relation === '表里' && organs.includes(e.from) && organs.includes(e.to))
  return pair ? [...links, pair].map(e => e.id) : []
}

function requestedGuide(draft, goals) {
  return draft?.shareable && draft.shots?.length &&
    Object.entries(goals.expected).every(([key,value]) => draft.task?.[key] === value)
}

function graphFound(result, goals) {
  if (result.tool !== 'knowledge.query_graph' || !result.data?.edges?.length) return false
  if (!goals?.graph || goals.expected.topic !== 'wrist') return true
  return wristRelations().some(edge => result.data.edges.some(x => x.id === edge.id))
}

// A successful text search can return another tour's entry, even for an
// identical phrase. Use the same local catalogue as the guide verifier.
function classicsFound(result,goals) {
  const items = result.data?.items
  if (result.tool !== 'knowledge.search_classics' || !Array.isArray(items) || !items.length) return false
  if (!goals?.classics || !evidenceIds[goals.expected.topic]) return true
  const sources = searchClassics(goals.expected)
  return items.some(item=>sources.some(s=>item?.id===s.id && item.quote===s.quote &&
    (item.url===undefined || item.url===s.url) && (item.revision===undefined || item.revision===s.revision)))
}

// A search inside guide.plan is too late for "look it up first". Give
// the planner a chance to recover before starting a paid nested session.
function lookupRequired(goals,results,tool) {
  if (!goals || !goals.beforePlan.graph && !goals.beforePlan.classics) return
  const plan = tool === 'guide.plan'
  const needsGraph = goals.beforePlan.graph && !results.some(r => r.ok && graphFound(r,goals))
  const needsText = goals.beforePlan.classics && !results.some(r => r.ok && classicsFound(r,goals))
  if (needsGraph && (plan && !(needsText && goals.firstLookup === 'classics') ||
      goals.firstLookup === 'graph' && tool === 'knowledge.search_classics')) {
    return {missing:'查询图谱关系',reason:'请先用 knowledge.query_graph 查询相关关系。'+(goals.expected.topic === 'wrist'?'腕后关系使用空参数 {}。':'')}
  }
  if (needsText && (plan || goals.firstLookup === 'classics' && tool === 'knowledge.query_graph')) {
    return {missing:'检索古籍',reason:'请先调用 knowledge.search_classics 取得相关原文。'}
  }
}

// A requested shot is an ordinal, whereas seek moves within one shot.
// Follow the fresh plan one verified step at a time, through the usual bus.
function nextShotStep(goals, results, guide) {
  const lookup = goals?.source && goals.sourceShot > 1
  if (!(goals?.shot || lookup) || !guide?.active || !guide.shareable || !guide.shotUid) return
  const start = results.findLastIndex(r => r.tool === 'guide.plan')
  const plan = results[start]?.data
  if (!results[start]?.ok || !requestedGuide(plan,goals) || goals.model && plan.mode !== 'model' ||
      plan.shots.length !== guide.shotCount || goals.shot > guide.shotCount ||
      plan.shots[guide.shotIndex]?.uid !== guide.shotUid) return
  const moves = results.slice(start+1)
  if (moves.length !== guide.shotIndex || !moves.every((r,i) => r.ok && r.tool === 'playback.control' &&
      r.data?.active && r.data.action === 'next' && r.data.shotIndex === i+1)) return
  if (goals.shot && guide.shotIndex < goals.shot-1) return {tool:'playback.control',arguments:{action:'next'}}
  if (goals.shot && guide.shotIndex !== goals.shot-1) return
  if (goals.source && goals.sourceShot !== guide.shotIndex+1) {
    // Even after a jump, the requested source may belong to a different
    // shot. Resolve it in the same draft without moving the playhead.
    const shotUid = plan.shots[goals.sourceShot-1]?.uid
    if (shotUid) return {tool:'evidence.get_active_cue',arguments:{shotUid,cueIndex:0}}
    return
  }
  if (goals.source) {
    return {tool:'evidence.get_active_cue',arguments:{}}
  }
}

// A source drawer is the authoritative description of a shot. For a simple
// "create and open" request, report the verified operation in the question's
// language without asking a free-form summary to identify the sources again.
function tourReceipt(route,results,locale) {
  if (!route.goals?.source || route.goals.share ||
      /解释|说明|阐述|回答|概括|总结|译成|翻译|引用|摘录|为什么|为何|有什么|区别|\b(?:explain|describe|answer|summari[sz]e|translate|quote|why|what|compare)\b/i.test(simplifiedCommand(route.input))) return
  const draft = results.findLast(r => r.ok && (r.tool === 'guide.plan' || r.tool === 'guide.revise'))
  const source = results.findLast(r => r.ok && r.tool === 'evidence.get_active_cue')
  if (!draft?.data?.task || !source?.data?.active) return
  const copy = agentCopy(locale)
  const shot = locale === 'zh-CN' ? '第 '+(source.data.shotIndex+1)+' 镜出处' : localResultMessage(source,locale)
  return [localResultMessage(draft,locale),shot,copy.reviewLabel('pending')].join(' · ')
}

function incompleteSteps(input, reply, results, state, restoreLayer, classicsOnly, goals) {
  const request = simplifiedCommand(input)
  const claim = simplifiedCommand(String(reply || ''))
  const explanation = /^(请)?(解释|说明|如何|怎么|怎样|为什么|教我如何|告诉我如何|what |how |why |explain )/i.test(request) && !/然后|再帮我|并执行|and then/i.test(request)
  const requested = classicsOnly ? '检索古籍' : explanation ? '' : request
  const completed = !classicsOnly && /已|完成|成功|done|completed|have |hidden|generated/i.test(claim) ? claim : ''
  const operations = requested + '\n' + completed
  const successes = results.filter(r => r.ok)
  const has = (tool, valid = () => true) => successes.some(r => r.tool === tool && valid(r.data))
  const missing = []
  if (restoreLayer && (!has('viewport.set_layers', d => d?.[restoreLayer] === true) ||
    state.viewport?.layers?.[restoreLayer] !== true)) missing.push('恢复上次隐藏的图层')
  if (!restoreLayer && /隐藏|关闭|hide|turn off/i.test(operations) && /骨骼|骨架|bones?|skeleton/i.test(operations)
    && (!has('viewport.set_layers', d => d?.bones === false) || state.viewport?.layers?.bones !== false)) missing.push('隐藏骨骼')
  // Compound guides have already scoped the requested searches. Continue
  // checking every search claimed in the model's own summary.
  const searches = [goals ? '' : requested, ...completed.split(/[,，;；。.!?！？\n]/)]
    .filter(clause => /检索|查找|查询|查阅|搜索|search|look up|query/i.test(clause)).join(' ')
  const planned = successes.findLastIndex(r => r.tool === 'guide.plan')
  const plan = successes[planned]?.data
  const changed = successes.findLastIndex(r => ['guide.plan','guide.revise','session.undo'].includes(r.tool))
  const draft = successes[changed]?.data
  const lookups = kind => goals?.beforePlan[kind] && planned >= 0 ? successes.slice(0,planned) : successes
  if ((goals?.classics || /古籍|原典|原文|classics?|sources?/i.test(searches)) &&
      !lookups('classics').some(r => classicsFound(r,goals))) missing.push('检索古籍')
  if ((goals?.graph || /图谱|知识关系|graph/i.test(searches)) &&
      !lookups('graph').some(r => graphFound(r,goals))) missing.push('查询图谱关系')
  if (goals) {
    if (!plan?.shareable || !requestedGuide(draft, goals)) missing.push('生成符合要求的导览')
    if (goals.shot) {
      const last = successes.slice(changed+1).findLast(r=>r.tool==='playback.control')?.data
      const index = goals.shot-1
      const current = state.guide
      const atStart = !last && index === 0 && current?.active && current.shotUid && current.shotUid === draft?.shots?.[0]?.uid
      if (!atStart && (!last?.active || last.shotIndex !== index) ||
          current?.shotIndex != null && current.shotIndex !== index ||
          current?.shotUid && current.shotUid !== draft?.shots?.[index]?.uid) missing.push('切到第'+goals.shot+'镜')
    }
  } else if (/(生成|制作|创建|编排|generate|make|create).{0,20}(导览|guide|tour)/i.test(operations)
    && !has('guide.plan', d => d?.shareable && d?.shots?.length)) missing.push('生成可用导览')
  if ((goals?.model || /模型.{0,4}(编排|生成|制作)/.test(operations)) &&
      !(plan?.mode === 'model' && plan.shareable && plan.shots?.length)) missing.push('用模型生成导览')
  if (goals?.source || /(展示|查看|打开|显示)第[一1]镜的?(出处|依据)/.test(operations)) {
    const moved = successes.findLastIndex(r => r.tool === 'playback.control' && r.data?.action !== 'pause')
    const cue = successes.slice(Math.max(changed,moved)+1).findLast(r => r.tool === 'evidence.get_active_cue')?.data
    const index = (goals?.sourceShot || 1)-1
    const uid = draft?.shots?.[index]?.uid
    if (!cue?.active || cue.shotIndex !== index || !cue.evidence?.items?.length ||
        uid && cue.shotUid !== uid || goals && !draft?.shots?.[index]) {
      missing.push(index===0?'展示第一镜出处':'展示第'+(index+1)+'镜出处')
    }
  }
  if ((goals?.share || /分享|二维码|发送|share|send|qr code/i.test(operations)) && !has('delivery.prepare_share', d => d?.url)) missing.push('确认分享')
  if (classicsOnly && /已(?:成功)?(?:分享|生成导览|打开图层)/.test(claim)) missing.push('无法证实的操作声明')
  if (/已.{0,8}(审核通过|复核通过|通过审批|通过审核|精确定位)|professionally verified/i.test(claim)) missing.push('无法证实的审核或定位声明')
  // A rejected draft is never executed. Once a corrected reply passes, still
  // check the preceding operation so a failed tool cannot be hidden by a retry.
  const lastOperation = results.findLast(r => !['safety','unverified_classic','duplicate_guide'].includes(r.invalid))
  if (lastOperation?.ok === false || (!successes.length && /演示任务|执行|切换|调整|隐藏|放大|播放|采集|检索|查询|生成|制作|导出|完成|已操作|execute|hide|zoom|play|export|completed/i.test(operations))) {
    if (!missing.length) missing.push('执行请求的操作')
  }
  return missing
}

export function createAgentRouter({
  bus,
  planner = null,
  memory = createAgentMemory(),
  maxSteps = 8,
  budgetMs = 30_000,
  maxRetries = 2,
  now = () => Date.now(),
  onLanguageChange = null,
  onExportAudit = null
}) {
  let activeController = null
  let lastSources = null

  function cancel() {
    if (activeController) {
      activeController.abort()
      activeController = null
    }
  }

  async function handle(input, { consent = false, provider = null, signal, source = 'agent_router' } = {}) {
    cancel()
    const state = bus.getWorldState({ includeVisibleParts: false })
    const rawRoute = classifySystem1(input, state, bus.canCaptureGuideFrame, bus.resolveGuideShot)

    if (rawRoute.routed === 'blocked') {
      return {
        ok: false,
        tier: 'guard',
        code: rawRoute.code,
        reason: rawRoute.reason,
        message: rawRoute.message,
        results: [],
        modelCalls: 0
      }
    }

    if (rawRoute.routed === 'clarify' && rawRoute.choices) {
      return { ...rawRoute, ok: false, tier: 'system1', code: 'CLARIFICATION_NEEDED', results: [], modelCalls: 0 }
    }
    const locale=requestLanguage(input.normalize('NFKC'),undefined,state.lang)

    // Multi-turn coreference & explicit audit export take priority after safety guard.
    const memRoute = memory?.resolveReference?.(input, state)
    const classicsOnly = rawRoute.reason === 'classics_only'
    const route = classicsOnly || rawRoute.goals ? rawRoute : memRoute || rawRoute

    if (route.routed === 'clarify') {
      return {
        ok: false,
        tier: 'memory',
        code: 'CLARIFICATION_NEEDED',
        reason: route.reason,
        message: agentCopy(locale).clarifyNoReferent,
        results: [],
        modelCalls: 0
      }
    }

    if (route.routed === 'ui_action') {
      if (route.action === 'set_language' && typeof onLanguageChange === 'function') {
        onLanguageChange(route.lang)
      }
      if (route.action === 'export_audit' && typeof onExportAudit === 'function') {
        onExportAudit(route.format)
      }
      return {
        ok: true,
        tier: 'system1',
        action: route.action,
        ...(route.lang ? { lang: route.lang } : {}),
        ...(route.format ? { format: route.format } : {}),
        message: route.action === 'export_audit'
          ? '已生成脱敏合规审计报告。'
          : route.lang === 'en' ? 'Switched language to English' : route.lang === 'zh-Hant' ? '已切換為繁體中文' : '已切换为简体中文',
        results: [],
        modelCalls: 0
      }
    }

    if (route.routed === 'system1' && !route.calls.length) {
      return { ok:false, tier:'system1', code:ERROR_CODES.VALIDATION_FAILED,
        message:'没有符合当前约束的操作，请检查指令。', results:[], modelCalls:0 }
    }

    if (route.routed === 'system1') {
      const results = []
      const memResults = []
      for (const call of route.calls) {
        const res = await bus.executeTool(call.tool, call.args, { source })
        results.push(res)
        memResults.push({ ...res, args: call.args })
        // A local lookup supersedes cloud context but is never forwarded.
        if (call.tool === 'knowledge.search_classics') lastSources = null
        if (!res.ok) {
          return {
            ok: false,
            tier: 'system1',
            code: res.error?.code || ERROR_CODES.EXECUTION_FAILED,
            message: res.error?.message || '指令执行失败',
            approval: res.approval || null,
            results,
            modelCalls: 0
          }
        }
      }
      memory?.record?.({ input, tier: 'system1', results: memResults, ok: true })
      const last = results.at(-1)
      return {
        ok: true,
        tier: 'system1',
        ...(route.fromMemory ? { fromMemory: true } : {}),
        message: localResultMessage(last,locale),
        results,
        modelCalls: 0
      }
    }

    // Resolve an explicit layer reference before planning. An undo could
    // revert a different operation, and a bulk patch could change other layers.
    const relationEdgeIds = pairIds(input)
    const restoreHidden = /(?:恢复|还原)刚才(?:隐藏|关闭|关掉)的?图层|刚才(?:隐藏|关闭|关掉)的?图层(?:恢复|还原)|restore (?:the )?(?:previously |last )?hidden layer/i.test(simplifiedCommand(input))
    const last = restoreHidden && memory?.snapshot?.()?.lastLayerChange
    const restoreLayer = last && last.value === false && state.viewport?.layers?.[last.key] === false ? last.key : null
    if (restoreHidden && !restoreLayer) {
      return { ok:false, tier:'memory', code:'CLARIFICATION_NEEDED', reason:'no_layer_change',
        message:'请说明要恢复的图层。', results:[], modelCalls:0 }
    }

    const followUp = simplifiedCommand(input)
    const rewritesPassage = /(?:刚才|刚刚|上一|那句|上次).{0,8}(?:原句|原文|引文|经文)|那句原文|(?:previous|earlier) (?:quote|passage)/i.test(followUp) &&
      /改写|换成|改成|翻译|转述|rewrite|translate|paraphrase/i.test(followUp)
    if (rewritesPassage && (!lastSources || lastSources.provider !== provider)) {
      return {ok:false, tier:'memory', code:'CLARIFICATION_NEEDED', reason:'missing_passage',
        message:agentCopy(locale).missingPassage, results:[], modelCalls:0}
    }

    // System 2: explicit consent + planner function + online capability required
    const offline = Boolean(state?.capabilities?.offline)
    if (offline || !consent || typeof planner !== 'function') {
      const code = offline
        ? 'OFFLINE_DEGRADED'
        : !consent
          ? 'PLANNER_CONSENT_REQUIRED'
          : 'PLANNER_UNAVAILABLE'
      const message = offline
        ? guideMessage(locale,'当前处于离线状态，仅支持本机离线指令（视角、图层、原典、导览规则与撤销）。','Offline. Local camera, layer, source, tour and undo commands are available.')
        : !consent
          ? guideMessage(locale,'该请求需要多步规划。授权后才会调用规划模型，可能产生费用。','This request needs multi-step planning. Authorize the planner to continue. Model use may incur fees.')
          : guideMessage(locale,'未配置外部规划模型，可改用明确指令（如“60秒繁体左腕导览”“看背面”“查原文”）。','No planner is configured. Try a local command such as “Show me the source for this shot.”')
      return {
        ok: false,
        tier: 'local_fallback',
        code,
        message,
        suggestions: locale==='zh-CN'?['60秒繁体左腕导览', '看手腕背面', '查看本镜出处']:agentCopy(locale).quickChips(state),
        results: [],
        modelCalls: 0
      }
    }

    if (route.goals?.flash && !planner.supportsFlash?.(provider)) {
      return {ok:false,tier:'local_fallback',code:'CLARIFICATION_NEEDED',reason:'flash_unavailable',choices:[],
        message:guideMessage(locale,'请先配置并选择 DeepSeek Flash。未调用其他模型，当前导览已保留。',
          'Configure and select DeepSeek Flash first. No other model was used. Your current tour is unchanged.'),
        results:[],modelCalls:0}
    }

    // Bounded System 2 loop
    const controller = new AbortController()
    activeController = controller
    const linkedSignal = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal
    // Reuse only catalogue excerpts from this provider, never earlier user messages.
    const refersToSource = rewritesPassage || /那句|那段原文|(?:刚才|刚刚|上次|前面|上一).{0,12}(?:经文|古籍|原文|原句|查到的|引文|那段)|(?:previous|earlier|just now).{0,18}(?:quote|source|passage)/i.test(followUp)
    const previousSources = lastSources?.provider === provider && refersToSource
      ? lastSources?.items : null
    const requests = { planner: 0, guide: 0 }
    const session = planner.openSession?.(provider, linkedSignal, kind => requests[kind]++)
    const usage = () => ({ modelCalls: requests.planner + requests.guide, requests: { ...requests } })
    const started = now()
    const results = []
    function completedTask(message) {
      memory?.record?.({ input, tier: 'system2', results, ok: true })
      return { ok: true, tier: 'system2', ...(provider ? { provider } : {}), message, results, ...usage() }
    }
    function incomplete(missing) {
      const completed = results.filter(r => r.ok).map(r => r.tool)
      return {ok:false,tier:'system2',...(provider ? {provider} : {}),code:'INCOMPLETE_TASK',
        message:'已执行 '+(completed.join('、') || '0 项')+'。尚未完成或无法核验的步骤有 '+missing.join('、')+'。',
        completed,missing,results,...usage()}
    }

    let retries = 0
    let expired = false
    function expire() {
      expired = true
      controller.abort()
    }
    const timer = setTimeout(expire, budgetMs)
    function interrupted() {
      if (!linkedSignal.aborted && now() - started >= budgetMs) expire()
      return linkedSignal.aborted
    }
    function stopped() {
      return { ok: false, tier: 'system2', ...(provider ? { provider } : {}), results, ...usage(),
        code: expired ? 'BUDGET_EXCEEDED' : 'CANCELLED',
        message: expired ? '规划已达时间预算上限，已安全停在当前状态。' : '已暂停并取消多步规划。' }
    }
    // Some model clients ignore AbortSignal. Stop waiting even then.
    let onAbort
    const aborted = new Promise(resolve => {
      onAbort = () => resolve(null)
      linkedSignal.addEventListener('abort', onAbort, { once: true })
    })
    const wait = work => Promise.race([work, aborted])
    try {
      for (let step = 0; step < maxSteps; step++) {
        if (interrupted()) return stopped()

        const stepState = bus.getWorldState({ includeVisibleParts: false })
        const localStep = nextShotStep(route.goals,results,stepState.guide)
        if (!session && !localStep) requests.planner++
        let proposal
        try {
          proposal = localStep || await wait(planner({
            input: route.input,
            step,
            maxSteps,
            state: { ...stepState, ...(relationEdgeIds.length ? {relationEdgeIds} : {}), ...(previousSources ? {previousSources} : {}), ...(restoreLayer && !stepState.viewport.layers[restoreLayer] ? {restoreLayer} : {}) },
            history: results,
            session, provider
          }, linkedSignal))
          if (interrupted()) return stopped()
        } catch (err) {
          if (interrupted()) return stopped()
          retries++
          if (retries > maxRetries) {
            return { ok: false, tier: 'system2', ...(provider ? { provider } : {}), code: 'PLANNER_ERROR', message: err?.message || '规划模型异常，已停止。', results, ...usage() }
          }
          continue
        }

        if (proposal?.blocked) {
          return {
            ok: false,
            tier: 'system2',
            ...(provider ? { provider } : {}),
            code: ERROR_CODES.SAFETY_BLOCKED,
            message: notices[proposal.blocked] || notices.safety,
            results,
            ...usage()
          }
        }

        // Requesting a confirmation is a tool step. Only the user can approve it.
        if (classicsOnly && proposal?.tool && !['knowledge.search_classics','world.get_state'].includes(proposal.tool)) {
          proposal = {invalid:'read_only', reason:'用户只要求查原文，仅可调用 knowledge.search_classics，不可控制场景、生成或分享。'}
        }
        const required = lookupRequired(route.goals,results,proposal?.tool)
        if (required) {
          if (retries >= maxRetries || step+1 >= maxSteps) return incomplete([required.missing])
          proposal = {invalid:'lookup_required',reason:required.reason+'查到结果后按原顺序继续。'}
        }
        // One successful plan can already contain several paid model calls.
        // Scope the guard to this turn so a deliberate new request still runs.
        if (route.goals && proposal?.tool === 'guide.plan') {
          const prior = results.findLast(r => r.ok && r.tool === 'guide.plan')?.data
          if (requestedGuide(prior, route.goals) &&
              (!route.goals.model || prior.mode === 'model' || prior.requestedMode === 'model')) {
            proposal = {invalid:'duplicate_guide',reason:'本轮已生成导览。不要再次调用 guide.plan，请按 state.guide 继续剩余操作，完成后再总结。'}
          } else if (route.goals.expected.lang && validateToolArgs(proposal.tool,proposal.arguments || {}).ok) {
            // The planner can paraphrase the prompt in another language.
            // Pass the user's resolved language unchanged to the guide writer.
            proposal = {...proposal,arguments:{...proposal.arguments,lang:route.goals.expected.lang}}
          }
        }
        // The viewport can still hold a previous guide while the planner
        // retries its lookup. Do not read or move that guide for a new task.
        if (route.goals && ['evidence.get_active_cue','playback.control'].includes(proposal?.tool)) {
          const plan = results.findLast(r => r.ok && r.tool === 'guide.plan')?.data
          const draft = results.findLast(r => r.ok && ['guide.plan','guide.revise','session.undo'].includes(r.tool))?.data
          if (!plan || !requestedGuide(draft,route.goals) || route.goals.model && plan.mode !== 'model') {
            if (retries >= maxRetries || step+1 >= maxSteps) {
              return incomplete(incompleteSteps(route.input,'',results,stepState,restoreLayer,false,route.goals))
            }
            proposal = {invalid:'pending_guide',reason:'本轮尚未生成符合要求的导览。请先完成检索与编排，不可读取或操作旧导览。'}
          }
        }
        // A local numbered lookup can already have opened the requested
        // source. Re-reading the playhead would replace it with a different
        // shot. Only finish when the usual checks confirm the entire task.
        if (!localStep && proposal?.tool === 'evidence.get_active_cue' &&
            results.at(-1)?.tool === proposal.tool && tourReceipt(route,results,locale) &&
            !incompleteSteps(route.input,'',results,stepState,restoreLayer,classicsOnly,route.goals).length) {
          proposal = {done:true,reply:''}
        }
        // Never open a confirmation on an earlier tour while steps are missing.
        if (route.goals && proposal?.tool === 'delivery.prepare_share') {
          const missing = incompleteSteps(route.input, '', results, stepState, restoreLayer, false, route.goals)
            .filter(item => item !== '确认分享')
          if (missing.length) proposal = {invalid:'premature_share',reason:'请先完成'+missing.join('、')+'，不要申请分享旧稿。'}
        }
        if (!classicsOnly && proposal?.done && /发起(?:分享)?二维码|发起分享申请/.test(followUp) &&
            !/不要|别发起|无需|禁止|不用|取消|如何|怎么/.test(followUp) &&
            stepState.guide?.shareable && stepState.guide?.outcome === 'ready' &&
            !results.some(r => r.tool === 'delivery.prepare_share')) {
          proposal = {invalid:'missing_approval_request', reason:'用户已要求发起确认。请调用 delivery.prepare_share 请求页面确认，不得替用户批准或只口头提醒。'}
        }
        if (proposal?.done && relationEdgeIds.some(id => !results.some(r => r.ok &&
          r.tool === 'knowledge.query_graph' && r.data?.edges?.some(e => e.id === id)))) {
          proposal = {invalid:'missing_relation', reason:'还缺关系证据，请用 knowledge.query_graph 一次查询 state.relationEdgeIds 全部编号。'}
        }
        if (proposal?.done && relationEdgeIds.length && /《[^》]+》|灵枢|靈樞|素问|素問/.test(proposal.reply) &&
            !results.some(r => r.ok && r.tool === 'knowledge.search_classics' && r.data?.items?.length)) {
          proposal = {invalid:'unverified_classic', reason:'本轮没有古籍检索依据，请仅使用本轮已查到的图谱关系编号，不要引用书名。'}
        }
        if (proposal?.done) {
          const missing = incompleteSteps(route.input, proposal.reply, results, bus.getWorldState({ includeVisibleParts: false }), restoreLayer, classicsOnly, route.goals)
          // A search can satisfy the question without completing the requested tour.
          // Retry only omitted steps, never regenerate a failed or downgraded draft.
          const planned = results.some(r => r.tool === 'guide.plan')
          const nextTool = missing.includes('用模型生成导览') && !planned && !classicsOnly &&
              (route.goals?.model || /模型.{0,4}(编排|生成|制作)/.test(followUp)) &&
              results.some(r => r.ok && classicsFound(r,route.goals))
            ? 'guide.plan (mode=model)'
            : missing.length === 1 && missing[0] === '展示第一镜出处' &&
              results.some(r => r.ok && r.tool === 'guide.plan' && r.data?.shareable) &&
              !results.some(r => r.tool === 'evidence.get_active_cue')
              ? 'evidence.get_active_cue ({})' : null
          if (nextTool && retries < maxRetries && step + 2 < maxSteps) {
            results.push({ok:false, invalid:'unfinished_guide', reason:`任务未完成，请接着调用 ${nextTool}，按原要求执行剩余步骤，勿重复已完成操作。`})
            retries++
            continue
          }
          if (missing.length) return incomplete(missing)
          return completedTask(tourReceipt(route,results,locale) || proposal.reply || '已完成多步任务')
        }

        if (restoreLayer && (proposal?.tool === 'session.undo' ||
          (proposal?.tool === 'viewport.set_layers' && (proposal.arguments?.[restoreLayer] !== true ||
            Object.keys(proposal.arguments).length !== 1 || results.some(r => r.ok && r.tool === proposal.tool))))) {
          proposal = { invalid:'layer_scope', reason:`只可单独恢复 ${restoreLayer}，已恢复则继续其他步骤。禁止撤销或改动其他图层。` }
        }

        if (proposal?.invalid || !proposal || typeof proposal.tool !== 'string') {
          results.push({ ok: false, invalid: proposal?.invalid || 'format', reason: proposal?.reason || '输出不符合工具 JSON 格式' })
          retries++
          if (retries > maxRetries) {
            return { ok: false, tier: 'system2', ...(provider ? { provider } : {}), code: 'MAX_RETRIES_EXCEEDED', message: '规划输出格式连续无效，已停止。', results, ...usage() }
          }
          continue
        }

        if (interrupted()) return stopped()
        const res = await wait(bus.executeTool(proposal.tool, proposal.arguments || {}, {
          source: localStep ? source : `${source}:s2`, session, signal: linkedSignal, interrupted
        }))
        if (interrupted()) return stopped()
        results.push(res)
        if (res.tool === 'knowledge.search_classics') {
          const items = res.ok ? compactSources(res.data?.items || []).filter(item => item.quote.trim()) : []
          lastSources = items.length ? {provider, items} : null
        }
        if (res.ok) {
          memory?.record?.({ input, tier: 'system2', results: [{ ...res, args: proposal.arguments || {} }], ok: true })
          // The local steps already moved the playhead and opened the
          // requested source. A further planning turn could advance it again.
          // Stop only for a final source request, with all goals rechecked.
          if (localStep?.tool === 'evidence.get_active_cue' && route.goals.finalSource && !restoreLayer && !relationEdgeIds.length) {
            const receipt = tourReceipt(route,results,locale)
            const current = bus.getWorldState({includeVisibleParts:false})
            if (receipt && !incompleteSteps(route.input,'',results,current,restoreLayer,classicsOnly,route.goals).length) {
              return completedTask(receipt)
            }
          }
        }

        if (!res.ok) {
          const code = res.error?.code
          if ([ERROR_CODES.SAFETY_BLOCKED, ERROR_CODES.APPROVAL_REQUIRED, ERROR_CODES.CONFLICT_UNSUPPORTED_REORDER].includes(code)) {
            return { ok: false, tier: 'system2', ...(provider ? { provider } : {}), code, message: res.error.message, approval: res.approval || null, results, ...usage() }
          }
          retries++
          if (retries > maxRetries) {
            return { ok: false, tier: 'system2', ...(provider ? { provider } : {}), code: code || ERROR_CODES.EXECUTION_FAILED, message: res.error?.message || '工具执行连续失败，已停止。', results, ...usage() }
          }
        }
      }

      return { ok: false, tier: 'system2', ...(provider ? { provider } : {}), code: 'MAX_STEPS_EXCEEDED', message: `已达最大步数上限（${maxSteps} 步），已安全停在当前状态。`, results, ...usage() }
    } finally {
      clearTimeout(timer)
      linkedSignal.removeEventListener('abort', onAbort)
      if (activeController === controller) activeController = null
    }
  }

  return { classifySystem1, handle, cancel, getMemory: () => memory }
}
