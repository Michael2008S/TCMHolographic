import {simplifiedCommand,traditionalText} from './chineseScript.js'

// The language of a clarification follows the question, independently of
// the requested output language or the current guide.
export function requestLanguage(raw,simple=simplifiedCommand(raw),fallback='zh-CN'){
 if(!/[\u3400-\u9fff]/.test(raw))return /[a-z]/i.test(raw)?'en':fallback
 if(raw!==simple||/[賞製粵遊隻]/.test(raw))return 'zh-Hant'
 return fallback==='zh-Hant'&&raw===traditionalText(raw)?fallback:'zh-CN'
}
export const guideMessage=(locale,cn,en)=>locale==='en'?en:locale==='zh-Hant'?traditionalText(cn):cn

// Parse only supported tour options, after safety checks on the unedited input.
// The original prompt, source texts, audio and serialized tours stay untouched.
const messages={
 language:[
   '请选择一种导览语言。当前支持简体中文、繁体中文或英文。',
   '請選擇一種導覽語言。目前支援簡體中文、繁體中文或英文。',
   'Please choose a supported tour language. We offer Simplified Chinese, Traditional Chinese and English.'
 ],
 separate:[
   '每份导览只能用一种语言。可以分开制作两份，请先选简体中文、繁体中文或英文。',
   '每份導覽只支援一種語言。可以分開製作兩份，請先選簡體中文、繁體中文或英文。',
   'Each tour uses one language. Make separate tours and choose the first language.'
 ],
 cantonese:[
   '当前支持繁体中文字幕，无法指定粤语讲解。可以选择繁体中文导览。',
   '目前支援繁體中文字幕，未能指定粵語講解。可選擇繁體中文導賞。',
   'Traditional Chinese captions are available. Cantonese narration cannot be selected.'
 ],
 quiz:[
   '这类导览暂不能移除测验，游客可跳过答题。如要继续，请重新提交保留测验的要求。',
   '這類導覽暫時不能移除測驗，遊客可略過答題。如要繼續，請重新提交保留測驗的要求。',
   'The tour includes an optional quiz. Visitors can skip it. Please request the tour with the quiz included to continue.'
 ],
 order:[
   '当前导览使用固定镜头顺序，暂不能重排。可按默认顺序制作，再跳到想看的镜头。',
   '目前導覽使用固定鏡頭順序，暫時不能重排。可按預設順序製作，再跳到想看的鏡頭。',
   'The shot order is fixed. Create the default tour first, then navigate to the shot you want.'
 ],
 reading:[
   '这项请求只要文字。请改为查原文，或制作导览后导出离线读本。',
   '如只要文字，請改為查原文，或製作導覽後匯出離線讀本。',
   'For text only, look up a passage or export the offline reader from an existing tour.'
 ],
 view:[
   '请明确选择一个腕侧和视角，如左手正面或右手背面。',
   '請明確選擇一個腕側和視角，例如左手正面或右手背面。',
   'Please choose one hand and view, for example the left palm or the back of the right hand.'
 ],
 private:[
   '没有发起分享。请单独输入要继续的操作。',
   '未有發起分享。請單獨輸入要繼續的操作。',
   'No sharing requested. Please enter the next action separately.'
 ],
 cancelled:[
   '已保留原稿，没有生成或修改导览。',
   '已保留原稿，沒有製作或修改導覽。',
   'No tour has been created or changed.'
 ]
}

