import {funnel} from './analyticsFunnel.js'
import {observeFeatures} from './analyticsEvents.js'
import {createAnalytics,officialPage} from './analytics.js'

if(officialPage(location)&&window.top===window){
 const id=GUANLUO_GA4_ID
 const key='guanluo.ga4.v1.'+id
 function allowed(){
   try{return localStorage.getItem(key)==='yes'}catch{return false}
 }
 const analytics=createAnalytics(id,allowed)
 const path=funnel(key,analytics.emit,()=>localStorage)
 let counted=false,detach
 function stop(){
   detach?.();detach=null
   analytics.stop()
 }
 function sync(){
   if(!analytics.start())return stop()
   if(!counted){
     counted=analytics.emit('page_view')
     path.visit(analytics.page,matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)
   }
   detach??=observeFeatures(path.event)
 }
 window.addEventListener('storage',sync)
 window.addEventListener('online',sync)
 window.addEventListener('offline',stop)
 window.addEventListener('pagehide',stop)
 window.addEventListener('pageshow',sync)
 sync()
}
