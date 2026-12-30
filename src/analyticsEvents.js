// Only constant event names leave this module. No labels, IDs, user text,
// DOM objects, audio, timestamps or model parameters are forwarded.
export const features=[
 'demo_start','demo_complete','atlas_enter','body_interact','layer_change',
 'meridian_play','organ_explore','classic_read','simulation_start','neijing_open',
 'clock_explore','ai_interaction','voice_interaction','storyboard_play',
 'pwa_install','exploration_save','exploration_resume',
 'agent_mode_enter','time_atlas_open','study_atlas_open','verse_open','creator_open','guide_share'
]
export function observeFeatures(send){
 const controls=new AbortController()
 const on=(el,name,callback)=>el?.addEventListener(name,callback,{signal:controls.signal,passive:true})
 const byId=id=>document.getElementById(id)
 const observers=[]
 function when(id,attr,active,name){
   const el=byId(id)
   if(!el)return
   let prior=active(el)
   const observer=new MutationObserver(()=>{
     const current=active(el)
     if(current&&!prior)send(name)
     prior=current
   })
   observer.observe(el,{attributes:true,attributeFilter:Array.isArray(attr)?attr:[attr]})
   observers.push(observer)
 }
 // Dynamically created dialogs and panels emit fixed names on window.
 for(const name of ['demo_start','demo_complete','exploration_save','exploration_resume','neijing_open',
   'agent_mode_enter','time_atlas_open','study_atlas_open','verse_open','creator_open','guide_share','ai_interaction']){
   on(window,'guanluo:'+name,()=>send(name))
 }
 on(window,'appinstalled',()=>send('pwa_install'))
 const canvas=byId('atlas')
 if(canvas){
   let first=true,start
   const interact=()=>{
     if(first){first=false;send('body_interact')}
   }
   on(canvas,'pointerdown',e=>{start=[e.pointerId,e.clientX,e.clientY]})
   on(canvas,'pointermove',e=>{
     if(first&&start&&e.pointerId===start[0]&&Math.hypot(e.clientX-start[1],e.clientY-start[2])>5)interact()
   })
   for(const name of ['pointerup','pointercancel','lostpointercapture'])on(canvas,name,()=>{start=null})
   on(canvas,'wheel',interact)
   for(const id of ['plus','minus','spin'])on(byId(id),'click',interact)
   on(canvas,'keydown',e=>{if(/^Arrow/.test(e.key))interact()})
   on(byId('layers'),'change',()=>send('layer_change'))
   on(byId('layers'),'click',e=>{
     if(e.target.closest('#xraySwitch,[data-preset],#symbolFit'))send('layer_change')
   })
   when('play',['data-playing','aria-label'],el=>el.dataset?.playing==='true'||el.getAttribute('aria-label')==='暂停循行','meridian_play')
   when('closeViews','hidden',el=>!el.hidden&&!document.body.classList.contains('projecting'),'organ_explore')
   when('reading','hidden',el=>!el.hidden,'classic_read')
   when('labViews','hidden',el=>!el.hidden,'simulation_start')
   when('projection','hidden',el=>!el.hidden,'storyboard_play')
   when('talk','aria-pressed',el=>el.getAttribute('aria-pressed')==='true','voice_interaction')
   when('liveToggle','aria-pressed',el=>el.getAttribute('aria-pressed')==='true','voice_interaction')
   when('turnLive','aria-pressed',el=>el.getAttribute('aria-pressed')==='true','voice_interaction')
   when('eyebrow','data-hour',el=>el.hasAttribute('data-hour'),'clock_explore')
   for(const id of ['pocketForm','turnForm','ask']){
     on(byId(id),'submit',()=>{
       if(id!=='ask'||document.body.classList.contains('teaching'))send('ai_interaction')
     })
   }
   on(byId('pocketExamples'),'click',e=>{if(e.target.closest('button'))send('ai_interaction')})
 }
 return ()=>{controls.abort();for(const ob of observers)ob.disconnect()}
}
