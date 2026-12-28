import {promptWording} from './teacherWording.js'
import {mountTalk} from './cultureTalk.js'
import {culturePrompt} from './cultureQuestions.js'
import {viewGuide} from './viewGuide.js'
import {studyView,sceneHash} from './studyViews.js'
import {reviewPanel} from './pathReview.js'
import {pathAnchor,anchorOf,sideAt,sideForNetwork} from './graphSide.js'
import {activeLanguage} from './studyLanguages.js'
import {traditionalText,simplifiedCommand} from './chineseScript.js'
import {commandHint,unsupportedCommand,sceneWords} from './sceneLanguages.js'
import {atlasFact,topicText,greeting,guard,notices,welcome,views} from './chatKnowledge.js'
import {appendSources} from './dialogue.js'
import {fieldRequest} from './fieldDialogue.js'
import {sceneIntent} from './sceneContext.js'
import {drawSceneAnswer} from './sceneAnswer.js'
import {sidedTarget,routeIntent,displayText,blockedDemo,displaySubjects,forkIntent,pointCodeQuery} from './navigation.js'
import {guideCard} from './guideCard.js'
import {appendShotProof,proofForEdges} from './shotEvidence.js'
import {planCard} from './planCard.js'
import {storyboard,title,displayShot,conceptId} from './storyboard.js'
import {narrator} from './narrator.js'
import {relationPhrase,relationTokens,exactTerm,nodes,adj,findNodes,opposite,pathBetween,graphTopics} from './graph.js'
import {normalize,parseQuery} from './knowledge.js'

// Local nearest-neighbour retrieval over curated paraphrases. Require shared
// character pairs and a margin over the next topic before using a fuzzy hit.
function grams(s){
 const a=new Set()
 for(let i=0;i<s.length-1;i++)a.add(s.slice(i,i+2))
 return a
}
const examples=Object.entries(graphTopics).map(([id,list])=>[id,list.map(t=>grams(normalize(t)))])
function nearest(text){
 const query=grams(text)
 if(query.size<3)return
 const scores=examples.map(([id,list])=>[id,Math.max(...list.map(g=>{
  const common=[...query].filter(x=>g.has(x)).length
  return common/Math.sqrt(g.size*query.size)
 }))]).sort((a,b)=>b[1]-a[1])
 if(scores[0][1]>=.68&&scores[0][1]-scores[1][1]>.12)return scores[0][0]
}
function term(s,prior,exact=false){
 if(/^(它|这个|这条经|这个穴位|上一个)$/.test(s))return prior
 const target=exactTerm(s)
 if(target||exact)return target?.id
 const hits=findNodes(s)
 return hits.length===1?hits[0].id:undefined
}
export function answer(raw,prior){
 raw=pointCodeQuery(raw)
 const intent=routeIntent(raw)
 const q=topicText(displayText(raw))
 const kind=parseQuery(q).key
 if(kind==='safety'||/怎么办|推荐|能否吃|针法|几毫升|帮我看病|治病/.test(q))return {notice:'这里仅供图谱探索，不能判断个人病情、推荐用药或指导针刺。'}
 if(kind==='distribution')return {notice:'中药归经是传统理论，不能据此判断药物在体内的实际分布。'}
 const fork=forkIntent(q)
 const clean=fork?'肺经':intent?intent.route.name:relationPhrase(simplifiedCommand(q)).replace(/^(请问|请|想了解|介绍一下|看看|展示|查看|讲讲|那|再说说)+/,'')
  .replace(/(之间|有什么|是什么|有哪些|有何|什么|的关系|关系|关联|联系|相连|如何连接|图谱|呢|吗|有关)/g,'').replace(/的$/,'')
 const selected=displaySubjects(raw)
 const subject=clean.replace(/(属于哪条经脉?|归哪条经脉?|归哪几经|归哪一经|归经|归属|的表里|的起点|的终点|的支脉)$/,'')
 const parts=relationTokens(subject)
 let id,end,matched=false
 if(selected.length&&selected.length<=2&&!intent){
   id=selected[0].id
   if(selected[1]&&selected[1].id!==id)end=selected[1].id
 }else if(parts.length===2){
  id=term(parts[0],prior,true)
  end=term(parts[1],prior,true)
  if(!parts[0])id=prior
  if(!id||!end||id===end)return {notice:'请写出两个不同的图谱名称，例如「中府与肺经有什么关系」。'}
 }else{
  if(parts.length>2)return {notice:'请只给出两个完整的图谱名称。'}
  id=term(subject,prior)
  if(!id){id=nearest(q);matched=!!id}
 }
 if(!nodes.has(id))return {notice:'暂未找到明确的图谱条目。试试「中府」「肺经」或「肺与大肠的关系」。'}
 let list=end?pathBetween(id,end):adj.get(id)
 if(!end){
  const intent=/表里/.test(q)?/表里/:/归属|属于哪|归哪|归经/.test(q)?/归属|归经/:/支脉/.test(q)?/支脉/:/起点/.test(q)?/起于|始于/:/终点/.test(q)?/止于/:null
  if(fork)list=list.filter(e=>/支脉/.test(e.relation)||(!/支脉/.test(q)||q.includes('主线'))&&e.relation==='主线止于')
  else if(intent)list=list.filter(e=>intent.test(e.relation))
  list=list.slice(0,5)
 }
 if(!list.length)return {notice:'图谱没有可展示的对应路径，不能由此推断医疗结论。'}
 const targets=parts.map(t=>sidedTarget(t)).filter(t=>t&&(t.id===id||t.id===end))
 const anchor=targets.length?{id:anchorOf(id,end),side:sideForNetwork(targets[0],id,end)}:undefined
 if(targets.some(t=>sideAt(anchor,t.id)!==t.side))return {notice:'两个位置的侧别与这条路径不一致。请核对侧别，或只指定一个位置。'}
 const name=k=>nodes.get(k).name
 const text=list.map(e=>name(e.from)+' · '+e.relation+' · '+name(e.to))
 return {id,end,matched,list,text,fork,...(anchor?{anchor}:{}),routeText:intent?.play?intent.route.summary:'',title:name(id)+(end?' 与 '+name(end):''),related:end?[end]:[...new Set(list.map(e=>opposite(e,id)))]}
}

