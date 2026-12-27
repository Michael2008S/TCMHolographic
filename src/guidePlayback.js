import {applyEdition} from './guideEdition.js'
import {guard,notices} from './chatKnowledge.js'
import {simplifiedCommand} from './chineseScript.js'
import {guideTiming} from './guideTask.js'
import {guideConstraints,guideMessage,requestLanguage} from './guideConstraints.js'
import {guideDurationBounds} from './guideDecision.js'
import {runGuide} from './guideRunner.js'
import {verifyGuide} from './guideVerify.js'
import {prepareDelivery} from './guideDelivery.js'
import {composeScript} from './guideScript.js'
import {shotKey} from './shotOptions.js'
import {createQuiz,generateNarration,searchClassics,queryKnowledge,evidenceIds} from './guideTools.js'

const ZH_EDIT_WHOLE=/^(?:整课|整堂课|整个|整段|整份|整套|全部|全篇|全课|从头)(?:的?(?:导[览赏賞]|讲解|讲稿|镜头))?/
const ZH_EDIT_TAIL=/^(?:剩下|剩余|后面|后续|余下|余段|其余)的?(?:导[览赏賞]|讲解|讲稿|镜头|部分)?/
const ZH_EDIT_VERB=/^(?:改为|改成|换成|压缩到|缩短到|调到|调成)/
const ZH_REORDER=/^(?:并|并且|然后|再)?((?:先看|先讲|先显示|先演示).+|从.{1,8}开始看?)$/
const ZH_KEEP_SOURCE=/^(?:并|并且|同时)?(?:保留|保持|别删|不要删)(?:全部)?(?:出处|原文|引文|依据|来源)$/
const EN_REORDER=/^(?:and\s+|then\s+)?((?:start\s+with|begin\s+with|first\s+(?:show|look\s+at)|show\s+.+\s+first)\b.+)$/i
const EN_KEEP_SOURCE=/^(?:and\s+)?(?:keep|preserve|retain)\s+(?:all\s+)?(?:the\s+)?(?:sources?|citations?|references?|quotes?)$/i
const EN_EDIT_FILLER=/\b(?:please|switch|change|make|shorten|compress|translate|turn|the|rest|remaining|whole|entire|full|all|of|from|beginning|start|tour|guide|lesson|script|part|to|into|in|it|and|for|english|traditional|simplified|chinese)\b/gi

