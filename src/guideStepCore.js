// Pure ESM shared guide-step planner core (zero DOM / zero Node dependencies).
// Reused by tools/agentStep.mjs, src/agentByokClient.js (guideUI BYOK), and agentAdapters.
import { importGuide } from './guideDelivery.js'
import { composeScript, scriptMaterials } from './guideScript.js'
import { checkContext, checkDecision } from './guideDecision.js'

// Offer complete, feasible schedules so planners can choose pacing without
// doing arithmetic in the response. The wire contract is still checked.
export function pacingOptions({ topic, kinds, seconds }) {
  const n = kinds.length
  if (!n || seconds < 4 * n || seconds > 20 * n) throw Error('timing')
  const even = kinds.map((_, i) => Math.floor(seconds * (i + 1) / n) - Math.floor(seconds * i / n))
  const options = [even]
  const targets = kinds.flatMap((kind, i) => kind === 'fork' || kind === 'frame' ? [i] : [])
  for (const target of targets.length ? targets : new Set([0, n - 1])) {
    const plan = even.slice()
    for (let i = 0; i < n; i++) {
      if (i === target) continue
      const shift = Math.min(2, plan[i] - 4, 20 - plan[target])
      plan[i] -= shift
      plan[target] += shift
    }
    if (plan[target] !== even[target]) options.push(plan)
  }
  // Three diaphragm views share two short facts. At seven seconds the
  // final view can also carry an observation or closing question.
  if (topic === 'breath' && kinds.filter(k => k === 'solo' || k === 'detail').length > 2 &&
      kinds.at(-1) === 'detail' && seconds >= 4 * n + 3) {
    for (const plan of options) {
      while (plan[n - 1] < 7) {
        const donor = plan.indexOf(Math.max(...plan.slice(0, -1)))
        plan[donor]--
        plan[n - 1]++
      }
    }
  }
  return options
}

// Resolve duplicate sentences only after checking the model's original choices.
// Give constrained short shots priority and prefer keeping the chosen fact.
function varyBreathChoices(materials, codes) {
  const used = new Set()
  const order = materials.map((_, i) => i).sort((a, b) => materials[a].choices.length - materials[b].choices.length)
  for (const i of order) {
    const m = materials[i]
    const text = code => [m.open[code[0]], m.fact[code[1]], code[2] === '1' && m.close].filter(Boolean).join(' ')
    const selected = codes[i]
    if (used.has(text(selected))) {
      const fresh = m.choices.filter(code => !used.has(text(code)))
      codes[i] = fresh.find(c => c[1] === selected[1] && c[2] === '1') ||
        fresh.find(c => c[1] === selected[1]) || fresh[0] || selected
    }
    used.add(text(codes[i]))
  }
}

export async function runGuideStepWithModel(rawContext, callModelJson, signal) {
  if (rawContext && Object.hasOwn(rawContext, 'narrate')) {
    if (Object.keys(rawContext).length !== 1) throw Error('context')
    const draft = importGuide(rawContext.narrate)
    if (draft.script) throw Error('context')
    const { task } = draft
    const materials = scriptMaterials(draft)
    const system = '你是观络导览撰稿人。读各镜 evidence，用给定的语句组合出连贯的讲稿。每镜 choices 中的字母对应句子组合，三位数字分别表示 open 开场（0提问、1观察、2省略）、fact 核心句索引、close 结尾（1采用）。按受众、时长编排问答，重复场景要变换表达。只输出 JSON 对象，每个镜头名对应一个有效大写字母。不要输出数字或正文。'
    const shots = Object.fromEntries(materials.map((m, i) => ['S' + (i + 1), {
      ...m,
      choices: Object.fromEntries(m.choices.map((code, j) => [String.fromCharCode(65 + j), code]))
    }]))
    const fields = Object.fromEntries(Object.entries(shots).map(([id, m]) => [id, { type: 'string', enum: Object.keys(m.choices) }]))
    const format = { type: 'object', properties: fields, required: Object.keys(fields), additionalProperties: false }
    const content = JSON.stringify({ lang: task.lang, audience: task.audience, shots })
    const result = await callModelJson({ format, messages: [{ role: 'system', content: system }, { role: 'user', content }] }, signal)
    if (!result || Object.keys(result).length !== materials.length ||
      Object.entries(fields).some(([k, v]) => !v.enum.includes(result[k]))) return { invalid: 'script' }
    const codes = Object.keys(fields).map(k => shots[k].choices[result[k]])
    if (task.topic === 'breath') varyBreathChoices(materials, codes)
    const script = codes.join('')
    composeScript(draft, script)
    return { script }
  }
  const context = checkContext(rawContext)
  const validate = choice => {
    try { return checkDecision(context, choice) }
    catch (e) { return { invalid: e.message === 'timing' ? 'timing' : 'action' } }
  }
  if (context.gap) {
    const format = { type: 'object', properties: { recovery: { type: 'string', enum: context.allowed } }, required: ['recovery'], additionalProperties: false }
    const system = '导览制作遇到证据缺口或工具异常。依据 gap 与 allowed 选择一个恢复动作，只返回 JSON 对象 {"recovery":"..."}。' +
      '可选动作含义：recheck_edition 复查同版原文或重试该工具一次；text_only 仅依据已核实原文收窄为纯文字阅读（不虚构缺失结论）；switch_topic 建议改讲其他主题；stop 安全停止。' +
      '严禁虚构来源、严禁绕过核验，不要输出任何解释或额外字段。'
    const data = await callModelJson({ format, messages: [{ role: 'system', content: system }, { role: 'user', content: JSON.stringify(context) }] }, signal)
    return validate(data)
  }
  const { pending } = context
  const schedules = pending.length ? null : Object.fromEntries(pacingOptions(context).map((plan, i) => ['P' + i, plan]))
  const fields = pending.length
    ? { tools: { type: 'array', items: { type: 'string', enum: pending }, minItems: 1, maxItems: pending.length } }
    : { pace: { type: 'string', enum: Object.keys(schedules) }, focus: { type: 'string', enum: ['overview', 'contrast'] } }
  const format = { type: 'object', properties: fields, required: Object.keys(fields), additionalProperties: false }
  const system = pending.length
    ? '为三维导览选择这轮要执行的资料工具。只返回 JSON 对象 {"tools":[工具名]}。从 pending 中选择一个或多个工具，独立任务可同轮，不得重复。优先核对文字再找图示。sources、edges 和 kinds 是已取得的原句数、关系数和镜头种类。'
    : '按主题、受众及镜头顺序选节奏。只返回 JSON 对象，严格只含 pace 和 focus。pace 选一个节奏编号，候选编号及对应各镜秒数：' +
      JSON.stringify(schedules) + '。腕后对比优先延长 fork，儿童呼吸优先观察 frame。focus 选 contrast（对比）或 overview（概览）。' +
      '输出格式示例：' + JSON.stringify({ pace: 'P0', focus: 'overview' }) + '。不要解释或计算。'
  const data = await callModelJson({ format, messages: [{ role: 'system', content: system }, { role: 'user', content: JSON.stringify(context) }] }, signal)
  if (schedules) {
    if (!data || typeof data !== 'object' || Object.keys(data).length !== 2 || !Object.hasOwn(data, 'pace') || !Object.hasOwn(data, 'focus')) return { invalid: 'action' }
    if (typeof data.pace !== 'string' || !Object.hasOwn(schedules, data.pace)) return { invalid: 'timing' }
    return validate({ durations: schedules[data.pace], focus: data.focus })
  }
  return validate(data)
}
