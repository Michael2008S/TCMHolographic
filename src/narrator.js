import {activeLanguage} from './studyLanguages.js'
import {localVoices,splitSpeech,recordedLines,speechDuration} from './voice.js'
import {
 createStaticClipPlayer,
 formatSpokenSegment,
 isBrowserNeuralVoiceEnabled,
 isNativeSpeechSynthesis,
 lookupStaticClip,
 selectVoices
} from './staticSpeech.js'

// Keep narration separate from classroom turns. Remote browser neural voices
// are opt-in and restricted to built-in public atlas descriptions only.
export function narrator(button,caption,describe){
 const synth=window.speechSynthesis
 const staticClips=createStaticClipPlayer()
 let enabled=false,utterance=null,token=0,timer
 function clear(){
  token++
  clearTimeout(timer)
  staticClips.stop()
  if(utterance){utterance=null;synth?.cancel?.()}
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
  const id=token,body=describe(),lines=staticClips.supported()?recordedLines(body):splitSpeech(body)
  // Original-language citations and untranslated answers use a Chinese
  // reader even if the surrounding navigation is in English.
  const hasHan=/\p{Script=Han}/u.test(body)
  const language=!hasHan&&/[A-Za-z]{3,}/.test(body)?'en':activeLanguage()==='en'&&hasHan?'zh-CN':activeLanguage()
  const useEnhanced=isNativeSpeechSynthesis()
  const allowNeural=useEnhanced&&isBrowserNeuralVoiceEnabled()
  const available=synth?.getVoices()||[]
  const voice=allowNeural
   ?selectVoices(available,language,{allowBrowserNeural:true})[0]
   :localVoices(available,language)[0]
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
   if(staticClips.supported()){
    const clipUrl=lookupStaticClip(language,text)
    if(clipUrl){
     const nextUrl=lines[0]?lookupStaticClip(language,lines[0]):null
     const phrase=formatSpokenSegment(text,{language,rate:1,sectionEnd:!lines.length})
     caption.textContent=text
     staticClips.playClip(clipUrl,{
      rate:1,
      nextUrl,
      onEnd(){if(id===token)timer=setTimeout(next,phrase.pause)}
     }).catch(err=>{
      if(id!==token||err?.name==='AbortError')return
      speakFallback(text,silent)
     })
     return
    }
   }
   speakFallback(text,silent)
  }
  function speakFallback(text,silent){
   if(id!==token)return
   if(!audio)return silent()
   caption.textContent=text
   const phrase=useEnhanced?formatSpokenSegment(text,{language,rate:1,sectionEnd:!lines.length}):null
   const u=new SpeechSynthesisUtterance(phrase?phrase.text:text)
   utterance=u;u.voice=voice;u.lang=voice.lang;u.rate=phrase?phrase.rate:.98
   if(phrase&&typeof phrase.pitch==='number')u.pitch=phrase.pitch
   u.onend=()=>{if(id===token&&utterance===u){utterance=null;if(phrase)timer=setTimeout(next,phrase.pause);else next()}}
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
 document.addEventListener('guanluo:voice-prefs',()=>{if(enabled)read()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop)
 stop()
 return {read,stop,clear}
}