function editSummary(edit){
 const parts=[]
 if(edit.whole)parts.push('整课 ')
 if(edit.seconds!=null)parts.push(edit.seconds+' 秒')
 if(edit.lang==='en')parts.push('英文')
 else if(edit.lang==='zh-Hant')parts.push('繁体中文')
 else if(edit.lang==='zh-CN')parts.push('中文')
 return parts.join('').trim()
}
function buildConfirmPrompt(edit){
 const prefix=edit.whole?'整课':''
 const lang=edit.lang==='en'?'英文':edit.lang==='zh-Hant'?'繁体中文':edit.lang==='zh-CN'?'中文':''
 if(edit.seconds!=null&&lang)return `${prefix}改成${edit.seconds}秒${lang}`
 if(edit.seconds!=null)return `${prefix}压缩到${edit.seconds}秒`
 return `${prefix}改成${lang}`
}
function confirmEdit(edit,unsupported,preserved,locale){
 const summary=editSummary(edit)
 const keepText=preserved.includes('sources')?'可保留全部出处并':'可'
 const reorderText=unsupported[0].text
 const language={en:'English','zh-CN':'Simplified Chinese','zh-Hant':'Traditional Chinese'}[edit.lang]
 const prompt='Change the '+(edit.whole?'entire tour':'rest')+(language?' to '+language:'')+
   (edit.seconds!=null?' in '+edit.seconds+' seconds':'')
 return {
   op:'confirm_edit',
   edit,
   unsupported,
   preserved,
   issue:guideMessage(locale,`当前版本按规范镜头顺序播放，暂不支持调整开始顺序（如“${reorderText}”）；但${keepText}按${/^\d/.test(summary)?' ':''}${summary}改稿，请确认是否继续。`,
     'The shot order is fixed. '+prompt+' and keep the sources in their original order?'),
   confirmPrompt:guideMessage(locale,buildConfirmPrompt(edit),prompt)
 }
}
function parseZhEdit(text,locale){
 // Read scope once, after the courtesy prefix, and keep it out of the
 // remaining grammar. A second (possibly conflicting) scope must not win.
 const request=text.replace(/\s+/g,'').replace(/^(?:请|唔该)?(?:帮我)?(?:只)?(?:把|将)?/,'')
   .replace(/(压缩|缩短|调)至/g,'$1到').replace(/(?<!压)缩[至到]/g,'缩短到')
 if(/^(?:只)?(?:这一?镜|当前镜头|本镜|第[一二三四五六1-6]镜).*(?:改成|重讲|翻译|改为|压缩)/.test(request))
   return {issue:guideMessage(locale,'请选择整课或余段，暂不支持单独改一镜。已保留原稿。','Please choose the entire tour or the remaining part. The current tour is unchanged.')}
 const tail=ZH_EDIT_TAIL.test(request)
 let compact=request.replace(tail?ZH_EDIT_TAIL:ZH_EDIT_WHOLE,'')
 if(compact!==request&&(ZH_EDIT_TAIL.test(compact)||ZH_EDIT_WHOLE.test(compact)))
   return {issue:guideMessage(locale,'请选择整课或余段，已保留原稿。','Please choose the entire tour or the remaining part. The current tour is unchanged.')}
 const repeat=/^(?:用|以)(英文|英语|(?:繁体|简体)?中文)(?:再讲|再说|重讲|再播)一(?:次|遍)/.exec(compact)
 if(repeat)compact='改成'+repeat[1]+compact.slice(repeat[0].length).replace(/(?:就)?(?:可以了?|够了?|行了?)$/,'')
 const whole=ZH_EDIT_WHOLE.test(request)||Boolean(repeat&&!tail)
 if(!ZH_EDIT_VERB.test(compact)||!/秒|分钟|英文|英语|中文|繁体|简体/.test(compact))return null
 const timing=guideTiming(compact)
 if(!timing||timing.explicit&&(timing.total<4||timing.total>120))return {issue:guideMessage(locale,'请指定 4 至 120 秒的可用时长。','Choose one duration from 4 to 120 seconds.')}
 if(!/^(?:改为|改成|换成|压缩到|缩短到|调到|调成|英文|英语|中文|繁体|简体)+$/.test(timing.query)){
   return {issue:guideMessage(locale,'请分别调整语言、时长和腕侧。','Please change the language, duration and wrist side separately.')}
 }
 return {
   op:'edit',
   lang:/英/.test(compact)?'en':/繁体/.test(compact)?'zh-Hant':/中文|简体/.test(compact)?'zh-CN':undefined,
   seconds:timing.explicit?timing.total:undefined,
   whole
 }
}
function parseEnEdit(text){
 const clean=text.trim().replace(/(\d+\s*(?:seconds?|secs?|s|minutes?|mins?))\s+long\b/gi,'$1')
 // Making a new tour is distinct from "make the rest shorter".
 if(/^(?:please\s+)?make\s+(?:me\s+)?(?:a|an|another|new)\s+.*\b(?:tour|guide|tutorial)\b/i.test(clean))return null
 if(!/^(?:please\s+)?(?:switch|change|make|shorten|compress|translate|turn|repeat|replay)\b/i.test(clean))return null
 if(!/\b(?:english|traditional\s+chinese|simplified\s+chinese|chinese|seconds?|secs?|minutes?|mins?|\d+\s*s)\b/i.test(clean))return null
 const timing=guideTiming(clean)
 if(!timing||timing.explicit&&(timing.total<4||timing.total>120))return {issue:'Choose one duration from 4 to 120 seconds.'}
 const scopeError={issue:'Please choose the entire tour or the remaining part. The current tour is unchanged.'}
 const rest=/\b(?:rest|remaining|remainder|from here)\b/i.test(timing.query)
 const full=/\b(?:whole|entire|full|all of the) (?:tour|guide|lesson|script|thing)\b|\ball of it\b|\bfrom the (?:beginning|start)\b/i.test(timing.query)
 if(full&&rest||/\b(?:this|current|one|single) (?:shot|part|slide)\b/i.test(timing.query))return scopeError
 const whole=full||(!rest&&/^(?:please )?(?:repeat|replay)\b/i.test(clean))
 const residual=timing.query.replace(/\b(?:(?:whole|entire) thing|remaining (?:shots|steps)|from here|repeat|replay|remainder)\b/gi,'').replace(EN_EDIT_FILLER,'').replace(/[\s,.!?;:-]/g,'')
 if(residual)return {issue:'Please change the language, duration and wrist side separately.'}
 const lang=/\benglish\b/i.test(clean)?'en':/\btraditional\s+chinese\b/i.test(clean)?'zh-Hant':/\b(?:simplified\s+)?chinese\b/i.test(clean)?'zh-CN':undefined
 return {op:'edit',lang,seconds:timing.explicit?timing.total:undefined,whole}
}

