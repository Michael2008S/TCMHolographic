import {traditionalText} from './chineseScript.js'
export function recognitionLanguage(language){
 return language==='en'?'en-US':language==='zh-Hant'?'zh-TW':'zh-CN'
}
// Restrict native selection to server-probed packs. Static pages can only
// offer a browser with explicit on-device recognition.
export function dictationConfig(language,data,loopback){
 const locale=recognitionLanguage(language)
 const installed=data.dictationLanguages??(data.dictation==='mac'?'zh-CN':'')
 return {locale,native:!!loopback&&installed.split(',').includes(locale),options:{langs:[locale],processLocally:true}}
}
const en={
 '取消听写':'Cancel dictation','安装听写包':'Install local speech pack','本机语音输入':'Dictate on this device',
 'Mac 本机听写，最多 20 秒。识别后确认发送':'On-device Mac dictation, up to 20 seconds. Check before sending.',
 '本机中文听写不可用，可使用系统听写或键盘输入。':'Local English dictation unavailable. Type your question instead.',
 '正在安装浏览器中文听写包…':'Installing the browser’s English pack…',
 '安装完成，请点麦克风开始听写。':'Installed. Tap the microphone to dictate.',
 '未完成安装，请使用系统听写或键盘。':'Installation incomplete. Use the keyboard.',
 '已听写，请核对后发送。':'Check the transcript before sending.',
 '检查本机中文听写…':'Checking for local English dictation…',
 '中文听写包需联网安装，安装后在本机识别。':'The English pack needs a download. Recognition runs on this device after installation.',
 '浏览器正在下载听写包，完成后请再试。':'Downloading the local speech pack. Try again when ready.',
 '麦克风或听写权限未开启，请检查浏览器设置。':'Microphone or dictation permission denied. Check browser settings.',
 '听写未完成，请重试或使用键盘。':'Dictation incomplete. Retry or type.',
 '没有听清，请再试一次。':'No speech detected. Please try again.',
 '正在本机听写，再点麦克风取消。':'Dictating on this device. Tap again to cancel.',
 '录音太短，请重试。':'Too short. Try again.',
 '正在本机识别…':'Transcribing on this device…',
 '本机识别未完成，请重试或使用键盘。':'Local transcription incomplete. Try again or type.',
 '正在请求麦克风权限…':'Requesting microphone permission…',
 'Mac 本机听写中 · 停顿或再点麦克风完成':'Mac dictation · Pause or tap again to finish.',
 '请在浏览器中允许麦克风访问。':'Microphone permission denied. Check your browser settings.',
 '无法启动本机听写，请使用系统听写或键盘。':'Cannot start local dictation. Please type instead.',
 '朗读未完成，已切换到文字。':'Speech interrupted. Captions only.'
}
export function voiceMessage(text,language){
 const prefix='正在听写　'
 if(text.startsWith(prefix)&&['en','zh-Hant'].includes(language))return (language==='en'?'Dictating · ':'正在聽寫　')+text.slice(prefix.length)
 if(language==='zh-Hant')return traditionalText(text)
 return language==='en'&&Object.hasOwn(en,text)?en[text]:text
}
