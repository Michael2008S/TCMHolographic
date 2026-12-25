import {importGuide} from '../src/guideDelivery.js'
import {composeScript,scriptMaterials} from '../src/guideScript.js'
import {checkContext,checkDecision} from '../src/guideDecision.js'
import {AGENT_TOOLS,validateToolArgs} from '../src/agentSchemas.js'
import {guard} from '../src/chatKnowledge.js'
import {simplifiedCommand} from '../src/chineseScript.js'

function compactToolCatalog(){
 return AGENT_TOOLS.map(t=>{
   const props=t.inputSchema?.properties||{}
   const fields=Object.entries(props).filter(([k])=>k!=='expectedStateVersion').map(([k,v])=>{
     const meta=v.enum?v.enum.join('|'):Array.isArray(v.type)?v.type.join('|'):v.type||'any'
     const req=(t.inputSchema.required||[]).includes(k)?'*':''
     return `${k}${req}:${meta}`
   }).join(', ')
   return {name:t.name,risk:t.risk,desc:t.description,args:fields}
 })
}

async function agentNativeStep(input,run,signal){
 const ctx=input?.context
 if(!ctx||typeof ctx!=='object'||Array.isArray(ctx))throw Error('context')
 const goal=typeof ctx.goal==='string'?ctx.goal.trim():''
 if(!goal||goal.length>160)throw Error('context')
 if(!Number.isInteger(ctx.step)||ctx.step<0||ctx.step>7)throw Error('context')
 if(!ctx.state||typeof ctx.state!=='object'||Array.isArray(ctx.state))throw Error('context')
 const history=Array.isArray(ctx.history)?ctx.history.slice(-8):[]

 // Defense-in-depth server-side safety guard (0 model calls).
 const blocked=guard(goal)||guard(simplifiedCommand(goal))
 if(blocked)return {blocked}

 const tools=compactToolCatalog()
 const format={
   type:'object',
   properties:{
     action:{type:'string',enum:['tool','done']},
     tool:{type:'string',enum:tools.map(t=>t.name)},
     arguments:{type:'object'},
     reply:{type:'string'}
   },
   required:['action'],
   additionalProperties:false
 }
 const system=
   '你是观络（GuanLuo）三维中医文化图谱的受控多步规划器（System 2）。\n'+
   '只返回一个合法 JSON 对象，严禁 Markdown 代码块或多余文字：\n'+
   '- 调用一个工具：{"action":"tool","tool":"<工具名>","arguments":{...}}\n'+
   '- 完成并总结：{"action":"done","reply":"<简短中文科普总结，须含待专业复核提示>"}\n'+
   '硬性规则：\n'+
   '1. 仅限文化科普，禁止诊疗、开药、针刺建议。\n'+
   '2. 严禁虚构未声明的参数字段（additionalProperties: false），也严禁编造中焦（middle）的三维坐标。\n'+
   '3. L2 工具（delivery.prepare_share、review.propose_note）会触发页面内人工确认；需要时直接发起工具调用即可，不得声称已自动批准。\n'+
   '4. 不要重复 history 中已经 ok:true 且参数相同的工具调用；目标所需步骤均已执行完毕时，立即返回 {"action":"done","reply":"..."}。\n'+
   '5. 注意查看 history 中上一步返回的状态或校验错误（invalid），若出错请修正参数后重试。'
 const user=JSON.stringify({goal,step:ctx.step,state:ctx.state,history,tools})
 const data=await run(input,{format,messages:[{role:'system',content:system},{role:'user',content:user}]},signal)
 if(!data||typeof data!=='object'||Array.isArray(data))return {invalid:'format'}
 if(data.action==='done'){
   if(typeof data.reply!=='string'||!data.reply.trim())return {invalid:'format'}
   const reply=data.reply.trim().slice(0,300)
   if(guard(reply)||guard(simplifiedCommand(reply)))return {invalid:'safety'}
   return {done:true,reply}
 }
 if(data.action==='tool'&&typeof data.tool==='string'){
   const args=data.arguments&&typeof data.arguments==='object'&&!Array.isArray(data.arguments)?data.arguments:{}
   const validated=validateToolArgs(data.tool,args)
   if(!validated.ok)return {invalid:'tool',reason:validated.errors.join('；')}
   return {tool:data.tool,arguments:validated.args}
 }
 return {invalid:'format'}
}

// Offer complete, feasible schedules so Flash can choose pacing without
// doing arithmetic in the response. The wire contract is still checked.
export function pacingOptions({kinds,seconds}){
 const n=kinds.length
 if(!n||seconds<4*n||seconds>20*n)throw Error('timing')
 const even=kinds.map((_,i)=>Math.floor(seconds*(i+1)/n)-Math.floor(seconds*i/n))
 const options=[even]
 const targets=kinds.flatMap((kind,i)=>kind==='fork'||kind==='frame'?[i]:[])
 for(const target of targets.length?targets:new Set([0,n-1])){
   const plan=even.slice()
   for(let i=0;i<n;i++){
     if(i===target)continue
     const shift=Math.min(2,plan[i]-4,20-plan[target])
     plan[i]-=shift
     plan[target]+=shift
   }
   if(plan[target]!==even[target])options.push(plan)
 }
 return options
}

