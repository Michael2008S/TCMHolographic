import {applyEdition} from './guideEdition.js'
import {shotKey,checkedPlan} from './shotOptions.js'
import {citationFor} from './lessonSources.js'
import {guideDurationBounds} from './guideDecision.js'
import {composeScript} from './guideScript.js'
import {evidenceIds,searchClassics,queryKnowledge,generateNarration,createQuiz} from './guideTools.js'

const VERIFIED_STATUS='时长、镜头与来源已匹配 · 内容待专业复核'
const TOPICS=['wrist','digits','breath','frame']
const LANGS=['zh-CN','zh-Hant','en']
const AUDIENCES=['visitor','child']
const SOURCE_FIELDS=['id','quote','url','ref','plain','lang','edition','revision']
const RELATION_FIELDS=['id','from','to','relation','source','review','context']

function same(a,b){
 if(Object.is(a,b))return true
 if(a==null||b==null||typeof a!=='object'||typeof b!=='object')return false
 if(Array.isArray(a)!==Array.isArray(b))return false
 if(Array.isArray(a))return a.length===b.length&&a.every((v,i)=>same(v,b[i]))
 const ka=Object.keys(a).filter(k=>a[k]!==undefined).sort()
 const kb=Object.keys(b).filter(k=>b[k]!==undefined).sort()
 return ka.length===kb.length&&ka.every((k,i)=>k===kb[i]&&same(a[k],b[k]))
}

function catalogMatches(actual,expected,fields){
 if(!Array.isArray(actual)||actual.length!==expected.length)return false
 const byId=new Map()
 for(const item of actual){
   if(!item||typeof item!=='object'||!item.id||byId.has(item.id))return false
   byId.set(item.id,item)
 }
 return expected.every(exp=>{
   const got=byId.get(exp.id)
   return got&&fields.every(f=>same(got[f],exp[f]))
 })
}

function validCues(cues){
 if(!Array.isArray(cues)||!cues.length)return false
 return cues.every((c,i)=>
   Array.isArray(c)&&c.length===2&&
   typeof c[0]==='number'&&Number.isFinite(c[0])&&c[0]>=0&&c[0]<1&&
   (i?c[0]>cues[i-1][0]:c[0]===0)&&
   typeof c[1]==='string'&&c[1].length>0
 )
}

function citationMatchesShot(topic,r){
 if(topic==='frame'||topic==='breath')return !r.citation
 if(topic==='digits')return r.key==='reading:'+r.citation&&['t1d0','t1d2'].includes(r.citation)
 if(topic==='wrist'){
   if(/^point:LU1[01]:[LR]$/.test(r.key))return r.citation==='w0'
   if(/^fork:LU\.hands:[LR]$/.test(r.key))return r.citation==='w1'
   if(/^(?:route:LU|belongs:G83|route:LI):[LR]$/.test(r.key))return !r.citation
 }
 return false
}

