import {funnel} from './analyticsFunnel.js'
import {observeFeatures} from './analyticsEvents.js'
import {createAnalytics,officialPage} from './analytics.js'
import {clearCookies,privacySettings} from './analyticsPrivacy.js'

if(officialPage(location)&&window.top===window){
 const id=GUANLUO_GA4_ID
 const key='guanluo.ga4.v1.'+id
 const privacy=privacySettings(key,sync)
 const analytics=createAnalytics(id,privacy.allowed)
 const path=funnel(key,analytics.emit,()=>localStorage)
 let counted=false,detach
 function stop(){
   detach?.();detach=null
   analytics.stop()
 }
 function sync(){
   if(!privacy.allowed()){
     stop();path.clear();clearCookies();counted=false
     return
   }
   if(!analytics.start())return stop()
   if(!counted){
     counted=analytics.emit('page_view')
     path.visit(analytics.page,matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)
   }
   detach??=observeFeatures(path.event)
 }
 function check(){privacy.check();sync()}
 window.addEventListener('online',check)
 window.addEventListener('offline',stop)
 window.addEventListener('pagehide',stop)
 window.addEventListener('pageshow',check)
 check()
}
