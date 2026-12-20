import {activeLanguage} from './studyLanguages.js'
import {localVoices,splitSpeech,speechDuration} from './voice.js'

// Keep narration separate from classroom turns and never select a remote voice.
export function narrator(button,caption,describe){
 const synth=window.speechSynthesis
 let enabled=false,utterance=null,token=0,timer
 function clear(){
  token++
  clearTimeout(timer)
  if(utterance){utterance=null;synth.cancel()}
  caption.hidden=true
 }
 function stop(){
  clear()
  enabled=false
  button.textContent='听讲解'
  button.setAttribute('aria-pressed','false')
 }
 function read(){
  clear()
  if(!enabled)return
  const id=token,body=describe(),lines=splitSpeech(body)
  // Original-language citations and untranslated answers use a Chinese
  // reader even if the surrounding navigation is in English.
  const hasHan=/\p{Script=Han}/u.test(body)
  const language=!hasHan&&/[A-Za-z]{3,}/.test(body)?'en':activeLanguage()==='en'&&hasHan?'zh-CN':activeLanguage()
  const voice=localVoices(synth?.getVoices()||[],language)[0]
  let audio=!!(voice&&window.SpeechSynthesisUtterance)
  function next(){
   if(id!==token)return
   const text=lines.shift()
   if(!text){caption.hidden=true;return}
   const silent=()=>{
    if(id!==token)return
    audio=false
    caption.textContent=(language==='en'?'Captions · ':language==='zh-Hant'?'僅字幕 · ':'仅字幕 · ')+text
    timer=setTimeout(next,speechDuration(text,language))
   }
   caption.hidden=false
   if(!audio)return silent()
   caption.textContent=text
   const u=new SpeechSynthesisUtterance(text)
   utterance=u;u.voice=voice;u.lang=voice.lang;u.rate=.98
   u.onend=()=>{if(id===token&&utterance===u){utterance=null;next()}}
   u.onerror=()=>{if(id===token&&utterance===u){utterance=null;silent()}}
   try{synth.speak(u)}catch{utterance=null;silent()}
  }
  next()
 }
 button.onclick=()=>{
  if(enabled)return stop()
  enabled=true
  button.textContent='关讲解'
  button.setAttribute('aria-pressed','true')
  read()
 }
 document.addEventListener('guanluo:language',()=>{if(enabled)read()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop)
 stop()
 return {read,stop,clear}
}
