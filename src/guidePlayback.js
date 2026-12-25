import {guard,notices} from './chatKnowledge.js'
import {simplifiedCommand} from './chineseScript.js'
import {guideTiming} from './guideTask.js'
import {guideDurationBounds} from './guideDecision.js'
import {runGuide} from './guideRunner.js'
import {verifyGuide} from './guideVerify.js'
import {prepareDelivery} from './guideDelivery.js'
import {composeScript} from './guideScript.js'
import {shotKey} from './shotOptions.js'
import {createQuiz,generateNarration,searchClassics,queryKnowledge,evidenceIds} from './guideTools.js'

export function tourIntent(input){
 const rawBlocked=guard(input)
 if(rawBlocked)return {issue:notices[rawBlocked]}
 const q=simplifiedCommand(input.normalize('NFKC')).replace(/[。,！？?!\s]/g,'')
 const blocked=guard(q)
 if(blocked)return {issue:notices[blocked]}
 if(/^(?:等一下|停一下|暂停)?(?:我)?(?:没看清楚?|看不清|放大)(?:手腕|腕后)(?:这里|这儿|位置)?$/.test(q))return {op:'focus'}
 const move=/^(?:换到|切换到|换|看)(左|右)(?:手|腕|侧)(?:再?从?(背面|正面|侧面)看)?$/.exec(q)
 if(move)return {op:'side',side:move[1]==='左'?'L':'R',view:({背面:'rear',正面:'front',侧面:'side'})[move[2]]}
 if(/^(?:这段话|这句话|这句|原文|这段)?(?:出自哪里|出处呢|出处|有什么依据|的出处|来源|来源是什么)$/.test(q))return {op:'source'}
 if(/^(?:分享|把刚才的内容发给朋友|发送给朋友|分享给朋友|生成分享链接)$/.test(q))return {op:'share'}
 if(/^(撤销|撤回|恢复上一版)$/.test(q))return {op:'undo'}
 const timing=guideTiming(q)
 if(/^(?:整课|后续|剩余)?(?:改为|改成|换成|压缩到|缩短到)/.test(q)&&/秒|分钟|英文|英语|中文|繁体/.test(q)){
   if(!timing||timing.explicit&&(timing.total<4||timing.total>120))return {issue:'请指定 4 至 120 秒的可用时长。'}
   if(!/^(?:整课|后续|剩余)?(?:改为|改成|换成|压缩到|缩短到|英文|英语|中文|繁体中文|繁体)+$/.test(timing.query))return {issue:'请分别调整语言、时长和腕侧。'}
   return {op:'edit',lang:/英/.test(q)?'en':/繁体/.test(q)?'zh-Hant':/中文/.test(q)?'zh-CN':undefined,
     seconds:timing.explicit?timing.total:undefined,whole:q.startsWith('整课')}
 }
}
export function cueEvidence(draft,index,t=0){
 const r=draft.rows[index]
 if(!r)return null
 const cues=r.cues||[]
 const cueIndex=cues.reduce((best,[at],j)=>at<=t?j:best,0)
 const [cueStart,cueText]=cues[cueIndex]||[0,'']
 const ev=r.cueEvidence?.[cueIndex]
 const items=ev?.items||[]
 const hasClassic=typeof ev?.hasClassic==='boolean'?ev.hasClassic:items.some(it=>it.kind==='classic')
 return {
   shotIndex:index,
   cueIndex,
   cueStart,
   cueText,
   hasClassic,
   reviewStatus:ev?.reviewStatus||'pending',
   items
 }
}
export function cueSource(draft,index,t=0){
 const ev=cueEvidence(draft,index,t)
 if(!ev)return null
 const classic=ev.items.find(it=>it.kind==='classic')
 if(!classic)return null
 const src=draft.sources.find(s=>s.id===classic.id)
 return src?{...src,evidence:ev}:null
}
export function revisionError(code,message,{hint='',options=[]}={}){
 return Object.assign(Error(message),{code,reason:message,hint,options})
}
function missingCitations(topic,rows){
 return (evidenceIds[topic]||[]).filter(id=>!rows.some(r=>r?.citation===id))
}
function hasValidQuizTarget(task,rows){
 if(task.topic==='frame')return true
 const quiz=createQuiz(task,rows)
 return Boolean(quiz?.target&&rows.some(r=>r.uid===quiz.target))
}
function findValidStart(draft,from,task,{checkSeconds=false}={}){
 for(let i=from-1;i>=0;i--){
   const slice=draft.rows.slice(i)
   if(missingCitations(task.topic,slice).length)continue
   if(!hasValidQuizTarget(task,slice))continue
   const bounds=guideDurationBounds(task.topic,slice.length)
   if(!bounds)continue
   if(checkSeconds&&(!Number.isInteger(task.seconds)||task.seconds<bounds.min||task.seconds>bounds.max))continue
   return i
 }
 return -1
}
function startOption(draft,minStart,task){
 if(minStart<=0)return null
 const slice=draft.rows.slice(minStart)
 const bounds=guideDurationBounds(task.topic,slice.length)
 const sum=slice.reduce((n,r)=>n+r.seconds,0)
 const seconds=Number.isInteger(task.seconds)&&task.seconds>=bounds.min&&task.seconds<=bounds.max
   ?task.seconds
   :Math.max(bounds.min,Math.min(bounds.max,sum))
 return {label:'从第 '+(minStart+1)+' 镜起',from:minStart,seconds,lang:task.lang}
}
function tagPhase(events,phase){
 return events.map(e=>({...e,phase}))
}
function previewEvent(tool,detail,start){
 return {seq:1,tool,state:'ok',detail,phase:'preview',ms:Math.round(performance.now()-start)}
}
function verifyDeliverable(next,code='v1_incompatible'){
 try{
   const status=verifyGuide(next)
   prepareDelivery(next)
   return status
 }catch(e){
   throw revisionError(code,'该改稿无法通过交付与回读校验：'+e.message,{
     hint:'请调整起始镜头或改为整课重排，以保持分享与回读兼容。',
     options:[{label:'改为整课',whole:true}]
   })
 }
}
export async function reviseGuide(draft,edit,from=0){
 const started=performance.now()
 const baseSeconds=edit.seconds!=null?edit.seconds:draft.task.seconds
 const task={
   ...draft.task,
   lang:edit.lang||draft.task.lang,
   seconds:baseSeconds,
   ...(draft.task.topic==='wrist'?{side:edit.side||draft.task.side}:{})
 }
 if(edit.side&&!edit.seconds&&!edit.lang&&draft.task.topic==='wrist'){
   const shots=draft.rows.map(r=>{
     const step={...r.step,side:task.side}
     return {...r,step,key:shotKey(step)}
   })
   const next={...draft,task,rows:generateNarration(task,shots,draft.sources,draft.relations),trace:[]}
   if(next.script)next.rows=composeScript(next,next.script)
   const status=verifyDeliverable(next)
   next.trace=[
     previewEvent('revise_plan','切换腕侧 · '+task.side,started),
     previewEvent('verify_evidence',status,started)
   ]
   return withHistory(draft,next)
 }
 if(from!==0&&from!==undefined){
   if(!Number.isInteger(from)||from<0||from>=draft.rows.length){
     throw revisionError('shot_not_found','找不到要改稿的起始镜头',{
       hint:'请选择当前导览中的有效镜头，或改为整课重排。',
       options:[{label:'改为整课',whole:true}]
     })
   }
   const remaining=draft.rows.slice(from)
   const remainingSum=remaining.reduce((n,r)=>n+r.seconds,0)
   const tailSeconds=edit.seconds!=null?edit.seconds:remainingSum
   const tailTask={...task,seconds:tailSeconds}
   const tailBounds=guideDurationBounds(tailTask.topic,remaining.length)
   if(!tailBounds||!Number.isInteger(tailTask.seconds)||tailTask.seconds<tailBounds.min||tailTask.seconds>tailBounds.max){
     const options=[]
     if(tailBounds){
       const minStart=findValidStart(draft,from,tailTask,{checkSeconds:true})
       const opt=startOption(draft,minStart,tailTask)
       if(opt)options.push(opt)
       if(Number.isFinite(tailTask.seconds)&&!missingCitations(tailTask.topic,remaining).length&&hasValidQuizTarget(tailTask,remaining)){
         const clamped=Math.max(tailBounds.min,Math.min(tailBounds.max,Math.round(tailTask.seconds)))
         options.push({label:'改为 '+clamped+' 秒',seconds:clamped,lang:tailTask.lang})
       }
     }
     options.push({label:'改为整课',whole:true})
     const range=tailBounds?tailBounds.min+'–'+tailBounds.max+' 秒':'有效范围'
     throw revisionError('duration_out_of_range','剩余镜头无法容纳该时长（可用范围 '+range+'）',{
       hint:'请调整为余段可容纳的时长、提前起始镜头，或改为整课重排。',
       options
     })
   }
   const missing=missingCitations(tailTask.topic,remaining)
   if(missing.length){
     const minStart=findValidStart(draft,from,tailTask)
     const options=[]
     const opt=startOption(draft,minStart,tailTask)
     if(opt)options.push(opt)
     options.push({label:'改为整课',whole:true})
     throw revisionError('missing_citation','剩余镜头缺少必需原文依据（'+missing.join('、')+'）',{
       hint:'请从包含全部依据的更早镜头起改，或改为整课重排。',
       options
     })
   }
   const shots=remaining.map((r,i)=>{
     const seconds=Math.floor(tailTask.seconds*(i+1)/remaining.length)-Math.floor(tailTask.seconds*i/remaining.length)
     const step=tailTask.topic==='wrist'&&tailTask.side?{...r.step,side:tailTask.side,seconds}:{...r.step,seconds}
     return {key:shotKey(step),uid:r.uid,...(r.citation?{citation:r.citation}:{}),seconds,step}
   })
   const sources=searchClassics(tailTask)
   const relations=tailTask.topic==='wrist'?queryKnowledge():[]
   const rows=generateNarration(tailTask,shots,sources,relations)
   const quiz=tailTask.topic==='frame'?null:createQuiz(tailTask,rows)
   if(tailTask.topic!=='frame'&&(!quiz?.target||!rows.some(r=>r.uid===quiz.target))){
     const minStart=findValidStart(draft,from,tailTask)
     const options=[]
     const opt=startOption(draft,minStart,tailTask)
     if(opt)options.push(opt)
     options.push({label:'改为整课',whole:true})
     throw revisionError('quiz_target_excluded','剩余镜头不包含互动题回看目标镜头',{
       hint:'请从包含互动题目标的更早镜头起改，或改为整课重排。',
       options
     })
   }
   const next={
     mode:'local',
     task:tailTask,
     rows,
     sources,
     relations,
     quiz,
     from,
     ...(draft.notice!==undefined?{notice:draft.notice}:{}),
     trace:[]
   }
   const status=verifyDeliverable(next)
   next.trace=[
     previewEvent('revise_plan','第 '+(from+1)+' 镜起 · '+tailTask.lang+' · '+tailTask.seconds+'s',started),
     previewEvent('verify_evidence',status,started)
   ]
   return withHistory(draft,next)
 }
 if(draft.task.topic==='frame'&&!task.hash){
   verifyGuide(draft)
   const frameBounds=guideDurationBounds('frame',1)
   if(!Number.isInteger(task.seconds)||task.seconds<frameBounds.min||task.seconds>frameBounds.max){
     const clamped=Number.isFinite(task.seconds)?Math.max(frameBounds.min,Math.min(frameBounds.max,Math.round(task.seconds))):frameBounds.min
     throw revisionError('duration_out_of_range','单个画面至少 4 秒，最多 20 秒。',{
       hint:'请将单个画面时长调整到 4–20 秒。',
       options:[{label:'改为 '+clamped+' 秒',seconds:clamped,lang:task.lang}]
     })
   }
   const r=draft.rows[0]
   const step={...r.step,seconds:task.seconds}
   const shots=[{key:shotKey(step),uid:r.uid,seconds:task.seconds,step}]
   const rows=generateNarration(task,shots,[],[])
   const next={
     mode:'local',
     task,
     rows,
     sources:[],
     relations:[],
     quiz:null,
     ...(draft.notice!==undefined?{notice:draft.notice}:{}),
     trace:[]
   }
   const status=verifyDeliverable(next)
   next.trace=[
     previewEvent('revise_plan','单帧改稿 · '+task.lang+' · '+task.seconds+'s',started),
     previewEvent('verify_evidence',status,started)
   ]
   return withHistory(draft,next)
 }
 const next=await runGuide(task,{previous:draft})
 return withHistory(draft,{...next,trace:tagPhase(next.trace,'preview')})
}
function withHistory(draft,next){
 return {...next,trace:[...draft.trace,...next.trace].slice(-80).map((r,i)=>({...r,seq:i+1}))}
}

export async function confirmRevision(preview,decide,signal,write){
 signal?.throwIfAborted()
 if(!decide)return preview
 const next=await runGuide(preview.task,{revision:preview,decide,signal,write})
 signal?.throwIfAborted()
 const tagged={...next,trace:tagPhase(next.trace,'final')}
 verifyDeliverable(tagged)
 return withHistory(preview,tagged)
}

// Separate observed wall time from the storyboard budget. Seeking and
// entering partway through a tour invalidate a continuous playback trial.
export function playbackClock(now=()=>performance.now()){
 let since,elapsed=0,interrupted=false,sound=false
 function pause(){
   if(since!=null){elapsed+=now()-since;since=null}
 }
 return {
   pause,
   resume(){since??=now()},
   seek(){interrupted=true},
   audio(){sound=true},
   finish(){
     pause()
     return {activeMs:Math.round(elapsed),continuous:!interrupted,soundRequested:sound}
   }
 }
}