// Resolve references before searching, then summarize only the returned edges.
export function respond(raw,last){
 raw=pointCodeQuery(raw)
 const q=normalize(raw)
 if(blockedDemo(raw))return answer(raw)
 if(!last||last.notice)return answer(raw)
 if(/^(换个说法|再讲一遍|简单说|说得简单点|再解释一下|为什么|有什么依据|出处呢)$/.test(q))return {...last,explain:true}
 const first=nodes.get(last.id),second=nodes.get(last.end)
 let focus=first
 if(/后者|第二个/.test(q)){
  if(!second)return {notice:'上一问没有第二个概念，请写出名称。'}
  focus=second
 }
 if(/这条经/.test(q)){
  const route=[first,second,...last.related.map(k=>nodes.get(k))].find(n=>n?.type==='经脉')
  if(route)focus=route
 }
 const text=q.replace(/^(那|再问一下|请问)/,'')
  .replace(/^(前者|后者|第一个|第二个|它|这条经|这个穴位|这个)/,focus.name)
  .replace(/^(支脉|起点|终点|表里)(呢)?$/,focus.name+'的$1')
  .replace(/^(与|和|跟)/,focus.name+'$1')
  .replace(/从哪里开始|从哪开始|从哪里出发/,'的起点')
  .replace(/在哪里结束|到哪里结束|到哪结束/,'的终点')
 return answer(text,focus.id)
}
export function summary(a){
 if(a.notice)return a.notice
 if(a.routeText&&!a.explain)return a.title+'。'+a.routeText+' 画面只演示已标注的体表段。'
 const name=id=>nodes.get(id).name
 const sentences=a.list.map(e=>{
  const x=name(e.from),y=name(e.to)
  if(e.relation==='支脉分出于')return x+'的支脉从'+y+'分出'
  if(e.relation==='支脉到达')return '这条支脉走向'+y
  if(e.relation==='主线止于')return x+'的主线止于'+y
  if(e.relation==='体内起于')return '按传统循行记载，'+x+'在体内起于'+y
  if(e.relation==='体表始于')return '图中'+x+'的体表段从'+y+'开始'
  if(e.relation==='组成含')return '资料列出的'+x+'组成中包括'+y
  if(e.relation==='属')return '传统经脉理论将'+x+'归属于'+y
  if(e.relation==='表里')return x+'与'+y+'在传统理论中互为表里'
  if(e.relation==='归属')return x+'是'+y+'的穴位'
  if(e.relation==='归经')return '传统归经资料将'+x+'与'+y+'关联'
  return x+'的「'+e.relation+'」关系指向'+y
 })
 const notes=[...new Set(a.list.map(e=>e.context).filter(Boolean))]
 if(a.explain)return '先看每条关系的起点和终点。'+a.list.map(e=>name(e.from)+'通过「'+e.relation+'」关联到'+name(e.to)).join('。')+'。'+(notes.length?'资料注记中提到，'+notes[0]:'这表示资料中的关联，不能直接推断因果。')
 return sentences.join('。')+'。'+(a.end&&a.list.length>1?'这是一条间接路径，不表示因果。':'')
}

