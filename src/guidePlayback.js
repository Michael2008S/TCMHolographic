import {guard,notices} from './chatKnowledge.js'
import {simplifiedCommand} from './chineseScript.js'
import {guideTiming} from './guideTask.js'
import {guideDurationBounds} from './guideDecision.js'
import {runGuide} from './guideRunner.js'
import {verifyGuide} from './guideVerify.js'
import {composeScript} from './guideScript.js'
import {shotKey} from './shotOptions.js'
import {createQuiz,generateNarration,searchClassics,queryKnowledge} from './guideTools.js'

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
export async function reviseGuide(draft,edit,from=0){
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
   const next={...draft,task,rows:generateNarration(task,shots,draft.sources,draft.relations),trace:draft.trace.slice()}
   if(next.script)next.rows=composeScript(next,next.script)
   verifyGuide(next)
   return next
 }
 if(from){
   if(!Number.isInteger(from)||from<0||from>=draft.rows.length)
     throw Error('剩余镜头无法容纳该时长')
   const remaining=draft.rows.slice(from)
   const remainingSum=remaining.reduce((n,r)=>n+r.seconds,0)
   const tailSeconds=edit.seconds!=null?edit.seconds:remainingSum
   const tailTask={...task,seconds:tailSeconds}
   const tailBounds=guideDurationBounds(tailTask.topic,remaining.length)
   if(!tailBounds||!Number.isInteger(tailTask.seconds)||tailTask.seconds<tailBounds.min||tailTask.seconds>tailBounds.max)
     throw Error('剩余镜头无法容纳该时长')
   const shots=remaining.map((r,i)=>{
     const seconds=Math.floor(tailTask.seconds*(i+1)/remaining.length)-Math.floor(tailTask.seconds*i/remaining.length)
     const step=tailTask.topic==='wrist'&&tailTask.side?{...r.step,side:tailTask.side,seconds}:{...r.step,seconds}
     return {key:shotKey(step),uid:r.uid,...(r.citation?{citation:r.citation}:{}),seconds,step}
   })
   const sources=searchClassics(tailTask)
   const relations=tailTask.topic==='wrist'?queryKnowledge():[]
   const rows=generateNarration(tailTask,shots,sources,relations)
   const quiz=tailTask.topic==='frame'?null:createQuiz(tailTask,rows)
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
   verifyGuide(next)
   return withHistory(draft,next)
 }
 if(draft.task.topic==='frame'&&!task.hash){
   verifyGuide(draft)
   const frameBounds=guideDurationBounds('frame',1)
   if(!Number.isInteger(task.seconds)||task.seconds<frameBounds.min||task.seconds>frameBounds.max)
     throw Error('单个画面至少 4 秒，最多 20 秒。')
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
   verifyGuide(next)
   return withHistory(draft,next)
 }
 const next=await runGuide(task,{previous:draft})
 return withHistory(draft,next)
}
function withHistory(draft,next){
 next.trace=[...draft.trace,...next.trace].slice(-80).map((r,i)=>({...r,seq:i+1}))
 return next
}

export async function confirmRevision(preview,decide,signal,write){
 if(!decide)return preview
 const next=await runGuide(preview.task,{revision:preview,decide,signal,write})
 return withHistory(preview,next)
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
