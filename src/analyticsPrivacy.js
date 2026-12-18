import {cookiePrefix} from './analytics.js'

export function clearCookies(doc=document){
 try{
   for(const pair of doc.cookie.split(';')){
     const name=pair.trim().split('=')[0]
     if(!name.startsWith(cookiePrefix)||!/^[\w-]+$/.test(name))continue
     for(const path of ['/TCMHolographic/','/TCMHolographic','/']){
       doc.cookie=name+'=; Max-Age=0; Path='+path+'; Secure; SameSite=Lax'
     }
   }
 }catch{} // The browser can prohibit access to cookies entirely.
}

export function consentDialog(key,onChange){
 const prompt=document.createElement('dialog')
 prompt.id='gaPrivacy'
 prompt.setAttribute('aria-labelledby','gaTitle')
 prompt.setAttribute('aria-describedby','gaNotice')
 prompt.innerHTML=`<style>
 #gaPrivacy{box-sizing:border-box;margin:auto;position:fixed;inset:0;width:min(440px,92vw);max-height:88dvh;overflow:auto;padding:clamp(18px,5vw,28px);background:#0d222b;color:#edf8f6;font:15px/1.8 system-ui,sans-serif;border-radius:22px;border:1px solid #40716d;box-shadow:0 20px 80px #0008}
 #gaPrivacy::backdrop{background:#030c12ae;backdrop-filter:blur(5px)}
 #gaPrivacy small,#gaPrivacy summary{color:#90dfcd}
 #gaPrivacy h2{font:600 23px/1.5 serif;letter-spacing:.04em;margin:6px 0 12px}
 #gaPrivacy p{margin:8px 0;color:#d1e0e3}
 #gaPrivacy summary{cursor:pointer;padding:6px 0;font-size:14px}
 #gaPrivacy .gaChoice{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
 #gaPrivacy button,#installation #gaSettings{font:500 14px/1.5 system-ui,sans-serif;background:#18383e;color:#caeee5;border:1px solid #49857c;border-radius:12px;min-height:46px;padding:8px;cursor:pointer}
 #gaPrivacy button{flex:1 0 113px}
 #gaPrivacy button:hover,#gaPrivacy button:focus-visible,#installation #gaSettings:hover{background:#23544f;outline:2px solid #90dfcd}
 #gaPrivacy button:disabled{opacity:.55;cursor:default}
 #gaPrivacy details p,#gaPrivacy #gaStatus{font-size:13px;color:#b2cad3}
 #installation #gaSettings{width:100%;margin:8px 0}
 </style>
 <small>观络　/　隐私设置</small>
 <h2 id="gaTitle">允许使用访问统计吗？</h2>
 <p id="gaNotice">同意后，官网会使用 Google Analytics 和统计 Cookie，了解页面访问、功能使用和回访情况。拒绝也能使用全部功能。</p>
 <details><summary>哪些信息会被统计？</summary>
 <p>Google 会收到设备、浏览器、访问时间、粗略地区和功能事件等信息。网络连接会向 Google 提供 IP 地址。观络不向统计服务发送提问、语音、病情、具体部位、学习内容或足迹详情。</p>
 <p>统计 Cookie 设置为 90 天。授权选择和计算回访的首次访问时间保存在此浏览器中。撤回后停止统计并清除本机统计标记，已发出的数据无法从此处撤回。离线操作不补报。</p></details>
 <p id="gaStatus" role="status"></p>
 <div class="gaChoice"><button id="gaDeny" autofocus>仅用必要功能</button><button id="gaAccept">同意统计</button></div>`
 document.body.append(prompt)
 const settings=document.createElement('button')
 settings.id='gaSettings';settings.type='button'
 const install=document.getElementById('installation')
 install.querySelector('footer').before(settings)
 document.getElementById('installAtlas').title='安装、离线与隐私设置'
 const deny=prompt.querySelector('#gaDeny'),accept=prompt.querySelector('#gaAccept')
 const status=prompt.querySelector('#gaStatus')
 let revoked=false
 const blocked=()=>navigator.globalPrivacyControl===true
 function state(){
   if(revoked||blocked())return 'no'
   try{return localStorage.getItem(key)}catch{return 'no'}
 }
 const allowed=()=>state()==='yes'
 function refresh(){
   const enabled=allowed()
   settings.textContent='隐私设置 · 访问统计'+(enabled?'已开启':'已关闭')
   deny.textContent=enabled?'撤回同意':'仅用必要功能'
   accept.textContent=enabled?'保持开启':'同意统计'
   accept.disabled=blocked()
   status.textContent=blocked()?'浏览器已启用全局隐私控制，访问统计保持关闭。':'随时可在顶部「安装」或「离线」面板中更改。'
 }
 function choose(yes){
   if(yes&&blocked())return
   revoked=!yes
   try{localStorage.setItem(key,yes?'yes':'no')}catch{
     if(yes){
       revoked=true;onChange()
       status.textContent='此浏览器无法保存授权选择，统计保持关闭。'
       return
     }
     try{localStorage.removeItem(key)}catch{}
   }
   prompt.close()
   refresh();onChange()
 }
 settings.onclick=()=>{refresh();prompt.showModal()}
 deny.onclick=()=>choose(false)
 accept.onclick=()=>choose(true)
 prompt.oncancel=e=>{
   if(!state()){e.preventDefault();choose(false)}
 }
 function check(){
   refresh()
   if(!state()&&navigator.onLine&&!prompt.open&&!document.querySelector('dialog[open]'))prompt.showModal()
 }
 window.addEventListener('storage',e=>{
   if(e.key!==key&&e.key!==null)return
   revoked=false
   prompt.close()
   refresh();onChange()
 })
 return {allowed,check}
}
