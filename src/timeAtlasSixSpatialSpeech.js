// Prompt: prompts/six-spatial.prompt.md

// One local utterance per click. Ignore deferred callbacks belonging to a
// cancelled utterance, including callbacks delivered after returning here.
export function localGuide(){
 let current
 const stop=()=>current?.(false,true)
 function listen(system,text,report){
   if(current)return stop()
   const engine=system.speechSynthesis
   let timeout,started=false
   function finish(failed,cancel=false){
     if(current!==finish)return
     current=null
     clearTimeout(timeout)
     if(cancel)try{engine.cancel()}catch{}
     report(false,failed)
   }
   try{
     const voices=engine?.getVoices().filter(v=>v.localService===true&&/^zh(?:[-_]|$)/i.test(v.lang))
     const voice=voices?.find(v=>/^zh[-_](CN|Hans)/i.test(v.lang))||voices?.[0]
     if(!voice||engine.speaking||engine.pending||engine.paused||!text)return report(false,true)
     const message=new system.SpeechSynthesisUtterance(text)
     message.voice=voice
     message.lang=voice.lang
     const now=performance.now()
     message.onstart=()=>{started=true}
     // Some hosts advertise a device voice but immediately send end with
     // no start. Do not tell the learner that this was a successful read.
     message.onend=()=>finish(!started&&performance.now()-now<250)
     message.onerror=()=>finish(true)
     current=finish
     timeout=setTimeout(()=>finish(true,true),30000)
     report(true,false)
     engine.speak(message)
   }catch{
     if(current===finish)finish(true,true)
     else report(false,true)
   }
 }
 return {listen,stop,get active(){return !!current}}
}