export function setupPocket({openBookQuestion,guideMaker,openReading,openLayers,openStill,chat,showChat,observation,conversation,playPlan,openConcept,explore,graphEvidence,pause,currentPath}){
 const $=id=>document.getElementById(id)
 const modal=$('pocket'),out=$('pocketAnswer'),input=$('pocketQuery')
 const body=modal.querySelector('.pocketBody')
 // A keyboard may shrink the visual viewport without resizing the layout.
 // Keep the form outside the scroller so it never covers the last line.
 const viewport=window.visualViewport
 function fit(){
   const short=viewport&&viewport.scale<=1.01&&viewport.height+20<innerHeight
   modal.classList.toggle('keyboard',!!short)
   modal.classList.toggle('shortKeys',(short?viewport.height:innerHeight)<340)
   if(short){
     modal.style.setProperty('--pocket-top',viewport.offsetTop+'px')
     modal.style.setProperty('--pocket-height',viewport.height+'px')
   }
 }
 function open(){
   if(modal.open)return
   fit()
   viewport?.addEventListener('resize',fit)
   viewport?.addEventListener('scroll',fit)
   modal.showModal()
 }
 function reveal(){
   requestAnimationFrame(()=>{
     if(!modal.open||modal.classList.contains('sceneTalk'))return
     const top=body.getBoundingClientRect().top
     body.scrollTop+=out.getBoundingClientRect().top-top-6
   })
 }
 const mic=$('talk'),status=$('pocketStatus'),turns=$('turns')
 let cancelPlan,cancelGuide,prior,priorValid,lastQuestion='',reply='',guided=''
 function rememberSubject(item,preserve=false){
   prior=item
   priorValid=conversation.mention(item,preserve)
 }
 const reader=narrator($('readReply'),$('pocketRead'),()=>guided||reply)
 const say=(cn,en)=>activeLanguage()==='en'?en:activeLanguage()==='zh-Hant'?traditionalText(cn):cn
 function stopMic(){
  if(mic.dataset.command==='pocket'){
   $('cancelMic').click()
   delete mic.dataset.command
  }
  $('pocketMic').textContent='语音输入'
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
  status.textContent=say('已听写，请核对后再提问。','Check the transcript before asking.')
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
     cancelChat()
     cancelGuide?.();cancelPlan?.();conversation.clear()
     turns.replaceChildren();out.replaceChildren();lastQuestion=reply=guided=''
     prior=null;reader.stop();$('readReply').hidden=true;compact(false);expand.hidden=true
   }
 })
 modal.onclose=()=>{
  // A delayed close event must not cancel a newer question.
  if(modal.open)return
  viewport?.removeEventListener('resize',fit)
  viewport?.removeEventListener('scroll',fit)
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
   body.scrollTop=0
 }
 function rememberTurn(){
  if(!lastQuestion||!reply)return
  const turn=add(turns,'article','')
  add(turn,'b',lastQuestion);add(turn,'p',reply)
  if(turns.childElementCount>7)turns.firstElementChild.remove()
 }
 async function talk(q,localReply,result){
  rememberTurn()
  delete out.dataset.chatScene;delete out.dataset.chatTitle
  out.replaceChildren()
  rememberSubject(null,!!(result?.clarification||result?.review))
  lastQuestion=localReply&&guard(q)?'科普范围提示':q;reply=''
  input.value='';input.placeholder=say('接着问，或说「回到刚才」','Ask again or type “Go back”')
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
  reply=promptWording(localReply||result.notice||result.lines.join(''))
  if(result?.lines){
   const view=views[result.scene]
   add(out,'div',(result.atlas?'图谱查表 · 未调用云端':'DeepSeek Flash · 待复核')+(view?' · '+view.title:'')).className='chatBadge'
   if(view){showChat(view);compact(true);expand.hidden=false}
   if(result.atlas&&view?.target)rememberSubject(answer(nodes.get(view.target).name))
  }
  add(out,'p',reply).className='pocketReply'
  $('readReply').hidden=false
  if(result?.lines)appendSources(out,result)
  if(result?.review){
    input.blur()
    const {id,end,anchor}=result.review
    const path=answer(nodes.get(id).name+'和'+nodes.get(end).name+'的关系')
    rememberSubject({...path,anchor},result.preserve)
    out.append(reviewPanel(result.review,(...args)=>{modal.close();openConcept(...args)},(...args)=>{modal.close();explore(...args)}))
  }
  if(result?.clarification){
    input.blur()
    const row=add(out,'div','')
    row.className='lessonChoices'
    for(const {label,query,choose} of result.clarification.choices)add(row,'button',label,()=>{
      if(choose&&!choose())return talk(q,'画面已经改变，请重新选择要问的对象。')
      show(query,null,!!choose)
    })
  }
  if(localReply===welcome||result?.notice){
    for(const text of ['中府属于哪条经','看看心脏','帮我讲讲睡眠'])add(out,'button',text,()=>show(text))
  }
  reveal()
 }
 function show(q,prepared,chosen=false,resolved){
  q=promptWording(q)
  if(!q.trim())return
  const cloud=$('pocketCloud')
  if(cloud.dataset.retry){delete cloud.dataset.retry;cloud.open=false;cloud.dispatchEvent(new Event('retry'))}
  cancelChat()
  cancelGuide?.();guided='';cancelPlan?.();stopMic();reader.stop();status.textContent=''
  if(!prepared&&!resolved&&openBookQuestion?.(q,()=>{modal.close();input.value='';prior=null}))return
  if(!prepared&&!resolved&&guideMaker?.request(q)){modal.close();input.value='';return}
  if(!prepared&&observation.handle(q)){input.value='';return}
  if(!prepared&&greeting(q))return talk(q,welcome)
  if(!prepared&&['private','urgent'].includes(guard(q)))return talk(q,notices[guard(q)])
  const layers=!prepared&&fieldRequest(q)
  if(layers&&openLayers){
    prior=null;conversation.clear();input.value=''
    modal.close()
    return openLayers(layers)
  }
  if(prior&&priorValid&&!priorValid())prior=null
  const intent=sceneIntent(q)
  const lesson=prepared?{steps:[]}:resolved||conversation.lesson(q)
  if(lesson.reading&&!guard(q)){
    talk(q,lesson.title+' · '+lesson.total+say(' 秒',' s'))
    const host=add(out,'section','')
    host.id='cultureTalk'
    cancelPlan=mountTalk(host,lesson,{open:item=>{modal.close();openReading(item)},read:text=>{reader.stop();guided=text;$('readReply').click()}})
    return
  }
  const scene=prepared||(!lesson.still&&!lesson.reference&&!lesson.clarification&&!lesson.comparison&&intent&&conversation.run(intent))
  frameButtons()
  const {steps:lecture,clarification,reference,review}=scene?{steps:[]}:lesson
  if(reference)q=reference
  if(clarification)return talk(q,clarification.text,{clarification})
  if(review&&!guard(q))return talk(q,review.text,{review,preserve:!!(chosen||reference)})
  if(!scene&&!lecture.length&&!guard(q)){
    const {still}=lesson
    if(still){
      const view=studyView(sceneHash(still))
      talk(q,lesson.label+' · '+viewGuide(view)+say('此处可查看原定格与来源，尚无这一帧的专属讲稿。','Open this view and its sources. No dedicated script yet.'))
      add(out,'button',say('打开原定格','Open original view'),()=>{modal.close();openStill(still)})
      return
    }
    if(/^上次看到哪里了[？?]?$/.test(q))return talk(q,'请从首页探索地图打开已保存的位置。自动记录需要自行开启。')
    if(/^[左右]?(脚后跟|跟腱)$/.test(q))return talk(q,'可从全图搜索「脚后跟」查看足踝区域。相邻部件仅作位置参照。')
  }
  if(!scene&&!lecture.length&&unsupportedCommand(q))return talk(q,commandHint)
  if(!scene&&chat.active&&!lecture.length&&!reference&&!chosen){
    const reason=guard(q)
    return talk(q,reason?notices[reason]:null)
  }
  const a=scene?null:respond(q,prior)
  if(a?.id&&!a.anchor){
   const context=prior?.anchor||pathAnchor(currentPath?.())
   a.anchor={id:anchorOf(a.id,a.end),side:sideForNetwork(context,a.id,a.end)}
  }
  if(!scene&&!chat.active&&!lecture.length&&(a.notice||/穴位|经穴/.test(q))){
    const fact=atlasFact(q,chat.currentView())
    if(fact)return talk(q,null,fact)
  }
  const refer=/^(演示一下|演示它|三维演示|看看它|播放动画|再看剖面)$/.test(normalize(q))
  const plan=scene&&intent?.op!=='select'?[]:lecture.length?lecture:storyboard(q,a?.notice?(refer?prior:null):a)
  const demoOnly=lecture.length>0||a?.notice&&plan.length
  rememberTurn()
  expand.hidden=!scene
  compact(!!scene)
  lastQuestion=a?.notice&&!demoOnly&&guard(q)?'科普范围提示':q
  reply=scene?scene.text:demoOnly?say('准备好 '+plan.length+' 个镜头。'+plan.map(title).join('，然后')+'。',plan.length+' shots. '+plan.map(s=>displayShot(s,'en').title).join(', then ')+'.'):summary(a)
  $('readReply').hidden=false
  delete out.dataset.chatScene;delete out.dataset.chatTitle
  out.replaceChildren()
  add(out,'div',lastQuestion).className='questionBubble'
  reveal()
  input.value=''
  input.blur()
  if(scene){
    const marker=pathAnchor(currentPath?.()),topic=marker?.id||scene.topic
    const current=topic&&nodes.has(topic)?answer(nodes.get(topic).name):null
    if(current)current.anchor=marker
    rememberSubject(current,intent?.op!=='locate'&&!(intent?.op==='describe'&&marker&&/当前画面|眼前|这里/.test(q)))
    input.placeholder=say('继续问眼前的画面…','Ask about this view…')
    drawSceneAnswer(out,scene,show)
    requestAnimationFrame(()=>{body.scrollTop=0})
    if(!plan.length||intent?.op!=='select')return
  }
  if(plan.length){
    const box=add(out,'div','')
    box.className='planCard'
    cancelPlan=planCard(add,box,plan,(steps,sound,at)=>{
      modal.close()
      const story=steps===plan&&lesson.story
      const credit=story?{author:story.title,notes:story.scenes.map(s=>s.note)}:null
      playPlan(steps,sound,at!=null,credit,undefined,at)
    },lesson.comparison)
    if(lesson.story?.refs){
      const section=add(box,'details','')
      section.id='planPassages'
      add(section,'summary',lesson.story.title)
      for(const r of lesson.story.refs){
        add(section,'blockquote',r.quote)
        add(section,'p',r.note)
        const link=add(section,'a',r.ref+' ↗')
        link.href=r.url;link.target='_blank';link.rel='noreferrer'
      }
    }
    if(scene)return
    if(demoOnly){
      const focus=conceptId(plan[0])
      const points=plan.filter(s=>s.kind==='point')
      const pair=points.length===2&&plan.filter(s=>s.kind==='belongs').length===2
      const item=pair?answer(points.map(s=>nodes.get(s.id).name).join('和')+'的关系'):focus?answer(nodes.get(focus).name):null
      if(item&&plan[0].side)item.anchor={id:focus,side:plan[0].side}
      rememberSubject(item,!!(chosen||reference))
      return
    }
  }
  if(a.notice){
    rememberSubject(null)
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
       body.scrollTop=0
      }).id='retryFlash'
    }
    return
  }
  rememberSubject(a,!!(chosen||reference))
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
  add(row,'button','查看关系图',()=>{modal.close();explore(a.id,a.end,false,a.anchor?.side)})
  const target=[a.id,a.end].find(k=>['channel','point'].includes(nodes.get(k)?.action?.[0]))
  if(target)add(row,'button','定位三维人体',()=>{modal.close();openConcept(target,sideAt(a.anchor,target))})
  add(row,'button','逐条出处',()=>{
   const old=out.querySelector('section')
   if(old)return old.remove()
   const article=add(out,'section','')
   article.innerHTML=graphEvidence(a.list)
   for(const step of proofForEdges(a.list.map(e=>e.id)))appendShotProof(article,step)
   article.scrollIntoView({block:'nearest'})
  })
  add(out,'p','继续探索')
  for(const id of a.related)add(out,'button',nodes.get(id).name,()=>show(nodes.get(id).name))
  if(!a.explain)add(out,'button','再解释一下',()=>show('再解释一下'))
  input.placeholder='继续追问「它和…的关系」'
 }
 const intro=modal.querySelector('.pocketBody>p'),welcomeText=intro.textContent
 const examples=['午时与犯困','先看肺部，再看剖面，最后沿肺经漫游','中府属于哪条经','肺经的支脉','肺与大肠的关系','看看心脏','当前画面是什么','用一分钟带我认识肺经','画面中央是什么','用半分钟讲解当前画面']
 const commands=['Show the right median nerve','Show the left upper lobe','Hold at end inhale','Next frame','Compare frames','Go back','Show the Qi diagram','Explain the mitral valve motion in 1 minute']
 function frameButtons(){
   const box=$('viewLessonChoices')
   box.replaceChildren()
   const actions=conversation.heldChoices()
   box.hidden=!actions.length
   for(const label of actions)add(box,'button',label,()=>show(label))
 }
 function entry(){
   if(modal.open)frameButtons()
   const list=$('pocketExamples')
   list.replaceChildren()
   for(const q of activeLanguage()==='en'?commands:examples.map(cn=>say(cn,cn)))add(list,'button',q,()=>show(q))
   intro.textContent=say(welcomeText,'Explore the model with local commands. Try the examples below. For learning only. Do not enter personal health information.')
   input.setAttribute('aria-label',say('向图谱提问','Ask the atlas'))
   input.placeholder=say('提问或接着追问…','Try “Show the left upper lobe”')
 }
 entry()
 document.addEventListener('guanluo:language',entry)
 $('pocketForm').onsubmit=e=>{e.preventDefault();show(input.value)}
 $('pocketClear').onclick=()=>{delete $('pocketCloud').dataset.retry;$('pocketCloud').open=false;chat.clear();conversation.clear();compact(false);expand.hidden=true;cancelGuide?.();guided='';cancelPlan?.();stopMic();reader.stop();turns.replaceChildren();lastQuestion=reply=status.textContent='';$('readReply').hidden=true;prior=null;out.replaceChildren();input.value='';input.placeholder=say('提问或接着追问…','Try “Show the left upper lobe”')}
 $('openPocket').onclick=()=>{pause();frameButtons();open()}
 $('pocketClose').onclick=()=>modal.close()
 document.addEventListener('click',e=>{
   const el=e.target.closest?.('#askVerse,#askHour,#askSeason')
   if(!el)return
   const text=culturePrompt(el.dataset.culture)
   if(text){pause();open();show(text)}
 })
 return {explain(q,reply,resolved){
   pause()
   open()
   show(q,reply,false,resolved)
 }}
}
