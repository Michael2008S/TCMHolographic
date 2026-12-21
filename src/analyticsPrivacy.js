import {cookiePrefix} from './analytics.js'

export function clearCookies(doc=document,root='/TCMHolographic/'){
 try{
   for(const pair of doc.cookie.split(';')){
     const name=pair.trim().split('=')[0]
     if(!name.startsWith(cookiePrefix)||!/^[\w-]+$/.test(name))continue
     for(const path of new Set([root,root.slice(0,-1)||'/'])){
       doc.cookie=name+'=; Max-Age=0; Path='+path+'; Secure; SameSite=Lax'
     }
   }
 }catch{} // The browser can prohibit access to cookies entirely.
}

export function privacySettings(key,onChange){
 const globalKey='guanluo.ga4.disabled'
 const panel=document.createElement('div')
 panel.id='gaPrivacy'
 panel.innerHTML=`<style>
 #installation #gaPrivacy{margin:12px 0;border-top:1px solid #335356;padding-top:12px}
 #installation #gaSettings{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:9px 13px;background:#18383e;color:#caeee5;border:1px solid #49857c;border-radius:12px;cursor:pointer}
 #gaSettings strong{flex:none}
 #gaSettings[aria-checked=true] strong{color:#8fe6cc}
 #installation #gaSettings:disabled{opacity:.7;cursor:default}
 #installation #gaPrivacy p{font-size:13px;line-height:1.6;margin:8px 0}
 </style>
 <button type="button" id="gaSettings" role="switch" aria-label="访问统计" aria-describedby="gaNotice gaStatus"><span>隐私设置 · 访问统计</span><strong></strong></button>
 <p id="gaNotice">此应用使用 Google Analytics 和统计 Cookie 了解访问量、功能使用和回访。Google 可获取设备、浏览器和网络信息。统计不包含提问原文、语音、病情或足迹详情。关闭后仍可使用全部功能。</p>
 <p id="gaStatus" role="status"></p>`
 document.querySelector('#installation footer').before(panel)
 const button=panel.querySelector('button'),status=panel.querySelector('#gaStatus')
 const notice=panel.querySelector('#gaNotice'),cn=notice.textContent
 const t=(simple,traditional,english)=>document.documentElement.lang==='en'?english:document.documentElement.lang==='zh-Hant'?traditional:simple
 function labels(){
   document.getElementById('installAtlas').title=t('安装、离线与隐私设置','安裝、離線與隱私設定','Installation, offline access and privacy')
   button.setAttribute('aria-label',t('访问统计','瀏覽統計','Usage statistics'))
   button.querySelector('span').textContent=t('隐私设置 · 访问统计','隱私設定 · 瀏覽統計','Privacy · Usage statistics')
   notice.textContent=t(cn,
     '此應用程式使用 Google Analytics 和統計 Cookie 瞭解瀏覽量、功能使用和回訪。Google 可取得裝置、瀏覽器和網路資訊。統計不包含提問原文、語音、病情或足跡詳情。關閉後仍可使用全部功能。',
     'This app uses Google Analytics and cookies to measure visits, feature use and return visits. Google may receive device, browser and network information. Statistics exclude your questions, voice recordings, health details and individual study entries. All features work with statistics off.')
   check()
 }
 let failed=false
 const blocked=()=>navigator.globalPrivacyControl===true
 function allowed(){
   if(failed||blocked())return false
   try{
     const saved=localStorage.getItem(key)
     return localStorage.getItem(globalKey)===null&&(saved===null||saved==='yes')
   }catch{failed=true;return false}
 }
 function check(){
   const enabled=allowed()
   button.setAttribute('aria-checked',String(enabled))
   button.querySelector('strong').textContent=enabled?t('已开启','已開啟','On'):t('已关闭','已關閉','Off')
   button.disabled=blocked()||failed
   status.textContent=blocked()?t('浏览器已启用全局隐私控制。','瀏覽器已啟用全域隱私控制。','Global Privacy Control is enabled in your browser.'):
     failed?t('无法保存设置，本页统计已关闭。','無法儲存設定，此頁統計已關閉。','Could not save settings. Statistics are off for this page.'):''
   status.hidden=!status.textContent
 }
 button.onclick=()=>{
   if(blocked())return
   const enable=!allowed()
   try{
     if(!enable)localStorage.setItem(globalKey,'1')
     localStorage.setItem(key,enable?'yes':'no')
     if(enable)localStorage.removeItem(globalKey)
   }catch{failed=true}
   check();onChange()
 }
 window.addEventListener('storage',e=>{
   if(e.key!==key&&e.key!==globalKey&&e.key!==null)return
   check();onChange()
 })
 labels()
 new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 return {allowed,check}
}
