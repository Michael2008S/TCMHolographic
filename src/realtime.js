import {worklet} from './macMic.js'

// 16 kHz. Keep a short lead-in so speech detection doesn't clip the first syllable.
export function detector({start,chunk,finish,speaking,level:meter,sensitivity='标准',silence=750}){
 const gain=sensitivity==='灵敏'?.76:sensitivity==='抗干扰'?1.55:1
 const endSamples=Math.round(silence*16)
 let metered=0
 let floor=.003,hot=0,length=0,quiet=0,ring=[],buffered=0
 function reset(){
   length=quiet=hot=buffered=0
   ring=[]
 }
 function push(samples){
   let power=0
   const pcm=new Int16Array(samples.length)
   for(let i=0;i<samples.length;i++){
     power+=samples[i]*samples[i]
     pcm[i]=Math.round(Math.max(-1,Math.min(1,samples[i]))*32767)
   }
   const level=Math.sqrt(power/samples.length)
   metered+=samples.length
   if(metered>=960){meter?.(level);metered=0}
   const talking=speaking()
   const threshold=length?Math.max(.008,floor*2):Math.max(talking ? .023 : .012,floor*3.4)*gain
   if(!length){
     ring.push(pcm);buffered+=pcm.length
     while(buffered>6400)buffered-=ring.shift().length
     if(level>threshold)hot+=pcm.length
     else{
       hot=Math.max(0,hot-pcm.length*2)
       if(!talking)floor=Math.min(.018,.985*floor+.015*level)
     }
     if(hot<(talking?1920:1280)*gain)return
     start()
     length=buffered
     for(const data of ring)chunk(data)
     ring=[]
     return
   }
   const data=pcm.subarray(0,320000-length)
   chunk(data)
   length+=data.length
   quiet=level>threshold?0:quiet+pcm.length
   if(quiet>=endSamples||length>=320000){reset();finish()}
 }
 return {push,reset}
}
export function likelyEcho(text,spoken){
 const clean=s=>s.replace(/[\s，。？！、,.!?“”·]/g,'')
 const option=s=>clean(s).replace(/[123]/g,d=>'一二三'[+d-1])
 const phrase=option(text),line=option(spoken)
 if(/^第[一二三]项/.test(line)&&phrase.length&&line.includes(phrase))return true
 return phrase.length>=4&&line.includes(phrase)
}

// The caller owns lecture position. This session owns the audio device and transport.
export function liveSession({status,interrupt,submit,speaking,spoken,closed,missed,level,sensitivity,silence}){
 let stream,context,node,socket,ended=false,pending=false,waiting=false,watchdog,echo=''
 // While a recognizer finalizes, retain the following audio locally. Feed it
 // through the detector before submitting so a second clause is not clipped.
 let backlog=[],prefix='',clauses=0
 let block=new Int16Array(1600),offset=0,turn=0
 function flush(){
   if(offset)socket.send(block.subarray(0,offset))
   offset=0
 }
 function stop(reason=''){
   if(ended)return
   ended=true;clearTimeout(watchdog);backlog=[]
   if(node){node.port.onmessage=null;node.disconnect()}
   stream?.getTracks().forEach(t=>t.stop())
   context?.close().catch(()=>{})
   socket?.close()
   closed(reason)
 }
 const vad=detector({
   speaking,level,sensitivity,silence,
   start(){
     echo=spoken()
     pending=true
     if(!clauses)interrupt()
     status('正在听…'+prefix)
     turn++
     socket.send('begin')
   },
   chunk(data){
     let i=0
     while(i<data.length){
       const n=Math.min(block.length-offset,data.length-i)
       block.set(data.subarray(i,i+n),offset)
       i+=n;offset+=n
       if(offset===block.length)flush()
     }
   },
   finish(){
     flush()
     waiting=true
     status('正在确认听写…'+prefix)
     socket.send('finish')
     watchdog=setTimeout(()=>stop('听写超时，请重新开启对话'),9000)
   }
 })
 function discard(){
   if(ended)return
   clearTimeout(watchdog)
   vad.reset();offset=0;backlog=[];prefix='';clauses=0
   if(pending&&socket.readyState===1)socket.send('cancel')
   pending=waiting=false
 }
 async function open(){
   status('连接本机听写…')
   try{
     context=new AudioContext({sampleRate:16000})
     await context.resume()
     if(ended)return
     const url=URL.createObjectURL(new Blob([worklet],{type:'text/javascript'}))
     try{await context.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
     if(ended)return
     socket=new WebSocket('ws://'+location.host+'/listen')
     socket.onclose=()=>stop('本机连接已关闭，请确认没有其他课堂占用实时对话')
     socket.onerror=()=>stop('无法连接本机听写服务')
     socket.onmessage=event=>{
       if(ended||!pending)return
       const result=JSON.parse(event.data)
       if(result.turn!==turn)return
       if(result.partial!==undefined){status('听写中　'+prefix+result.partial);return}
       clearTimeout(watchdog)
       if(!waiting){vad.reset();offset=0}
       pending=waiting=false
       const final=result.final?.trim()
       if(!result.error&&final&&!likelyEcho(final,echo))prefix=(prefix+final).slice(0,160)
       // Bound both the held audio (by the watchdog) and the merged turn.
       const queued=backlog
       backlog=[]
       if(++clauses<3){
         for(const frame of queued){
           if(waiting)backlog.push(frame)
           else vad.push(frame)
         }
         if(pending)return
       }
       const text=prefix
       prefix='';clauses=0
       if(!text){
         missed()
         return
       }
       status('已听到　'+text)
       submit(text)
     }
     await new Promise((resolve,reject)=>{
       socket.onopen=resolve
       socket.addEventListener('close',reject,{once:true})
     })
     if(ended)return
     status('等待麦克风授权…')
     stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
     if(ended){stream.getTracks().forEach(t=>t.stop());return}
     stream.getAudioTracks()[0].onended=()=>stop('麦克风已断开')
     node=new AudioWorkletNode(context,'mono-input')
     node.port.onmessage=({data})=>{
       if(ended||socket.readyState!==1)return
       if(waiting){if(backlog.length<1200)backlog.push(data)}
       else vad.push(data)
     }
     context.createMediaStreamSource(stream).connect(node)
     node.connect(context.destination)
     status('正在聆听 · 可直接插问或说“继续讲课”')
   }catch(e){
     stop(e.name==='NotAllowedError'?'未获得麦克风权限，仍可打字提问':'无法启动实时听写，请使用单次听写')
   }
 }
 // Transfer an already authorized live conversation without reopening the
 // microphone or racing the server's single WebSocket limit.
 function handoff(next){
   if(ended)return false
   discard()
   closed('')
   ;({status,interrupt,submit,missed,closed}=next)
   status('本机聆听中 · 可直接插问')
   return true
 }
 return {open,stop,discard,handoff}
}
