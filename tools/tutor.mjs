import {prepareLesson,constrainedPrompt,reading,accepted} from '../src/teacher.js'
import {channels} from '../src/routes.js'
import {nodes} from '../src/graph.js'
import {herbs} from '../src/herbs.js'
import {lessons} from '../src/cases.js'

// Accept original quiz questions only about the retrieved subject, without extra claims.
export function validQuiz(id,text){
 if(!nodes.has(id)||typeof text!=='string'||!/^.{6,55}[？?]$/.test(text))return false
 const {name,type}=nodes.get(id)
 if(!text.includes(name))return false
 const rest=text.replace(name,'').replace(/[，、？?\s“”《》]/g,'')
 const content=herbs[id]?/归|经脉/:lessons[id]?/脏腑/:type==='古方'?/组成|药材/:type==='经穴'?/经脉|属于/:type==='经脉'?/首末|首穴|末穴/:null
 if(!content?.test(rest)||!/哪|什么|几|吗/.test(rest))return false
 return !rest.replace(/根据|所学|本课|课堂|刚才|课上|提到|资料|图谱|文献|所列|记载|请问|请|问|你|能否|试着|回顾|回忆|指出|说一说|说出|说说|列举|列出|简述|回答|一下|知道|中医|理论|传统|主要|分别|各自|通常|和|都|可|归属|属于|归入|归于|涉及|归经|经脉|几条|两条|脏腑|组成|包括|药材|首末穴|首穴|末穴|名称|是|什么|哪个|哪些|哪几|哪一|哪|几|条|个|种|的|了|吗|呢|有|在|由|与|归|经|中/g,'')
}
// Permit original herb explanations only when all and only the cited channels
// appear in a single positive classification statement. Unverified prose is dropped.
export function verifiedTropism(id,draft){
 const h=herbs[id]
 if(!h||typeof draft!=='string'||draft.length>110||!draft.endsWith('。'))return false
 const start=draft.indexOf(h.name)
 if(start<0||!draft.includes('归'))return false
 const found=[]
 const rest=draft.slice(0,-1).replace(h.name,'')
 let words=rest
 for(const code of h.codes){
   const full=channels[code].name
   if(!words.includes(full)||draft.indexOf(full)<start)return false
   words=words.replace(full,'')
   found.push(full)
 }
 return found.length>0&&!words.replace(/根据|中医药学|中医|药材|中药|传统|理论|教学|资料|记载|文献|所列|所载|按照|图谱|本课|归经|归属|归入|说到|说起|同学们|可以|分为|分别|列为|列出|包括|涉及|经脉|我们|看到|了解|学习|来看|这里|大家|一起|哪些|这些|这|与|及|和|有|在|是|为|的|归|了|中|从|按|所|将|把|[，、：“”\s]/g,'')
}
export async function teach(q,previous,generate,signal){
 const plan=prepareLesson(q,previous)
 const fallback=reading(plan)
 if(plan.message||!generate)return fallback
 try{
   const [id]=plan.ids
   if(plan.ids.length===1&&herbs[id]&&!plan.quiz&&!plan.answer){
     const draft=await generate('图谱事实：'+plan.parts[1][0]+'\n用一句中文向初学者介绍这味药的传统归经，保留每条经脉的完整名称。只写归经，不补充作用、解释、剂量或建议。',undefined,signal)
     if(verifiedTropism(id,draft.trim()))return {...fallback,text:draft.trim()+plan.parts.at(-1)[0],mode:'generated'}
   }
   if(plan.quiz){
     const base=reading(prepareLesson('公布答案',plan.ids))
     const quiz=await generate('教学资料：'+base.text+'\n围绕“'+nodes.get(id).name+'”提出一个简短中文复习问题，考查'+plan.parts[1][0]+'只输出一个问句，不要答案。',undefined,signal)
     if(validQuiz(id,quiz.trim()))return {...fallback,text:quiz.trim(),mode:'generated'}
   }
   const {prompt,grammar}=constrainedPrompt(plan)
   const text=(await generate(prompt,grammar,signal)).trim()
   if(accepted(plan,text))return {...fallback,text,mode:'generated'}
 }catch(error){console.warn('本机生成暂不可用，已回退到图谱资料。',error.name)}
 return fallback
}
