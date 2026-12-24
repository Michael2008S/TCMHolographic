import {checkContext,checkDecision} from '../src/guideDecision.js'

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
 const context=checkContext(input.context)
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
