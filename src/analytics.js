import {features} from './analyticsEvents.js'
import {milestones,trafficGroup} from './analyticsFunnel.js'
const accepted=new Set(['page_view',...features,...milestones])
const origin='https://michael2008s.github.io'
const root='/TCMHolographic/'
const pages=new Map([[root,'home'],[root+'index.html','home'],[root+'atlas.html','atlas']])
export function officialPage(location){
 return location.origin===origin?pages.get(location.pathname):undefined
}
export const cookiePrefix='guanluo21'
const ads={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}
export function pageFields(page){
 return {
   page_title:page==='home'?'观络官网':'观络图谱',
   page_location:origin+root+(page==='home'?'':'atlas.html'),
   page_referrer:'',ignore_referrer:true
 }
}

// A disposable, empty document keeps the tag's automatic DOM listeners off
// the app's forms. No remote tag is present before the opt-in check succeeds.
export function createAnalytics(id,allowed,win=window){
 const page=officialPage(win.location)
 let frame,tag
 const ready=()=>page&&win.navigator.onLine&&allowed()
 function stop(){
   if(!frame)return
   const child=frame.contentWindow
   if(child)child['ga-disable-'+id]=true
   frame.remove()
   frame=null;tag=null
 }
 function start(){
   if(!ready()){stop();return false}
   if(frame)return true
   const doc=win.document
   frame=doc.createElement('iframe')
   frame.hidden=true
   frame.title='观络访问统计'
   frame.setAttribute('aria-hidden','true')
   frame.referrerPolicy='no-referrer'
   doc.body.append(frame)
   const child=frame.contentWindow
   const inner=child.document
   const meta=inner.createElement('meta')
   meta.name='referrer';meta.content='no-referrer'
   inner.head.append(meta)
   child.dataLayer=[]
   tag=child.gtag=function(){child.dataLayer.push(arguments)}
   tag('consent','default',{...ads,analytics_storage:'denied'})
   tag('consent','update',{...ads,analytics_storage:'granted'})
   tag('js',new Date())
   tag('config',id,{...pageFields(page),send_page_view:false,
     allow_google_signals:false,allow_ad_personalization_signals:false,
     cookie_domain:'none',cookie_path:root,cookie_prefix:cookiePrefix,
     cookie_expires:90*86400,cookie_flags:'SameSite=Lax;Secure'})
   const script=inner.createElement('script')
   script.async=true;script.referrerPolicy='no-referrer'
   script.src='https://www.googletagmanager.com/gtag/js?id='+id
   const owner=frame
   script.onerror=()=>{if(frame===owner)stop()}
   inner.head.append(script)
   return true
 }
 function emit(name){
   if(!accepted.has(name)||!ready()||!tag)return false
   const source=name==='page_view'?{traffic_group:trafficGroup(win.document.referrer)}:{}
   tag('event',name,{send_to:id,...pageFields(page),...source})
   return true
 }
 return {page,start,stop,emit}
}
