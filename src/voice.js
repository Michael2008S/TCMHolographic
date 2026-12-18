import {macMic} from './macMic.js'

// Use device voices only. A missing recognizer must never start network recognition.
export const localVoices=list=>list.filter(v=>v.localService&&/^zh(?:[-_]|$)/i.test(v.lang))
 .sort((a,b)=>Number(/CN|Hans/i.test(b.lang))-Number(/CN|Hans/i.test(a.lang)))
export function splitSpeech(text){
 return (text.match(/[^。！？!?\n]+[。！？!?]?/g)||[]).map(s=>s.trim()).filter(Boolean)
}
export function initVoice({interrupt,toast}){
 const $=id=>document.getElementById(id)
 const synth=window.speechSynthesis,Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 const mic=$('talk'),menu=$('speaker'),install=$('installSpeech')
 const mac=document.body.dataset.dictation==='mac'&&location.origin==='http://127.0.0.1:4176'&&navigator.mediaDevices?.getUserMedia
 if(mac){
   mic.title='Mac 本机听写，最多 20 秒。识别后确认发送'
   mic.setAttribute('aria-label',mic.title)
 }
 const config={langs:['zh-CN'],processLocally:true}
 let voices=[],recording=null,listenToken=0,ticket=0,timer,utterance=null,task=null
 function load(){
   const previous=menu.value
   voices=localVoices(synth?.getVoices()||[])
   menu.replaceChildren(...voices.map(v=>new Option(v.name,v.voiceURI)))
   if(!voices.length)menu.add(new Option('无本机中文音色',''))
   if(voices.some(v=>v.voiceURI===previous))menu.value=previous
   menu.disabled=!voices.length
 }
 load()
 synth?.addEventListener('voiceschanged',load)
 function status(text){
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
   ticket++
   clearTimeout(timer)
   if(utterance){
     utterance.onend=utterance.onerror=null
     utterance=null
     synth.cancel()
   }
   task=null
   $('voiceStop').hidden=true
 }
 function speak(text,{done,caption,muted=false,start=0}={}){
   stopMic();stop()
   const token=ticket,parts=splitSpeech(text)
   const rate=Number($('voiceRate').value)
   const voice=voices.find(v=>v.voiceURI===menu.value)
   task={text,done,caption,muted,index:start}
   let silent=muted||!voice||!window.SpeechSynthesisUtterance
   if(silent&&!muted)status('没有可用的本机中文音色，已切换到文字。')
   function play(i){
     if(ticket!==token)return
     if(i>=parts.length){
       stop()
       done?.()
       return
     }
     task.index=i
     const line=parts[i]
     const duration=Math.max(2300,line.length*235)/rate
     caption?.(line,i,silent)
     if(silent){
       if(!done){stop();return}
       timer=setTimeout(()=>play(i+1),duration)
       return
     }
     $('voiceStop').hidden=false
     const u=new SpeechSynthesisUtterance(line)
     utterance=u
     u.lang=voice.lang;u.voice=voice;u.rate=rate
     function finish(failed){
       if(ticket!==token||utterance!==u)return
       clearTimeout(timer);utterance=null
       u.onend=u.onerror=null
       if(failed){
         synth.cancel()
         silent=true
         $('voiceStop').hidden=true
         status('朗读未完成，已切换到文字。')
         play(i)
       }else play(i+1)
     }
     u.onend=()=>finish(false)
     u.onerror=()=>finish(true)
     timer=setTimeout(()=>finish(true),Math.max(9000,duration*2+3000))
     try{synth.speak(u)}catch{finish(true)}
   }
   play(start)
 }
 function restart(){
   if(task)speak(task.text,{...task,start:task.index})
 }
 menu.onchange=$('voiceRate').onchange=restart
 function unavailable(){
   status('本机中文听写不可用，可使用系统听写或键盘输入。')
 }
 install.onclick=async()=>{
   install.disabled=true
   status('正在安装浏览器中文听写包…')
   const token=listenToken
   try{
     const ok=await Speech.install(config)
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
   if(mac){
     $('cancelMic').hidden=false
     recording=macMic({status,result(text){
       if(token!==listenToken)return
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
     const available=await Speech.available(config)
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
     r.lang='zh-CN';r.processLocally=true;r.continuous=false;r.interimResults=true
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
 return {stop,speak,stopMic,bookmark,get speaking(){return !!utterance},get spoken(){return utterance?.text||''},get index(){return task?.index||0}}
}
