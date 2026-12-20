const errors={
 auth:'密钥验证失败，请检查 API Key。',balance:'云端账户余额不足，请检查额度或切换密钥。',denied:'账户无权访问，请检查密钥与模型权限。',
 limit:'请求太频繁或全部密钥额度已用尽，请稍后重试。',busy:'本机正在处理另一项设置，请稍后再试。',
 key:'请输入完整的 API Key，密钥中不能有空格。',model:'模型名称格式不正确：1 到 128 个字符，不能含空格或中文。',
 base:'接口地址须为 https 开头（本机可用 http），且不能带账号、密码或查询参数。',
 timeout:'连接超时，请检查网络后重试。',
 provider:'连接或分镜校验失败，请检查网络、接口地址与模型可用性。',vault:'无法访问系统凭据库，请检查解锁状态和写入权限。Linux 还需安装 secret-tool。'
}
const DEFAULT_BASE_URL='https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1'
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
 <h3>云端模型 · OpenAI 兼容接口</h3>
 <small id="dsState">正在读取本机设置…</small>
 <label>模型名称<input id="dsModel" type="text" list="dsModelList" spellcheck="false" autocorrect="off" autocapitalize="off" maxlength="128" placeholder="例如 deepseek-v4.1-flash、deepseek-chat、qwen-plus"></label>
 <datalist id="dsModelList">
  <option value="deepseek-v4.1-flash"></option><option value="deepseek-chat"></option><option value="deepseek-reasoner"></option>
  <option value="qwen-plus"></option><option value="qwen-max"></option><option value="glm-4-flash"></option><option value="moonshot-v1-8k"></option>
 </datalist>
 <label>接口地址 Base URL<input id="dsBase" type="url" spellcheck="false" autocorrect="off" autocapitalize="off" maxlength="512" placeholder="${DEFAULT_BASE_URL}"></label>
 <label>API Key<input id="dsKey" type="password" autocomplete="new-password" spellcheck="false" autocorrect="off" autocapitalize="off" maxlength="512" placeholder="粘贴云端 API Key"></label>
 <small>三项均可自行填写，须与同一服务商匹配。接口地址填到版本前缀即可（程序自动追加 /chat/completions），留空使用默认地址。测试会发送一次固定的肺部与肺经分镜请求，可能计费；保存无需联网。保存后顾问助手、问问 AI 与分镜编排均使用此配置；未配置或失败时保留本机图谱检索。</small>
 <button type="button" id="dsChat" hidden></button>
 <div class="links"><button id="dsTest">测试连接</button><button id="dsSave">保存到本机</button><button id="dsClear" hidden>删除本机配置</button></div>
 <output role="status" id="dsResult"></output>`
 const $=id=>host.querySelector('#ds'+id)
 const input=$('Key'),model=$('Model'),base=$('Base'),result=$('Result')
 let state,controller
 function message(text,error=false){result.textContent=text;result.dataset.error=String(error)}
 function paintChat(){
  const button=$('Chat')
  button.hidden=!chat.remember||!document.body.dataset.sleepFlash||document.body.dataset.sleepFlash==='false'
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
  chat.configureFlash(data.providers.includes('deepseek'),changed)
  paintChat()
  // 已保存的配置回填；未保存时显示当前生效值作为起点，方便直接修改。
  if(saved){model.value=data.model;base.value=data.baseUrl&&data.baseUrl!==data.defaultBaseUrl?data.baseUrl:''}
  else{model.value=data.model;base.value=''}
  model.placeholder=data.model
  base.placeholder=data.baseUrl
  $('State').textContent=data.locked?'本机凭据暂时无法读取。'+(data.source==='env'?'正在使用环境变量。':''):
   (saved?'已保存在 '+data.storage+' · '+data.model+(data.baseUrl&&data.baseUrl!==data.defaultBaseUrl?' · 自定义接口地址':' · 默认接口地址'):
    data.source==='env'?'使用终端环境变量 · '+data.model+'。保存后优先使用本机配置。':'未配置 · 使用 '+data.storage+' 保存')
  input.placeholder=saved?'已保存，留空沿用原密钥':'粘贴云端 API Key'
  $('Clear').hidden=!saved&&!data.locked
 }
 async function call(action){
  if(action==='clear'&&!confirm('删除本机保存的云端密钥、模型和接口地址？若设置了环境变量密钥池，将恢复使用环境变量。'))return
  const write=action==='test'||action==='save'
  if(write&&!input.value.trim()&&state?.source!=='device'){
   message('请先填写 API Key。',true);input.focus();return
  }
  if(write&&model.value.trim()&&/[\s\u4e00-\u9fff]/.test(model.value.trim())){
   message(errors.model,true);model.focus();return
  }
  if(write&&base.value.trim()&&!/^https?:\/\/\S+$/i.test(base.value.trim())){
   message(errors.base,true);base.focus();return
  }
  const controls=host.querySelectorAll('button,input,select')
  controls.forEach(el=>el.disabled=true)
  message(action==='test'?'正在测试连接…':action==='status'?'':'正在处理…')
  controller=new AbortController()
  try{
   const response=await fetch('/settings/deepseek',{method:'POST',headers:{'X-Guanluo':document.body.dataset.models,'Content-Type':'application/json'},
     body:JSON.stringify(write?{action,model:model.value.trim(),baseUrl:base.value.trim(),key:input.value.trim(),consent:action==='test'}:{action}),
     signal:controller.signal,cache:'no-store',redirect:'error'})
   const data=await response.json()
   if(!response.ok)return message(errors[data.error]||'设置请求失败，请刷新页面后再试。',true)
   if(action==='test')return message('连接成功，'+(model.value.trim()||state.model)+' 响应正常。测试不会自动保存。')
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
 input.oninput=model.oninput=base.oninput=()=>message('')
 for(const id of ['Test','Save','Clear'])$(id).onclick=()=>call(id.toLowerCase())
 modal.addEventListener('close',()=>{controller?.abort();input.value=''},{once:true})
 call('status')
}
