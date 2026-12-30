import {ipcRenderer} from 'electron'
import {funnel} from '../src/analyticsFunnel.js'
import {observeFeatures} from '../src/analyticsEvents.js'

// Only loaded in the packaged top-level atlas. The page receives no IPC API.
if(window.top===window&&location.href==='http://127.0.0.1:4177/'){
 window.addEventListener('DOMContentLoaded',()=>{
   const key='guanluo.desktop.analytics'
   let disabled=true,failed=false,active=false,counted=false,detach
   const t=(simple,traditional,english)=>document.documentElement.lang==='en'?english:document.documentElement.lang==='zh-Hant'?traditional:simple
   const metaState=()=>{
     const lang=document.documentElement.lang
     const ui_language=lang==='en'?'en':lang==='zh-Hant'?'zh-Hant':!lang||lang==='zh-CN'?'zh-CN':'other'
     const cls=document.body?.classList
     const entry_mode=cls?.contains('agentFirst')?'agent':cls?.contains('easyView')?'easy':'classic'
     return {ui_language,entry_mode}
   }
   const control=name=>ipcRenderer.send('guanluo:stats',name)
   const send=name=>ipcRenderer.send('guanluo:stats',name,metaState())
   const path=funnel(key,name=>{
     if(!active)return false
     send(name)
     return true
   },()=>localStorage)
   function sync(){
     try{disabled=localStorage.getItem(key)==='off'||navigator.globalPrivacyControl===true}
     catch{failed=true}
     if(disabled||failed||!navigator.onLine){
       detach?.()
       detach=null
       active=false
       if(disabled||failed){path.clear();counted=false}
       control(disabled||failed?'clear':'stop')
     }else if(!active){
       active=true
       control('start')
       if(!counted){counted=true;send('page_view');path.visit('atlas',false)}
       detach=observeFeatures(path.event)
     }
     render()
   }
   function render(){
     const panel=document.querySelector('#manual')
     if(!panel)return
     let button=panel.querySelector('#desktopStats'),note=panel.querySelector('#desktopStatsNote')
     if(!button){
       const block=document.createElement('div')
       block.innerHTML='<button type="button" id="desktopStats" role="switch"></button><p id="desktopStatsNote"></p>'
       panel.prepend(block)
       button=block.querySelector('button')
       note=block.querySelector('p')
       button.onclick=()=>{
         try{localStorage.setItem(key,disabled?'on':'off')}catch{failed=true}
         sync()
       }
     }
     const on=!disabled&&!failed
     button.textContent=t('访问统计 · ','瀏覽統計 · ','Usage statistics · ')+(on?t('已开启','已開啟','On'):t('已关闭','已關閉','Off'))
     note.textContent=t(
       '联网时向 Google Analytics 发送应用版本、平台及功能使用事件。Google 可获取网络信息。不发送问题、语音、足迹或本机文件。关闭后仍可使用所有功能。',
       '連網時向 Google Analytics 傳送應用程式版本、平台及功能使用事件。Google 可取得網路資訊。不傳送問題、語音、足跡或本機檔案。關閉後仍可使用所有功能。',
       'When online, sends app version, platform and feature usage events to Google Analytics. Google may receive network information. Questions, voice recordings, study history and local files are never sent. All features work with statistics off.'
     )
     button.disabled=failed||navigator.globalPrivacyControl===true
     button.setAttribute('aria-checked',String(on))
   }
   const dialog=document.getElementById('dialog')
   if(dialog)new MutationObserver(()=>{if(!dialog.querySelector('#desktopStats'))render()}).observe(dialog,{childList:true,subtree:true})
   new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
   document.getElementById('help')?.addEventListener('click',()=>setTimeout(render,0))
   window.addEventListener('online',sync)
   window.addEventListener('offline',sync)
   sync()
 })
}
