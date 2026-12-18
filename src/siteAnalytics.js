import {createAnalytics,officialPage} from './analytics.js'

if(officialPage(location)&&window.top===window){
 const id=GUANLUO_GA4_ID
 const key='guanluo.ga4.v1.'+id
 function allowed(){
   try{return localStorage.getItem(key)==='yes'}catch{return false}
 }
 const analytics=createAnalytics(id,allowed)
 let counted=false
 function sync(){
   if(analytics.start()&&!counted)counted=analytics.emit('page_view')
 }
 window.addEventListener('storage',sync)
 window.addEventListener('online',sync)
 window.addEventListener('offline',analytics.stop)
 window.addEventListener('pagehide',analytics.stop)
 window.addEventListener('pageshow',sync)
 sync()
}
