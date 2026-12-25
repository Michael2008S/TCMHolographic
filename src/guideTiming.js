// Guide playback telemetry: separates active playback, pauses, captions,
// and real speech utterance durations, and never reports a voice fallback as spoken.
const EVENT_LIMIT=120

export function createGuideClock(now=()=>performance.now()){
 let activeSince=null,pausedSince=null,speakingSince=null,captionSince=null,startedAt=null
 let activeMs=0,pausedMs=0,captionMs=0,audioMs=0,firstUtteranceMs=null
 let continuous=true,soundRequested=false,inFallback=false,result=null
 const counts={requested:0,started:0,completed:0,interrupted:0,errors:0,noVoice:0,captionFallback:0}
 const events=[]

 function flushCaption(t){
   if(captionSince!=null){captionMs+=Math.max(0,t-captionSince);captionSince=null}
 }
 function flushSpeaking(t){
   if(speakingSince!=null){audioMs+=Math.max(0,t-speakingSince);speakingSince=null}
 }
 function ensureCaptionIfActive(t){
   if(activeSince!=null&&speakingSince==null&&captionSince==null)captionSince=t
 }
 function record(evt,t){
   const entry={
     type:evt.type,
     atMs:Math.round(startedAt!=null?Math.max(0,t-startedAt):0)
   }
   if(evt.reason)entry.reason=evt.reason
   if(evt.language)entry.language=evt.language
   if(evt.index!=null)entry.index=evt.index
   if(evt.voice)entry.voice=evt.voice
   events.push(entry)
   if(events.length>EVENT_LIMIT)events.shift()
 }
 function computeAudioStatus(){
   if(!soundRequested)return 'captions_only'
   if(counts.started===0&&counts.noVoice>0)return 'no_voice_fallback'
   if(counts.started===0&&counts.errors>0)return 'error_fallback'
   if(counts.started>0&&counts.completed>=counts.requested&&counts.errors===0&&counts.noVoice===0&&counts.interrupted===0)return 'spoken'
   if(counts.started>0)return 'partial_audio'
   if(counts.interrupted>0)return 'interrupted'
   return 'captions_only'
 }
 function pause(){
   if(result||pausedSince!=null)return
   const t=now()
   if(activeSince!=null){activeMs+=Math.max(0,t-activeSince);activeSince=null}
   flushCaption(t)
   flushSpeaking(t)
   pausedSince=t
 }
 function resume(){
   if(result||activeSince!=null)return
   const t=now()
   if(startedAt==null)startedAt=t
   if(pausedSince!=null){pausedMs+=Math.max(0,t-pausedSince);pausedSince=null}
   activeSince=t
   if(speakingSince==null&&(!soundRequested||inFallback))captionSince=t
 }
 function seek(){
   if(result)return
   continuous=false
 }
 function audio(){
   if(result)return
   soundRequested=true
 }
 function audioEvent(evt){
   if(result||!evt||typeof evt.type!=='string')return
   const t=now()
   if(startedAt==null)startedAt=t
   record(evt,t)
   switch(evt.type){
     case 'requested':
       soundRequested=true
       inFallback=false
       counts.requested++
       break
     case 'start':
       soundRequested=true
       inFallback=false
       counts.started++
       if(firstUtteranceMs==null)firstUtteranceMs=Math.round(Math.max(0,t-startedAt))
       flushCaption(t)
       if(speakingSince==null)speakingSince=t
       break
     case 'end':
       counts.completed++
       flushSpeaking(t)
       ensureCaptionIfActive(t)
       break
     case 'interrupted':
       counts.interrupted++
       flushSpeaking(t)
       ensureCaptionIfActive(t)
       break
     case 'error':
       counts.errors++
       flushSpeaking(t)
       ensureCaptionIfActive(t)
       break
     case 'no_voice':
       soundRequested=true
       inFallback=true
       counts.noVoice++
       flushSpeaking(t)
       ensureCaptionIfActive(t)
       break
     case 'caption_fallback':
       inFallback=true
       counts.captionFallback++
       flushSpeaking(t)
       ensureCaptionIfActive(t)
       break
   }
 }
 function finish(){
   if(result)return result
   const t=now()
   if(activeSince!=null){activeMs+=Math.max(0,t-activeSince);activeSince=null}
   if(pausedSince!=null){pausedMs+=Math.max(0,t-pausedSince);pausedSince=null}
   flushCaption(t)
   flushSpeaking(t)
   result={
     activeMs:Math.round(activeMs),
     pausedMs:Math.round(pausedMs),
     captionMs:Math.round(captionMs),
     audioMs:Math.round(audioMs),
     firstUtteranceMs,
     continuous,
     soundRequested,
     audioStatus:computeAudioStatus(),
     counts:{...counts},
     events:events.map(e=>({...e}))
   }
   return result
 }
 return {pause,resume,seek,audio,audioEvent,finish}
}

