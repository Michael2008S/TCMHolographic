// A presentation-only projection of actual tool results. Never include the
// user's prompt, model payload, current scene hash or arbitrary stack traces.
import {sanitizeAuditText} from './agentAudit.js'
import {traditionalText} from './chineseScript.js'
const names={
 search_classics:['检索古籍','Classical passages'],
 query_knowledge:['查知识关系','Knowledge links'],
 find_scene:['匹配三维镜头','3D scene search'],
 find_readings:['匹配对读段落','Compare readings'],
 agent_step:['模型选择','Model decision'],
 create_storyboard:['编排分镜','Storyboard'],
 generate_narration:['选取讲稿','Select captions'],
 create_quiz:['生成互动题','Quiz'],
 write_script:['按依据组稿','Compose from sources'],
 verify_evidence:['核对来源与时长','Verify sources and timing'],
 revise_plan:['调整方案','Revise plan'],
 check_evidence:['检查资料缺口','Check missing evidence'],
 recheck_edition:['复核版本','Review edition'],
 narrow_scope:['缩小范围','Narrow scope'],
 switch_topic:['建议切换主题','Suggest another topic'],
 stop_safe:['停止交付','Stop delivery'],
 fallback:['切换本机规则','Use local rules'],
 control_3d:['调整画面','Adjust scene'],
 export_guide:['回读导览','Read back tour']
}
export function guideStep(event,lang){
 if(!event||!Object.hasOwn(names,event.tool))return null
 const {tool,state,ms}=event
 const [zh,en]=names[tool]
 const name=lang==='en'?en:lang==='zh-Hant'?traditionalText(zh):zh
 const detail=state==='error' ? (lang==='en'?'Step failed':lang==='zh-Hant'?'本步未完成':'本步未完成')
   :sanitizeAuditText(event.detail).slice(0,600)
 return {name,tool,state,detail,ms:Number.isFinite(ms)?Math.max(0,Math.round(ms)):0}
}
export function guideActivity(draft,lang){
 if(!draft?.task||!Array.isArray(draft.trace))return null
 const {topic,audience,seconds,side,wristView}=draft.task
 const events=draft.trace.map(e=>guideStep(e,lang)).filter(Boolean)
 return {topic,audience,seconds,side,wristView,language:draft.task.lang,
   mode:draft.mode,shots:draft.rows.length,events,
   sources:(draft.sources||[]).map(s=>({id:s.id,ref:s.ref,revision:s.revision})),
   timings:draft.rows.map(r=>r.seconds),verified:events.at(-1)?.tool==='verify_evidence'&&events.at(-1).state==='ok'}
}
