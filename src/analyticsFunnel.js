// Each step can be reached directly. GA4's ordered exploration applies the
// sequence and counts users, so a skipped demo does not hide an atlas visit.
const active=new Set(['body_interact','layer_change','meridian_play','organ_explore','classic_read',
 'simulation_start','neijing_open','clock_explore','storyboard_play','exploration_resume'])
const day=86400000
export const milestones=['home_view','explore_active','pwa_launch','return_week']
export function funnel(key,send,storage,now=Date.now){
 let engaged=false
 const start=key+'.first',week=key+'.week'
 function visit(page,installed){
   if(page==='home')send('home_view')
   else send('atlas_enter')
   if(installed)send('pwa_launch')
   try{
     const first=Number(storage().getItem(start))
     const today=now()
     if(!Number.isSafeInteger(first)||first<=0||first>today){
       storage().setItem(start,String(today))
       storage().removeItem(week)
     }else if(today-first>=7*day&&today-first<8*day&&!storage().getItem(week)){
       if(send('return_week'))storage().setItem(week,'1')
     }
   }catch{} // Disabled storage must not block the visitor.
 }
 function event(name){
   if(!send(name)||engaged||!active.has(name))return
   engaged=send('explore_active')
 }
 function clear(){
   engaged=false
   try{storage().removeItem(start);storage().removeItem(week)}catch{}
 }
 return {visit,event,clear}
}

// Reduce the referrer to an allowlisted category before it reaches the tag.
export function trafficGroup(referrer){
 if(!referrer)return 'direct'
 try{
   const url=new URL(referrer)
   if(url.origin==='https://michael2008s.github.io'&&url.pathname.startsWith('/TCMHolographic/'))return 'internal'
   const host=url.hostname
   if(/(^|\.)github\.com$/.test(host))return 'github'
   if(/(^|\.)(google\.(com|com\.hk|com\.tw|co\.jp|co\.uk|cn)|bing\.com|baidu\.com|duckduckgo\.com)$/.test(host))return 'search'
   if(/(^|\.)(x\.com|t\.co|weixin\.qq\.com|xiaohongshu\.com|facebook\.com|weibo\.com|linkedin\.com)$/.test(host))return 'social'
 }catch{}
 return 'other'
}
