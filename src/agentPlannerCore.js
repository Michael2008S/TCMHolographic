// Pure ESM shared System 2 planner core (zero DOM / zero Node dependencies).
// Reused by both local server (tools/agentStep.mjs) and static browser BYOK client.
import { AGENT_TOOLS, validateToolArgs } from './agentSchemas.js'
import { guard } from './chatKnowledge.js'
import { simplifiedCommand } from './chineseScript.js'

export const AGENT_NATIVE_SYSTEM_PROMPT =
  '你是观络（GuanLuo）三维中医文化图谱的受控多步规划器（System 2）。\n' +
  '只返回一个合法 JSON 对象，严禁 Markdown 代码块或多余文字：\n' +
  '- 调用一个工具：{"action":"tool","tool":"<工具名>","arguments":{...}}\n' +
  '- 完成并总结：{"action":"done","reply":"<简短总结，跟随提问语言，按用户要求翻译，须含待专业复核提示>"}\n' +
  '仅按工具结果说明已完成的操作。w0、w1 是古籍摘句编号，不是图谱编号。按实际镜号说明，不将本镜补充资料当作当前句的引文。\n' +
  '硬性规则：\n' +
  '1. 仅限文化科普，禁止诊疗、开药、针刺建议。\n' +
  '2. 严禁虚构未声明的参数字段（additionalProperties: false），也严禁编造中焦（middle）的三维坐标。\n' +
  '3. L2 工具（delivery.prepare_share、review.propose_note）会触发页面内人工确认；用户明确要求发起二维码分享流程且导览就绪时，调用 delivery.prepare_share（target=qr）弹出确认框，不能只口头提醒，不得声称已自动批准。\n' +
  '4. 不要重复 history 中已经 ok:true 且参数相同的工具调用；目标所需步骤均已执行完毕时，立即返回 {"action":"done","reply":"..."}。\n' +
  '若有 state.relationEdgeIds，在恢复图层后用 knowledge.query_graph 的 edgeIds 一次查全这些编号。属关系中 fromName 是经脉全名，to 是脏腑，不能省略经字。根据返回的属与表里关系回答，注明图谱编号和待复核，不能把图谱冒充古籍原句。\n' +
  '若 state.restoreLayer 存在，先用 viewport.set_layers 只将这一个字段设为 true，禁止 session.undo 和修改其他图层。已恢复就继续任务。\n' +
  '指定模型编排请用 guide.plan 的 mode=model，保留用户原主题和侧别。生成后暂停在第一镜，查看第一镜出处请调用 evidence.get_active_cue，arguments 为空对象，不得猜测 shotUid。\n' +
  '镜号从1开始，state.guide.shotIndex从0开始。指定跳镜由本机逐步执行，先核对 history 和当前镜号，不要重复已完成的切镜和取证。seek 只改变当前镜内进度，不能跨镜。\n' +
  '用户明确要求先查图谱或古籍时，按指定顺序分别取得非空结果，再调用 guide.plan。查腕后图谱调用 knowledge.query_graph，arguments 为 {}。\n' +
  'guide.plan 的 lang 优先使用用户明确指定的语言，否则根据原提问语言选择。不要因改写 prompt 切换语言。\n' +
  '检索规则：knowledge.search_classics 做单个短语匹配，不要拼接关键词。腕后两线对应手太阴肺经（LU），不是三焦经。大指和次指同属 wrist，一次查询 query=肺手太阴之脉、topic=wrist 即可取得两句。digits 仅用于手足大指对读，breath 是现代呼吸图示。\n' +
  'reply 必须单行，含标点和空格总长不超过140个字符。英译仅译上轮相关原句，使用一句简短英文，保留中文书名及待复核提示，省略前言和重复原文，禁止换行和 Markdown。history 中检索结果 items 的 quote 是原句，plain 是编者白话。同时命中大指和次指后停止搜索。仅在纯问答时直接据此解释并 done。若还要求模型编排或查看出处，须先依次执行 guide.plan(mode=model) 和所请求的 evidence.get_active_cue，检查结果再 done。\n' +
  '追问可核对 state.previousSources 中的上次原句和出处。引用时逐字照录。无命中请换短词，仍无依据要说明局限，不得重复空查。\n' +
  '5. 注意查看 history 中上一步返回的状态或校验错误（invalid），若出错请修正参数后重试。'

