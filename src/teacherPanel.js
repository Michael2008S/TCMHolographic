import {liveSession} from './realtime.js'
import {initVoice} from './voice.js'
import {lecturePlayer} from './lecturePlayer.js'
import {prepareLesson,reading} from './teacher.js'
import {nodes} from './graph.js'
const $=id=>document.getElementById(id)
function button(label,fn){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=fn
 return b
}
export function initTeacher({onView,onEvidence,onGraph,onExit,onEnter,freeze,restore,toast,currentTopic}){
 const enabled=document.body.dataset.teacher==='qwen'&&location.origin==='http://127.0.0.1:4176'
 const log=$('transcript'),toggle=$('teacherBtn')
 let active=false,following=false,context=[],abort=null
 const voice=initVoice({toast,interrupt:()=>{if(active)bargeIn()}})
 const player=lecturePlayer({voice,generate:enabled?generate:null,freeze,
   prepare(){
     if(live)liveStatus('正在聆听 · 可随时插问')
     disarm();live?.discard();cancel()
   },
   display(slide,position){context=[slide.id];show(slide.id,slide);restore(position);prompts()},
   evidence(slide){onEvidence(slide.refs,slide)},
   questions:()=>{if(active)prompts()}
 })
 let live=null,resumeTimer=null,resumable=false
 const liveAvailable=document.body.dataset.dictation==='mac'&&location.origin==='http://127.0.0.1:4176'&&navigator.mediaDevices?.getUserMedia
 $('livePanel').hidden=!liveAvailable
 const liveStatus=text=>{$('liveStatus').textContent=text}
 function disarm(){
   clearTimeout(resumeTimer)
   $('liveStatus').classList.remove('canCancel')
   resumeTimer=null;resumable=false
 }
 function bargeIn(){
   clearTimeout(resumeTimer);resumeTimer=null
   $('liveStatus').classList.remove('canCancel')
   resumable=resumable||player.running
   cancel();player.conversation();voice.stop();voice.stopMic();freeze()
 }
 function answerEnded(){
   if(!live)return
   if(!resumable||!player.paused||!$('autoResume').checked){
     liveStatus('正在聆听 · 可以继续追问')
     return
   }
   liveStatus('3 秒后续讲 · 说话或点此取消')
   $('liveStatus').classList.add('canCancel')
   resumeTimer=setTimeout(()=>{
     $('liveStatus').classList.remove('canCancel')
     if(live&&player.paused&&resumable){
       player.resume()
       liveStatus('正在聆听 · 可随时插问')
     }
   },3000)
 }
 function stopLive(){
   live?.stop()
   disarm()
 }
 function toggleLive(){
   if(live){
     stopLive()
     if(!player.running){voice.stop();cancel()}
     return
   }
   if(!liveAvailable||!active)return
   voice.stopMic()
   $('liveToggle').setAttribute('aria-pressed','true')
   $('liveToggle').querySelector('span').textContent='关闭实时对话'
   $('talk').hidden=true
   $('query').placeholder='直接说话，或打字退出实时模式'
   live=liveSession({
     status:liveStatus,
     interrupt:bargeIn,
     speaking:()=>voice.speaking,
     spoken:()=>voice.spoken,
     submit:text=>ask(text,true),
     closed(reason){
       live=null;disarm()
       $('liveToggle').setAttribute('aria-pressed','false')
       $('liveToggle').querySelector('span').textContent='开启实时对话'
       $('talk').hidden=false
       $('query').placeholder='提问或点麦克风本机听写…'
       liveStatus(reason||'开启后持续听写，停顿即发送给本机教师。建议戴耳机。')
     }
   })
   live.open()
 }
 $('liveToggle').onclick=toggleLive
 $('autoResume').onchange=()=>{if(!$('autoResume').checked&&resumeTimer)cancelResume()}
 function cancelResume(){
   if(!resumeTimer)return
   disarm()
   liveStatus('已取消自动续讲 · 可以继续提问')
 }
 $('liveStatus').onclick=cancelResume
 function interrupt(){
   disarm();live?.discard()
   player.pause();cancel();voice.stop();voice.stopMic()
   if(live)liveStatus('已暂停 · 正在聆听')
 }
 function leave(){stopLive();interrupt()}
 document.addEventListener('keydown',e=>{
   if(!active||$('dialog').open)return
   if(e.key==='Escape'){leave();return}
   if(e.code!=='Space'||e.target.matches('input,textarea,select,button,a'))return
   e.stopImmediatePropagation();e.preventDefault()
   if(e.repeat)return
   if(player.running||voice.speaking||abort)interrupt()
   else if(player.paused)player.resume()
 },true)
 $('voiceStop').onclick=interrupt
 $('autoRead').onclick=()=>{
   const on=$('autoRead').getAttribute('aria-pressed')!=='true'
   $('autoRead').setAttribute('aria-pressed',String(on))
   if(!on&&!$('transcript').hidden&&!live)voice.stop()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
 window.addEventListener('pagehide',leave)
 $('query').addEventListener('input',()=>{
   voice.stopMic()
   if(active){stopLive();cancel();player.conversation();voice.stop()}
 })
 const examples=['甘草和茯苓归经有什么不同','讲讲胃气上逆','肝火犯肺']
 function prompts(quiz=false){
   const choices=!context.length?examples:quiz?['公布答案','讲讲脾肾阳虚']:['再讲讲','考考我','讲讲心肾不交']
   $('suggestions').replaceChildren(...choices.map(q=>button(q,()=>ask(q))))
 }
 function message(text,kind){
   const item=document.createElement('article')
   item.className=kind;item.textContent=text;log.append(item)
   log.scrollTop=log.scrollHeight
   return item
 }
 function reset(){
   stopLive();player.stop();cancel()
   context=[];log.replaceChildren()
   message(enabled?'本机 Qwen3 · 图谱约束生成':'离线资料模式 · 未启用生成模型','modelNote')
   message(liveAvailable?'开启实时对话后，可直接说话打断老师。说“暂停讲课”“继续讲课”或“下一节”控制播放。单次听写仍需核对后发送。':'选择专题开始讲课，或点麦克风单次听写。核对文字后发送。实时对话需要开启 Mac 本机教师服务和中文听写。','welcome')
   if(!enabled)message('本页使用离线讲稿。启动本机 AI 教师服务可启用生成讲解。','welcome')
   prompts()
 }
 function cancel(){
   abort?.abort();abort=null
   log.querySelector('.waiting')?.remove()
   $('query').disabled=false
 }
 function close(){
   stopLive();voice.stopMic()
   if(!active)return
   player.conversation();voice.stop()
   cancel();active=false
   $('classroom').hidden=true;$('info').hidden=false
   toggle.setAttribute('aria-pressed','false')
   $('query').placeholder='输入穴名或提问…'
   $('examples').hidden=false
   document.body.classList.remove('teaching')
   onExit()
 }
 function open(){
   onEnter();voice.stopMic();player.select(currentTopic())
   active=true
   document.body.classList.add('teaching')
   $('classroom').hidden=false;$('info').hidden=true
   toggle.setAttribute('aria-pressed','true')
   $('teacherLabel').textContent=enabled?'AI 教师':'图谱导读'
   $('query').placeholder=document.body.dataset.dictation==='mac'?'提问或点麦克风本机听写…':'提问或继续上一课…'
   $('examples').hidden=true
   if(!log.children.length)reset()
   else prompts()
   log.scrollTop=log.scrollHeight
 }
 function show(id,slide){
   following=true
   try{onView(id,slide)}finally{following=false}
 }
 function render(reply,fromVoice){
   const box=message('','reply')
   const label=document.createElement('small')
   label.textContent=reply.mode==='generated'?'Qwen3 · 图谱约束生成':reply.mode==='notice'?'课程提示':enabled?'图谱导读 · 生成回退':'图谱导读'
   const body=document.createElement('p');body.textContent=reply.text
   box.append(label,body)
   const row=document.createElement('div')
   row.append(button('朗读',()=>{player.pause();voice.speak(reply.text)}))
   if(reply.ids.length){
     context=reply.ids
     if(!reply.quiz){
       for(const id of context){
         const n=nodes.get(id)
         if(n.action)row.append(button(n.name+' · 演示',()=>{show(id);prompts()}))
       }
       row.append(button('依据 '+reply.refs.length,()=>onEvidence(reply.refs)))
       const first=context[0]
       row.append(button('图谱 ↗',()=>onGraph(first)))
       if(nodes.get(first).action)show(first)
     }else row.append(button('公布答案',()=>{context=reply.ids;ask('公布答案')}))
   }
   box.append(row)
   if(fromVoice&&live&&!document.hidden){
     liveStatus('老师正在回答 · 可直接打断')
     voice.speak(reply.text,{done:answerEnded})
   }else if($('autoRead').getAttribute('aria-pressed')==='true'&&!document.hidden)voice.speak(reply.text)
   prompts(reply.quiz)
   while(log.children.length>26)log.children[2].remove()
   log.scrollTop=log.scrollHeight
 }
 async function generate(q,previous,job){
   const local=prepareLesson(q,previous)
   const fallback=reading(local)
   if(!enabled||local.message)return fallback
   try{
     const r=await fetch('/teach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,previous}),signal:AbortSignal.any([job.signal,AbortSignal.timeout(30000)])})
     if(!r.ok)return fallback
     const reply=await r.json()
     if(typeof reply.text==='string'&&reply.text.trim()&&reply.ids.join('|')===local.ids.join('|')&&reply.refs.join('|')===local.refs.join('|'))return reply
   }catch{}
   return fallback
 }
 async function ask(q,fromVoice=false){
   if(!active||!q.trim())return
   cancel()
   if(!fromVoice){disarm();live?.discard()}
   if(player.handle(q)){
     disarm()
     if(live)liveStatus('正在聆听 · 可随时插问')
     return
   }
   player.conversation()
   voice.stop();voice.stopMic()
   message(q,'student')
   const request=abort=new AbortController()
   if(fromVoice)liveStatus('正在准备回答 · 可直接打断')
   const waiting=message('正在根据图谱生成讲解…','waiting')
   waiting.append(button('取消',interrupt))
   const result=await generate(q,context,request)
   if(abort!==request)return
   abort=null;waiting.remove();$('query').disabled=false
   render(result,fromVoice)
 }
 toggle.onclick=()=>active?close():open()
 $('exitClass').onclick=close
 $('clearClass').onclick=reset
 return {ask,close,interrupt:leave,stopMic:voice.stopMic,get active(){return active},get following(){return following}}
}
