import {lookupStaticClip,createStaticClipPlayer,STATIC_AUDIO_FILE_RE} from './staticSpeech.js'
import {recordedLines,splitSpeech} from './voice.js'
import {matches,mobileCache} from './mobileCache.js'

// Only verified guide cues enter this queue. Never request arbitrary text.
export function audioPlan(rows,language){
 return rows.flatMap((row,index)=>row.cues.map(([,text],cue)=>{
   const lines=language==='en'?recordedLines(text):splitSpeech(text)
   return {index,cue,parts:lines.map(line=>({line,url:lookupStaticClip(language,line)}))}
 }))
}
const audio=mobileCache('speech',6*1024*1024)
async function readClip(url,signal){
 const digest=STATIC_AUDIO_FILE_RE.exec(url.slice(2))?.[1]
 if(!digest)throw Error('Invalid recording')
 const hit=await audio.read(url,digest)
 signal.throwIfAborted()
 if(hit)return hit
 const bytes=await downloadClip(url,signal,digest)
 // decodeAudioData may detach the buffer. Retain a distinct copy for storage.
 void audio.write(url,bytes.slice(0))
 return bytes
}
// Bound both response headers and body. A stalled cache lookup or decoder is
// separately bounded by the playback watchdog below.
async function downloadClip(url,signal,digest){
 for(let attempt=0;attempt<2;attempt++){
   signal.throwIfAborted()
   const request=new AbortController()
   const cancel=()=>request.abort()
   signal.addEventListener('abort',cancel,{once:true})
   const timer=setTimeout(cancel,2400)
   try{
     const response=await fetch(url,{signal:request.signal,redirect:'error',
       cache:attempt?'reload':'default'})
     if(!response.ok)throw Error('Audio '+response.status)
     const bytes=await response.arrayBuffer()
     if(!await matches(bytes,digest))throw Error('Audio integrity')
     signal.throwIfAborted()
     return bytes
   }catch(error){
     if(attempt||signal.aborted)throw error
   }finally{
     clearTimeout(timer)
     signal.removeEventListener('abort',cancel)
   }
 }
}

// A platform voice is eligible only when the browser reports local synthesis.
export function deviceVoice(voices,language){
 const pattern=language==='en'?/^en(?:-|$)/i:language==='zh-Hant'?/^(?:yue|zh-(?:HK|MO))(?:-|$)/i:/^zh(?:-Hans)?(?:-CN|-SG|$)/i
 return voices.find(v=>v.localService===true&&pattern.test(v.lang.replaceAll('_','-')))
}
function localReader(language){
 let cancel=null
 function speak(line,onStart){
   const synth=window.speechSynthesis
   const voice=deviceVoice(synth?.getVoices()||[],language)
   if(!voice||!window.SpeechSynthesisUtterance)throw Error('No device voice')
   return new Promise((resolve,reject)=>{
     const u=new SpeechSynthesisUtterance(line)
     u.voice=voice
     u.lang=voice.lang
     function finish(error){
       clearTimeout(timer)
       cancel=null
       u.onstart=u.onend=u.onerror=null
       if(error)reject(error)
       else resolve()
     }
     cancel=()=>{finish(Error('Speech interrupted'));synth.cancel()}
     let timer=setTimeout(cancel,2500)
     u.onstart=()=>{
       clearTimeout(timer)
       timer=setTimeout(cancel,Math.max(12000,line.length*450))
       onStart('local')
     }
     u.onend=()=>finish()
     u.onerror=()=>finish(Error('Device voice failed'))
     try{synth.speak(u)}catch(error){finish(error)}
   })
 }
 return {speak,stop:()=>cancel?.()}
}

export function mobileSpeech(rows,language){
 const plan=audioPlan(rows,language)
 const player=createStaticClipPlayer({readClip})
 const lean=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')
 function warm(index,cue,count=lean?1:3){
   const n=plan.findIndex(item=>item.index===index&&item.cue===cue)
   if(n<0)return
   const ahead=plan.slice(n).flatMap(item=>item.parts).slice(0,count)
   for(const part of ahead)if(part.url)player.prefetch(part.url)
 }
 const device=localReader(language)
 async function recording(url,current,onStart){
   if(!url||!player.supported())throw Error('Missing recording')
   let timer,expire
   const watchdog=new Promise((_,reject)=>{
     expire=()=>{
       reject(Error('Playback timeout'))
       if(current())player.stop()
     }
     timer=setTimeout(expire,5700)
   })
   try{
     await Promise.race([watchdog,player.playClip(url,{onStart(){
       clearTimeout(timer)
       timer=setTimeout(expire,30000)
       onStart('clip')
     }})])
   }finally{clearTimeout(timer)}
 }
 async function play(index,cue,current,onStart){
   const {parts}=plan.find(item=>item.index===index&&item.cue===cue)
   warm(index,cue)
   for(const {url,line} of parts){
     if(!current())return
     try{await recording(url,current,onStart)}
     catch{
       if(!current())return
       await device.speak(line,onStart)
     }
   }
 }
 function stop(){
   device.stop()
   player.stop()
 }
 return {warm,play,stop,unlock:player.unlock}
}