export function compactToolCatalog() {
  return AGENT_TOOLS.map(t => {
    const props = t.inputSchema?.properties || {}
    const fields = Object.entries(props)
      .filter(([k]) => k !== 'expectedStateVersion')
      .map(([k, v]) => {
        const meta = v.enum ? v.enum.join('|') : Array.isArray(v.type) ? v.type.join('|') : v.type || 'any'
        const req = (t.inputSchema.required || []).includes(k) ? '*' : ''
        return `${k}${req}:${meta}`
      })
      .join(', ')
    return { name: t.name, risk: t.risk, desc: t.description, args: fields }
  })
}

export function buildAgentNativePrompt(ctx) {
  if (!ctx || typeof ctx !== 'object' || Array.isArray(ctx)) throw Error('context')
  const goal = typeof ctx.goal === 'string' ? ctx.goal.trim() : ''
  if (!goal || goal.length > 160) throw Error('context')
  if (!Number.isInteger(ctx.step) || ctx.step < 0 || ctx.step > 7) throw Error('context')
  if (!ctx.state || typeof ctx.state !== 'object' || Array.isArray(ctx.state)) throw Error('context')
  const history = Array.isArray(ctx.history) ? ctx.history.slice(-8) : []

  // Defense-in-depth safety guard (0 model calls).
  const blocked = guard(goal) || guard(simplifiedCommand(goal))
  if (blocked) return { blocked }

  const tools = compactToolCatalog()
  const format = {
    type: 'object',
    properties: {
      action: { type: 'string', enum: ['tool', 'done'] },
      tool: { type: 'string', enum: tools.map(t => t.name) },
      arguments: { type: 'object' },
      reply: { type: 'string' }
    },
    required: ['action'],
    additionalProperties: false
  }
  const messages = [
    { role: 'system', content: AGENT_NATIVE_SYSTEM_PROMPT },
    { role: 'user', content: JSON.stringify({ goal, step: ctx.step, state: ctx.state, history, tools }) }
  ]
  return { tools, format, messages }
}

function stripJsonFence(text) {
  const trimmed = text.trim()
  const match = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed)
  return match ? match[1].trim() : trimmed
}

export function parseAgentNativeModelOutput(rawOrObj) {
  let data = rawOrObj
  if (typeof rawOrObj === 'string') {
    const cleaned = stripJsonFence(rawOrObj)
    try {
      data = JSON.parse(cleaned)
    } catch {
      return { invalid: 'format' }
    }
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { invalid: 'format' }
  if (data.action === 'done') {
    if (typeof data.reply !== 'string' || !data.reply.trim()) return { invalid: 'format' }
    const reply = data.reply.trim().slice(0, 300)
    if (reply.length > 160 || /[\x00-\x1f]/.test(reply)) {
      return {invalid:'safety', reason:'仅返回单行短句，含空格标点不超过140字符，英文请控制在18个词内。'}
    }
    if (guard(reply) || guard(simplifiedCommand(reply))) return { invalid: 'safety' }
    return { done: true, reply }
  }
  if (data.action === 'tool' && typeof data.tool === 'string') {
    const args = data.arguments && typeof data.arguments === 'object' && !Array.isArray(data.arguments) ? data.arguments : {}
    const validated = validateToolArgs(data.tool, args)
    if (!validated.ok) return { invalid: 'tool', reason: validated.errors.join('；') }
    return { tool: data.tool, arguments: validated.args }
  }
  return { invalid: 'format' }
}
