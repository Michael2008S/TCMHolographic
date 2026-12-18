import {prepareLesson,reading} from './teacher.js'
import {nodes,edges} from './graph.js'
const $=id=>document.getElementById(id)
function button(label,fn){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=fn
 return b
}
export function initTeacher({onView,onEvidence,onGraph,onExit,onEnter}){
 const enabled=document.body.dataset.teacher==='qwen'&&location.origin==='http://127.0.0.1:4176'
 const log=$('transcript'),toggle=$('teacherBtn')
 let active=false,following=false,context=[],abort=null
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
   cancel()
   context=[];log.replaceChildren()
   message(enabled?'本机 Qwen3 · 图谱约束生成':'离线资料模式 · 未启用生成模型','modelNote')
   message(enabled?'可以问一味药归哪些经，或对照两种病机。每次讲解都能查阅依据。':'可按图谱查阅资料。运行项目中的“启动 AI 教师.command”并使用本机页面，即可启用生成讲解。','welcome')
   prompts()
 }
 function cancel(){
   abort?.abort();abort=null
   log.querySelector('.waiting')?.remove()
   $('query').disabled=false
 }
 function close(){
   if(!active)return
   cancel();active=false
   $('classroom').hidden=true;$('info').hidden=false
   toggle.setAttribute('aria-pressed','false')
   $('query').placeholder='输入穴名或提问…'
   $('examples').hidden=false
   document.body.classList.remove('teaching')
   onExit()
 }
 function open(){
   onEnter()
   active=true
   document.body.classList.add('teaching')
   $('classroom').hidden=false;$('info').hidden=true
   toggle.setAttribute('aria-pressed','true')
   $('teacherLabel').textContent=enabled?'AI 教师':'图谱导读'
   $('query').placeholder='提问或继续上一课…'
   $('examples').hidden=true
   if(!log.children.length)reset()
   else prompts()
   log.scrollTop=log.scrollHeight
 }
 function show(id){
   following=true
   try{onView(id)}finally{following=false}
 }
 function render(reply){
   const box=message('','reply')
   const label=document.createElement('small')
   label.textContent=reply.mode==='generated'?'Qwen3 · 图谱约束生成':reply.mode==='notice'?'课程提示':enabled?'图谱导读 · 生成回退':'图谱导读'
   const body=document.createElement('p');body.textContent=reply.text
   box.append(label,body)
   if(reply.ids.length){
     context=reply.ids
     const row=document.createElement('div')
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
     box.append(row)
   }
   prompts(reply.quiz)
   while(log.children.length>26)log.children[2].remove()
   log.scrollTop=log.scrollHeight
 }
 async function ask(q){
   if(!active||abort||!q.trim())return
   const local=prepareLesson(q,context)
   message(q,'student')
   if(!enabled||local.message)return render(reading(local))
   const request=new AbortController()
   abort=request
   $('query').disabled=true
   const waiting=message('正在根据图谱生成讲解…','waiting')
   waiting.append(button('取消',cancel))
   let result=reading(local)
   try{
     const r=await fetch('/teach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,previous:context}),signal:AbortSignal.any([request.signal,AbortSignal.timeout(30000)])})
     if(!r.ok)throw Error()
     const reply=await r.json()
     if(typeof reply.text==='string'&&reply.ids.every(id=>nodes.has(id))&&reply.refs.every(id=>edges.some(e=>e.id===id)))result=reply
   }catch{}
   if(abort!==request)return
   abort=null;waiting.remove();$('query').disabled=false
   render(result)
 }
 toggle.onclick=()=>active?close():open()
 $('exitClass').onclick=close
 $('clearClass').onclick=reset
 return {ask,close,get active(){return active},get following(){return following}}
}
