import {evidenceIds,searchClassics,queryKnowledge,findScene,createStoryboard,generateNarration,createQuiz} from './guideTools.js'
import {sourceEdition} from './readingEdition.js'
import {citationFor} from './lessonSources.js'
import {edition,readingLink} from './readings.js'
import {traditionalText} from './chineseScript.js'
import {composeScript} from './guideScript.js'
import {prepareDelivery} from './guideDelivery.js'
import {preflightTask} from './guideTask.js'
import {checkContext,checkDecision,guideDurationBounds} from './guideDecision.js'
import {verifyGuide} from './guideVerify.js'

const REQUIRED_RELATIONS=['R03','R04','R05']

export async function runGuide(task,{signal,report=()=>{},previous,decide,revision,write,catalog}={}){
 const clockNow=catalog?.now||(()=>performance.now())
 const deadline=clockNow()+(catalog?.budgetMs??30000)
 const runSearchClassics=typeof catalog?.searchClassics==='function'?catalog.searchClassics:searchClassics
 const runQueryKnowledge=typeof catalog?.queryKnowledge==='function'?catalog.queryKnowledge:queryKnowledge
 const runFindScene=typeof catalog?.findScene==='function'?catalog.findScene:findScene
 const faultInjected=runSearchClassics!==searchClassics||runQueryKnowledge!==queryKnowledge||runFindScene!==findScene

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
   if(check&&!check.steps&&!check.textOnly)throw Error(check.issue||'请先确认导览主题和腕侧')
 }
 const trace=[]
 function record(tool,state,detail,start){
   const event={seq:trace.length+1,tool,state,detail,ms:Math.round(clockNow()-start)}
   trace.push(event)
   report(event)
 }
 function call(tool,fn,describe){
   signal?.throwIfAborted()
   const start=clockNow()
   try{
     const result=fn()
     record(tool,'ok',describe(result),start)
     return result
   }catch(e){record(tool,'error',e.message,start);throw e}
 }

 // Real middle-jiao boundary task: honest text-only response with zero fault injection.
 if(!revision&&check?.textOnly){
   signal?.throwIfAborted()
   const item=check.textOnly
   const r=item.reading
   const start=clockNow()
   const url=readingLink(r)
   const refZh='《灵枢·经脉第十》 · '+r.heading+' · '+r.start
   const ref=task.lang==='en'?'Lingshu · Jingmai 10 · '+r.heading+' · '+r.start
     :task.lang==='zh-Hant'?traditionalText(refZh):refZh
   const plain=task.lang==='zh-Hant'?traditionalText(r.plain):r.plain
   const relation=task.lang==='en'?'Reading only · No model location'
     :task.lang==='zh-Hant'?'文字對讀 · 無空間定位':'文字对读 · 无空间定位'
   const source={
     id:item.id,quote:r.line,url,ref,plain,lang:task.lang,
     edition:edition.book+' · '+edition.chapter+' · '+edition.version,
     revision:'local-text'
   }
   const seconds=Math.min(20,Math.max(4,Number.isInteger(task.seconds)?task.seconds:8))
   const notice=item.note
   const title=task.lang==='en'?'Reading boundary · Middle Jiao'
     :task.lang==='zh-Hant'?'文字邊界 · 中焦':'文字边界 · 中焦'
   const rows=[{
     uid:'text-'+item.id,
     key:'reading:'+item.id,
     seconds,
     step:{kind:'reading',id:item.id,seconds},
     title,
     citation:item.id,
     citationData:{...source,relation},
     proof:[],
     cues:[[0,notice]],
     origin:'text_only',
     warning:notice,
     cueEvidence:[{
       shotIndex:0,cueIndex:0,cueStart:0,hasClassic:true,reviewStatus:'pending',
       items:[{kind:'classic',id:source.id,quote:source.quote,ref:source.ref,url:source.url}]
     }]
   }]
   const gap={reason:'missing_scene',tool:'find_scene',missing:['scene'],detail:notice,resolved:false,narrowed:true,faultInjected:false}
   record('check_evidence','gap',notice,start)
   record('narrow_scope','ok','仅保留已核实文字说明，未在三维模型上定位中焦',clockNow())
   return {outcome:'text_only',shareable:false,decisionBy:'local',mode:'local',task,rows,sources:[source],relations:[],quiz:null,gap,notice,trace}
 }

 let sources=[],relations=[],lesson,proposal,repair='none',retries=0,modelDisabled=false
 const rechecked=new Set()
 const find=task.topic==='digits'?'find_readings':'find_scene'
 const pending=new Map()
 if(['wrist','digits'].includes(task.topic))pending.set('search_classics',true)
 if(task.topic==='wrist')pending.set('query_knowledge',true)
 pending.set(find,true)

 // A confirmed edit already has verified readings and shots. Reuse them
 // and ask for pacing only after the user chooses the whole tour or a tail.
 if(revision){
   verifyGuide(revision)
   pending.clear()
   sources=revision.sources
   relations=revision.relations
   lesson={steps:revision.rows.map(r=>r.step),notice:revision.notice}
 }

 function verifiedSources(){
   const trusted=sourceEdition(task.lang)
   return sources.filter(s=>{
     const t=trusted.find(x=>x.id===s?.id)
     return t&&t.quote===s.quote&&t.revision===s.revision&&t.url===s.url
   })
 }

 function executeDataTool(name,{recheck=false}={}){
   signal?.throwIfAborted()
   const start=clockNow()
   const opts=recheck?{recheck:true}:undefined
   try{
     if(name==='search_classics'){
       const result=runSearchClassics(task,opts)
       const list=Array.isArray(result)?result:[]
       sources=list
       const required=evidenceIds[task.topic]||[]
       const foundIds=new Set(list.map(r=>r?.id).filter(Boolean))
       const missing=required.filter(id=>!foundIds.has(id))
       if(missing.length){
         const gap={reason:'missing_classic',tool:'search_classics',missing,detail:'缺少必需原文依据：'+missing.join('、')}
         record(recheck?'recheck_edition':name,recheck?'gap':'ok',recheck?name+' · '+gap.detail:list.map(r=>r.quote).join(' / '),start)
         return gap
       }
       record(recheck?'recheck_edition':name,'ok',(recheck?name+' · ':'')+list.map(r=>r.quote).join(' / '),start)
       return null
     }
     if(name==='query_knowledge'){
       const result=runQueryKnowledge(opts)
       const list=Array.isArray(result)?result:[]
       relations=list
       const required=task.topic==='wrist'?REQUIRED_RELATIONS:[]
       const foundIds=new Set(list.map(e=>e?.id).filter(Boolean))
       const missing=required.filter(id=>!foundIds.has(id))
       if(missing.length){
         const gap={reason:'missing_relation',tool:'query_knowledge',missing,detail:'缺少必需关系记录：'+missing.join('、')}
         record(recheck?'recheck_edition':name,recheck?'gap':'ok',recheck?name+' · '+gap.detail:list.map(e=>e.id+' '+e.relation).join(' · '),start)
         return gap
       }
       record(recheck?'recheck_edition':name,'ok',(recheck?name+' · ':'')+list.map(e=>e.id+' '+e.relation).join(' · '),start)
       return null
     }
     const result=typeof catalog?.findScene==='function'?runFindScene(task,opts):(check||runFindScene(task,opts))
     lesson=result
     if(!result?.steps?.length){
       const gap={reason:'missing_scene',tool:name,missing:['scene'],detail:result?.issue||'缺少可用三维镜头'}
       record(recheck?'recheck_edition':name,recheck?'gap':'ok',recheck?name+' · '+gap.detail:'0 个候选',start)
       return gap
     }
     record(recheck?'recheck_edition':name,'ok',(recheck?name+' · ':'')+result.steps.length+' 个候选',start)
     return null
   }catch(e){
     if(e?.name==='AbortError')throw e
     record(recheck?'recheck_edition':name,'error',(recheck?name+' · ':'')+e.message,start)
     return {reason:'tool_error',tool:name,missing:[name],detail:e.message}
   }
 }

 function buildTextOnlyDraft(gapMeta,decisionBy){
   const verified=verifiedSources()
   const perShot=Math.max(4,Math.min(20,Math.round(task.seconds/verified.length)))
   const notice=gapMeta.detail+'。当前仅依据 '+verified.length+' 条已核实原文提供纯文字阅读，未包含缺失的分支或三维定位结论。'
   const rows=verified.map((s,i)=>{
     const citationData=citationFor({key:'reading:'+s.id,citation:s.id},task.lang)
     return {
       uid:'text-'+s.id,
       key:'reading:'+s.id,
       seconds:perShot,
       step:{kind:'reading',id:s.id,seconds:perShot},
       title:s.ref,
       citation:s.id,
       citationData,
       proof:[],
       cues:[[0,citationData.plain]],
       origin:'text_only',
       warning:notice,
       cueEvidence:[{
         shotIndex:i,cueIndex:0,cueStart:0,hasClassic:true,reviewStatus:'pending',
         items:[{kind:'classic',id:s.id,quote:s.quote,ref:s.ref,url:s.url}]
       }]
     }
   })
   return {
     outcome:'text_only',shareable:false,decisionBy,mode:decisionBy,
     task,rows,sources:verified,relations,quiz:null,
     gap:{...gapMeta,narrowed:true},notice,trace
   }
 }

 async function resolveGap(initialGap){
   let currentGap=initialGap
   while(currentGap){
     signal?.throwIfAborted()
     const gapKey=currentGap.reason+':'+currentGap.tool
     const safeSources=verifiedSources()
     const allowed=[]
     if(!rechecked.has(gapKey))allowed.push('recheck_edition')
     if(safeSources.length>0)allowed.push('text_only')
     allowed.push('switch_topic','stop')
     const localPick=()=>allowed.includes('recheck_edition')?'recheck_edition'
       :allowed.includes('text_only')?'text_only':'stop'
     const gapStart=clockNow()
     record('check_evidence','gap',currentGap.detail+(faultInjected?'（故障注入夹具）':'')+' · 可选：'+allowed.join('/'),gapStart)

     let choice=null
     let decisionBy='local'
     if(decide&&!modelDisabled){
       let gapRepair='none'
       while(!choice){
         signal?.throwIfAborted()
         const stepStart=clockNow()
         const context={
           topic,lang,seconds,audience,
           pending:[...pending.keys()],
           sources:Math.min(2,safeSources.length),
           edges:Math.min(3,relations.length),
           kinds:lesson?.steps?.map(s=>lesson.reading?'reading':s.kind)||[],
           repair:gapRepair,
           gap:currentGap.reason,
           allowed
         }
         try{
           const remaining=deadline-stepStart
           if(remaining<=0)throw Error('timeout')
           const output=await decide(checkContext(context),signal,remaining)
           signal?.throwIfAborted()
           if(output?.invalid==='timing')throw Error('timing')
           if(output?.invalid==='action')throw Error('action')
           choice=checkDecision(context,output).recovery
           decisionBy='model'
           record('agent_step','ok','recovery:'+choice,stepStart)
         }catch(e){
           signal?.throwIfAborted()
           const invalid=['timing','action'].includes(e.message)
           const issue=e.message==='timing'?'镜头时长不符合要求':invalid?'动作或字段未获允许':e.message==='busy'?'模型繁忙':
             e.message==='timeout'||e.name==='TimeoutError'?'等待模型超时':'模型不可用'
           record('agent_step','error',issue,stepStart)
           if(invalid&&retries++<2){
             gapRepair=e.message
             record('revise_plan','retry','请模型修正 · '+issue,clockNow())
             continue
           }
           record('fallback','local',issue+'，改用本机规则',clockNow())
           modelDisabled=true
           choice=localPick()
           decisionBy='local'
         }
       }
     }else{
       choice=localPick()
       decisionBy='local'
     }

     if(choice==='recheck_edition'){
       rechecked.add(gapKey)
       const nextGap=executeDataTool(currentGap.tool,{recheck:true})
       if(!nextGap){
         pending.delete(currentGap.tool)
         return null
       }
       currentGap=nextGap
       continue
     }

     const gapMeta={...currentGap,resolved:false,faultInjected}
     if(choice==='text_only'){
       const draft=buildTextOnlyDraft(gapMeta,decisionBy)
       record('narrow_scope','ok','已收窄为纯文字模式，仅保留 '+draft.rows.length+' 条已核实原文',clockNow())
       return draft
     }
     if(choice==='switch_topic'){
       record('switch_topic','confirm','等待确认切换主题',clockNow())
       const notice=currentGap.detail+'。当前主题暂无法完成完整核验，建议改讲其他已核实主题。'
       return {
         outcome:'switch_topic',needsConfirmation:true,shareable:false,decisionBy,mode:decisionBy,
         task,rows:[],sources:safeSources,relations,quiz:null,
         suggestedTopics:['wrist','digits','breath'].filter(x=>x!==task.topic),
         gap:gapMeta,notice,trace
       }
     }
     record('stop_safe','stopped',currentGap.detail+'，已安全停止',clockNow())
     const notice=currentGap.detail+'。为避免输出未经核验的内容，本次制作已安全停止。'
     return {
       outcome:'stopped',shareable:false,decisionBy,mode:decisionBy,
       task,rows:[],sources:safeSources,relations,quiz:null,
       gap:gapMeta,notice,trace
     }
   }
   return null
 }

 const {topic,lang,seconds,audience}=task
 // Each valid round removes a tool, or proposes an arrangement.
 while(decide&&!modelDisabled&&!proposal){
   signal?.throwIfAborted()
   const start=clockNow()
   const context={topic,lang,seconds,audience,pending:[...pending.keys()],sources:Math.min(2,sources.length),edges:Math.min(3,relations.length),
     kinds:lesson?.steps?.map(s=>lesson.reading?'reading':s.kind)||[],repair}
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
       record('revise_plan','retry','请模型修正 · '+issue,clockNow())
       continue
     }
     record('fallback','local',issue+'，改用本机规则',clockNow())
     modelDisabled=true
     break
   }
   repair='none'
   record('agent_step','ok',action.tools?.join(' · ')||action.focus+' · '+action.durations.join(' + '),start)
   if(action.tools){
     for(const name of action.tools){
       const gap=executeDataTool(name)
       pending.delete(name)
       if(gap){
         const terminal=await resolveGap(gap)
         if(terminal)return terminal
       }
     }
   }else proposal=action
 }
 for(const name of [...pending.keys()]){
   if(!pending.has(name))continue
   const gap=executeDataTool(name)
   pending.delete(name)
   if(gap){
     const terminal=await resolveGap(gap)
     if(terminal)return terminal
   }
 }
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
   const start=clockNow()
   try{
     signal?.throwIfAborted()
     const remaining=deadline-start
     if(remaining<=0)throw Error('timeout')
     const {code}=prepareDelivery(draft)
     let response=await write({narrate:code},signal,remaining)
     signal?.throwIfAborted()
     if(response?.invalid==='script'&&deadline>clockNow()){
       record('revise_plan','retry','讲稿选句超出本镜范围，请模型重新组稿',clockNow())
       signal?.throwIfAborted()
       response=await write({narrate:code},signal,deadline-clockNow())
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
