import {ipcRenderer} from 'electron'
import {funnel} from '../src/analyticsFunnel.js'
import {observeFeatures} from '../src/analyticsEvents.js'

// Only loaded in the packaged top-level atlas. The page receives no IPC API.
if(window.top===window&&location.href==='http://127.0.0.1:4177/'){
 window.addEventListener('DOMContentLoaded',()=>{
   const key='guanluo.desktop.analytics'
   let disabled=true,failed=false,active=false,counted=false,detach
   const send=name=>ipcRenderer.send('guanluo:stats',name)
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
       send(disabled||failed?'clear':'stop')
     }else if(!active){
       active=true
       send('start')
       if(!counted){counted=true;send('page_view');path.visit('atlas',false)}
       detach=observeFeatures(path.event)
     }
     render()
   }
   function render(){
     const panel=document.querySelector('#manual')
     if(!panel)return
     let button=panel.querySelector('#desktopStats')
     if(!button){
       const block=document.createElement('div')
       block.innerHTML='<button type="button" id="desktopStats" role="switch"></button><p>联网时向 Google Analytics 发送应用版本、平台及功能使用事件。Google 可获取网络信息。不发送问题、语音、足迹或本机文件。关闭后仍可使用所有功能。</p>'
       panel.prepend(block)
       button=block.querySelector('button')
       button.onclick=()=>{
         try{localStorage.setItem(key,disabled?'on':'off')}catch{failed=true}
         sync()
       }
     }
     const on=!disabled&&!failed
     button.textContent='访问统计 · '+(on?'已开启':'已关闭')
     button.disabled=failed||navigator.globalPrivacyControl===true
     button.setAttribute('aria-checked',String(on))
   }
   const dialog=document.getElementById('dialog')
   if(dialog)new MutationObserver(()=>{if(!dialog.querySelector('#desktopStats'))render()}).observe(dialog,{childList:true,subtree:true})
   document.getElementById('help')?.addEventListener('click',()=>setTimeout(render,0))
   window.addEventListener('online',sync)
   window.addEventListener('offline',sync)
   window.addEventListener('pagehide',()=>send('stop'))
   sync()
 })
}
