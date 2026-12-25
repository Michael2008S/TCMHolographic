import {searchClassics,queryKnowledge,findScene,createStoryboard,generateNarration,createQuiz} from './guideTools.js'
import {composeScript} from './guideScript.js'
import {prepareDelivery} from './guideDelivery.js'
import {preflightTask} from './guideTask.js'
import {checkContext,checkDecision,guideDurationBounds} from './guideDecision.js'
import {verifyGuide} from './guideVerify.js'

export async function runGuide(task,{signal,report=()=>{},previous,decide,revision,write}={}){
 let check
 if(revision){
   if(task.issue)throw Error(task.issue)
   if(!Array.isArray(revision.rows)||revision.rows.length<1||revision.rows.length>6)
     throw Error('镜头数不符合 1–6 镜限制')
   const bounds=guideDurationBounds(task.topic,revision.rows.length)
   if(!guideDurationBounds(task.topic)||!bounds||!Number.isInteger(task.seconds)||task.seconds<bounds.min||task.seconds>bounds.max)
     throw Error('剩余镜头无法容纳该时长')
 }else{
   check=preflightTask(task)
   if(check&&!check.steps)throw Error(check.issue||'请先确认导览主题和腕侧')
 }
 const trace=[]
 function record(tool,state,detail,start){
   const event={seq:trace.length+1,tool,state,detail,ms:Math.round(performance.now()-start)}
   trace.push(event)
   report(event)
 }
 function call(tool,fn,describe){
   signal?.throwIfAborted()
   const start=performance.now()
   try{
     const result=fn()
     record(tool,'ok',describe(result),start)
     return result
   }catch(e){record(tool,'error',e.message,start);throw e}
 }
 let sources=[],relations=[],lesson,proposal,repair='none',retries=0
 const pending=new Map()
 if(['wrist','digits'].includes(task.topic))
   pending.set('search_classics',()=>sources=call('search_classics',()=>searchClassics(task),s=>s.map(r=>r.quote).join(' / ')))
 if(task.topic==='wrist')
   pending.set('query_knowledge',()=>relations=call('query_knowledge',queryKnowledge,s=>s.map(e=>e.id+' '+e.relation).join(' · ')))
 const find=task.topic==='digits'?'find_readings':'find_scene'
 pending.set(find,()=>lesson=call(find,()=>check||findScene(task),v=>v.steps.length+' 个候选'))
 // A confirmed edit already has verified readings and shots. Reuse them
 // and ask for pacing only after the user chooses the whole tour or a tail.
 if(revision){
   verifyGuide(revision)
   pending.clear()
   sources=revision.sources
   relations=revision.relations
   lesson={steps:revision.rows.map(r=>r.step),notice:revision.notice}
 }
 const {topic,lang,seconds,audience}=task
 const deadline=performance.now()+30000
 // Each valid round removes a tool, or proposes an arrangement.
 while(decide&&!proposal){
   signal?.throwIfAborted()
   const start=performance.now()
   const context={topic,lang,seconds,audience,pending:[...pending.keys()],sources:sources.length,edges:relations.length,
     kinds:lesson?.steps.map(s=>lesson.reading?'reading':s.kind)||[],repair}
   let action
   try{
     const remaining=deadline-start
     if(remaining<=0)throw Error('timeout')
     const output=await decide(checkContext(context),signal,remaining)
     signal?.throwIfAborted()
     if(output?.invalid==='timing')throw Error('timing')
     action=checkDecision(context,output)
   }catch(e){
     signal?.throwIfAborted()
     const invalid=['timing','action'].includes(e.message)
     const issue=e.message==='timing'?'镜头时长不符合要求':invalid?'动作或字段未获允许':e.message==='busy'?'模型繁忙':
       e.message==='timeout'||e.name==='TimeoutError'?'等待模型超时':'模型不可用'
     record('agent_step','error',issue,start)
     if(invalid&&retries++<2){
       repair=e.message
       record('revise_plan','retry','请模型修正 · '+issue,performance.now())
       continue
     }
     record('fallback','local',issue+'，改用本机规则',performance.now())
     break
   }
   repair='none'
   record('agent_step','ok',action.tools?.join(' · ')||action.focus+' · '+action.durations.join(' + '),start)
   if(action.tools)for(const name of action.tools){pending.get(name)();pending.delete(name)}
   else proposal=action
 }
 for(const execute of pending.values())execute()
 const shots=call('create_storyboard',()=>{
   const rows=revision?.rows||createStoryboard(task,lesson,previous?.rows)
   if(!proposal)return rows
   return rows.map((r,i)=>({...r,seconds:proposal.durations[i],step:{...r.step,seconds:proposal.durations[i]}}))
 },v=>v.map(r=>r.seconds+'s').join(' + '))
 const rows=call('generate_narration',()=>generateNarration(task,shots,sources),r=>task.lang+' · '+r[0].origin)
 // A shortened tour may no longer include the overview question's target.
 const focus=task.topic==='wrist'&&!rows.some(r=>r.key.startsWith('point:LU10:'))?'contrast':proposal?.focus
 const quiz=task.topic==='frame'?null:call('create_quiz',()=>createQuiz(task,rows,focus),q=>q.prompt)
 const draft={mode:proposal?"model":"local",task,rows,sources,relations,quiz,trace,notice:lesson.notice}
 if(proposal&&write){
   const start=performance.now()
   try{
     signal?.throwIfAborted()
     const remaining=deadline-start
     if(remaining<=0)throw Error('timeout')
     const {code}=prepareDelivery(draft)
     let response=await write({narrate:code},signal,remaining)
     signal?.throwIfAborted()
     if(response?.invalid==='script'&&deadline>performance.now()){
       record('revise_plan','retry','讲稿选句超出本镜范围，请模型重新组稿',performance.now())
       signal?.throwIfAborted()
       response=await write({narrate:code},signal,deadline-performance.now())
     }
     const {script}=response
     signal?.throwIfAborted()
     const candidate={...draft,script,rows:composeScript(draft,script)}
     prepareDelivery(candidate)
     draft.rows=candidate.rows
     draft.script=script
     record('write_script','ok',draft.rows.map((r,i)=>(i+1)+' · '+r.basis+' · '+r.cues.map(c=>c[1]).join(' ')).join('\n'),start)
   }catch{
     signal?.throwIfAborted()
     record('write_script','local','动态讲稿不可用或校验未通过，保留编者讲稿',start)
   }
 }
 call('verify_evidence',()=>verifyGuide(draft),v=>v)
 return draft
}
