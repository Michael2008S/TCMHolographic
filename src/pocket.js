import {atlasFact,greeting,guard,notices,welcome,views} from './chatKnowledge.js'
import {appendSources} from './dialogue.js'
import {sceneIntent} from './sceneContext.js'
import {drawSceneAnswer} from './sceneAnswer.js'
import {guideCard} from './guideCard.js'
import {planCard} from './planCard.js'
import {storyboard,title,conceptId} from './storyboard.js'
import {narrator} from './narrator.js'
import {nodes} from './graph.js'
import {answer,respond,summary} from './pocketSearch.js'

export {answer,respond,summary} from './pocketSearch.js'

export function setupPocket({chat,showChat,observation,conversation,playPlan,openConcept,explore,graphEvidence,pause}){
 const $=id=>document.getElementById(id)
 const modal=$('pocket'),out=$('pocketAnswer'),input=$('pocketQuery')
 const mic=$('talk'),status=$('pocketStatus'),turns=$('turns')
 let cancelPlan,cancelGuide,prior,lastQuestion='',reply='',guided=''
 let consult=null,seq=0
 const history=[]
 const cloudEnabled=()=>document.body.dataset.planners?.split(',').includes('deepseek')
 const reader=narrator($('readReply'),$('pocketRead'),()=>guided||reply)
 function stopMic(){
  if(mic.dataset.command==='pocket'){
   $('cancelMic').click()
   delete mic.dataset.command
  }
  $('pocketMic').textContent='语音输入'
 }
 function stopConsult(){
  if(consult){consult.abort();consult=null}
 }
 $('pocketMic').onclick=()=>{
  if(mic.getAttribute('aria-pressed')==='true'){stopMic();return}
  reader.stop()
  mic.dataset.command='pocket'
  $('pocketMic').textContent='停止听写'
  mic.click()
 }
 mic.addEventListener('commandStatus',e=>{
  if(modal.open&&mic.dataset.command==='pocket')status.textContent=e.detail
 })
 mic.addEventListener('commandText',e=>{
  if(!modal.open||mic.dataset.command!=='pocket')return
  stopMic();input.value=e.detail.slice(0,120)
  status.textContent='已听写，请核对后再提问。'
 })
 new MutationObserver(()=>{
  if(mic.dataset.command==='pocket'&&mic.getAttribute('aria-pressed')==='false')$('pocketMic').textContent='语音输入'
 }).observe(mic,{attributeFilter:['aria-pressed']})
 let request
 function cancelChat(){
  request?.abort();request=null
  const pending=out.querySelector('.chatPending')
  if(pending)pending.textContent='已取消等待。'
 }
 chat.bind('pocket',()=>{modal.close();$('models').click()},()=>show(input.value))
 chat.subscribe((on,reset)=>{
   if(reset){
     cancelChat();stopConsult();seq++
     cancelGuide?.();cancelPlan?.();conversation.clear()
     turns.replaceChildren();out.replaceChildren();lastQuestion=reply=guided=''
     prior=null;history.length=0;reader.stop();$('readReply').hidden=true;compact(false);expand.hidden=true
   }
 })
 modal.onclose=()=>{
  // A delayed close event must not cancel a newer question.
  if(modal.open)return
  stopConsult();seq++
  const cloud=$('pocketCloud')
  delete cloud.dataset.retry
  cloud.open=false
  cancelChat();cancelGuide?.(false);guided='';cancelPlan?.();reader.stop();stopMic()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMic()})
 const add=(host,tag,label,click)=>{
  const el=document.createElement(tag)
  el.textContent=label
  if(click)el.onclick=click
  host.append(el)
  return el
 }
 const expand=$('pocketExpand')
 function compact(on){
   modal.classList.toggle('sceneTalk',on)
   expand.textContent=on?'展开对话':'回到画面'
   expand.setAttribute('aria-pressed',String(!on))
 }
 expand.onclick=()=>{
   compact(!modal.classList.contains('sceneTalk'))
   modal.scrollTop=0
 }
 function rememberTurn(){
  if(!lastQuestion||!reply)return
  const turn=add(turns,'article','')
  add(turn,'b',lastQuestion);add(turn,'p',reply)
  if(turns.childElementCount>7)turns.firstElementChild.remove()
 }
 function renderReply(host,text){
  for(const block of String(text||'').split(/\r?\n+/)){
   const line=block.trim()
   if(!line)continue
   const bullet=/^[-*•]\s*/.test(line)
   const clean=line.replace(/^[-*•]\s*/,'').replace(/^#{1,6}\s*/,'').replace(/\*\*(.+?)\*\*/g,'$1')
   const p=add(host,'p',clean)
   if(bullet)p.className='replyLi'
  }
 }
 function renderCloudAnswer(host,data){
  const card=add(host,'article','')
  card.className='pocketReply advisorReply'
  card.dataset.model=data.configuredModel||''
  renderReply(card,data.reply)
  const ev=data.evidence||{}
  if(ev.anchors?.length){
   add(card,'small','图谱查阅：'+ev.anchors.map(anchor=>anchor.name).join(' · ')).className='relationLine'
  }
  if(ev.edges?.length){
   const details=add(card,'details','')
   details.className='advisorEvidence'
   add(details,'summary','图谱查阅依据 · BFS 广度搜索 '+ev.edges.length+' 条关系')
   add(details,'small','按资料原方向列出，路径不代表因果；全部条目仍待专业复核。')
   for(const edge of ev.edges.slice(0,10)){
    add(details,'small',edge.fromName+' · '+edge.relation+' · '+edge.toName).className='relationLine'
   }
  }
  add(card,'small','顾问助手 '+(data.configuredModel||'云端模型')+' 生成 · 仅供中医科普，不构成诊疗建议。').className='advisorCredit'
 }
 function renderCloudControls(host,data){
  const ev=data.evidence||{}
  const row=add(host,'div','')
  const primary=ev.anchors?.[0]
  if(primary&&nodes.has(primary.id)){
   add(row,'button','查看关系图',()=>{modal.close();explore(primary.id,ev.anchors[1]?.id)})
  }
  if(ev.edges?.length){
   add(row,'button','逐条出处',()=>{
    const old=host.querySelector('section')
    if(old)return old.remove()
    const article=add(host,'section','')
    article.innerHTML=graphEvidence(ev.edges)
    article.scrollIntoView({block:'nearest'})
   })
  }
 }
 async function cloudAsk(message,priorState,signal){
  const priorPayload=priorState?{id:priorState.id,end:priorState.end||null}:null
  const response=await fetch('/consult',{method:'POST',cache:'no-store',redirect:'error',signal,
   headers:{'Content-Type':'application/json','X-Guanluo':document.body.dataset.models},
   body:JSON.stringify({message,history:history.slice(-8),prior:priorPayload})})
  if(!response.ok)throw Error('consult')
  return response.json()
 }
 async function talk(q,localReply,result){
  rememberTurn()
  delete out.dataset.chatScene;delete out.dataset.chatTitle
  out.replaceChildren()
  prior=null;lastQuestion=localReply&&guard(q)?'科普范围提示':q;reply=''
  input.value='';input.placeholder='接着问，或说「回到刚才」'
  add(out,'div',lastQuestion).className='questionBubble'
  compact(false);expand.hidden=true
  $('readReply').hidden=true
  if(!localReply&&!result){
   const job=request=new AbortController()
   const pending=add(out,'p','Flash 正在查阅图谱… ')
   pending.className='chatPending'
   add(pending,'button','取消',cancelChat)
   pending.scrollIntoView({block:'nearest'})
   result=await chat.ask('pocket',q,job.signal)
   if(request!==job||!modal.open)return
   request=null;pending.remove()
  }
  reply=localReply||result.notice||result.lines.join('')
  if(result?.lines){
   const view=views[result.scene]
   add(out,'div',(result.atlas?'图谱查表 · 未调用云端':'DeepSeek Flash · 待复核')+(view?' · '+view.title:'')).className='chatBadge'
   if(view){showChat(view);compact(true);expand.hidden=false}
   if(result.atlas&&view?.target)prior=answer(nodes.get(view.target).name)
  }
  add(out,'p',reply).className='pocketReply'
  $('readReply').hidden=false
  if(result?.lines)appendSources(out,result)
  if(localReply===welcome||result?.notice){
    for(const text of ['中府属于哪条经','看看心脏','帮我讲讲睡眠'])add(out,'button',text,()=>show(text))
  }
  requestAnimationFrame(()=>out.scrollIntoView({block:'nearest'}))
 }
 async function show(q,prepared){
  if(!q.trim())return
  const cloud=$('pocketCloud')
  if(cloud.dataset.retry){delete cloud.dataset.retry;cloud.open=false;cloud.dispatchEvent(new Event('retry'))}
  cancelChat();stopConsult();seq++
  cancelGuide?.();guided='';cancelPlan?.();stopMic();reader.stop();status.textContent=''
  if(!prepared&&observation.handle(q)){input.value='';return}
  if(!prepared&&greeting(q))return talk(q,welcome)
  if(!prepared&&['private','urgent'].includes(guard(q)))return talk(q,notices[guard(q)])
  const intent=sceneIntent(q)
  const scene=prepared||(intent&&conversation.run(intent))
  const a=scene?null:respond(q,prior)
  const refer=/^(演示一下|演示它|三维演示|看看它|播放动画|再看剖面)$/.test(String(q).trim())
  const lecture=scene?[]:conversation.lecture(q)
  // 顾问助手：配置云端后，非分镜问题优先走图谱 BFS 检索与 deepseek-v4.1-flash 回答。
  if(!scene&&!lecture.length&&cloudEnabled()){
   const ticket=seq
   out.replaceChildren()
   add(out,'div',q).className='questionBubble'
   const pending=add(out,'div','正在按图谱 BFS 检索并请顾问助手回答…')
   pending.className='pocketReply pending'
   pending.setAttribute('role','status')
   requestAnimationFrame(()=>out.scrollIntoView({block:'nearest'}))
   input.value='';input.blur()
   input.placeholder='顾问助手正在查阅图谱…'
   status.textContent='顾问助手思考中 · 可随时关闭或继续提问'
   $('readReply').hidden=true
   const controller=consult=new AbortController()
   try{
    const data=await cloudAsk(q,prior,controller.signal)
    if(ticket!==seq||!modal.open)return
    pending.remove()
    rememberTurn()
    reply=data.reply
    lastQuestion=q
    delete out.dataset.chatScene;delete out.dataset.chatTitle
    renderCloudAnswer(out,data)
    renderCloudControls(out,data)
    history.push({role:'user',content:q},{role:'assistant',content:reply})
    if(history.length>10)history.splice(0,history.length-10)
    if(!a?.notice)prior=a
    else{
     const anchor=data.evidence?.anchors?.[0]
     prior=anchor&&nodes.has(anchor.id)?respond(nodes.get(anchor.id).name):null
    }
    status.textContent='顾问助手 · '+(data.configuredModel||'deepseek-v4.1-flash')+' · 图谱 BFS 检索 '+(data.evidence?.edges?.length||0)+' 条关系'
    input.placeholder='继续追问，或问另一个中医概念…'
    $('readReply').hidden=false
    return
   }catch(error){
    if(ticket!==seq||error?.name==='AbortError')return
    pending.remove()
    status.textContent='云端暂不可用，已切换本机图谱检索。'
   }finally{
    if(consult===controller)consult=null
   }
  }
  // 共享 Flash 对话（main 3.3 功能，保留）。
  if(!scene&&chat.active&&!lecture.length){
    const reason=guard(q)
    return talk(q,reason?notices[reason]:null)
  }
  if(!scene&&!chat.active&&(a.notice||/穴位|经穴/.test(q))){
    const fact=atlasFact(q,chat.currentView())
    if(fact)return talk(q,null,fact)
  }
  const plan=scene&&intent?.op!=='select'?[]:lecture.length?lecture:storyboard(q,a?.notice?(refer?prior:null):a)
  const demoOnly=lecture.length>0||a?.notice&&plan.length
  rememberTurn()
  expand.hidden=!scene
  compact(!!scene)
  lastQuestion=a?.notice&&!demoOnly&&guard(q)?'科普范围提示':q
  reply=scene?scene.text:demoOnly?'准备好 '+plan.length+' 个镜头。'+plan.map(title).join('，然后')+'。':summary(a)
  $('readReply').hidden=false
  delete out.dataset.chatScene;delete out.dataset.chatTitle
  out.replaceChildren()
  add(out,'div',lastQuestion).className='questionBubble'
  requestAnimationFrame(()=>out.scrollIntoView({block:'nearest'}))
  input.value=''
  input.blur()
  if(scene){
    prior=scene.topic&&nodes.has(scene.topic)?answer(nodes.get(scene.topic).name):null
    input.placeholder='继续问眼前的画面…'
    drawSceneAnswer(out,scene,show)
    requestAnimationFrame(()=>{modal.scrollTop=0})
    if(!plan.length||intent?.op!=='select')return
  }
  if(plan.length){
    const box=add(out,'div','')
    box.className='planCard'
    cancelPlan=planCard(add,box,plan,(steps,sound)=>{modal.close();playPlan(steps,sound)})
    if(scene)return
    if(demoOnly){
      const focus=conceptId(plan[0])
      prior=focus?answer(nodes.get(focus).name):null
      return
    }
  }
  if(a.notice){
    prior=null
    if(!$('pocketCloud').hidden&&!guard(q))add(out,'small','当前使用图谱检索 · Flash 对话未开启')
    add(out,'p',a.notice)
    if(!guard(q)&&!$('pocketCloud').hidden){
      input.value=q
      add(out,'small','问题已保留。你可以修改后再问，或选择用 Flash 解读。')
      add(out,'button','用 Flash 回答这个问题',()=>{
       cloud.dataset.retry='true'
       cloud.open=true
       cloud.dispatchEvent(new Event('retry'))
       cloud.scrollIntoView({block:'start'})
       modal.scrollTop=0
      }).id='retryFlash'
    }
    return
  }
  prior=a
  if(!$('pocketCloud').hidden)add(out,'small','图谱检索 · 未调用云端')
  add(out,'p',reply).className='pocketReply'
  cancelGuide=guideCard(out,a.list.map(e=>e.id),{
    stop(){reader.stop();guided=''},
    read(text){reader.stop();guided=text;$('readReply').click()}
  })
  add(out,'h3',(a.matched?'相近主题 · ':'')+a.title)
  for(const line of a.text)add(out,'small',line).className='relationLine'
  add(out,'small','关系按资料原方向列出，路径不代表因果。')
  const row=add(out,'div','')
  add(row,'button','查看关系图',()=>{modal.close();explore(a.id,a.end)})
  const target=[a.id,a.end].find(k=>['channel','point'].includes(nodes.get(k)?.action?.[0]))
  if(target)add(row,'button','定位三维人体',()=>{modal.close();openConcept(target)})
  add(row,'button','逐条出处',()=>{
   const old=out.querySelector('section')
   if(old)return old.remove()
   const article=add(out,'section','')
   article.innerHTML=graphEvidence(a.list)
   article.scrollIntoView({block:'nearest'})
  })
  add(out,'p','继续探索')
  for(const id of a.related)add(out,'button',nodes.get(id).name,()=>show(nodes.get(id).name))
  if(!a.explain)add(out,'button','再解释一下',()=>show('再解释一下'))
  input.placeholder='继续追问「它和…的关系」'
 }
 for(const q of ['午时与犯困','中府属于哪条经','最近总是干咳，中医怎么理解','入睡困难有哪些日常养生思路','肺与大肠的关系','脾胃虚弱的人饮食要注意什么','看看心脏','用一分钟带我认识肺经','肺经的支脉'])add($('pocketExamples'),'button',q,()=>show(q))
 $('pocketForm').onsubmit=e=>{e.preventDefault();show(input.value)}
 $('pocketClear').onclick=()=>{stopConsult();seq++;history.length=0;delete $('pocketCloud').dataset.retry;$('pocketCloud').open=false;chat.clear();conversation.clear();compact(false);expand.hidden=true;cancelGuide?.();guided='';cancelPlan?.();stopMic();reader.stop();turns.replaceChildren();lastQuestion=reply=status.textContent='';$('readReply').hidden=true;prior=null;out.replaceChildren();input.value='';input.placeholder='提问或接着追问…'}
 $('openPocket').onclick=()=>{pause();modal.showModal()}
 $('pocketClose').onclick=()=>modal.close()
 return {explain(q,reply){
   pause()
   if(!modal.open)modal.showModal()
   show(q,reply)
 }}
}