// A structural check never upgrades the editorial or professional review.
export function inspectGuide(draft){
 const issues=[]
 const add=(code,shot,message)=>issues.push({code,shot,message})
 if(!draft||typeof draft!=='object'){
   add('INVALID_TASK',null,'导览数据无效')
   return {ok:false,issues,status:null}
 }
 if(draft.shareable===false||(draft.outcome&&draft.outcome!=='complete')){
   const outcome=draft.outcome||'incomplete'
   add('INCOMPLETE_EVIDENCE',null,'未完成完整证据核验（'+outcome+'），不可交付或分享')
   return {ok:false,issues,status:null}
 }
 const {task,rows,sources,relations,quiz,script}=draft
 const validTask=task&&typeof task==='object'&&
   TOPICS.includes(task.topic)&&
   LANGS.includes(task.lang)&&
   AUDIENCES.includes(task.audience)&&
   (task.wristView===undefined||task.topic==='wrist'&&['front','rear','side'].includes(task.wristView))&&
   (task.topic!=='wrist'||task.side==='L'||task.side==='R')
 if(!validTask)add('INVALID_TASK',null,'任务参数无效')
 if(!Number.isInteger(task?.seconds))add('INVALID_DURATION',null,'导览总时长需为整数')
 if(!Array.isArray(rows)||!rows.length||rows.length>6){
   add('INVALID_SHOT_COUNT',null,'镜头数不符合 1–6 镜限制')
   return {ok:false,issues,status:null}
 }
 const total=rows.reduce((n,r)=>n+(typeof r?.seconds==='number'?r.seconds:NaN),0)
 if(validTask&&Number.isInteger(task.seconds)){
   const bounds=guideDurationBounds(task.topic,rows.length)
   if(total!==task.seconds||!bounds||task.seconds<bounds.min||task.seconds>bounds.max)
     add('INVALID_DURATION',null,'时长不符')
 }
 if(!validTask)return {ok:false,issues,status:null}

 const trustedSources=searchClassics(task)
 const trustedRelations=task.topic==='wrist'?queryKnowledge():[]
 if(!catalogMatches(sources,trustedSources,SOURCE_FIELDS))
   add('TAMPERED_SOURCE',null,'来源目录与可信目录不匹配')
 if(!catalogMatches(relations,trustedRelations,RELATION_FIELDS))
   add('TAMPERED_RELATION',null,'关系目录与可信目录不匹配')

 for(const id of evidenceIds[task.topic]||[]){
   if(!rows.some(r=>r?.citation===id))add('TAMPERED_CITATION',null,'缺少依据 '+id)
 }

 const ids=new Set()
 const shotOk=rows.map(()=>true)
 for(const [index,r] of rows.entries()){
   const shot=index+1
   const fail=(code,text)=>add(code,shot,'第 '+shot+' 镜 · '+text)
   if(!r||typeof r!=='object'||!r.step||typeof r.step!=='object'){
     fail('INVALID_SHOT','无效镜头')
     shotOk[index]=false
     continue
   }
   if(!r.uid||typeof r.uid!=='string'||ids.has(r.uid))fail('DUPLICATE_UID','镜号重复')
   else ids.add(r.uid)
   if(!validCues(r.cues))fail('TAMPERED_SCRIPT','缺少有效讲稿')
   let computedKey
   try{computedKey=shotKey(r.step)}catch{computedKey=null}
   if(!computedKey||computedKey!==r.key){
     fail('INVALID_SHOT','画面或时长发生变化')
     shotOk[index]=false
   }
   if(r.seconds!==r.step.seconds||!Number.isInteger(r.seconds)||r.seconds<4||r.seconds>20)
     fail('INVALID_DURATION','单镜时长需为 4 至 20 秒整数')
   if(task.topic==='wrist'){
     if(r.step.side!==task.side)fail('INVALID_SHOT','腕侧不符')
     if(!/^(?:route:LU|point:LU1[01]|fork:LU\.hands|belongs:G83|route:LI):[LR]$/.test(r.key||'')){
       fail('INVALID_SHOT','无效镜头')
       shotOk[index]=false
     }
   }
   if(r.step.kind==='reading'){
     if(task.topic!=='digits'||r.key!=='reading:'+r.citation||!['t1d0','t1d2'].includes(r.citation)){
       fail('TAMPERED_CITATION','对读编号无效')
       shotOk[index]=false
     }
   }else{
     if(task.topic==='digits'){
       fail('INVALID_SHOT','无效镜头')
       shotOk[index]=false
     }else if(shotOk[index]){
       try{
         const {view,axis,seconds}=r.step
         const [actual]=checkedPlan([r.key],[{index:0,seconds,view,axis}])
         if(view&&view!==actual.view||axis&&axis!==actual.axis){
           fail('INVALID_SHOT','不支持的机位')
           shotOk[index]=false
         }
       }catch{
         fail('INVALID_SHOT','无效镜头')
         shotOk[index]=false
       }
     }
     if(!Array.isArray(r.proof)||!r.proof.length)fail('TAMPERED_PROOF','缺少图示来源')
   }
   if(!citationMatchesShot(task.topic,r)){
     if(task.topic==='wrist'&&!/^(?:route:LU|point:LU1[01]|fork:LU\.hands|belongs:G83|route:LI):[LR]$/.test(r.key||'')){
       // Already recorded INVALID_SHOT above
     }else{
       fail('TAMPERED_CITATION','引文与镜头不符')
     }
   }else if(r.citation){
     const src=trustedSources.find(s=>s.id===r.citation)
     const c=r.citationData
     if(!src||!c||src.quote!==c.quote||src.id!==c.id||src.revision!==c.revision||src.url!==c.url||
       citationFor(r,'zh-CN').relation.startsWith('作者联想'))
       fail('TAMPERED_CITATION','引文与镜头不符')
   }
 }

 let expectedRows=null
 if(shotOk.every(Boolean)&&rows.every(r=>Number.isInteger(r.seconds)&&r.seconds>=4&&r.seconds<=20)){
   try{
     const baseRows=generateNarration(task,rows,trustedSources,trustedRelations)
     if(draft.edition!==undefined){
       try{
         expectedRows=applyEdition({task,rows:baseRows,sources:trustedSources,relations:trustedRelations,script},draft.edition)
       }catch{
         add('TAMPERED_SCRIPT',null,'编者选句与镜头依据不匹配')
       }
     }else if(script){
       try{
         expectedRows=composeScript({task,rows:baseRows,sources:trustedSources,relations:trustedRelations},script)
       }catch{
         add('TAMPERED_SCRIPT',null,'动态讲稿与镜头依据不匹配')
       }
     }else{
       if(rows.some(r=>r.basis))add('TAMPERED_SCRIPT',null,'缺少动态讲稿编号')
       expectedRows=baseRows
     }
   }catch{
     add('INVALID_SHOT',null,'无法重建规范讲稿')
   }
 }

 if(expectedRows){
   for(const [index,r] of rows.entries()){
     const shot=index+1
     const exp=expectedRows[index]
     const fail=(code,text)=>add(code,shot,'第 '+shot+' 镜 · '+text)
     if(r.title!==exp.title)fail('TAMPERED_TITLE','镜标题与规范不符')
     if(r.warning!==exp.warning)fail('TAMPERED_WARNING','提示说明与规范不符')
     if(r.origin!==exp.origin||r.basis!==exp.basis||!same(r.cues,exp.cues))
       fail('TAMPERED_SCRIPT','动态讲稿与镜头依据不匹配')
     if(!same(r.proof,exp.proof))fail('TAMPERED_PROOF','图示来源与规范不符')
     if(!same(r.citationData??null,exp.citationData??null))fail('TAMPERED_CITATION','引文与镜头不符')
     if(!same(r.cueEvidence,exp.cueEvidence))fail('TAMPERED_CUE_EVIDENCE','逐句依据与规范不匹配')
   }
 }

 if(task.topic==='frame'){
   if(quiz!=null)add('INVALID_QUIZ',null,'单帧导览不应包含测验')
 }else if(quiz==null){
   add('MISSING_QUIZ',null,'缺少测验')
 }else if(typeof quiz!=='object'||!ids.has(quiz.target)||!Array.isArray(quiz.choices)||
   !Number.isInteger(quiz.answer)||!quiz.choices[quiz.answer]){
   add('INVALID_QUIZ',null,'测验缺少答案或回看目标')
 }else if(expectedRows){
   const candidates=task.topic==='wrist'
     ?(expectedRows.some(r=>r.key.startsWith('point:LU10:'))?['contrast','overview']:['contrast'])
       .map(focus=>createQuiz(task,expectedRows,focus))
     :[createQuiz(task,expectedRows)]
   if(!candidates.some(c=>same(quiz,c)))add('INVALID_QUIZ',null,'测验内容与来源不匹配')
 }

 if(issues.length)return {ok:false,issues,status:null}
 return {ok:true,issues:[],status:VERIFIED_STATUS}
}

export function verifyGuide(draft){
 const res=inspectGuide(draft)
 if(!res.ok)throw Object.assign(Error(res.issues.map(x=>x.message).join(' / ')),{code:res.issues[0].code,issues:res.issues})
 return res.status
}
