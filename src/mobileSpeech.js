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
 const response=await fetch(url,{signal,redirect:'error'})
 if(!response.ok)throw Error('Audio '+response.status)
 const bytes=await response.arrayBuffer()
 if(!await matches(bytes,digest))throw Error('Audio integrity')
 signal.throwIfAborted()
 // decodeAudioData may detach the buffer. Retain a distinct copy for storage.
 void audio.write(url,bytes.slice(0))
 return bytes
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
 async function play(index,cue,current,onStart){
   const {parts}=plan.find(item=>item.index===index&&item.cue===cue)
   warm(index,cue)
   for(const {url} of parts){
     if(!current())return
     if(!url)throw Error('Missing recording')
     await player.playClip(url,{onStart})
   }
 }
 return {warm,play,stop:player.stop,unlock:player.unlock}
}
