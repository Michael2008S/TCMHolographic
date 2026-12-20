import {appendShotProof,proofForEdges} from './shotEvidence.js'
import {local,cloudOnly} from './models.js'
import {atlasFact,checked,guard,retrieve,notices,views,library} from './chatKnowledge.js'

const scope='开启后，问问 AI 和 AI 教师共用本次会话。提问（含听写文字）、本次会话最近三轮问答（含图谱查表结果）、当前主题和相关图谱资料将发送给 DeepSeek，可能计费。音频留在本机。请勿输入个人病情或身份信息。'
const $=id=>document.getElementById(id)
export function dialogue(currentView=()=>'none'){
 const available=()=>local()&&document.body.dataset.sleepFlash==='true'
 // Only the dedicated DeepSeek app defaults to cloud chat. Legacy mixed
 // services still require an explicit opt-in for each session.
 const remember=cloudOnly()
 const disclosure=scope+(remember?'本机记住对话开关。切到后台或清空上下文会清除临时问答，保留开关。':'切到后台会结束本次授权。')
 const key='guanluo:flash-chat'
 let enabled=remember
 if(remember){
   try{enabled=localStorage.getItem(key)!=='off'}catch{enabled=false}
 }
 let active=enabled&&available(),history=[],pending=null
 const listeners=new Set()
 function sync(reset){
   active=enabled&&available()
   if(reset){
     pending?.abort()
     history=[]
   }
   for(const fn of listeners)fn(active,reset)
 }
 function clear(){
   if(active)sync(true)
 }
 function toggle(on){
   enabled=!!on&&available()
   if(remember){
     try{localStorage.setItem(key,enabled?'on':'off')}catch{}
   }
   sync(!enabled)
 }
 function configureFlash(availableNow,changed){
   const previous=available()
   document.body.dataset.sleepFlash=String(availableNow)
   if(!changed&&previous===availableNow)return
   if(!remember)enabled=false
   sync(active)
 }
 if(remember)window.addEventListener('storage',event=>{
   if(event.key!==key)return
   enabled=event.newValue==='on'
   sync(!enabled)
 })
 function bind(id,configure,submit){
  const box=$(id+'Cloud')
  if(!local())return
  box.hidden=false
  const summary=document.createElement('summary')
  const copy=document.createElement('p')
  const button=document.createElement('button')
  button.id=id+'Agree'
  copy.textContent=disclosure
  box.append(summary,copy,button)
  function paint(){
   summary.textContent=active?'Flash 对话中 · 管理会话':'开启 DeepSeek Flash 对话'
   box.dataset.on=active
   button.textContent=active?'关闭 Flash 并清空上下文':!available()?'配置 DeepSeek Flash':
     submit&&box.dataset.retry==='true'?'同意开启并发送输入框中的问题':remember?'开启并记住选择':'同意并开启三个入口'
  }
  box.ontoggle=paint
  box.addEventListener('retry',paint)
  button.onclick=()=>{
   box.open=false
   if(!active&&!available()){configure();return}
   const retry=submit&&!active&&box.dataset.retry==='true'
   delete box.dataset.retry
   toggle(!active)
   if(retry&&active)submit()
  }
  listeners.add(paint)
  paint()
 }
 async function ask(entry,question,signal,scene=currentView()){
  const reason=guard(question)
  if(reason)return {notice:notices[reason]}
  if(!active||!available())return {notice:'请先在 DeepSeek 设置中选择 Flash 并开启本次会话。'}
  pending?.abort()
  const job=pending=new AbortController()
  const input={entry,question,scene:views[scene]?scene:'none',history,consent:true}
  try{
   // Deterministic catalogue lookups cost no tokens. Only add these to
   // follow-up context when the user already consented to shared chat.
   const fact=atlasFact(question,input.scene==='none'?history.at(-1)?.scene:input.scene)
   if(fact){
     const {scene,lines,refs}=fact
     history=[...history,{question,scene,lines,refs}].slice(-3)
     return fact
   }
   const response=await fetch('/chat',{method:'POST',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json','X-Guanluo':document.body.dataset.models},
    body:JSON.stringify(input),signal:AbortSignal.any([signal,job.signal,AbortSignal.timeout(29000)])})
   if(!response.ok)return {notice:({403:'当前没有可用的 Flash 配置，请检查右上角 DeepSeek 设置。',429:'正在处理另一项请求，请稍后再试。'})[response.status]||'Flash 没有返回可验证的回答，请换个问法或检查连接。'}
   const raw=await response.json()
   if(signal.aborted||job.signal.aborted)throw Error('cancelled')
   if(raw.insufficient)return {notice:notices.insufficient,insufficient:true}
   const answer=checked(raw,retrieve(input))
   history=[...history,{question,...answer}].slice(-3)
   return answer
  }catch{
   return {notice:signal.aborted||job.signal.aborted?'已取消等待。':'连接中断、超时或答案未通过校验。请重试。'}
  }finally{if(pending===job)pending=null}
 }
 function suspend(){
  if(!active)return
  if(remember)clear()
  else toggle(false)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 window.addEventListener('pagehide',suspend)
 return {currentView,get active(){return active},get history(){return history},restore:saved=>{if(active&&saved)history=saved},
  ask,bind,toggle,clear,configureFlash,remember,disclosure,subscribe:fn=>listeners.add(fn)}
}
export function appendSources(parent,result){
 const details=document.createElement('details')
 details.className='chatRefs'
 const summary=document.createElement('summary')
 summary.textContent='查看逐句依据 · '+result.refs.length
 details.append(summary)
 for(const id of new Set(result.refs)){
  const indices=result.refs.flatMap((ref,i)=>ref===id?[i+1]:[])

  const card=library[id]
  const p=document.createElement('p')
  p.textContent='第 '+indices.join('、')+' 句 · '+card.title+'　'+card.text
  details.append(p)
  if(card.source?.url?.startsWith('https://')){
   const a=document.createElement('a')
   a.href=card.source.url;a.rel='noreferrer';a.target='_blank'
   a.textContent=(card.source.name||'资料来源')+' ↗'
   details.append(a)
  }
 }
 for(const step of proofForEdges(result.refs.map(id=>id.replace(/^edge-/,''))))appendShotProof(details,step)
 parent.append(details)
 parent.dataset.chatScene=result.scene
 const view=views[result.scene]
 if(view)parent.dataset.chatTitle=view.title
}
