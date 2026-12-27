import {guard,notices} from './chatKnowledge.js'
import {guideConstraints,guideMessage,requestLanguage} from './guideConstraints.js'
import {simplifiedCommand} from './chineseScript.js'
import {guideRanges,guideDurationBounds} from './guideDecision.js'
import {localLesson} from './localLesson.js'
import {creatorChoice} from './creatorClip.js'
import {digitRows} from './verseDigits.js'

export const themes={wrist:'腕后两线',digits:'两个大指',breath:'膈肌运动',frame:'当前画面'}
// Preselected public frames, with the very same source and camera validation
// as a manually captured scene. No model coordinates or new tool arguments.
export const exhibitFrames=Object.freeze({
 spleenL:{subject:'左侧足太阴脾经图示卡',hash:'#scene/1/route/SP/-/L'},
 spleenR:{subject:'右侧足太阴脾经图示卡',hash:'#scene/1/route/SP/-/R'},
 mitral:{subject:'二尖瓣射血定格卡',hash:'#scene/1/study/cardiac/L/4/0~hold.eject'}
})
const defaultSeconds=topic=>guideRanges[topic]?.default??60
export function chooseTheme(task,topic){
 const {alternatives,...base}=task
 return {...base,topic,seconds:task.explicit?task.seconds:defaultSeconds(topic)}
}
const zhDigits='零一二三四五六七八九'
function zhNumber(text){
 if(/^\d{1,3}$/.test(text))return Number(text)
 if(text==='两')return 2
 if(text==='〇')return 0
 if(text?.length===1&&zhDigits.includes(text))return zhDigits.indexOf(text)
 const hundred=/^一百(?:零([一二三四五六七八九])|([一二三四五六七八]?)十([一二三四五六七八九])?)?$/.exec(text)
 if(hundred)return 100+10*(hundred[2]?zhDigits.indexOf(hundred[2]):hundred[1]||!text.includes('十')?0:1)+zhDigits.indexOf(hundred[1]||hundred[3]||'零')
 const tens=/^([一二三四五六七八九]?)十([一二三四五六七八九]?)$/.exec(text)
 if(tens)return (tens[1]?zhDigits.indexOf(tens[1]):1)*10+zhDigits.indexOf(tens[2]||'零')
}
function zhSeconds(words){
 if(typeof words!=='string'||words.length>40)return
 const text=words.normalize('NFKC').replaceAll('鐘','钟').replaceAll('兩','两').replace(/\s+/g,'')
 if(text==='半分钟')return 30
 const m=/^([0123零〇一二两三])分(?:钟)?(?:(半)钟?|([零〇一二两三四五六七八九十\d]{1,3})秒钟?)$/.exec(text)
 let n
 if(m){
   const s=m[2]?30:zhNumber(m[3].replace(/^[零〇](?=[一二三四五六七八九]$)/,''))
   if(!Number.isInteger(s)||s>=60||/^\d{3}$/.test(m[3]))return
   n=zhNumber(m[1])*60+s
 }else if(/^[0123零〇一二两三]分钟$/.test(text))n=zhNumber(text[0])*60
 else if(/秒钟?$/.test(text))n=zhNumber(text.replace(/秒钟?$/,''))
 if(Number.isInteger(n)&&n>=4&&n<=180)return n
}
const zhSpan=/半\s*分钟|[零〇一二两三四五六七八九十百\d]+\s*(?:分钟?\s*(?:半钟?|[零〇一二两三四五六七八九十\d]+\s*秒钟?)|分钟|秒钟?)/g
const badPrefix=/(?:\d\.|\s\.|^\.|[+\-−–]\s*)$/
function chineseTiming(input){
 const spans=[...input.matchAll(zhSpan)]
 if(!spans.length)return {query:input,total:60,explicit:false}
 if(spans.length!==1)return
 const {index,0:duration}=spans[0]
 const total=zhSeconds(duration)
 const prefix=input.slice(0,index)
 if(!total||badPrefix.test(prefix))return
 const query=prefix.replace(/(?:用|花上?|拿出)\s*$/,'')+input.slice(index+duration.length)
 return {query,total,explicit:true}
}
const enUnits={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19}
const enTens={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90}
function enNumber(raw){
 const s=raw.trim().toLowerCase().replace(/-/g,' ')
 if(/^\d{1,4}$/.test(s))return Number(s)
 const parts=s.split(/\s+/).filter(w=>w!=='and')
 let total=0,cur=0
 for(const w of parts){
   if(Object.hasOwn(enUnits,w))cur+=enUnits[w]
   else if(Object.hasOwn(enTens,w))cur+=enTens[w]
   else if(w==='hundred'){if(!cur)return;total+=cur*100;cur=0}
   else return
 }
 return parts.length?total+cur:undefined
}
const enWord='(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[\\s-]+(?:hundred(?:[\\s-]+and)?|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|one|two|three|four|five|six|seven|eight|nine)){0,3}'
const enSpan=new RegExp(
 `\\b(?:(half\\s+a\\s+minute|half[\\s-]+minute)`+
 `|(?:(\\d{1,4})[\\s-]*|(${enWord})[\\s-]+)(?:minutes?|mins?)(?:(?:[\\s-]+and)?[\\s-]+(?:(\\d{1,4})[\\s-]*(?:seconds?|secs?|s)|(${enWord})[\\s-]+(?:seconds?|secs?)))?`+
 `|(\\d{1,2})m\\s*(\\d{1,3})s`+
 `|(\\d{1,4})[\\s-]*(?:seconds?|secs?|s)`+
 `|(${enWord})[\\s-]+(?:seconds?|secs?))\\b`,
 'gi'
)
function englishTiming(input){
 const spans=[...input.matchAll(enSpan)]
 if(!spans.length)return {query:input,total:60,explicit:false}
 if(spans.length!==1)return
 const m=spans[0]
 const prefix=input.slice(0,m.index)
 if(badPrefix.test(prefix))return
 let total
 if(m[1])total=30
 else if(m[2]||m[3]){
   const mins=enNumber(m[2]||m[3])
   const secRaw=m[4]||m[5]
   const secs=secRaw?enNumber(secRaw):0
   if(!Number.isInteger(mins)||!Number.isInteger(secs)||secs>=60)return
   total=mins*60+secs
 }else if(m[6]){
   const mins=Number(m[6]),secs=Number(m[7])
   if(secs>=60)return
   total=mins*60+secs
 }else{
   total=enNumber(m[8]||m[9])
 }
 if(!Number.isInteger(total)||total<4||total>180)return
 const query=prefix+input.slice(m.index+m[0].length)
 return {query,total,explicit:true}
}
export function guideTiming(input){
 if(typeof input!=='string')return
 const text=input.normalize('NFKC').replaceAll('鐘','钟').replaceAll('兩','两')
 const zh=chineseTiming(text)
 if(!zh)return
 const en=englishTiming(text)
 if(!en||zh.explicit&&en.explicit)return
 return zh.explicit?zh:en
}
export function guideRequest(raw){
 if(typeof raw!=='string')return false
 const q=simplifiedCommand(raw.normalize('NFKC').trim())
 if(/(?:左腕|右腕|手腕|腕部)\s*导[赏賞览]/.test(q))return true
 if(/秒|分钟|[游遊]客|儿童|小学生/.test(q)&&/(?:介绍|解释|讲解).*(?:肺经|手太阴).*两(?:根|个|只|隻)手指/.test(q))return true
 return /(?:[制製]作|生成|做|给.{0,20}做|给我).*(?:导[览赏賞])|(?:英语|英文|繁体|简体|中文|[游遊]客|文化)(?:导[览赏賞])|肺经.*(?:两条线|两线|点解分两条线|大指.*次指|次指.*大指)|手大指.*足大指|足大指.*手大指|(?:小学生|儿童|小朋友|[游遊]客|观众|外宾).*(?:呼吸|膈肌|腕后.*两(?:条)?线|肺经.*两(?:条)?线)|(?:分享|导出)当前(?:三维)?画面|当前.*(?:三维)?画面.*(?:分享|科普|导[览赏賞])|(?:精确|准确|标出).*中焦/.test(q)||
  /\bshare\s+(?:the\s+)?(?:current|this)\s+(?:3d\s+)?(?:view|frame|scene)\b/i.test(q)||
  /\b(?:make|create|build|prepare|generate|give\s+me)\b.*\b(?:tour|guide|tutorial)\b/i.test(q)||
  /\b(?:english|chinese|cultural|tcm|museum)\s+(?:tour|guide)\b/i.test(q)
}
export function parseTask(input,{lang='zh-CN',hash,side}={}){
 const rawBlocked=guard(input)
 if(rawBlocked)return {blocked:rawBlocked,issue:notices[rawBlocked]}
 const raw=input.normalize('NFKC').trim()
 const simple=simplifiedCommand(raw)
 const blocked=guard(simple)
 if(blocked)return {blocked,issue:notices[blocked]}
 const limits=guideConstraints(raw,simple)
 if(limits.issue)return limits
 const q=limits.query
 const timing=guideTiming(q)
 if(!timing)return {issue:invalidDuration(requestLanguage(raw,simple,lang))}
 const spleen=/脾经(?:图示|画面)?卡|\bspleen (?:channel|meridian) (?:scene )?card\b/i.test(q)
 const heart=/二尖瓣射血(?:定格|画面)?卡|\bmitral valve ejection (?:scene )?card\b/i.test(q)
 const topic=/中焦|\b(?:middle\s+jiao|zhong\s*jiao|middle\s+burner)\b/i.test(q)?'middle':
  /足大指|两个大指|\b(?:big\s+toe.*thumb|thumb.*big\s+toe|hand.*foot.*da\s*zhi|two\s+da\s*zhi)\b/i.test(q)?'digits':
  spleen||heart?'frame':
  /当前.*画面|当前帧|\b(?:current|this)\s+(?:3d\s+)?(?:view|frame|scene)\b/i.test(q)?'frame':
  /呼吸|膈肌|\b(?:breath(?:ing|e)?|diaphragm)\b/i.test(q)?'breath':
  /腕后|肺经|手太阴|次指|[左右手]腕\s*导[赏賞览]|\b(?:lung\s+(?:channel|meridian)|hand\s+taiyin|both\s+wrists?|wrist.*(?:two\s+(?:lines|paths)|branch(?:es)?)|(?:two\s+(?:lines|paths)|branches).*wrist)\b/i.test(q)?'wrist':null
 // The current catalogue cannot splice two themes into a single tour.
 // Preserve audience, time and side while asking which one to create first.
 const alternatives=topic==='breath'&&/腕后|腕部|[左右手]腕|肺经|手太阴|\b(?:wrists?|lung (?:channel|meridian))\b/i.test(q)
   ?['breath','wrist']:topic==='digits'&&/膈肌|呼吸|\b(?:diaphragm|breath(?:ing|e)?)\b/i.test(q)
     ?['digits','breath']:undefined
 let resolvedSide=side==='L'||side==='R'?side:undefined
 let dualSide=false
 const dual=/左右(?:两[只隻]?手|双?腕|两腕|对照)?|两[只隻]手|双手|两侧手腕|\bboth\s+(?:wrists?|hands?|sides?)\b|\bleft\s+and\s+right\b/i.test(q)
 const explicitLeft=/左(?:侧|腕|手)|左边|\bleft(?:\s+(?:wrist|hand|side|arm))?\b/i.test(q)
 const explicitRight=/右(?:侧|腕|手)|右边|\bright(?!\s+now\b)(?:\s+(?:wrist|hand|side|arm))?\b/i.test(q)
 if(dual||explicitLeft&&explicitRight){
   resolvedSide=undefined
   dualSide=true
 }else if(explicitLeft)resolvedSide='L'
 else if(explicitRight)resolvedSide='R'
 let exhibit
 if(topic==='frame'&&(spleen||heart)){
   const locale=requestLanguage(raw,simple,lang)
   if(spleen&&heart)return {issue:guideMessage(locale,'一张卡片只能包含一个画面，请选择一项。','Choose a single scene for this card.')}
   if(spleen&&(!resolvedSide||dualSide))return {issue:guideMessage(locale,'请指定左侧或右侧脾经图示卡。','Choose the left or right Spleen channel card.')}
   exhibit=spleen?'spleen'+resolvedSide:'mitral'
   hash=exhibitFrames[exhibit].hash
 }
 const fallbackLang=['zh-CN','zh-Hant','en'].includes(lang)?lang:'zh-CN'
 const hasTraditional=simple!==raw||/[賞遊製粵癒隻]/.test(raw)
 const englishOnly=/[a-z]/i.test(raw)&&!/[\u3400-\u9fff\uf900-\ufaff]/.test(raw)
 const resolvedLang=limits.lang==='zh'?(hasTraditional?'zh-Hant':'zh-CN'):
  limits.lang|| (hasTraditional?'zh-Hant':
  englishOnly?'en':
  fallbackLang)
 const wristView=/背面|手背|\b(?:rear|back)\s+view\b/i.test(q)?'rear':
   /正面|掌心|\b(?:front|palm)\s+view\b/i.test(q)?'front':
   /侧面|\bside\s+view\b/i.test(q)?'side':undefined
 const audience=/小学生|儿童|小朋友|\b(?:kids?|child(?:ren)?|elementary|primary\s+school)\b/i.test(q)?'child':'visitor'
 return {topic:alternatives?null:topic,...(alternatives?{alternatives}:{}),lang:resolvedLang,...(exhibit?{exhibit}:{}),side:resolvedSide,...(dualSide?{dualSide:true}:{}),hash,audience,
   ...(topic==='wrist'&&wristView?{wristView}:{}),
   explicit:timing.explicit,seconds:timing.explicit?timing.total:defaultSeconds(topic)}
}
const invalidDuration=locale=>guideMessage(locale,'请指定一个可用时长，例如 30 秒或一分钟。','Choose one valid duration, such as 30 seconds or one minute.')
export function preflightTask(t,locale='zh-CN'){
 if(t.issue)return t
 if(!t.topic||t.alternatives)return {choose:'topic'}
 if(t.topic==='middle')return {textOnly:digitRows(t.lang,6).find(v=>v.id==='lu-text')}
 if(t.topic==='wrist'&&!t.side)return {choose:'side',...(t.dualSide?{reason:'dual'}:{})}
 const bounds=guideDurationBounds(t.topic)
 if(!bounds||!Number.isInteger(t.seconds))return {issue:invalidDuration(locale)}
 const issue=(cn,suggest)=>({
   issue:guideMessage(locale,cn,'Choose '+bounds.min+' to '+bounds.max+' seconds for this '+({digits:'passage comparison',frame:'scene',breath:'breathing tour',wrist:'wrist tour'})[t.topic]+'.'),
   suggest
 })
 if(t.topic==='digits'){
   if(t.seconds<bounds.min)return issue('文字对读每句至少 4 秒，总长请选择 20 至 40 秒。',20)
   if(t.seconds>bounds.max)return issue('文字对读每句最多 20 秒，请选择 20 至 40 秒。',30)
 }else if(t.topic==='frame'){
   if(t.seconds<bounds.min)return issue('单个画面至少 4 秒，最多 20 秒。',8)
   if(t.seconds>bounds.max)return issue('单个画面最多 20 秒。',8)
   const choice=t.hash&&creatorChoice(t.hash,t.lang)
   if(!choice)return {missingScene:true,issue:guideMessage(locale,'当前没有可用镜头。请先在图谱中选定部位或定格，再从“问问 AI”打开制作导览。','Select a body part or freeze a frame in the atlas, then create a tour.')}
   return {steps:[{...choice.clip,seconds:t.seconds}],notice:choice.notice}
 }else{
   if(t.seconds<bounds.min)return issue(themes[t.topic]+'导览需要 20 至 120 秒，请调整时长。',20)
   if(t.seconds>bounds.max)return issue('导览最长 120 秒（最多 6 镜，每镜 4 至 20 秒），请选择 20 至 120 秒。',120)
 }
}
export function resolveTask(t){
 const check=preflightTask(t)
 if(check)return check
 const subject=(t.topic==='wrist'?(t.side==='L'?'左':'右'):'')+themes[t.topic]
 const lesson=localLesson('用'+t.seconds+'秒讲解'+subject,{},t.lang)
 return lesson.steps.length?lesson:{issue:lesson.clarification?.text||'没有匹配的讲解内容，请调整时长或主题。'}
}
