const $=id=>document.getElementById(id)
export const speakers=[
 [7,'女声 01'],[3,'女声 02'],[60,'男声 01'],[58,'男声 02']
].map(([sid,name])=>({sid,name:'Kokoro · '+name,voiceURI:'guanluo-kokoro-'+sid,lang:'zh-CN',localService:true}))

async function request(action,data,signal){
 const headers={'X-Guanluo':document.body.dataset.models}
 if(data)headers['Content-Type']='application/json'
 const res=await fetch('/speech/'+action,{method:'POST',headers,signal,body:data?JSON.stringify(data):undefined})
 if(!res.ok)throw Error('语音服务不可用')
 return res
}

export function neuralReader(){
 let context,source,controller,next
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
   async function render({text,rate}){
     const response=await request('speak',{sid,text,speed:rate},AbortSignal.any([signal,AbortSignal.timeout(48000)]))
     const bytes=await response.arrayBuffer()
     signal.throwIfAborted()
     return context.decodeAudioData(bytes)
   }
   return async(phrase,following,started,finished)=>{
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
 }
 return {stop,start}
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
