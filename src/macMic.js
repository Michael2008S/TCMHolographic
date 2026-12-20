// Audio stays between this browser and the loopback-only Mac teacher process.
// Stop the stream before sending one bounded utterance. No recordings on disk.
export const worklet=`class MonoInput extends AudioWorkletProcessor {
 process(inputs){
   const samples=inputs[0][0]
   if(samples)this.port.postMessage(samples)
   return true
 }
}
registerProcessor('mono-input',MonoInput)`

export function macMic({status,result,end,language='zh-CN'}){
 const controller=new AbortController()
 let stream,context,node,timer,ready=false,finished=false
 const pcm=new Int16Array(16000*20)
 let length=0,voiced=0,lastVoice=0
 function release(){
   clearTimeout(timer)
   stream?.getTracks().forEach(t=>t.stop())
   if(node){node.port.onmessage=null;node.disconnect()}
   if(context&&context.state!=='closed')context.close().catch(()=>{})
   ready=false
 }
 function abort(){
   finished=true
   controller.abort()
   release()
 }
 async function finish(){
   if(finished||!ready)return
   finished=true
   release()
   try{
     if(length<1600){status('录音太短，请重试。');return}
     status('正在本机识别…')
     const res=await fetch('/dictate',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Guanluo-Dictation':language},
       body:pcm.subarray(0,length),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])})
     if(!res.ok)throw Error()
     const {text}=await res.json()
     if(controller.signal.aborted)return
     if(text)result(text)
     else status('没有听清，请再试一次。')
   }catch{
     if(!controller.signal.aborted)status('本机识别未完成，请重试或使用键盘。')
   }finally{if(!controller.signal.aborted)end()}
 }
 async function start(){
   try{
     status('正在请求麦克风权限…')
     context=new AudioContext({sampleRate:16000})
     await context.resume()
     if(finished)return
     const url=URL.createObjectURL(new Blob([worklet],{type:'text/javascript'}))
     try{await context.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
     if(finished)return
     stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}})
     if(finished){release();return}
     node=new AudioWorkletNode(context,'mono-input')
     node.port.onmessage=({data})=>{
       if(finished)return
       let power=0
       for(const x of data){
         if(length===pcm.length)break
         pcm[length++]=Math.round(Math.min(1,Math.max(-1,x))*32767)
         power+=x*x
       }
       if(power/data.length>.00012){lastVoice=length;voiced+=data.length}
       if(length>=pcm.length||(voiced>2400&&length-lastVoice>20000))finish()
     }
     context.createMediaStreamSource(stream).connect(node)
     node.connect(context.destination)
     ready=true
     status('Mac 本机听写中 · 停顿或再点麦克风完成')
     timer=setTimeout(finish,20000)
   }catch(e){
     release()
     if(!finished){
       status(e.name==='NotAllowedError'?'请在浏览器中允许麦克风访问。':'无法启动本机听写，请使用系统听写或键盘。')
       end()
     }
   }
 }
 return {start,abort,finish,get ready(){return ready}}
}
