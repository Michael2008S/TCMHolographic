// Google code runs in its own sandbox without the atlas preload, local HTTP
// headers, cookies, models, permission handlers or access to the user's DOM.
const site='https://desktop.guanluo.invalid/'
const allowedLangs=new Set(['zh-CN','zh-Hant','en','other'])
const allowedModes=new Set(['home','classic','agent','easy'])
function destination(url,id){
 if(url===site)return 'document'
 const u=new URL(url)
 if(u.protocol!=='https:'||u.port||u.username||u.password)return null
 if(u.hostname==='www.googletagmanager.com'&&u.pathname==='/gtag/js'&&u.searchParams.get('id')===id)return 'tag'
 if(['www.google-analytics.com','region1.google-analytics.com','analytics.google.com','region1.analytics.google.com'].includes(u.hostname)&&
   u.pathname==='/g/collect'&&u.searchParams.get('tid')===id)return 'collect'
 return null
}
function safeState(raw){
 const value=raw&&typeof raw==='object'?raw:{}
 return {
   ui_language:allowedLangs.has(value.ui_language)?value.ui_language:'zh-CN',
   entry_mode:allowedModes.has(value.entry_mode)?value.entry_mode:'classic'
 }
}
function fields(meta,state){
 const {platform,deployment}=meta.stats
 return {site_domain:'desktop',app_platform:platform,app_version:meta.version,display_mode:'desktop',
   deployment_type:deployment,install_source:'unknown',traffic_group:'direct',...safeState(state)}
}
function attachStats(page,meta,electron){
 const {BrowserWindow,session}=electron
 const {id,events}=meta.stats
 const allowed=new Set(events)
 const isolated=session.fromPartition('persist:guanluo-ga-'+id)
 let child,ready=false,queue=[],cleared=Promise.resolve()
 isolated.setPermissionCheckHandler(()=>false)
 isolated.setPermissionRequestHandler((_wc,_permission,reply)=>reply(false))
 isolated.webRequest.onBeforeRequest((details,done)=>{
   done({cancel:!destination(details.url,id)})
 })
 isolated.protocol.handle('https',async request=>{
   const route=destination(request.url,id)
   if(route==='document')return new Response('<!doctype html><meta name="referrer" content="no-referrer"><title>观络桌面</title><body></body>',{headers:{'Content-Type':'text/html; charset=utf-8'}})
   if(!route)return Response.error()
   return isolated.fetch(request,{bypassCustomProtocolHandlers:true,redirect:'error'})
 })
 function stop(){
   ready=false
   queue=[]
   if(child&&!child.isDestroyed())child.destroy()
   child=null
 }
 function close(){
   ready=false
   queue=[]
   const win=child
   child=null
   if(win&&!win.isDestroyed()){
     try{win.close()}catch{win.destroy()}
   }
 }
 function submit(name,state){
   if(!allowed.has(name))return
   const clean=safeState(state)
   if(!ready){if(child&&queue.length<64)queue.push([name,clean]);return}
   const args=['event',name,{send_to:id,...fields(meta,clean)}]
   child.webContents.executeJavaScript('gtag(...'+JSON.stringify(args)+')').catch(()=>{})
 }
 async function start(){
   if(child)return
   const win=child=new BrowserWindow({show:false,webPreferences:{session:isolated,backgroundThrottling:false,
     contextIsolation:true,sandbox:true,nodeIntegration:false,webviewTag:false}})
   win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
   win.webContents.on('will-navigate',e=>e.preventDefault())
   try{
     await cleared
     if(win!==child)return
     await win.loadURL(site)
     if(win!==child)return
     const options={send_page_view:false,page_location:site,page_title:'观络桌面',page_referrer:'',
       cookie_domain:'none',cookie_expires:7776000,allow_google_signals:false,allow_ad_personalization_signals:false,...fields(meta)}
     await win.webContents.executeJavaScript(`
       window.dataLayer=[]
       window.gtag=function(){dataLayer.push(arguments)}
       gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
       gtag('set',${JSON.stringify(options)})
       gtag('js',new Date())
       gtag('config',${JSON.stringify(id)},${JSON.stringify(options)})
       const script=document.createElement('script')
       script.src='https://www.googletagmanager.com/gtag/js?id='+${JSON.stringify(id)}
       script.referrerPolicy='no-referrer'
       document.head.append(script);void 0`)
     if(win!==child)return
     ready=true
     for(const [name,clean] of queue.splice(0))submit(name,clean)
   }catch{if(win===child)stop()}
 }
 page.on('ipc-message',(event,channel,name,state)=>{
   if(channel!=='guanluo:stats'||event.senderFrame!==page.mainFrame||page.getURL()!=='http://127.0.0.1:4177/')return
   if(name==='start')return void start()
   if(name==='stop'||name==='clear'){
     stop()
     if(name==='clear')cleared=isolated.clearStorageData().catch(()=>{})
   }else submit(name,state)
 })
 page.on('destroyed',close)
 page.on('render-process-gone',stop)
}
module.exports={attachStats,destination,fields}
