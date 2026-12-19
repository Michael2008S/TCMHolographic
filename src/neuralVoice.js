const $=id=>document.getElementById(id)
export const speakers=[
 [7,'女声 01'],[3,'女声 02'],[60,'男声 01'],[58,'男声 02']
].map(([sid,name])=>({sid,name:'Kokoro · '+name,voiceURI:'guanluo-kokoro-'+sid,lang:'zh-CN',localService:true}))

async function request(action,data,signal){
 const headers={'X-Guanluo':document.body.dataset.models}
 if(data)headers['Content-Type']='application/json'
 const send=()=>fetch('/speech/'+action,{method:'POST',headers,signal,body:data?JSON.stringify(data):undefined})
 let res=await send()
 // A cancelled prefetch may still occupy the single local worker briefly.
 for(const wait of [90,180,350,550,850,1200,1500]){
   if(action!=='speak'||res.status!==409)break
   await new Promise(resolve=>setTimeout(resolve,wait))
   signal.throwIfAborted()
   res=await send()
 }
 if(!res.ok)throw Error('语音服务不可用')
 return res
}

// Preserve the original sentence bookmark. Split only at a real clause
// boundary and keep enumerations and short phrases together.
export function openingParts(phrase){
 const match=/^[^，；：。！？、]{6,14}[，；：](?=.{5,})/u.exec(phrase.text)
 if(!match)return [phrase]
 return [{...phrase,text:match[0]},{...phrase,text:phrase.text.slice(match[0].length)}]
}
// A comma can introduce nearly a second of silence in Mandarin Kokoro.
// Remove only the middle of a long quiet run, retaining both consonant edges.
export function compactPauses(samples,rate){
 const block=Math.round(rate*.01)
 let start=0,write=0
 for(let i=0;i<samples.length;i+=block){
   let quiet=true
   for(let k=i;k<Math.min(i+block,samples.length);k++){
     if(Math.abs(samples[k])>.0015){quiet=false;break}
   }
   if(quiet)continue
   if(i-start>block*35){
     samples.copyWithin(write,start,start+block*11)
     write+=block*11
     start=i-block*12
   }
   const end=Math.min(i+block,samples.length)
   samples.copyWithin(write,start,end)
   write+=end-start
   start=end
 }
 samples.copyWithin(write,start)
 return samples.subarray(0,write+samples.length-start)
}
export function neuralReader(){
 let context,source,controller,next
 const cache=new Map()
 document.addEventListener('speechchange',()=>cache.clear())
 function stop(){
   controller?.abort()
   controller=null
   next=null
   if(source){
     source.onended=null
     source.stop()
     source.disconnect()
     source=null
   }
 }
 function start(sid){
   stop()
   context??=new AudioContext()
   const running=context.resume()
   const current=controller=new AbortController()
   const signal=current.signal
   let first=true
   async function render({text,rate,whole}){
     const key=JSON.stringify([sid,rate,text,whole])
     if(cache.has(key))return cache.get(key)
     const response=await request('speak',{sid,text,speed:rate},AbortSignal.any([signal,AbortSignal.timeout(48000)]))
     const bytes=await response.arrayBuffer()
     signal.throwIfAborted()
     let audio=await context.decodeAudioData(bytes)
     if(whole&&audio.numberOfChannels===1){
       const pcm=compactPauses(audio.getChannelData(0),audio.sampleRate)
       if(pcm.length<audio.length){
         audio=context.createBuffer(1,pcm.length,audio.sampleRate)
         audio.copyToChannel(pcm,0)
       }
     }
     signal.throwIfAborted()
     if(cache.size>=8)cache.delete(cache.keys().next().value)
     cache.set(key,audio)
     return audio
   }
   async function play(phrase,following,started,finished){
     const audio=await (next||render(phrase))
     await running
     signal.throwIfAborted()
     if(!audio||context.state!=='running')throw Error('音频设备不可用')
     const node=context.createBufferSource()
     source=node
     node.buffer=audio
     node.connect(context.destination)
     node.onended=()=>{
       node.disconnect()
       if(node!==source||signal.aborted)return
       source=null
       finished()
     }
     node.start()
     started()
     // At most one sentence ahead. Nothing is saved to disk or sent off-device.
     next=following?render(following).catch(()=>null):null
   }
   return (phrase,following,started,finished)=>{
     const [head,tail]=first&&!phrase.whole?openingParts(phrase):[phrase]
     first=false
     if(!tail)return play(head,following,started,finished)
     return new Promise((resolve,reject)=>{
       play(head,tail,started,()=>{
         // Restore a short comma pause after trimming model padding.
         setTimeout(()=>{
           if(signal.aborted)return resolve()
           play(tail,following,()=>{},finished).then(resolve,reject)
         },Math.round(105/head.rate))
       }).catch(reject)
     })
   }
 }
 return {stop,start,warm:()=>request('warm').catch(()=>{})}
}

export function speechPanel(){
 const box=$('speechPanel')
 if(!box)return
 let timer
 async function refresh(action='status'){
   clearTimeout(timer)
   if(!box.isConnected||!$('dialog').open)return
   try{
     const data=await (await request(action)).json()
     if(!box.isConnected)return
     const {ready,available,installing,size,received,error}=data
     const mode=ready?'kokoro':'system'
     if(mode!==document.body.dataset.speech){
       document.body.dataset.speech=mode
       document.dispatchEvent(new Event('speechchange'))
     }
     $('speechState').textContent=error||(!available?'推理组件未安装。源码版请先执行 npm run speech:setup。':
       ready?'已就绪 · 在 AI 教师中选音色并试听。':installing?(received===size?'正在校验和解压…':'正在下载 '+Math.floor(100*received/size)+'%'):'可选下载约 147 MB，安装后离线合成。')
     const btn=$('speechAction')
     btn.hidden=!available
     btn.disabled=false
     btn.dataset.action=installing?'cancel':ready?'remove':'install'
     btn.textContent=installing?'取消下载':ready?'移除音色包':'下载中文音色'
     if(installing)timer=setTimeout(()=>refresh(),650)
   }catch{
     if(!box.isConnected)return
     $('speechState').textContent='语音服务暂时忙，请重新打开本机 AI。'
   }
 }
 box.innerHTML=`<h3>神经语音 · Kokoro 中文</h3>
 <p>两种女声和两种男声，讲解与问答均在本机合成。独立于 Qwen3。</p>
 <p id="speechState" role="status">检查音色包…</p>
 <div class="links"><button id="speechAction" hidden></button></div>`
 $('speechAction').onclick=e=>{
   const op=e.target.dataset.action
   if(op==='install'&&!confirm('从 sherpa-onnx 的 GitHub 发布页下载 147 MB Kokoro v1.1 中文语音包？请预留 350 MB 空间。'))return
   if(op==='remove'&&!confirm('移除本机 Kokoro 音色包？之后仍可使用系统朗读。'))return
   e.target.disabled=true
   refresh(op)
 }
 refresh()
}
