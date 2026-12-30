import {officialSites} from './analyticsSites.js'
// Each step can be reached directly. GA4's ordered exploration applies the
// sequence and counts users, so a skipped demo does not hide an atlas visit.
const active=new Set([
 'body_interact','layer_change','meridian_play','organ_explore','classic_read',
 'simulation_start','neijing_open','clock_explore','storyboard_play','exploration_resume',
 'ai_interaction','voice_interaction','agent_mode_enter','time_atlas_open',
 'study_atlas_open','verse_open','creator_open','guide_share'
])
const day=86400000
export const milestones=['home_view','explore_active','pwa_launch','return_visit','return_week']
export function funnel(key,send,storage,now=Date.now){
 let engaged=false
 const start=key+'.first',ret=key+'.return',week=key+'.week'
 function visit(page,installed){
   if(page==='home')send('home_view')
   else send('atlas_enter')
   if(installed)send('pwa_launch')
   try{
     const first=Number(storage().getItem(start))
     const today=now()
     if(!Number.isSafeInteger(first)||first<=0||first>today){
       storage().setItem(start,String(today))
       storage().removeItem(ret)
       storage().removeItem(week)
     }else{
       const elapsed=today-first
       if(elapsed>=day&&!storage().getItem(ret)){
         if(send('return_visit'))storage().setItem(ret,'1')
       }
       if(elapsed>=7*day&&elapsed<14*day&&!storage().getItem(week)){
         if(send('return_week'))storage().setItem(week,'1')
       }
     }
   }catch{} // Disabled storage must not block the visitor.
 }
 function event(name){
   if(!send(name)||engaged||!active.has(name))return
   engaged=send('explore_active')
 }
 function clear(){
   engaged=false
   try{storage().removeItem(start);storage().removeItem(ret);storage().removeItem(week)}catch{}
 }
 return {visit,event,clear}
}

// Reduce the referrer to an allowlisted category before it reaches the tag.
export function trafficGroup(referrer,bases=officialSites){
 if(!referrer)return 'direct'
 const list=Array.isArray(bases)?bases:[bases]
 try{
   const url=new URL(referrer)
   if(list.some(b=>url.href.startsWith(b)))return 'internal'
   const host=url.hostname
   if(/(^|\.)github\.com$/.test(host))return 'github'
   if(/(^|\.)(google\.(com|com\.hk|com\.tw|co\.jp|co\.uk|cn)|bing\.com|baidu\.com|duckduckgo\.com|sogou\.com|so\.com|ecosia\.org|yandex\.(com|ru)|yahoo\.com)$|^search\.brave\.com$/.test(host))return 'search'
   if(/(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|deepseek\.com|kimi\.moonshot\.cn|doubao\.com)$/.test(host))return 'ai_referral'
   if(/(^|\.)(x\.com|t\.co|weixin\.qq\.com|xiaohongshu\.com|facebook\.com|weibo\.com|linkedin\.com|zhihu\.com|bilibili\.com|youtube\.com|youtu\.be|reddit\.com|douyin\.com|threads\.net|instagram\.com|v2ex\.com|juejin\.cn|producthunt\.com|bsky\.app)$|^news\.ycombinator\.com$/.test(host))return 'social'
 }catch{}
 return 'other'
}
