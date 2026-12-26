import {dictationConfig,voiceMessage} from './dictationLanguage.js'
import {local} from './models.js'
import {macMic} from './macMic.js'
import {neuralReader,speakers} from './neuralVoice.js'
import {
  createStaticClipPlayer,
  formatSpokenSegment,
  isBrowserNeuralVoiceEnabled,
  isNativeSpeechSynthesis,
  lookupStaticClip,
  selectVoices,
  setBrowserNeuralVoiceEnabled
} from './staticSpeech.js'

// Use device voices only. A missing recognizer must never start network recognition.
function voiceRank(v,language){
 const name=v.name||''
 const quality=/premium|enhanced|neural|natural|高品质|增强|自然|神经/i.test(name)
 const character=/^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i.test(name)
 const regional=language==='en'?/^(?:en-US|en-GB)$/i:language==='zh-Hant'?/TW|Hant/i:/CN|Hans/i
 return (regional.test(v.lang)?100:0)+(quality?30:0)+(character?-20:0)+(v.default?5:0)
}
export function localVoices(list,language='zh-CN'){
 const supported=language==='en'?/^en(?:[-_]|$)/i:/^zh(?:[-_]|$)/i
 return list.filter(v=>v.localService&&supported.test(v.lang))
   .sort((a,b)=>voiceRank(b,language)-voiceRank(a,language))
}
export const speechDuration=(text,language)=>language==='en'?Math.max(2300,text.trim().split(/\s+/).length*360):Math.max(2300,text.length*235)
export function splitSpeech(text){
 return (text.match(/[^。！？!?\n]+[。！？!?]?/g)||[]).map(s=>s.trim()).filter(Boolean)
}
// Dynamic English scripts may join two recorded sentences into one cue.
// Prefer an exact recording; split only when every part has a local clip.
export function recordedLines(text){
 return splitSpeech(text).flatMap(line=>{
  if(!line.includes('. ')||lookupStaticClip('en',line))return [line]
  const sentences=line.split(/(?<=\.)\s+(?=[A-Z])/)
  return sentences.length>1&&sentences.every(s=>lookupStaticClip('en',s))?sentences:[line]
 })
}
// Keep the transcript and sentence bookmarks intact. Only the local reader
// receives these pronunciation cues, pauses and conversational lead-ins.
export function phrasing(line,rate=1,sectionEnd=false){
 const text=line
   .replace(/^先看图谱中的记录。$/,'我们先来看看图谱。')
   .replace(/^观察方向，(.+)走向(.+)。$/,'先看方向，从$1走向$2。')
   .replace(/^这一课从(.+)出发。$/,'这节课，我们从$1说起。')
   .replace(/^(按图中编号依次读作|最后两穴依次为)/,'$1，')
   .replace(/的组成栏列有/,'的组成栏里，列有')
   .replace(/(厦大方论|北中医)/g,s=>s==='厦大方论'?'厦门大学的方论':'北京中医药大学')
   .replace(/\s*→\s*/g,'，再到').replace(/\s*·\s*/g,'，')
   .replace(/([一-龥])（([^（）]+)）/g,'$1，$2，').replace(/，([，。！？])/g,'$1')
 const question=/[？?]$/.test(text)
 const list=(text.match(/、/g)||[]).length>=2
 const tempo=list ? .89 : question ? .93 : text.length>22 ? .95 : .98
 const gap=question?510:sectionEnd?350:list?260:text.length>16?195:125
 return {text,rate:Math.round(rate*tempo*100)/100,pause:Math.round(gap/rate)}
}
export function initVoice({interrupt,toast}){
 const $=id=>document.getElementById(id)
 const synth=window.speechSynthesis,Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 const mic=$('talk'),menu=$('speaker'),install=$('installSpeech')
 const language=()=>document.documentElement.lang
 const config=()=>dictationConfig(language(),document.body.dataset,local()&&navigator.mediaDevices?.getUserMedia)
 let listeningLanguage=language()
 function controls(){
   if(listeningLanguage!==language()){
     stopMic()
     delete mic.dataset.command
     listeningLanguage=language()
   }
   mic.title=voiceMessage(config().native?'Mac 本机听写，最多 20 秒。识别后确认发送':'本机语音输入',language())
   mic.setAttribute('aria-label',mic.title)
   install.textContent=voiceMessage('安装听写包',language())
   $('cancelMic').textContent=voiceMessage('取消听写',language())
 }
 document.addEventListener('guanluo:language',controls)
 controls()
 const neural=neuralReader()
 const staticClips=createStaticClipPlayer()
 const neuralToggle=$('browserNeuralVoice')
 let voices=[],recording=null,listenToken=0,ticket=0,timer,utterance=null,task=null
 let releaseAt=0
 const preference='guanluo.voice.local.v1'
 let preferred=''
 try{preferred=localStorage.getItem(preference)||''}catch{}
 function syncNeuralToggle(){
   if(neuralToggle)neuralToggle.checked=isBrowserNeuralVoiceEnabled()
 }
 function load(){
   const useEnhanced=isNativeSpeechSynthesis()
   const allowNeural=useEnhanced&&isBrowserNeuralVoiceEnabled()
   voices=allowNeural
     ?selectVoices(synth?.getVoices()||[],'zh-CN',{allowBrowserNeural:true})
     :localVoices(synth?.getVoices()||[])
   if(local()&&document.body.dataset.speech==='kokoro'&&window.AudioContext)voices.unshift(...speakers)
   // Keep the main teacher on system voices in DeepSeek-only mode.
   const general=document.body.dataset.ai==='deepseek'?voices.filter(v=>v.sid===undefined):voices
   menu.replaceChildren(...general.map(v=>new Option(v.localService||v.sid!==undefined?v.name:v.name+' · 自然音色',v.voiceURI)))
   if(!general.length)menu.add(new Option('无本机中文音色',''))
   if(general.some(v=>v.voiceURI===preferred))menu.value=preferred
   menu.disabled=!general.length
   $('voicePreview').disabled=!general.length
   syncNeuralToggle()
 }
 load()
 document.addEventListener('speechchange',load)
 document.addEventListener('guanluo:voice-prefs',load)
 synth?.addEventListener('voiceschanged',load)
 if(neuralToggle){
   neuralToggle.onchange=()=>{setBrowserNeuralVoiceEnabled(neuralToggle.checked)}
 }
 function status(text){
   text=voiceMessage(text,language())
   if(mic.dataset.command){
     mic.dispatchEvent(new CustomEvent('commandStatus',{detail:text}))
     return
   }
   $('voiceStatus').textContent=text
   $('voiceStatus').hidden=!text
 }
 function stopMic(){
   listenToken++
   const r=recording
   recording=null
   mic.setAttribute('aria-pressed','false')
   $('cancelMic').hidden=true
   if(r)r.abort()
   status('')
   install.hidden=true
 }
 function stop(){
   const prev=task
   const wasActive=!!(prev&&!prev.completed&&(utterance||prev.neuralText||prev.staticText||prev.trailing))
   ticket++
   clearTimeout(timer)
   neural.stop()
   staticClips.stop()
   $('neuralState').hidden=true
   if(utterance){
     utterance.onstart=utterance.onend=utterance.onerror=null
     utterance=null
     // Chrome on macOS may discard a replacement utterance while the
     // previous native voice is still completing its cancellation.
     if(synth.speaking||synth.pending)releaseAt=performance.now()+160
     synth.cancel()
   }
   task=null
   $('voiceStop').hidden=true
   if(wasActive)prev.onEvent?.({type:'interrupted',language:prev.language,index:prev.index})
 }
 function speak(text,{done,caption,muted=false,start=0,language='zh-CN',onEvent,publicText=false,isClassical=false}={}){
   stopMic();stop()
   const token=ticket,parts=publicText&&language==='en'&&staticClips.supported()?recordedLines(text):splitSpeech(text)
   const rate=Number($('voiceRate').value)
   const useEnhanced=isNativeSpeechSynthesis()
   const allowBrowserNeural=useEnhanced&&publicText&&isBrowserNeuralVoiceEnabled()
   const availableVoices=synth?.getVoices()||[]
   let voice=['en','zh-Hant'].includes(language)
     ?(allowBrowserNeural?selectVoices(availableVoices,language,{allowBrowserNeural:true})[0]:localVoices(availableVoices,language)[0])
     :allowBrowserNeural
       ?(voices.find(v=>v.voiceURI===menu.value)||selectVoices(availableVoices,language,{allowBrowserNeural:true})[0])
       :voices.find(v=>v.voiceURI===menu.value&&v.localService)
   task={text,done,caption,muted,language,index:start,onEvent,completed:false,publicText,isClassical}
   const hasStaticPossible=publicText&&!muted&&voice?.sid===undefined&&staticClips.supported()
   let silent=muted||(!hasStaticPossible&&(!voice||(voice.sid===undefined&&!window.SpeechSynthesisUtterance)))
   let silentReason=silent&&!muted?'no_voice':null
   if(silent&&!muted)status(language==='en'?'No local English voice. Captions only.':'没有可用的本机中文音色，已切换到文字。')
   let read
   const phraseAt=i=>useEnhanced
     ?formatSpokenSegment(parts[i],{language,rate,sectionEnd:!!caption&&i===parts.length-1,isClassical})
     :language==='en'
       ?{text:parts[i].replaceAll('→',' to ').replaceAll(' · ','. '),rate,pause:250}
       :phrasing(parts[i],rate,!!caption&&i===parts.length-1)
   function play(i,skipClip=false){
     if(ticket!==token)return
     if(i>=parts.length){
       task.completed=true
       stop()
       done?.()
       return
     }
     task.index=i
     const line=parts[i]
     const duration=speechDuration(line,language)/rate
     const clipUrl=hasStaticPossible&&!skipClip?lookupStaticClip(language,line):null
     if(clipUrl){
       if(silentReason==='no_voice')status('')
       silent=false
       silentReason=null
     }else if(!voice||(voice.sid===undefined&&!window.SpeechSynthesisUtterance)){
       silent=true
       if(!muted)silentReason=silentReason||'no_voice'
     }
     caption?.(line,i,silent)
     if(clipUrl){
       const phrase=phraseAt(i)
       const nextUrl=i+1<parts.length?lookupStaticClip(language,parts[i+1]):null
       task.staticText=line
       $('voiceStop').hidden=false
       staticClips.playClip(clipUrl,{
         rate,
         nextUrl,
         onStart(){
           if(ticket===token)onEvent?.({type:'start',language,index:i,voice:'static-clip'})
         },
         onEnd(){
           if(ticket!==token)return
           task.staticText=''
           onEvent?.({type:'end',language,index:i})
           if(i+1===parts.length&&!caption)play(i+1)
           else{
             if(i+1<parts.length)task.index=i+1
             task.trailing=phrase.text
             timer=setTimeout(()=>{
               if(ticket!==token)return
               task.trailing=''
               play(i+1)
             },phrase.pause)
           }
         }
       }).catch(err=>{
         if(ticket!==token||err?.name==='AbortError')return
         task.staticText=''
         if(!voice||(voice.sid===undefined&&!window.SpeechSynthesisUtterance)){
           silent=true
           silentReason='no_voice'
           $('voiceStop').hidden=true
           status(language==='en'?'No local English voice. Captions only.':'没有可用的本机中文音色，已切换到文字。')
         }
         play(i,true)
       })
       return
     }
     if(silent){
       if(!muted&&silentReason==='no_voice'){
         onEvent?.({type:'no_voice',language,index:i})
         onEvent?.({type:'caption_fallback',reason:'no_voice',language,index:i})
       }
       if(!done&&(!hasStaticPossible||i+1===parts.length)){task.completed=true;stop();return}
       timer=setTimeout(()=>play(i+1),duration)
       return
     }
     $('voiceStop').hidden=false
     const phrase=phraseAt(i)
     function advance(){
       if(ticket!==token)return
       task.neuralText=''
       if(i+1===parts.length&&!caption)play(i+1)
       else{
         // The pause belongs to this task. Cancel it on interruption, just
         // like an utterance, and resume from the next unspoken sentence.
         if(i+1<parts.length)task.index=i+1
         task.trailing=phrase.text
         timer=setTimeout(()=>{
           if(ticket!==token)return
           task.trailing=''
           play(i+1)
         },phrase.pause)
       }
     }
     if(voice.sid!==undefined){
       task.neuralText=phrase.text
       $('neuralState').hidden=false
       const fallback=()=>{
         if(ticket!==token)return
         neural.stop()
         task.neuralText=''
         $('neuralState').hidden=true
         voice=voices.find(v=>v.sid===undefined)
         silent=!voice||!window.SpeechSynthesisUtterance
         $('voiceStop').hidden=silent
         onEvent?.({type:'error',language,index:i})
         if(silent){
           silentReason='error'
           onEvent?.({type:'caption_fallback',reason:'error',language,index:i})
         }
         status(silent?'本机语音不可用，已切换到文字。':'神经语音超时或不可用，本段改用系统音色。')
         play(i)
       }
       try{
         read??=neural.start(voice.sid)
         onEvent?.({type:'start',language,index:i,voice:voice.name})
         read(phrase,i+1<parts.length?phraseAt(i+1):null,()=>{
           if(token===ticket)$('neuralState').hidden=true
         },()=>{
           if(ticket!==token)return
           onEvent?.({type:'end',language,index:i})
           advance()
         }).catch(fallback)
       }catch{fallback()}
       return
     }
     const u=new SpeechSynthesisUtterance(phrase.text)
     utterance=u
     u.lang=voice.lang;u.voice=voice;u.rate=phrase.rate
     if(useEnhanced&&typeof phrase.pitch==='number')u.pitch=phrase.pitch
     function finish(failed){
       if(ticket!==token||utterance!==u)return
       clearTimeout(timer);utterance=null
       u.onstart=u.onend=u.onerror=null
       if(failed){
         onEvent?.({type:'error',language,index:i})
         onEvent?.({type:'caption_fallback',reason:'error',language,index:i})
         synth.cancel()
         silent=true
         silentReason='error'
         $('voiceStop').hidden=true
         status('朗读未完成，已切换到文字。')
         play(i)
       }else{
         onEvent?.({type:'end',language,index:i})
         advance()
       }
     }
     u.onstart=()=>{if(ticket===token&&utterance===u)onEvent?.({type:'start',language,index:i,voice:voice.name})}
     u.onend=()=>finish(false)
     u.onerror=()=>finish(true)
     function startAudio(){
       if(ticket!==token||utterance!==u)return
       const budget=phrase.text.length*470/phrase.rate+5500
       timer=setTimeout(()=>finish(true),Math.max(14000,budget))
       try{synth.speak(u)}catch{finish(true)}
     }
     const delay=releaseAt-performance.now()
     if(delay>0)timer=setTimeout(startAudio,delay)
     else startAudio()
   }
   play(start)
 }
 function restart(){
   if(task)speak(task.text,{...task,start:task.index})
 }
 menu.onchange=()=>{
   preferred=menu.value
   try{localStorage.setItem(preference,preferred)}catch{}
   restart()
 }
 $('voiceRate').onchange=restart
 function unavailable(){
   status('本机中文听写不可用，可使用系统听写或键盘输入。')
 }
 install.onclick=async()=>{
   install.disabled=true
   status('正在安装浏览器中文听写包…')
   const token=listenToken
   try{
     const ok=await Speech.install(config().options)
     if(token!==listenToken)return
     install.hidden=ok
     status(ok?'安装完成，请点麦克风开始听写。':'未完成安装，请使用系统听写或键盘。')
   }catch{if(token===listenToken)unavailable()}
   finally{install.disabled=false}
 }
 $('cancelMic').onclick=stopMic
 mic.onclick=async()=>{
   if(recording?.ready){recording.finish();return}
   if(mic.getAttribute('aria-pressed')==='true'){stopMic();return}
   interrupt()
   stop();stopMic()
   const token=listenToken
   mic.setAttribute('aria-pressed','true')
   const {locale,native,options}=config()
   if(native){
     $('cancelMic').hidden=false
     recording=macMic({status,language:locale,result(text){
       if(token!==listenToken)return
       if(mic.dataset.command){mic.dispatchEvent(new CustomEvent('commandText',{detail:text}));return}
       $('query').value=text.slice(0,160);$('query').focus()
       status('已听写，请核对后发送。')
     },end(){
       if(token!==listenToken)return
       recording=null
       mic.setAttribute('aria-pressed','false')
       $('cancelMic').hidden=true
     }})
     return recording.start()
   }
   status('检查本机中文听写…')
   try{
     if(!Speech?.available||!('processLocally' in Speech.prototype))throw Error()
     const available=await Speech.available(options)
     if(token!==listenToken)return
     if(available!=='available'){
       mic.setAttribute('aria-pressed','false')
       install.hidden=!Speech.install||available!=='downloadable'
       if(!install.hidden)status('中文听写包需联网安装，安装后在本机识别。')
       else if(available==='downloading')status('浏览器正在下载听写包，完成后请再试。')
       else unavailable()
       return
     }
     const r=new Speech()
     recording=r
     r.lang=locale;r.processLocally=true;r.continuous=false;r.interimResults=true
     if(!r.processLocally)throw Error()
     let final=false,failed=false
     r.onresult=e=>{
       if(token!==listenToken||final)return
       const result=e.results[e.resultIndex||0]
       if(!result?.[0])return
       const text=result[0].transcript.trim().slice(0,160)
       if(!result.isFinal){status('正在听写　'+text);return}
       if(!text)return
       final=true
       if(mic.dataset.command){mic.dispatchEvent(new CustomEvent('commandText',{detail:text}));return}
       $('query').value=text;$('query').focus()
       status('已听写，请核对后发送。')
       r.stop()
     }
     r.onerror=e=>{
       if(token!==listenToken||final)return
       failed=true
       status(['not-allowed','service-not-allowed'].includes(e.error)?'麦克风或听写权限未开启，请检查浏览器设置。':'听写未完成，请重试或使用键盘。')
     }
     r.onend=()=>{
       if(token!==listenToken)return
       recording=null
       mic.setAttribute('aria-pressed','false')
       if(!final&&!failed)status('没有听清，请再试一次。')
     }
     r.start()
     status('正在本机听写，再点麦克风取消。')
   }catch{
     if(token!==listenToken)return
     recording=null
     mic.setAttribute('aria-pressed','false')
     unavailable()
   }
 }
 function bookmark(){
   if(!task)return null
   const saved={...task}
   return ()=>speak(saved.text,{...saved,start:saved.index})
 }
 function warm(){
   if(!$('silent').checked&&voices.some(v=>v.voiceURI===menu.value&&v.sid!==undefined))neural.warm()
 }
 // Never send fragment text to a synthesizer during preparation. Lookup is
 // limited to the installed, content-addressed static speech manifest.
 function prepareGuide(draft,index=0,cue=0,unlock=false){
   if(!document.documentElement?.hasAttribute?.('data-guide-popup')||draft?.mode!=='received')return
   if(unlock)staticClips.unlock()
   const language=draft.task.lang
   let left=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')?1:3
   for(const [n,row] of draft.rows.slice(index).entries()){
     for(const [,text] of row.cues.slice(n?0:cue)){
       for(const line of language==='en'?recordedLines(text):splitSpeech(text)){
         const url=lookupStaticClip(language,line)
         if(url)staticClips.prefetch(url)
         if(--left===0)return
       }
     }
   }
 }
 return {stop,speak,stopMic,bookmark,warm,prepareGuide,get speaking(){return !!(utterance||task?.neuralText||task?.staticText||task?.trailing)},get spoken(){return utterance?.text||task?.neuralText||task?.staticText||task?.trailing||''},get index(){return task?.index||0}}
}
