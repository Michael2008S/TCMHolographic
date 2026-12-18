import {worklet} from './macMic.js'

// 16 kHz. Keep a short lead-in so speech detection doesn't clip the first syllable.
export function detector({start,chunk,finish,speaking}){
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
   const talking=speaking()
   const threshold=length?Math.max(.008,floor*2):Math.max(talking ? .023 : .012,floor*3.4)
   if(!length){
     ring.push(pcm);buffered+=pcm.length
     while(buffered>6400)buffered-=ring.shift().length
     if(level>threshold)hot+=pcm.length
     else{
       hot=Math.max(0,hot-pcm.length*2)
       if(!talking)floor=Math.min(.018,.985*floor+.015*level)
     }
     if(hot<(talking?1920:1280))return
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
   if(quiet>=12000||length>=320000){reset();finish()}
 }
 return {push,reset}
}
export function likelyEcho(text,spoken){
 const clean=s=>s.replace(/[\s，。？！、,.!?“”·]/g,'')
 const phrase=clean(text)
 return phrase.length>=4&&clean(spoken).includes(phrase)
}

// The caller owns lecture position. This session owns the audio device and transport.
export function liveSession({status,interrupt,submit,speaking,spoken,closed}){
 let stream,context,node,socket,ended=false,pending=false,waiting=false,watchdog,echo=''
 let block=new Int16Array(1600),offset=0,turn=0
 function flush(){
   if(offset)socket.send(block.subarray(0,offset))
   offset=0
 }
 function stop(reason=''){
   if(ended)return
   ended=true;clearTimeout(watchdog)
   if(node){node.port.onmessage=null;node.disconnect()}
   stream?.getTracks().forEach(t=>t.stop())
   context?.close().catch(()=>{})
   socket?.close()
   closed(reason)
 }
 const vad=detector({
   speaking,
   start(){
     echo=spoken()
     pending=true
     interrupt()
     status('正在听…')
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
     socket.send('finish')
     watchdog=setTimeout(()=>stop('听写超时，请重新开启对话'),9000)
   }
 })
 function discard(){
   if(ended)return
   clearTimeout(watchdog)
   vad.reset();offset=0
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
     socket=new WebSocket('ws://127.0.0.1:4176/listen')
     socket.onclose=()=>stop('本机连接已关闭，请确认没有其他课堂占用实时对话')
     socket.onerror=()=>stop('无法连接本机听写服务')
     socket.onmessage=event=>{
       if(ended||!pending)return
       const result=JSON.parse(event.data)
       if(result.turn!==turn)return
       if(result.partial!==undefined){status('听写中　'+result.partial);return}
       clearTimeout(watchdog)
       pending=waiting=false
       if(result.error||!result.final||likelyEcho(result.final,echo)){
         status('未听清或检测到回声，请重说或点继续讲课')
         return
       }
       status('已听到　'+result.final)
       submit(result.final)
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
       if(!ended&&!waiting&&socket.readyState===1)vad.push(data)
     }
     context.createMediaStreamSource(stream).connect(node)
     node.connect(context.destination)
     status('正在聆听 · 可直接插问或说“继续讲课”')
   }catch(e){
     stop(e.name==='NotAllowedError'?'未获得麦克风权限，仍可打字提问':'无法启动实时听写，请使用单次听写')
   }
 }
 return {open,stop,discard}
}
