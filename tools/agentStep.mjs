import {checkContext,checkDecision} from '../src/guideDecision.js'

export async function agentStep(input,run,signal){
 const context=checkContext(input.context)
 const {pending,kinds}=context
 const fields=pending.length?{tools:{type:'array',items:{type:'string',enum:pending},minItems:1,maxItems:pending.length}}:
   {durations:{type:'array',items:{type:'integer',minimum:4,maximum:20},minItems:kinds.length,maxItems:kinds.length},
    focus:{type:'string',enum:['overview','contrast']}}
 const format={type:'object',properties:fields,required:Object.keys(fields),additionalProperties:false}
 const system=pending.length?
   '为三维导览选择这轮要执行的资料工具。只返回 JSON 对象 {"tools":[工具名]}。从 pending 中选择一个或多个工具，独立任务可同轮，不得重复。优先核对文字再找图示。sources、edges 和 kinds 是已取得的原句数、关系数和镜头种类。':
   '根据已检索到的资料和受众编排导览。只返回 JSON 对象，durations 为对应 kinds 每镜整数秒数组，每项4至20秒，总和必须等于 seconds。重点对比手指时给 fork 留足时间。focus 只选 contrast（侧重对读）或 overview（侧重概览）。repair 表示上次未通过的约束，请修正。'
 const data=await run(input,{format,messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(context)}]},signal)
 try{return checkDecision(context,data)}
 catch(e){return {invalid:e.message==='timing'?'timing':'action'}}
}