export async function agentStep(input,run,signal){
 if(input?.mode==='agent_native')return agentNativeStep(input,run,signal)
 if(input.context&&Object.hasOwn(input.context,'narrate')){
   if(Object.keys(input.context).length!==1)throw Error('context')
   const draft=importGuide(input.context.narrate)
   if(draft.script)throw Error('context')
   const {task}=draft
   const materials=scriptMaterials(draft)
   const system='你是观络导览撰稿人。读各镜 evidence，用给定的语句组合出连贯的讲稿。每镜 choices 中的字母对应句子组合，三位数字分别表示 open 开场（0提问、1观察、2省略）、fact 核心句索引、close 结尾（1采用）。按受众、时长编排问答，重复场景要变换表达。只输出 JSON 对象，每个镜头名对应一个有效大写字母。不要输出数字或正文。'
   const shots=Object.fromEntries(materials.map((m,i)=>['S'+(i+1),{...m,choices:
     Object.fromEntries(m.choices.map((code,j)=>[String.fromCharCode(65+j),code]))}]))
   const fields=Object.fromEntries(Object.entries(shots).map(([id,m])=>[id,{type:'string',enum:Object.keys(m.choices)}]))
   const format={type:'object',properties:fields,required:Object.keys(fields),additionalProperties:false}
   const content=JSON.stringify({lang:task.lang,audience:task.audience,shots})
   const result=await run(input,{format,messages:[{role:'system',content:system},{role:'user',content}]},signal)
   if(!result||Object.keys(result).length!==materials.length||
     Object.entries(fields).some(([k,v])=>!v.enum.includes(result[k])))return {invalid:'script'}
   const script=Object.keys(fields).map(k=>shots[k].choices[result[k]]).join('')
   composeScript(draft,script)
   return {script}
 }
 const context=checkContext(input.context)
 if(context.gap){
   const format={type:'object',properties:{recovery:{type:'string',enum:context.allowed}},required:['recovery'],additionalProperties:false}
   const system='导览制作遇到证据缺口或工具异常。依据 gap 与 allowed 选择一个恢复动作，只返回 JSON 对象 {"recovery":"..."}。'+
     '可选动作含义：recheck_edition 复查同版原文或重试该工具一次；text_only 仅依据已核实原文收窄为纯文字阅读（不虚构缺失结论）；switch_topic 建议改讲其他主题；stop 安全停止。'+
     '严禁虚构来源、严禁绕过核验，不要输出任何解释或额外字段。'
   const data=await run(input,{format,messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(context)}]},signal)
   return validate(data)
 }
 const {pending}=context
 const schedules=pending.length?null:Object.fromEntries(pacingOptions(context).map((plan,i)=>['P'+i,plan]))
 const fields=pending.length?{tools:{type:'array',items:{type:'string',enum:pending},minItems:1,maxItems:pending.length}}:
   {pace:{type:'string',enum:Object.keys(schedules)},
    focus:{type:'string',enum:['overview','contrast']}}
 const format={type:'object',properties:fields,required:Object.keys(fields),additionalProperties:false}
 const system=pending.length?
   '为三维导览选择这轮要执行的资料工具。只返回 JSON 对象 {"tools":[工具名]}。从 pending 中选择一个或多个工具，独立任务可同轮，不得重复。优先核对文字再找图示。sources、edges 和 kinds 是已取得的原句数、关系数和镜头种类。':
   '按主题、受众及镜头顺序选节奏。只返回 JSON 对象，严格只含 pace 和 focus。pace 选一个节奏编号，候选编号及对应各镜秒数：'+
   JSON.stringify(schedules)+'。腕后对比优先延长 fork，儿童呼吸优先观察 frame。focus 选 contrast（对比）或 overview（概览）。'+
   '输出格式示例：'+JSON.stringify({pace:'P0',focus:'overview'})+'。不要解释或计算。'
 const data=await run(input,{format,messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(context)}]},signal)
 if(schedules){
   if(!data||typeof data!=='object'||Object.keys(data).length!==2||!Object.hasOwn(data,'pace')||!Object.hasOwn(data,'focus'))return {invalid:'action'}
   if(typeof data.pace!=='string'||!Object.hasOwn(schedules,data.pace))return {invalid:'timing'}
   return validate({durations:schedules[data.pace],focus:data.focus})
 }
 return validate(data)
 function validate(choice){
   try{return checkDecision(context,choice)}
   catch(e){return {invalid:e.message==='timing'?'timing':'action'}}
 }
}
