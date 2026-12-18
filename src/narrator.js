import {localVoices,splitSpeech} from './voice.js'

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
  const id=token,lines=splitSpeech(describe())
  const voice=localVoices(synth?.getVoices()||[])[0]
  let audio=!!(voice&&window.SpeechSynthesisUtterance)
  function next(){
   if(id!==token)return
   const text=lines.shift()
   if(!text){caption.hidden=true;return}
   const silent=()=>{
    if(id!==token)return
    audio=false
    caption.textContent='仅字幕 · '+text
    timer=setTimeout(next,Math.max(2500,text.length*230))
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
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop)
 stop()
 return {read,stop,clear}
}
