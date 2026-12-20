const errors={
 auth:'密钥验证失败，请检查 API Key。',balance:'DeepSeek 余额不足，请检查账户余额。',denied:'账户无权访问，请检查模型权限。',
 limit:'请求太频繁，请稍后重试。',busy:'本机正在处理另一项设置，请稍后再试。',
 key:'请输入完整的 API Key，密钥中不能有空格。',timeout:'连接超时，请检查网络后重试。',
 provider:'连接或分镜校验失败，请检查网络与模型可用性。',vault:'无法访问系统凭据库，请检查解锁状态和写入权限。Linux 还需安装 secret-tool。'
}
export function deepseekPanel(host,chat){
 const modal=host.closest('dialog')
 host.innerHTML=`<style>
 #dsPanel{margin:16px 0;border:1px solid var(--line);border-radius:16px;padding:14px;display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
 #detail #dsPanel h3,#detail #dsPanel p{margin:0}
 #dsPanel label{display:grid;gap:5px;font-size:14px}
 #dsPanel :is(input,select){box-sizing:border-box;font:inherit;font-size:16px;min-width:0;width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
 #dsPanel .links{margin:0;gap:8px;flex-wrap:wrap}
 #dsPanel button{min-height:42px}
 #dsPanel #dsSave{background:var(--jade);color:var(--bg)}
 #dsPanel small{line-height:1.6}
 #dsPanel output{font-size:14px;color:var(--jade)}
 #dsPanel output[data-error=true]{color:var(--amber)}
 </style>
 <h3>DeepSeek · 云端 API</h3>
 <small id="dsState">正在读取本机设置…</small>
 <label>API Key<input id="dsKey" type="password" autocomplete="new-password" spellcheck="false" autocorrect="off" autocapitalize="off" maxlength="512" placeholder="粘贴 DeepSeek API Key"></label>
 <label>模型<select id="dsModel"><option value="deepseek-flash">Flash · deepseek-flash</option><option value="deepseek-v4-pro">Pro · deepseek-v4-pro</option></select></label>
 <small>测试会向 DeepSeek 发送一次固定的肺部与肺经分镜请求，可能计费。保存无需联网。编排与导读需单独授权，问答会向 DeepSeek 发送提问、当前主题、相关资料和最近三轮对话，可能计费。</small>
 <small id="dsStatus" class="chatMode" role="status"></small>
 <button type="button" id="dsChat" hidden></button>
 <div class="links"><button id="dsTest">测试连接</button><button id="dsSave">保存到本机</button><button id="dsClear" hidden>删除本机配置</button></div>
 <output role="status" id="dsResult"></output>`
 const $=id=>host.querySelector('#ds'+id)
 const input=$('Key'),model=$('Model'),result=$('Result')
 let state,controller
 function message(text,error=false){result.textContent=text;result.dataset.error=String(error)}
 function paintChat(){
   const button=$('Chat')
   button.hidden=!chat.remember||document.body.dataset.sleepFlash!=='true'
   const info=chat.status()
   $('Status').textContent=info.label+'。'+info.session
   $('Status').dataset.mode=info.mode
   button.setAttribute('aria-pressed',String(chat.active))
   button.textContent=chat.active?'Flash 对话已开启 · 点击关闭并清空':'Flash 对话已关闭 · 点击开启'
 }
 $('Chat').onclick=()=>{
   chat.toggle(!chat.active)
   paintChat()
   message('已同步问问 AI 和 AI 教师。')
 }
 function update(data,changed){
   state=data
   const saved=data.source==='device'
   document.body.dataset.planners=data.providers.join(',')
   chat.configureFlash(data.providers.includes('deepseek')&&data.model==='deepseek-flash',changed)
   paintChat()
   model.value=data.model
   $('State').textContent=data.locked?'本机凭据暂时无法读取。'+(data.source==='env'?'正在使用环境变量。':''):
     (saved?'已保存在 '+data.storage+' · '+data.model:data.source==='env'?'使用终端环境变量。保存后优先使用本机配置。':'未配置 · 使用 '+data.storage+' 保存')
   input.placeholder=saved?'已保存，留空沿用原密钥':'粘贴 DeepSeek API Key'
   $('Clear').hidden=!saved&&!data.locked
 }
 async function call(action){
   if(action==='clear'&&!confirm('删除本机保存的 DeepSeek 密钥和模型设置？若设置了环境变量，将恢复使用环境变量。'))return
   const write=action==='test'||action==='save'
   if(write&&!input.value.trim()&&state?.source!=='device'){
     message('请先填写 API Key。',true);input.focus();return
   }
   const controls=host.querySelectorAll('button,input,select')
   controls.forEach(el=>el.disabled=true)
   message(action==='test'?'正在测试连接…':action==='status'?'':'正在处理…')
   controller=new AbortController()
   try{
     const response=await fetch('/settings/deepseek',{method:'POST',headers:{'X-Guanluo':document.body.dataset.models,'Content-Type':'application/json'},
       body:JSON.stringify(write?{action,model:model.value,key:input.value.trim(),consent:action==='test'}:{action}),
       signal:controller.signal,cache:'no-store',redirect:'error'})
     const data=await response.json()
     if(!response.ok)return message(errors[data.error]||'设置请求失败，请刷新页面后再试。',true)
     if(action==='test')return message('连接成功，'+model.value+' 分镜校验通过。测试不会自动保存。')
     input.value=''
     update(data,action!=='status')
     if(data.warning)return message('新配置已生效，但旧凭据未能从系统凭据库删除。',true)
     if(action==='clear')message('本机配置已删除。')
     if(action==='save')message('已保存并生效。重新提问即可使用。')
   }catch(e){
     if(e.name!=='AbortError')message('请检查本机服务，更新或重启后重试。',true)
   }finally{
     controls.forEach(el=>el.disabled=!state)
     if(state?.locked)$('Save').disabled=true
   }
 }
 input.oninput=model.onchange=()=>message('')
 for(const id of ['Test','Save','Clear'])$(id).onclick=()=>call(id.toLowerCase())
 const unbind=chat.subscribe(paintChat)
 modal.addEventListener('close',()=>{unbind();controller?.abort();input.value=''},{once:true})
 call('status')
}
