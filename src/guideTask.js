import {guard,notices} from './chatKnowledge.js'
import {simplifiedCommand} from './chineseScript.js'
import {lessonTiming} from './lessonDuration.js'
import {localLesson} from './localLesson.js'
import {creatorChoice} from './creatorClip.js'
import {digitRows} from './verseDigits.js'

export const themes={wrist:'腕后两线',digits:'两个大指',breath:'膈肌运动',frame:'当前画面'}
const defaultSeconds=topic=>topic==='frame'?8:topic==='digits'||topic==='breath'?30:60
export function chooseTheme(task,topic){
 return {...task,topic,seconds:task.explicit?task.seconds:defaultSeconds(topic)}
}
export function guideRequest(raw){
 const q=simplifiedCommand(raw)
 return /制作.*导览|生成.*导览|肺经.*(?:两条线|大指.*次指|次指.*大指)|手大指.*足大指|足大指.*手大指|(?:小学生|儿童).*呼吸|当前.*画面.*(?:分享|科普)|(?:精确|准确|标出).*中焦/.test(q)
}
export function parseTask(input,{lang='zh-CN',hash,side}={}){
 const rawBlocked=guard(input)
 if(rawBlocked)return {blocked:rawBlocked,issue:notices[rawBlocked]}
 const q=simplifiedCommand(input.normalize('NFKC').trim())
 const blocked=guard(q)
 if(blocked)return {blocked,issue:notices[blocked]}
 const timing=lessonTiming(q)
 if(!timing)return {issue:'请指定一个可用时长，例如 30 秒或一分钟。'}
 const topic=/中焦/.test(q)?'middle':/足大指|两个大指/.test(q)?'digits':
  /当前.*画面|当前帧/.test(q)?'frame':/呼吸|膈肌/.test(q)?'breath':
  /腕后|肺经|手太阴|次指/.test(q)?'wrist':null
 if(/左(?:侧|腕|手)|右(?:侧|腕|手)/.test(q)){
   if(/左/.test(q)&&/右/.test(q))return {issue:'请先选择一侧手腕。'}
   side=q.includes('左')?'L':'R'
 }
 return {topic,lang:/英语|英文/.test(q)?'en':/繁体/.test(q)?'zh-Hant':/简体/.test(q)?'zh-CN':lang,
   side,hash,audience:/小学生|儿童|小朋友/.test(q)?'child':'visitor',
   explicit:timing.explicit,seconds:timing.explicit?timing.total:defaultSeconds(topic)}
}
export function preflightTask(t){
 if(t.issue)return t
 if(!t.topic)return {choose:'topic'}
 if(t.topic==='middle')return {textOnly:digitRows(t.lang,6).find(v=>v.id==='lu-text')}
 if(t.topic==='wrist'&&!t.side)return {choose:'side'}
 if(t.topic==='digits'&&t.seconds>40)return {issue:'文字对读每句最多 20 秒，请选择 20 至 40 秒。',suggest:30}
 if(t.topic==='frame'){
   if(t.seconds>20)return {issue:'单个画面最多 20 秒。',suggest:8}
   const choice=t.hash&&creatorChoice(t.hash,t.lang)
   if(!choice)return {missingScene:true,issue:'当前没有可用镜头。请先在图谱中选定部位或定格，再从“问问 AI”打开制作导览。'}
   return {steps:[{...choice.clip,seconds:t.seconds}],notice:choice.notice}
 }
}
export function resolveTask(t){
 const check=preflightTask(t)
 if(check)return check
 const subject=(t.topic==='wrist'?(t.side==='L'?'左':'右'):'')+themes[t.topic]
 const lesson=localLesson('用'+t.seconds+'秒讲解'+subject,{},t.lang)
 return lesson.steps.length?lesson:{issue:lesson.clarification?.text||'没有匹配的讲解内容，请调整时长或主题。'}
}
