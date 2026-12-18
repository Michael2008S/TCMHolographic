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
export function initTeacher({onView,onEvidence,onGraph,onExit,onEnter,freeze,toast,currentTopic}){
 const enabled=document.body.dataset.teacher==='qwen'&&location.origin==='http://127.0.0.1:4176'
 const log=$('transcript'),toggle=$('teacherBtn')
 let active=false,following=false,context=[],abort=null
 const voice=initVoice({toast,interrupt:()=>{if(active)player.conversation()}})
 const player=lecturePlayer({voice,generate:enabled?generate:null,freeze,
   prepare:cancel,
   display(slide){context=[slide.id];show(slide.id,slide);prompts()},
   evidence(slide){onEvidence(slide.refs,slide)},
   questions:()=>{if(active)prompts()}
 })
 function interrupt(){
   player.pause();voice.stop();voice.stopMic()
 }
 $('voiceStop').onclick=interrupt
 $('autoRead').onclick=()=>{
   const on=$('autoRead').getAttribute('aria-pressed')!=='true'
   $('autoRead').setAttribute('aria-pressed',String(on))
   if(!on&&!$('transcript').hidden)voice.stop()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()})
 window.addEventListener('pagehide',interrupt)
 $('query').addEventListener('input',()=>{
   voice.stopMic()
   if(active){player.conversation();voice.stop()}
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
   player.stop();cancel()
   context=[];log.replaceChildren()
   message(enabled?'本机 Qwen3 · 图谱约束生成':'离线资料模式 · 未启用生成模型','modelNote')
   message('选择专题开始讲课，或点麦克风提问。听写后请核对文字再发送。插问后点「继续讲课」返回当前句。','welcome')
   if(!enabled)message('本页使用离线讲稿。启动本机 AI 教师服务可启用生成讲解。','welcome')
   prompts()
 }
 function cancel(){
   abort?.abort();abort=null
   log.querySelector('.waiting')?.remove()
   $('query').disabled=false
 }
 function close(){
   voice.stopMic()
   if(!active)return
   player.stop()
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
 function render(reply){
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
   if($('autoRead').getAttribute('aria-pressed')==='true'&&!document.hidden)voice.speak(reply.text)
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
 async function ask(q){
   if(!active||abort||!q.trim())return
   if(player.handle(q))return
   player.conversation()
   voice.stop();voice.stopMic()
   message(q,'student')
   const request=abort=new AbortController()
   $('query').disabled=true
   const waiting=message('正在根据图谱生成讲解…','waiting')
   waiting.append(button('取消',cancel))
   const result=await generate(q,context,request)
   if(abort!==request)return
   abort=null;waiting.remove();$('query').disabled=false
   render(result)
 }
 toggle.onclick=()=>active?close():open()
 $('exitClass').onclick=close
 $('clearClass').onclick=reset
 return {ask,close,interrupt,stopMic:voice.stopMic,get active(){return active},get following(){return following}}
}
