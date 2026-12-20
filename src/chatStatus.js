import {traditionalText} from './chineseScript.js'
// No connectivity probe or provider request. Describe the configured route,
// never infer that an API key works or that a model has replied.
export function chatStatus({host,available,active,pro,remember,persistent=true,language='zh-CN'}){
 const mode=!host?'static':!available?(pro?'pro':'missing'):active?'on':'off'
 if(language==='en'){
   const labels={
     static:'Offline atlas · No Flash requests',missing:'Flash not configured · Local answers',pro:'Pro selected · Flash unavailable',
     on:'Flash on · Online answers may incur charges',off:'Flash off · Local answers'
   }
   const session=!host?'This site or offline file uses the local catalogue and preset lessons.':
     !remember?'You choose when to enable chat in mixed mode. Leaving the foreground clears and disables the shared chat.':
     !persistent?'This device cannot save your choice. Check the switch after restarting.':
     'The dedicated app enables configured Flash by default. It remembers your choice on this device. Leaving the foreground or restarting clears chat history and keeps your setting.'
   const transfer='Ask AI, the atlas and the AI teacher share one Flash chat. While enabled, your typed or dictated question, entry point, current topic, last three turns including atlas lookups, and reference material may go to DeepSeek and incur charges. Audio stays on this device.'
   const control='Lookups, preset lessons and command selection run locally. Closing the dialog keeps the chat. Clearing it keeps the setting. Disabling Flash clears the chat. Requests already sent cannot be recalled.'
   const privacy='Do not enter personal health information, identifying details or keys.'
   return {mode,label:labels[mode],session,disclosure:(host?[transfer,control,session,privacy]:[session,privacy]).join(' ')}
 }
 const labels={
   static:'离线图谱 · 不发送到 Flash',missing:'Flash 未配置 · 本机问答',
   pro:'当前为 Pro · Flash 不可用',on:'Flash 已开启 · 提问可能联网计费',off:'Flash 已关闭 · 本机问答'
 }
 const session=!host?'网页和离线文件使用本机目录与预设讲解。':
   !remember?'混合服务需要手动开启。转到后台会清空并关闭共享对话。':
   !persistent?'本机无法保存对话开关，重启后请重新核对。':
   '专用版配置 Flash 后默认开启，本机会记住手动选择。转到后台或重启会清除本次对话，保留开关。'
 const transfer='问问 AI、图谱输入框和 AI 教师共享 Flash 会话。开启后，提问或听写文字、入口、当前主题、最近三轮问答（包括图谱查表结果）和相关资料可能发送给 DeepSeek 并计费。音频不发送给 DeepSeek。'
 const control='查表、预设讲解和意图选择在本机完成。关闭窗口保留会话。清除上下文保留开关，关闭 Flash 同时清空会话。已发送的请求无法撤回。'
 const privacy='请勿输入个人病情、身份信息或密钥。'
 const disclosure=host?[transfer,control,session,privacy].join(''):[session,privacy].join('')
 if(language==='zh-Hant')return {mode,label:traditionalText(labels[mode]),session:traditionalText(session),disclosure:traditionalText(disclosure)}
 return {mode,label:labels[mode],session,disclosure}
}
