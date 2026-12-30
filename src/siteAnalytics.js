import {funnel} from './analyticsFunnel.js'
import {observeFeatures} from './analyticsEvents.js'
import {webDimensions,standalone} from './analyticsDimensions.js'
import {matchSite} from './analyticsSites.js'
import {createAnalytics} from './analytics.js'
import {clearCookies,privacySettings} from './analyticsPrivacy.js'

const config=GUANLUO_STATS
const site=matchSite(location,config.bases)
if(site&&window.top===window){
 const {id}=config
 const key='guanluo.ga4.v1.'+id
 const privacy=privacySettings(key,sync)
 const analytics=createAnalytics(id,privacy.allowed,window,site,name=>webDimensions(window,site,config,name))
 const path=funnel(key,analytics.emit,()=>localStorage)
 // Old releases only support the worker header. New ones signal the exact
 // automatic reload in this tab, including on browsers without Server-Timing.
 // Keep feature tracking enabled while continuing the original visit.
 const navigation=performance.getEntriesByType?.('navigation')[0]
 let counted=navigation?.serverTiming?.some(t=>t.name==='guanluo_update')??false,detach
 const transfer=key+'.upgrade.'+site.root
 try{
   const value=sessionStorage.getItem(transfer)
   sessionStorage.removeItem(transfer)
   if(value&&navigation?.type==='reload'){
     const [page,time]=JSON.parse(value)
     const age=Date.now()-time
     if(page===site.page&&age>=0&&age<60000)counted=true
   }
 }catch{}
 window.addEventListener('guanluo:upgrade-reload',()=>{
   if(!counted||!privacy.allowed())return
   try{sessionStorage.setItem(transfer,JSON.stringify([site.page,Date.now()]))}catch{}
 })
 function detachFeatures(){
   detach?.();detach=null
 }
 function stop(){
   detachFeatures()
   analytics.stop()
 }
 function sync(){
   if(!privacy.allowed()){
     stop();path.clear();clearCookies(document,site.root);counted=false
     try{localStorage.removeItem('guanluo.ga4.install.'+id)}catch{}
     return
   }
   if(!analytics.start())return stop()
   if(!counted){
     counted=analytics.emit('page_view')
     path.visit(analytics.page,standalone(window))
   }
   detach??=observeFeatures(path.event)
 }
 function check(){privacy.check();sync()}
 window.addEventListener('online',check)
 window.addEventListener('offline',stop)
 // Let the inner ga.html frame flush queued beacons on pagehide.
 window.addEventListener('pagehide',detachFeatures)
 window.addEventListener('pageshow',check)
 check()
}