const languages=/繁体(?:中文|字)?|简体(?:中文|字)?|中文|英文|英语|[粤粵]语|广东话|(?:日|韩|韓|法|德|西班牙|葡萄牙|意大利|俄|泰|阿拉伯|越南|荷兰|印地|马来)(?:语|文)|\b(?:(?:(?:simplified|traditional)\s+)?chinese(?!\s+(?:medicine|culture|classics?))|english|cantonese|japanese|korean|french|german|italian|spanish|portuguese|russian|arabic|hindi|thai|vietnamese|dutch|polish|malay|indonesian|greek|turkish)\b(?![- ](?:speaking|visitors?|guests?|tourists?|students?))/gi
const negative=/(?:不要|别|不用|无需|无须|禁止|不想|不是|不需|不要再|非)(?:用|使用|选|做|改成|给|生成|再)?\s*$|\b(?:not|no|without|do not use|don't use|rather than|instead of|other than|except|anything but)(?: in| using)?\s*$/i
// Use the same negative forms for local-only planning and for tour options.
// Never apply these substitutions to the raw prompt or cited material.
export function guideNegations(text){
 return text.replace(/唔好|唔要|勿/g,'不要').replace(/\bdon’t\b/gi,"don't")
}
function language(token){
 if(/英文|英语|english/i.test(token))return 'en'
 if(/繁体|traditional/i.test(token))return 'zh-Hant'
 if(/简体|simplified/i.test(token))return 'zh-CN'
 if(/中文|chinese/i.test(token))return 'zh'
 return /广东话|[粤粵]语|cantonese/i.test(token)?'cantonese':'unsupported'
}

export function guideConstraints(raw,simple,{editing=false}={}){
 const locale={'zh-CN':0,'zh-Hant':1,en:2}[requestLanguage(raw,simple)]
 simple=guideNegations(simple)
 const stop=reason=>({issue:messages[reason][locale],reason:'guide_constraint'})
 if(/中焦|\b(?:middle\s+jiao|zhong\s*jiao|middle\s+burner)\b/i.test(simple))return {query:simple}
 if(/(?:不要|不需(?:要)?|不用|别|无需|无须|不想要|取消|去掉|移除|跳过|不带|不含|删除)(?:再|加入?|有|做|出|包含|包括|生成|安排|最后的|互动|随堂|任何)*(?:测验|小测|答题|互动题|问题)|\b(?:no|without|remove|skip|omit|exclude|(?:do not|don't|never) (?:include|add))\s+(?:(?:a|the|any|interactive)\s+)*(?:quiz|questions?)\b/i.test(simple))return stop('quiz')
 if(/(?:不要|暂不|别|不用|停止|取消)(?:再|发起|生成)?(?:分享|二维码)|\b(?:do not|don't|never)\s+share\b/i.test(simple)){
   if(/(?:出处|原文|依据|来源|出自哪|source|citation)/i.test(simple)&&!/[製制]作|生成|导[览赏賞]|编排|\b(?:create|make|plan)\b/i.test(simple))return {query:'查看出处',readOnly:true}
   return stop('private')
 }
 if(/(?:不要|不用|别用|不需要)(?:三维|3d)|(?:[纯純]|只要|仅需)(?:文字|文本)|\b(?:no 3d|without 3d|just text|text[ -]only)\b/i.test(simple))return stop('reading')
 if(/(?:不要|别|无需)(?:再)?(?:制作|製作|生成|创建|做|修改|改写|重排).{0,12}(?:导[览赏賞]|讲稿)|\b(?:do not|don't|never)\s+(?:make|create|change|generate)\b.{0,30}\b(?:tour|guide)\b/i.test(simple))return stop('cancelled')
 // Existing partial edits already ask for confirmation before discarding
 // a requested reordering. A new guide must not silently ignore it.
 if(!editing&&/(?:先(?:看|讲|展示|显示|演示)|从.{1,10}开始).{0,16}(?:分支|支脉|食指|拇指|吸气|呼气|第.{1,2}镜)|(?:分支|食指|拇指|吸气|呼气)开始|\b(?:start|begin) with (?:the )?(?:branch|index finger|thumb|shot)\b/i.test(simple))return stop('order')
 if(editing&&!/导[览赏賞]|讲解|讲稿|做|改|翻译|生成|换|字幕|语音|英文|英语|中文|整课|用.{1,12}(?:语|文|话)|\b(?:tour|guide|narrat\w*|language|change|switch|translate|make|repeat|shorten|english|chinese)\b/i.test(simple))return {query:simple}
 if(/中英(?:文|双语|对照|[导導])|双语|多语(?:言)?版|\bbilingual\b/i.test(simple))return stop('separate')
 // A spoken language alone does not specify a Chinese writing system.
 if(/普通话/.test(simple)&&!/简体|繁体/.test(simple))return stop('language')
 const want=new Set(),avoid=new Set()
 let query='',from=0
 for(const match of simple.matchAll(languages)){
   const code=language(match[0])
   const before=simple.slice(from,match.index)
   const neg=negative.exec(before)
   const end=match.index+match[0].length
   const suffix=/^(?:以外|之外)(?:的?语言)?/.exec(simple.slice(end))
   if(neg&&suffix)return stop('language')
   if(neg||suffix){
     avoid.add(code)
     // Once "我不要英文" has been accounted for, a dangling 我 must
     // not attach to the next clause ("请用繁体中文") or hide its scope.
     const prefix=neg?before.slice(0,neg.index):before
     if(from || !neg || !/^(?:我|请|先|我想)$/.test(prefix.trim()))query+=prefix
   }else{
     want.add(code)
     query+=before+match[0]
   }
   from=end+(suffix?.[0].length||0)
 }
 query+=simple.slice(from)
 if(want.has('cantonese'))return stop('cantonese')
 if(want.has('unsupported')||avoid.size&&!want.size||
    want.has('zh')&&(avoid.has('zh-CN')||avoid.has('zh-Hant'))||
    [...want].some(code=>avoid.has(code)||avoid.has('zh')&&code.startsWith('zh')))return stop('language')
 if(want.has('zh-CN')||want.has('zh-Hant'))want.delete('zh')
 if(want.size>1)return stop('separate')
 const excluded=new Set()
 if(/\b(?:not|no|avoid|without|don't use|do not use)\s+(?:the |a )?(?:rear|back|side|front|palm|left|right)\b/i.test(query))return stop('view')
 query=query.replace(/(?:不要|别|不用|无需)(?:用|使用|看|选)?(背面|手背|正面|掌心|侧面|[左右](?:手|腕|侧))/g,(_,word)=>{
   excluded.add(word)
   return ''
 })
 for(const word of excluded){
   const same=/背面|手背/.test(word)?/背面|手背/:/正面|掌心/.test(word)?/正面|掌心/:
     word==='侧面'?/侧面/:word.startsWith('左')?/左[手腕侧]/:/右[手腕侧]/
   if(same.test(query))return stop('view')
   if(/[左右]/.test(word)&&!/[左右][手腕侧]/.test(query))return stop('view')
   if(/正面|掌心/.test(word)&&!/背面|手背|侧面/.test(query))return stop('view')
 }
 return {query,lang:[...want][0]}
}
