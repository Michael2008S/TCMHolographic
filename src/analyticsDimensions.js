import {trafficGroup} from './analyticsFunnel.js'

export function standalone(win){
 return Boolean(win.matchMedia?.('(display-mode: standalone)').matches||win.navigator.standalone)
}

export function uiLanguage(doc){
 const lang=doc?.documentElement?.lang
 if(lang==='en')return 'en'
 if(lang==='zh-Hant')return 'zh-Hant'
 if(!lang||lang==='zh-CN')return 'zh-CN'
 return 'other'
}

export function entryMode(win,page){
 if(page==='home')return 'home'
 if(win?.document?.body?.classList?.contains('agentFirst'))return 'agent'
 if(win?.document?.body?.classList?.contains('easyView'))return 'easy'
 return 'classic'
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
   traffic_group:trafficGroup(win.document?.referrer||'',config.bases||site.base),
   display_mode:installed?'standalone':'browser',
   ui_language:uiLanguage(win.document),
   entry_mode:entryMode(win,site.page)
 }
}