export function formatTimingSummary(trial,lang='zh-CN'){
 const l=lang==='en'||lang==='zh-Hant'?lang:'zh-CN'
 const continuous=!!trial?.continuous
 const status=trial?.audioStatus||(trial?.soundRequested?'requested':'captions_only')
 const activeSec=((trial?.activeMs||0)/1000).toFixed(1)
 const pausedMs=trial?.pausedMs||0
 const firstMs=trial?.firstUtteranceMs
 const audioMs=trial?.audioMs||0

 const labels={
   en:{
     cont:continuous?'Continuous playback':'Partway entry or seek',
     status:{
       captions_only:'Captions only',
       no_voice_fallback:'No local voice · Captions fallback',
       error_fallback:'Speech error · Captions fallback',
       spoken:'Audio completed',
       partial_audio:'Partial audio · Captions fallback',
       interrupted:'Audio interrupted · Captions',
       requested:'Audio requested'
     },
     active:'Active playback '+activeSec+' s (pauses excluded)',
     first:ms=>'First utterance '+(ms/1000).toFixed(1)+' s',
     audio:ms=>'Audio '+(ms/1000).toFixed(1)+' s',
     paused:ms=>'Paused '+(ms/1000).toFixed(1)+' s'
   },
   'zh-Hant':{
     cont:continuous?'連續播放':'中途進入或跳轉',
     status:{
       captions_only:'字幕模式',
       no_voice_fallback:'無本機音色 · 已改用字幕',
       error_fallback:'語音異常 · 已改用字幕',
       spoken:'語音已完成',
       partial_audio:'部分語音 · 含字幕回退',
       interrupted:'語音已中斷 · 僅字幕',
       requested:'曾開啟講解'
     },
     active:'有效播放 '+activeSec+' 秒，已扣除暫停',
     first:ms=>'首句 '+(ms/1000).toFixed(1)+' 秒',
     audio:ms=>'語音 '+(ms/1000).toFixed(1)+' 秒',
     paused:ms=>'暫停 '+(ms/1000).toFixed(1)+' 秒'
   },
   'zh-CN':{
     cont:continuous?'连续播放':'中途进入或跳转',
     status:{
       captions_only:'字幕模式',
       no_voice_fallback:'无本机音色 · 已改用字幕',
       error_fallback:'语音异常 · 已改用字幕',
       spoken:'语音已完成',
       partial_audio:'部分语音 · 含字幕回退',
       interrupted:'语音已中断 · 仅字幕',
       requested:'曾开启讲解'
     },
     active:'有效播放 '+activeSec+' 秒，已扣除暂停',
     first:ms=>'首句 '+(ms/1000).toFixed(1)+' 秒',
     audio:ms=>'语音 '+(ms/1000).toFixed(1)+' 秒',
     paused:ms=>'暂停 '+(ms/1000).toFixed(1)+' 秒'
   }
 }[l]

 const parts=[labels.cont,labels.status[status]||labels.status.captions_only,labels.active]
 if(status==='spoken'){
   if(firstMs!=null)parts.push(labels.first(firstMs))
   if(audioMs>0)parts.push(labels.audio(audioMs))
 }
 if(pausedMs>=100)parts.push(labels.paused(pausedMs))
 return parts.join(' · ')
}
