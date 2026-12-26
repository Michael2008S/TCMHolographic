import {deepseekPanel} from './deepseekPanel.js'
import {speechPanel} from './neuralVoice.js'
import {isGuideReceiverPage,loadByokConfig,saveByokConfig,clearByokConfig,testByokConnection} from './agentByokClient.js'
import {isBrowserNeuralVoiceEnabled,setBrowserNeuralVoiceEnabled} from './staticSpeech.js'
const $=id=>document.getElementById(id)
export const local=()=>location.protocol==='http:'&&location.hostname==='127.0.0.1'&&!!document.body.dataset.models
export const cloudOnly=()=>local()&&document.body.dataset.ai==='deepseek'

function mountClassicByokPanel(host){
 if(!host||isGuideReceiverPage())return
 const saved=loadByokConfig()
 host.innerHTML=`<style>
 #classicByokPanel{margin:16px 0;border:1px solid var(--line);border-radius:16px;padding:14px;display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
 #detail #classicByokPanel h3,#detail #classicByokPanel p{margin:0}
 #classicByokPanel label{display:grid;gap:5px;font-size:14px}
 #classicByokPanel input{box-sizing:border-box;font:inherit;font-size:16px;min-width:0;width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
 #classicByokPanel .links{margin:0;gap:8px;flex-wrap:wrap}
 #classicByokPanel button{min-height:42px}
 #classicByokPanel #cByokSave{background:var(--jade);color:var(--bg)}
 #classicByokPanel small{line-height:1.6}
 #classicByokPanel output{font-size:14px;color:var(--jade)}
 #classicByokPanel output[data-error=true]{color:var(--amber)}
 </style>
 <h3>自定义 API（BYOK · 会话级）</h3>
 <small>与 Agent-First 模式共用当前标签页 sessionStorage（关闭标签页即清除，不写入 localStorage）。浏览器直连需目标端点开启 CORS（Access-Control-Allow-Origin）。</small>
 <label>Base URL<input id="cByokBaseUrl" type="url" autocomplete="off" spellcheck="false" maxlength="300" placeholder="https://your-cors-gateway.example/v1"></label>
 <label>模型<input id="cByokModel" type="text" autocomplete="off" spellcheck="false" maxlength="120" placeholder="deepseek-flash"></label>
 <label>API Key<input id="cByokKey" type="password" autocomplete="new-password" spellcheck="false" autocorrect="off" autocapitalize="off" maxlength="512" placeholder="粘贴你的 API Key（本机回环可留空）"></label>
 <div class="links"><button type="button" id="cByokTest">测试连接</button><button type="button" id="cByokSave">保存至当前会话</button><button type="button" id="cByokClear">清除密钥</button></div>
 <output role="status" id="cByokResult"></output>`
 const base=host.querySelector('#cByokBaseUrl'),model=host.querySelector('#cByokModel'),key=host.querySelector('#cByokKey'),out=host.querySelector('#cByokResult')
 const clearBtn=host.querySelector('#cByokClear'),testBtn=host.querySelector('#cByokTest'),saveBtn=host.querySelector('#cByokSave')
 if(saved){base.value=saved.baseUrl;model.value=saved.model;if(saved.apiKey)key.placeholder='已保存在当前会话，留空沿用原密钥'}
 clearBtn.hidden=!saved
 const say=(text,err=false)=>{out.textContent=text;out.dataset.error=String(err)}
 const payload=()=>{const cur=loadByokConfig();return {baseUrl:base.value.trim(),model:model.value.trim(),apiKey:key.value.trim()||cur?.apiKey||''}}
 testBtn.onclick=async()=>{
   testBtn.disabled=saveBtn.disabled=true
   say('正在测试连接…')
   try{
     const res=await testByokConnection(payload())
     if(res.ok)say('连接成功 · '+res.model+' · '+res.ms+' ms（测试不会自动保存）')
     else say(res.message||'连接测试失败',true)
   }finally{testBtn.disabled=saveBtn.disabled=false}
 }
 saveBtn.onclick=()=>{
   try{
     const stored=saveByokConfig(payload())
     key.value=''
     if(stored.apiKey)key.placeholder='已保存在当前会话，留空沿用原密钥'
     clearBtn.hidden=false
     say('已保存至当前会话，经典问答、分镜编排与 Agent-First 模式将共用此配置。')
   }catch(e){say(e?.message||'配置无效',true)}
 }
 clearBtn.onclick=()=>{
   clearByokConfig()
   base.value='';model.value='';key.value='';key.placeholder='粘贴你的 API Key（本机回环可留空）'
   clearBtn.hidden=true
   say('已清除当前会话的自定义 API 配置与密钥。')
 }
 host.closest('dialog')?.addEventListener('close',()=>{key.value=''},{once:true})
}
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
   if(!local()){
     const extra=isGuideReceiverPage()?'':'<section id="classicByokPanel" aria-label="自定义 API（BYOK）会话设置"></section>'
     const voicePref='<p><label><input type="checkbox" id="dialogBrowserNeuralVoice"'+(isBrowserNeuralVoiceEnabled()?' checked':'')+'> 启用浏览器自然神经音色（仅限内置公开导览与原典，默认优先播放预合成静态切片）</label></p>'
     dialog('本机 AI','<h3>当前使用离线图谱</h3><p>无需下载模型即可探索、提问和播放讲解。请使用观络桌面版或本机服务管理模型。DeepSeek 密钥仅可在桌面版或本机服务中设置。</p><p>'+features+'</p>'+voicePref+extra)
     const neuralBox=$('dialogBrowserNeuralVoice')
     if(neuralBox)neuralBox.onchange=()=>setBrowserNeuralVoiceEnabled(neuralBox.checked)
     mountClassicByokPanel($('classicByokPanel'))
     return
   }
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
