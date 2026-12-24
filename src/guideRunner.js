import {searchClassics,queryKnowledge,findScene,createStoryboard,generateNarration,createQuiz} from './guideTools.js'
import {verifyGuide} from './guideVerify.js'

export async function runGuide(task,{signal,report=()=>{},previous}={}){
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
 const sources=['wrist','digits'].includes(task.topic)?
   call('search_classics',()=>searchClassics(task),s=>s.map(r=>r.quote).join(' / ')):[]
 const relations=task.topic==='wrist'?
   call('query_knowledge',queryKnowledge,s=>s.map(e=>e.id+' '+e.relation).join(' · ')):[]
 const lesson=call(task.topic==='digits'?'find_readings':'find_scene',()=>findScene(task),v=>v.steps.length+' 个候选')
 const shots=call('create_storyboard',()=>createStoryboard(task,lesson,previous?.rows),v=>v.map(r=>r.seconds+'s').join(' + '))
 const rows=call('generate_narration',()=>generateNarration(task,shots,sources),r=>task.lang+' · '+r[0].origin)
 const quiz=task.topic==='frame'?null:call('create_quiz',()=>createQuiz(task,rows),q=>q.prompt)
 const draft={task,rows,sources,relations,quiz,trace,notice:lesson.notice}
 call('verify_evidence',()=>verifyGuide(draft),v=>v)
 return draft
}
