import {deepseekPanel} from './deepseekPanel.js'
import {speechPanel} from './neuralVoice.js'
const $=id=>document.getElementById(id)
export const local=()=>location.protocol==='http:'&&location.hostname==='127.0.0.1'&&!!document.body.dataset.models
export const cloudOnly=()=>local()&&document.body.dataset.ai==='deepseek'
export function modelPanel(dialog,chat){
 if(cloudOnly()){
   $('models').textContent='DeepSeek'
   $('models').onclick=()=>{
     dialog('DeepSeek 设置',`<p>DeepSeek 可编排三维分镜和图谱导读。配置 Flash 后默认开启共享对话。可在下方关闭，重启后保留选择。无密钥或请求失败时仍可浏览图谱，不启用本地推理。</p>
       <section id="dsPanel" aria-label="DeepSeek API 设置"></section>`)
     deepseekPanel($('dsPanel'),chat)
   }
   return
 }
 let timer,upload
 const call=async(name,file)=>{
   const response=await fetch('/models/'+name,{method:'POST',headers:{'X-Guanluo':document.body.dataset.models,...(file?{'Content-Type':'application/octet-stream'}:{})},body:file,signal:file?upload.signal:undefined})
   if(!response.ok)throw Error('request')
   return response.json()
 }
 const button=(id,label)=>`<button data-op="${id}">${label}</button>`
 async function refresh(){
   clearTimeout(timer)
   if(!$('modelStatus')||!$('dialog').open)return
   try{
     const data=await call('status')
     if(!$('modelStatus'))return
     const {weights,provider,installed,verified,path,runtime,received,phase,error}=data
     $('modelStatus').textContent=error||phase||(!installed?'尚未安装':verified?'SHA-256 校验通过':'已找到文件，启用前将校验')
     $('weightPath').textContent=path
     $('hashText').textContent=weights.sha256
     $('activeModel').textContent=provider==='offline'?'离线图谱':'本机 '+weights.name
     const meter=$('modelProgress')
     meter.hidden=!phase
     meter.max=weights.size;meter.value=received
     $('modelActions').innerHTML=phase?(/下载|导入/.test(phase)?button('cancel','取消'):''):
       (provider!=='offline'?button('offline','停用并释放内存'):
       (installed&&runtime?button('qwen','启用模型'):'')+(runtime?button('download',installed?'重新下载':'联网下载')+button('pick','从文件导入'):''))
       +(installed?button('check','校验文件')+button('delete','删除模型'):'')
     $('noRuntime').hidden=runtime
     if(phase)timer=setTimeout(refresh,450)
   }catch{if($('modelStatus'))$('modelStatus').textContent='无法连接本机服务，请重新打开观络。'}
 }
 async function operate(name,file){
   if(name==='pick')return $('modelFile').click()
   if(name==='delete'&&!confirm('删除本机 Qwen3 权重并切回离线图谱？收藏与进度保留。'))return
   if(name==='download'&&!confirm('连接 Hugging Face 下载约 639 MB 权重？校验通过后替换同名模型。'))return
   if(name==='cancel')upload?.abort()
   if(file){
     if(file.size!==639446688){$('modelStatus').textContent='大小不匹配，请选择指定版本的 GGUF 文件。';return}
     upload=new AbortController()
     timer=setTimeout(refresh,180)
   }
   try{
     $('modelStatus').textContent='处理中…'
     const result=await call(name,file)
     if(document.body.dataset.teacher!==result.provider){location.reload();return}
   }catch(e){
     if(e.name!=='AbortError'&&$('modelStatus')){$('modelStatus').textContent='服务忙或操作失败，请重试。';return}
   }finally{if(file)upload=null}
   await refresh()
 }
 $('models').onclick=()=>{
   const features=['中文朗读 · '+(window.speechSynthesis?.getVoices().some(v=>v.localService&&/^zh/i.test(v.lang))?'检测到本机音色':'暂未检测到本机音色，可读字幕'),
     '听写 · '+(document.body.dataset.dictation==='mac'?'Mac 本机可用':'取决于浏览器本机听写支持'),
     '语义检索 · '+(document.body.dataset.localModel==='apple'?'Mac 本机':document.body.dataset.localModel==='true'?'本机 Ollama':'使用离线关键词')].join('<br>')
   if(!local())return dialog('本机 AI','<h3>当前使用离线图谱</h3><p>无需下载模型即可探索、提问和播放讲解。请使用观络桌面版或本机服务管理模型。DeepSeek 密钥仅可在桌面版或本机服务中设置。</p><p>'+features+'</p>')
   dialog('本机 AI',`<h3>当前使用 <span id="activeModel"></span></h3><p>${features}</p>
   <section id="dsPanel" aria-label="DeepSeek API 设置"></section>
   <section id="speechPanel"></section>
   <h3>Qwen3-0.6B · Q8_0 · 639 MB</h3>
   <p>用于 AI 教师的图谱约束讲解。可从 Hugging Face 的 Qwen 官方仓库下载，或导入同一版 GGUF。仅下载时联网，模型在本机运行。启停时页面会重载，当前对话会结束。</p>
   <p id="modelStatus" role="status">读取状态中…</p><progress id="modelProgress" hidden></progress>
   <div id="modelActions" class="links"></div><input type="file" accept=".gguf" hidden id="modelFile">
   <p id="noRuntime" hidden>未安装推理组件。源码版请在项目目录运行 npm ci --prefix runtime --ignore-scripts 并重启。</p>
   <p>存储位置<br><span id="weightPath"></span></p>
   <details><summary>版本、许可及 SHA-256</summary><p>Qwen3-0.6B-Q8_0.gguf · Apache-2.0<br><a target="_blank" rel="noreferrer" href="https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/tree/23749fefcc72300e3a2ad315e1317431b06b590a">查看官方版本 ↗</a><br><span id="hashText"></span></p></details>`)
   deepseekPanel($('dsPanel'),chat)
   speechPanel()
   $('modelActions').onclick=e=>{if(e.target.dataset.op)operate(e.target.dataset.op)}
   $('modelFile').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)operate('import',file)}
   refresh()
 }
}
