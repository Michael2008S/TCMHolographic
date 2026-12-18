import {funnel} from './analyticsFunnel.js'
import {observeFeatures} from './analyticsEvents.js'
import {matchSite} from './analyticsSites.js'
import {createAnalytics} from './analytics.js'
import {clearCookies,privacySettings} from './analyticsPrivacy.js'

const config=GUANLUO_STATS
const site=matchSite(location,config.bases)
if(site&&window.top===window){
 const {id}=config
 const key='guanluo.ga4.v1.'+id
 const privacy=privacySettings(key,sync)
 const analytics=createAnalytics(id,privacy.allowed,window,site)
 const path=funnel(key,analytics.emit,()=>localStorage)
 let counted=false,detach
 function stop(){
   detach?.();detach=null
   analytics.stop()
 }
 function sync(){
   if(!privacy.allowed()){
     stop();path.clear();clearCookies(document,site.root);counted=false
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
