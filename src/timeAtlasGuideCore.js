// Only this closed vocabulary crosses the model boundary. Dates, weather,
// patient observations and names are resolved inside the browser afterwards.
export const lessons=['季节与藏象','配时经线','表里关系','升降出入','主气与客气','五运与司天','内经选读','当地环境']
export const topics=[
 ['现在的人体图怎么读？',0,1,3],
 ['五运六气为什么随年变化？',5,4,6],
 ['五脏和经络怎样联系？',2,0,1],
 ['一天和一年的变化怎样对照？',3,1,0],
 ['气候和古籍如何对读？',7,6,4],
 ['从古籍可以定位到哪里？',6,5,2]
]
const inRange=(i,n)=>Number.isInteger(i)&&i>=0&&i<n
function requireTopic(topic,level){
 if(!inRange(topic,topics.length)||!inRange(level,2))throw Error('topic')
}
export function offline(topic,level){
 requireTopic(topic,level)
 return topics[topic].slice(1).map((id,i)=>({id,lens:(i+level)%2}))
}
export function checkTour(topic,result){
 requireTopic(topic,0)
 const steps=result?.steps
 if(!Array.isArray(steps)||steps.length!==3||steps[0]?.id!==topics[topic][1]||
    new Set(steps.map(s=>s?.id)).size!==3)throw Error('steps')
 return steps.map(step=>{
   if(!inRange(step?.id,lessons.length)||!inRange(step?.lens,2))throw Error('selection')
   return {id:step.id,lens:step.lens}
 })
}
export function guideSpec({topic,level}){
 requireTopic(topic,level)
 const [goal,first]=topics[topic]
 const system='为中医文化图谱编排三步教学。按目标和程度选互相连贯的三个不同章节，首章必须按 first。每步选择讲解视角 lens，0 表示观察，1 表示比较。只输出 JSON，结构为 {"steps":[{"id":0,"lens":0},{"id":1,"lens":1},{"id":3,"lens":0}]}，无其他文字。'
 const user=JSON.stringify({goal,first,level:['初识','深入'][level],chapters:lessons.map((title,id)=>({id,title}))})
 const integer=max=>({type:'integer',minimum:0,maximum:max})
 const item={type:'object',additionalProperties:false,required:['id','lens'],properties:{id:integer(lessons.length-1),lens:integer(1)}}
 return {messages:[{role:'system',content:system},{role:'user',content:user}],format:{type:'object',additionalProperties:false,required:['steps'],properties:{steps:{type:'array',minItems:3,maxItems:3,items:item}}}}
}
export async function planTour(input,run,signal){
 const spec=guideSpec(input)
 const result=await run({provider:input.provider,consent:input.consent},spec,signal)
 return {steps:checkTour(input.topic,result)}
}
