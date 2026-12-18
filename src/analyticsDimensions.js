import {trafficGroup} from './analyticsFunnel.js'

export function standalone(win){
 return Boolean(win.matchMedia?.('(display-mode: standalone)').matches||win.navigator.standalone)
}

// Never include raw referrers, query strings, a UA string or user-entered labels.
export function webDimensions(win,site,config,event){
 const installed=standalone(win)
 const key='guanluo.ga4.install.'+config.id
 let observed=event==='pwa_install'
 try{
   if(observed)win.localStorage.setItem(key,'browser')
   else observed=win.localStorage.getItem(key)==='browser'
 }catch{}
 return {
   site_domain:site.hostname,
   app_platform:installed?'pwa':'web',
   app_version:config.version,
   install_source:observed?'browser':installed?'unknown':'not_applicable',
   deployment_type:config.deployment,
   traffic_group:trafficGroup(win.document.referrer,site.base),
   display_mode:installed?'standalone':'browser'
 }
}