export function tourIntent(input){
 if(typeof input!=='string')return
 const rawBlocked=guard(input)
 if(rawBlocked)return {issue:notices[rawBlocked]}
 const raw=input.normalize('NFKC').trim()
 const simple=simplifiedCommand(raw)
 const normBlocked=guard(simple)
 if(normBlocked)return {issue:notices[normBlocked]}
 const limits=guideConstraints(raw,simple,{editing:true})
 if(limits.issue)return limits
 if(limits.readOnly)return {op:'source'}
 const normRaw=limits.query
 const q=normRaw.replace(/[。,，、！？?!；;\s]/g,'')
 const blocked=guard(q)
 if(blocked)return {issue:notices[blocked]}
 const locale=requestLanguage(raw,simple)
 const enClean=normRaw.replace(/[.!?,;:]+$/,'').replace(/\s+/g,' ').trim()
   .replace(/^(?:(?:can|could|would) you )?(?:please,? )?/i,'').replace(/,? please$/i,'')
 const brief=q.replace(/^(?:请问|请|唔该)/,'')

 if(/^(?:等一下|等一等|稍等|停一下|暂停)?(?:我)?(?:没看清楚?|看不清|睇唔清楚?|放大|拉近(?:一点|些|一下)?看?)(?:一下|一点)?(?:手腕|腕后)(?:这里|这儿|呢度|位置)?$/.test(brief))return {op:'focus'}
 if(/^(?:please\s+)?(?:zoom\s+in(?:\s+on\s+(?:the\s+)?wrist)?|(?:take\s+a\s+)?closer\s+look(?:\s+at\s+(?:the\s+)?wrist)?)$/i.test(enClean))return {op:'focus'}

 if(/^(?:how about|what about|switch to|show me) (?:the )?(?:other|opposite) (?:hand|wrist)$/i.test(enClean)||
    /^(?:换到|换成|换|看|看看)?另(?:一)?(?:只|隻)?(?:手|手腕|腕)(?:呢)?$/.test(brief))return {op:'side',other:true}
 const move=/^(?:换到|切换到|转到|转去|换|看)(左|右)(?:手|腕|侧(?!面))?(?:再?从?(背面|手背|正面|掌心|侧面)看?|再?看(背面|手背|正面|掌心|侧面)|(背面|手背|正面|掌心|侧面))?$/.exec(brief)
 if(move){
   const rawView=move[2]||move[3]||move[4]
   const view=rawView==='背面'||rawView==='手背'?'rear':rawView==='正面'||rawView==='掌心'?'front':rawView==='侧面'?'side':undefined
   return {op:'side',side:move[1]==='左'?'L':'R',view}
 }
 const enMove=/^(?:(?:please\s+)?(?:switch|change|turn|go|move)\s+(?:to\s+)?(?:the\s+)?)?(left|right)\s+(?:hand|wrist|side)(?:\s*[,;]\s*|\s+)?(?:(?:from\s+(?:the\s+)?|in\s+)?(back|rear|front|palm|side)(?:\s+view)?)?$/i.exec(enClean)
 if(enMove){
   const rawView=enMove[2]?.toLowerCase()
   const view=rawView==='back'||rawView==='rear'?'rear':rawView==='front'||rawView==='palm'?'front':rawView==='side'?'side':undefined
   return {op:'side',side:enMove[1].toLowerCase()==='left'?'L':'R',view}
 }

 if(/^(?:(?:看|查|显示|打开)(?:原文|出处|引文|引用来源|来源)|(?:这段话|这句话|这句|原文|这段|出处|引文|引用(?:来源)?|来源)(?:出自|在|係)(?:哪[里裏]?|边|什么地方|哪儿)|(?:这段话|这句话|这句|原文|这段)?(?:出自哪里|出处呢|出处|有什么依据|的出处|来源|来源是什么)|引文|引用来源)$/.test(q))return {op:'source'}
 if(/^(?:查看|看|查|显示|打开)?(?:这(?:一)?镜(?:头)?|本镜|这段话|这句话|这段|这句|当前镜头)的?(?:原文|出处|依据|来源|引文)(?:呢|在哪里|在哪儿|是什么)?$/.test(brief)||
    /^(?:这一?镜(?:头)?|这段话|这句(?:话)?|这段|原文)出自哪(?:里|儿)$/.test(brief))return {op:'source'}
 const enSource=enClean.replace(/^(?:can|could|may) I see /i,'show ')
   .replace(/\b(this|the current) shot['’]s (sources?|citations?|evidence|references?)$/i,'$2 for $1 shot')
 if(/^(?:(?:show|tell) me where this(?: quote| line| passage)? is from|where (?:is this(?: quote| line| passage)? from|does (?:this(?: shot| line| passage| quote)?|it) come from)|(?:(?:show(?: me)?|open|display|what is|what's) )?(?:the )?(?:sources?|citations?|evidence|references?)(?: (?:for|of) (?:this|the current) (?:shot|line|passage|slide|quote))?)$/i.test(enSource))return {op:'source'}

 if(/^(?:分享|把刚才的内容发给朋友|发送给朋友|分享给朋友|生成分享链接|生成二维码|二维码)$/.test(q))return {op:'share'}
 if(/^(?:please\s+)?(?:share(?:\s+this\s+(?:tour|guide))?|send\s+(?:this\s+)?to\s+a\s+friend|show\s+(?:the\s+)?qr(?:\s+code)?)$/i.test(enClean))return {op:'share'}

 if(/^(?:撤销|撤回|(?:恢复|復原|还原)上一版)$/.test(q))return {op:'undo'}
 if(/^(?:undo|go\s+back\s+to\s+(?:the\s+)?previous\s+version)$/i.test(enClean))return {op:'undo'}

 // Compound partial-feasible edit check (Chinese)
 const zhClauses=normRaw.split(/[，,；;。！？?!]+/).map(s=>s.replace(/\s+/g,'')).filter(Boolean)
 if(zhClauses.length>=2){
   const unsupported=[],preserved=[],editParts=[]
   for(const cl of zhClauses){
     const re=ZH_REORDER.exec(cl)
     if(re)unsupported.push({kind:'reorder',text:re[1]})
     else if(ZH_KEEP_SOURCE.test(cl)){if(!preserved.includes('sources'))preserved.push('sources')}
     else editParts.push(cl)
   }
   if((unsupported.length||preserved.length)&&editParts.length){
     const edit=parseZhEdit(editParts.join(''),locale)
     if(edit?.issue)return edit
     if(edit?.op==='edit')return unsupported.length?confirmEdit(edit,unsupported,preserved,locale):edit
   }
 }
 // Compound partial-feasible edit check (English)
 const enClauses=enClean.split(/\s*[,;]\s*|\s+and\s+(?=(?:start|begin|first|show|keep|preserve|retain)\b)/i).map(s=>s.trim()).filter(Boolean)
 if(enClauses.length>=2){
   const unsupported=[],preserved=[],editParts=[]
   for(const cl of enClauses){
     const re=EN_REORDER.exec(cl)
     if(re)unsupported.push({kind:'reorder',text:re[1].trim()})
     else if(EN_KEEP_SOURCE.test(cl)){if(!preserved.includes('sources'))preserved.push('sources')}
     else editParts.push(cl)
   }
   if((unsupported.length||preserved.length)&&editParts.length){
     const edit=parseEnEdit(editParts.join(' '))
     if(edit?.issue)return edit
     if(edit?.op==='edit')return unsupported.length?confirmEdit(edit,unsupported,preserved,locale):edit
   }
 }

 const zhEdit=parseZhEdit(q,locale)
 if(zhEdit)return zhEdit
 const enEdit=parseEnEdit(enClean)
 if(enEdit)return enEdit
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
 if(edit.other){
   if(draft.task.topic!=='wrist'||!['L','R'].includes(draft.task.side))throw revisionError('no_wrist','请先选择手腕。')
   edit={...edit,side:draft.task.side==='R'?'L':'R'}
 }
 if(edit.whole)from=0
 const started=performance.now()
 const baseSeconds=edit.seconds!=null?edit.seconds:draft.task.seconds
 const task={
   ...draft.task,
   lang:edit.lang||draft.task.lang,
   seconds:baseSeconds,
   ...(draft.task.topic==='wrist'?{side:edit.side||draft.task.side}:{}),
   ...(draft.task.topic==='wrist'&&edit.view?{wristView:edit.view}:{})
 }
 if(edit.side&&!edit.seconds&&!edit.lang&&draft.task.topic==='wrist'){
   const shots=draft.rows.map(r=>{
     const step={...r.step,side:task.side}
     return {...r,step,key:shotKey(step)}
   })
   const next={...draft,task,rows:generateNarration(task,shots,draft.sources,draft.relations),trace:[]}
   if(next.script)next.rows=composeScript(next,next.script)
   if(next.edition)next.rows=applyEdition(next,next.edition)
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
