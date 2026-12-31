import {promptWording,studyWording} from './teacherWording.js'
import {createReadingDesk} from './teacherReading.js'
import {reviewPanel} from './pathReview.js'
import {greeting,guard,notices,welcome,views} from './chatKnowledge.js'
import {appendShotProof,appendReference} from './shotEvidence.js'
import {appendSources} from './dialogue.js'
import {sceneIntent} from './sceneContext.js'
import {guideCard} from './guideCard.js'
import {choices} from './director.js'
import {title} from './storyboard.js'
import {local,cloudOnly} from './models.js'
import {liveSession} from './realtime.js'
import {initVoice} from './voice.js'
import {lecturePlayer} from './lecturePlayer.js'
import {prepareLesson,reading} from './teacher.js'
import {lectures} from './lectures.js'
import {normalizeVoice} from './quiz.js'
import {learning} from './learning.js'
import {learningPanel} from './learningPanel.js'
import {quizPanel} from './quizPanel.js'
import {nodes} from './graph.js'
const $=id=>document.getElementById(id)
function button(label,fn){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=fn
 return b
}
export function initTeacher({chat,showChat,openStudy,conversation,onDirect,rememberRoute,onView,onEvidence,onGraph,onExit,onEnter,freeze,restore,toast,currentTopic}){
 chat.bind('teacher',()=>$('models').click())
 chat.subscribe((on,clear)=>{
   if(clear){cancel();voice.stop();desk.clear(true);context=[];log.replaceChildren()}
   if(active&&cloudOnly()&&!log.children.length)intro()
 })
 const enabled=document.body.dataset.teacher==='qwen'&&local()
 const log=$('transcript'),toggle=$('teacherBtn')
 let active=false,following=false,context=[],abort=null,cancelGuide
 const voice=initVoice({toast,interrupt:()=>{if(active)bargeIn()}})
 const study=learning()
 let askVersion=0
 const desk=createReadingDesk({
   teach:item=>ask(item.title,false,item),toast,interrupt,openStudy,
   onUnload(){
     cancel();voice.stop();restoreAnswer=null
     log.querySelectorAll('[data-local-reading]').forEach(el=>el.remove())
     if(active)prompts()
   },
   show(view){following=true;try{showChat(view)}finally{following=false;if(active)prompts()}}
 })
 const player=lecturePlayer({voice,learning:study,generate:enabled?generate:null,freeze,
   prepare(){
     desk.forget();quiz.clear()
     if(live)liveStatus('正在聆听 · 可随时插问')
     disarm();live?.discard();cancel()
   },
   display(slide,position){context=[slide.id];show(slide.id,slide);restore(position);prompts()},
   evidence(slide){onEvidence(slide.refs,slide)},
   questions:()=>{if(active){center.resumeCard();prompts()}},
   onReview:q=>quiz.start(q.course,q),
   onEnd(id){if(study.prefs.autoQuiz)quiz.start(id)}
 })
 let live=null,resumeTimer=null,resumable=false,restoreAnswer=null,lastMiss=0
 const quiz=quizPanel({study,player,voice,interrupt,toast,live:()=>live,status:text=>liveStatus(text),evidence:onEvidence,questions:prompts})
 const center=learningPanel({study,leave,jump:player.jump,practice:(id,q)=>quiz.start(id??null,q),reset:()=>{quiz.clear();player.stop()}})
 $('startQuiz').onclick=()=>quiz.start()
 $('barge').onclick=()=>{
   const interrupted=resumable||player.running
   interrupt()
   resumable=interrupted
   if(!quiz.active)player.conversation()
   liveStatus('已打断 · 请直接说话')
 }
 const liveAvailable=document.body.dataset.dictation==='mac'&&local()&&navigator.mediaDevices?.getUserMedia
 $('livePanel').hidden=!liveAvailable
 function liveStatus(text){
   const label=$('liveStatus')
   label.textContent=studyWording(text)
   label.scrollTop=label.scrollHeight
 }
 function disarm(){
   clearInterval(resumeTimer);restoreAnswer=null
   $('liveStatus').classList.remove('canCancel')
   resumeTimer=null;resumable=false
 }
 function bargeIn(){
   clearInterval(resumeTimer);resumeTimer=null
   if(live&&!player.running&&voice.speaking)restoreAnswer=voice.bookmark()
   $('liveStatus').classList.remove('canCancel')
   resumable=resumable||player.running
   cancel()
   if(!quiz.active)player.conversation()
   voice.stop();voice.stopMic();freeze()
 }
 function missed(){
   const now=Date.now()
   if(now-lastMiss<12000){
     disarm()
     liveStatus('连续未听清 · 已暂停，请戴耳机或调低灵敏度')
     return
   }
   lastMiss=now
   if(restoreAnswer){
     const replay=restoreAnswer
     restoreAnswer=null
     liveStatus('未听清 · 从刚才那句继续')
     replay()
   }else if(resumable&&player.paused&&$('autoResume').checked&&!quiz.active){
     countdown(2,'未听清 · ')
   }else liveStatus('未听清或检测到回声，请重说')
 }
 function answerEnded(){
   if(!live)return
   if(!resumable||!player.paused||!$('autoResume').checked){
     liveStatus('正在聆听 · 可以继续追问')
     return
   }
   countdown(Number(study.prefs.delay))
 }
 function countdown(seconds,prefix=''){
   clearInterval(resumeTimer)
   const label=$('liveStatus')
   const tick=()=>liveStatus(prefix+seconds+' 秒后续讲 · 说话或点此取消')
   label.classList.add('canCancel')
   tick()
   resumeTimer=setInterval(()=>{
     if(--seconds>0)return tick()
     const go=live&&player.paused&&resumable&&!quiz.active
     disarm()
     if(go)player.resume()
   },1000)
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
   lastMiss=0
   voice.stopMic()
   $('liveToggle').setAttribute('aria-pressed','true')
   $('liveToggle').querySelector('span').textContent='关闭实时对话'
   $('talk').hidden=true
   $('barge').hidden=$('micLevel').hidden=false
   $('query').placeholder='直接说话，或打字退出实时模式'
   live=liveSession({
     status:liveStatus,missed,
     sensitivity:study.prefs.sensitivity,silence:Number(study.prefs.silence),
     level:value=>$('micLevel').firstElementChild.style.transform='scaleX('+Math.min(1,value*12)+')',
     interrupt:bargeIn,
     speaking:()=>voice.speaking,
     spoken:()=>voice.spoken,
     submit:text=>ask(text,true),
     closed(reason){
       live=null;disarm()
       $('liveToggle').setAttribute('aria-pressed','false')
       $('liveToggle').querySelector('span').textContent='开启实时对话'
       $('talk').hidden=false
       $('barge').hidden=$('micLevel').hidden=true
       $('query').placeholder='提问或点麦克风本机听写…'
       liveStatus(reason||'开启后持续听写，停顿后提交问题。建议戴耳机。')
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
   if(active&&!player.running)rememberRoute()
   player.pause();cancel();voice.stop();voice.stopMic()
   if(live)liveStatus('已暂停 · 正在聆听')
 }
 function leave(){stopLive();interrupt()}
 document.addEventListener('keydown',e=>{
   if(!active||desk.open||$('dialog').open||$('learning').open)return
   if(e.key==='Escape'){leave();return}
   if(e.code!=='Space'||e.target.matches('input,textarea,select,button,a'))return
   e.stopImmediatePropagation();e.preventDefault()
   if(e.repeat)return
   if(player.running||voice.speaking||abort)interrupt()
   else if(player.paused&&!quiz.active)player.resume()
 },true)
 $('voiceStop').onclick=interrupt
 $('voicePreview').onclick=()=>{
   leave()
   voice.speak('我们先把手部放大，看看这条线。你发现它走向哪根手指了吗？')
 }
 $('autoRead').onclick=()=>{
   const on=$('autoRead').getAttribute('aria-pressed')!=='true'
   $('autoRead').setAttribute('aria-pressed',String(on))
   if(!on){
     restoreAnswer=null
     if(!player.running&&voice.speaking){voice.stop();answerEnded()}
   }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
 window.addEventListener('pagehide',leave)
 // Apply the same policy before either search field builds suggestions.
 // A composed character is complete only after the IME finishes.
 function reviewQuery(event){
   const input=event.target
   if(event.isComposing||!['query','pocketQuery','gQuery'].includes(input.id))return
   const safe=promptWording(input.value)
   if(input.value!==safe)input.value=safe
 }
 document.addEventListener('compositionend',reviewQuery,true)
 document.addEventListener('input',reviewQuery,true)
 $('query').addEventListener('input',()=>{
   voice.stopMic()
   if(active){
     if(!player.running)rememberRoute()
     stopLive();cancel();player.conversation();voice.stop()
   }
 })
 const examples=['甘草和茯苓归经有什么不同','讲讲胃气上逆','肝火犯肺']
 function prompts(openQuestion=false){
   const choices=!context.length?[...examples]:openQuestion?['公布答案','讲讲脾肾阳虚']:['再讲讲','考考我','推荐课程']
   if(quiz.suspended)choices.splice(0,1,'回到测验')
   else if(!context.length&&study.recent())choices.splice(0,1,'我的学习进度')
   const books=button('两册研读',()=>ask('两册研读'))
   books.id='openReadingDesk'
   if(desk.last&&!quiz.suspended)choices.splice(0,3,'看图解','回查材料',...((desk.last.id!=='jiao'&&desk.last.organs.length)||desk.last.target?['看三维']:[]))
   $('suggestions').replaceChildren(books,...choices.map(q=>button(q,()=>ask(q))))
 }
 function message(text,kind){
   const item=document.createElement('article')
   item.className=kind;item.textContent=studyWording(text);log.append(item)
   log.scrollTop=log.scrollHeight
   return item
 }
 function reset(){
   stopLive();quiz.clear();player.stop();cancel()
   desk.clear();context=[];log.replaceChildren()
   intro()
 }
 function intro(){
   message(cloudOnly()?'观络 · 图谱课堂':enabled?'本机 Qwen3 · 图谱约束生成':'离线资料模式 · 未启用生成模型','modelNote')
   message(liveAvailable?'开启实时对话后，可直接说话打断老师。说“暂停讲课”“继续讲课”或“下一节”控制播放。单次听写仍需核对后发送。':'选择专题开始讲课，或点麦克风单次听写。核对文字后发送。实时对话需要开启 Mac 本机教师服务和中文听写。','welcome')
   message('先说“看看心脏”，再问“它旁边是什么”，说“回到刚才”恢复视角。也可说“演示肺经”“暂停演示”或“继续循行”。','welcome')
   if(cloudOnly())message('Flash 对话开启时，可以接着问其他入口聊过的话题。','welcome')
   else if(!enabled)message('本页使用离线讲稿。启动本机 AI 教师服务可启用生成讲解。','welcome')
   prompts()
 }
 function cancel(){
   askVersion++
   cancelGuide?.();cancelGuide=null
   abort?.abort();abort=null
   log.querySelector('.waiting')?.remove()
   $('query').disabled=false
 }
 function close(){
   stopLive();voice.stopMic()
   if(!active)return
   quiz.clear();player.conversation();voice.stop()
   cancel();desk.clear();active=false
   $('classroom').hidden=true;$('info').hidden=false
   toggle.setAttribute('aria-pressed','false')
   $('query').placeholder=chat.active?'输入穴名或问 Flash…':'输入穴名或提问…'
   $('examples').hidden=false
   document.body.classList.remove('teaching')
   onExit()
 }
 function open(){
   onEnter();voice.stopMic();player.select(currentTopic())
   active=true
   document.body.classList.add('teaching')
   $('classroom').hidden=false;$('info').hidden=true
   voice.warm()
   toggle.setAttribute('aria-pressed','true')
   $('teacherLabel').textContent=enabled||cloudOnly()?'AI 教师':'图谱导读'
   $('query').placeholder=document.body.dataset.dictation==='mac'?'提问或点麦克风本机听写…':'提问或继续上一课…'
   $('examples').hidden=true
   if(!log.children.length)reset()
   else prompts()
   log.scrollTop=log.scrollHeight
 }
 function show(id,slide,side){
   following=true
   try{onView(id,slide,side)}finally{following=false}
 }
 function render(reply,fromVoice){
   reply={...reply,text:studyWording(reply.text),source:studyWording(reply.source),prompts:reply.prompts?.map(studyWording)}
   const box=message('','reply')
   const label=document.createElement('small')
   label.textContent=reply.book?(reply.mode==='generated'?'本机 Qwen3 · 两册研读 · 待复核':'两册研读 · 本机检索 · 待复核'):reply.flash?.atlas?'图谱查表 · 未调用云端':reply.flash?'DeepSeek Flash · 待复核':reply.mode==='scene'?'当前画面 · 本机解读':reply.mode==='generated'?'Qwen3 · 图谱约束生成':reply.mode==='notice'?'课程提示':enabled?'图谱导读 · 生成回退':'图谱导读'
   const body=document.createElement('p');body.textContent=reply.text
   if(reply.comparison)body.className='motionCompare'
   box.append(label,body)
   const localReading=!!reply.book?.private
   if(localReading)box.dataset.localReading=''
   if(reply.book)desk.render(box,reply.book,reply.panel,reply.readingTeacher,reply.readingTerm)
   if(reply.flash){
     appendSources(box,reply.flash)
     const view=views[reply.flash.scene]
     if(view){
       following=true
       try{showChat(view)}finally{following=false}
     }
   }
   if(reply.review){
     context=[reply.review.id,reply.review.end]
     box.append(reviewPanel(reply.review,(id,side)=>show(id,null,side),onGraph))
   }
   if(reply.source){
     const note=document.createElement('small')
     note.textContent=reply.source
     box.append(note)
     if(reply.reference)appendReference(box,reply.reference)
     for(const ref of reply.references||[])appendReference(box,ref,reply.language)
     if(reply.shot)appendShotProof(box,reply.shot)
   }
   const row=document.createElement('div')
   if(!localReading)row.append(button('朗读',()=>{player.pause();voice.speak(reply.text)}))
   for(const {label,query,choose} of reply.clarification?.choices||[])row.append(button(label,()=>{
     if(choose&&!choose())return toast('画面已经改变，请重新选择要问的对象。')
     ask(query)
   }))
   for(const q of reply.prompts||[])row.append(button(q,()=>ask(q)))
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
   if(!reply.ids.length&&reply.refs?.length)row.append(button('查阅本题依据',()=>onEvidence(reply.refs)))
   box.append(row)
   if(reply.ids.length&&!reply.quiz&&reply.refs?.length&&reply.mode!=='notice'){
     cancelGuide?.()
     cancelGuide=guideCard(box,reply.refs,{
       stop(){player.pause();voice.stop()},
       read(text){player.pause();voice.speak(text)}
     })
   }
   if(reply.plan){
     const {course,index,line}=reply.plan
     row.append(button('开始推荐课',()=>player.jump(course,index,line)))
     if(study.stats().wrong)row.append(button('复习错题',()=>quiz.start(null)))
     row.append(button('学习中心',center.open))
   }
   const readAloud=!localReading&&!desk.open&&$('autoRead').getAttribute('aria-pressed')==='true'
   if(fromVoice&&live&&!document.hidden){
     if(readAloud){
       liveStatus('老师正在回答 · 可直接打断')
       voice.speak(reply.text,{done:answerEnded})
     }else answerEnded()
   }else if(readAloud&&!document.hidden)voice.speak(reply.text)
   prompts(reply.quiz)
   while(log.children.length>26)log.children[2].remove()
   log.scrollTop=log.scrollHeight
   if(reply.book)log.scrollTop+=box.getBoundingClientRect().top-log.getBoundingClientRect().top-4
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
 // Progress questions stay in the classroom and never enter a model prompt.
 function planCommand(q,fromVoice){
   const text=normalizeVoice(q).replace(/^(?:老师|请|能不能|能否|可以|麻烦|帮我|给我)+/,'').replace(/[吗呀吧]$/,'')
   if(/^(继续上次|继续上次的课|接着上次学)$/.test(text)&&study.recent()){
     const id=study.recent(),{index,line}=study.position(id)
     player.jump(id,index,line)
     return true
   }
   if(!/^(我的学习进度|学习进度|我学到哪了|我学到哪里了|推荐课程|下一课学什么|我该复习什么|开始推荐课|开始推荐课程)$/.test(text))return false
   const plan=study.recommend(),{course,index,line}=plan
   if(text.startsWith('开始')){
     player.jump(course,index,line)
     return true
   }
   player.conversation()
   voice.stop();voice.stopMic()
   const stats=study.stats(),lesson=lectures[course]
   const recent=study.recent(),last=study.course(recent)
   const progress=recent?'上次在《'+lectures[recent].title+'》第'+(last.index+1)+'节。':''
   const review=stats.tries?'累计答对'+stats.hits+'题，共'+stats.tries+'题，待复习'+stats.wrong+'题。':''
   const summary=progress+'你已学完'+stats.done+'节。'+review+plan.reason+'建议听《'+lesson.title+'》第'+(index+1)+'节，'+lesson.slides[index].title+'。'
   message(q,'student')
   render({mode:'notice',ids:[],text:summary,plan},fromVoice)
   return true
 }
 async function localBook(q,signal){
   const res=await fetch('/teach',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({q,previous:[]}),signal:AbortSignal.any([signal,AbortSignal.timeout(26000)])})
   if(res.ok)return res.json()
 }
 async function bookAnswer(q,match,fromVoice){
   player.conversation();voice.stop();voice.stopMic()
   context=[]
   if(match.notice){desk.forget();render({mode:'notice',ids:[],text:match.notice},fromVoice);return}
   if(match.index){desk.searchDesk(match.query);return}
   if(match.panel&&match.item===desk.last){desk.act(match.item,match.panel);return}
   if(!player.running)rememberRoute()
   const {item,panel}=match
   const question=message(item.private?'本机选读 · '+item.id:q,'student')
   if(item.private)question.dataset.localReading=''
   const request=abort=new AbortController()
   const generate=enabled&&!item.private&&!panel?localBook:null
   const waiting=generate?message('本机正在核对书课…','waiting'):null
   if(waiting)waiting.append(button('取消',interrupt))
   const reply=await desk.answer(item,generate,request.signal)
   if(abort!==request)return
   abort=null;waiting?.remove()
   render({...reply,book:item,panel,readingTeacher:match.teacher,readingTerm:match.term},fromVoice)
 }
 function openBookQuestion(q,before){
   if(!desk.explicit(q))return false
   before?.()
   if(!active)open()
   ask(q)
   return true
 }
 async function ask(q,fromVoice=false,selected=null){
   if(!active||!q.trim())return
   cancel()
   if(!fromVoice){disarm();live?.discard()}
   restoreAnswer=null;lastMiss=0
   if(!selected&&(greeting(q)||['private','urgent'].includes(guard(q)))){
     desk.forget()
     player.conversation();voice.stop()
     render({mode:'notice',ids:[],text:greeting(q)?welcome:notices[guard(q)]},fromVoice)
     return
   }
   q=studyWording(q)
   if(selected)return bookAnswer(q,{item:selected},fromVoice)
   const explanation=quiz.explain(q)
   if(quiz.handle(q)||planCommand(q,fromVoice))return
   if(explanation){
     player.conversation();voice.stop();message(q,'student')
     render(explanation,fromVoice)
     return
   }
   const version=askVersion
   const match=await desk.resolve(q)
   if(askVersion!==version||!active)return
   if(match)return bookAnswer(q,match,fromVoice)
   desk.forget()
   const change=normalizeVoice(q).match(/^(?:请|老师|可以)?(?:讲|说|读)(慢|快)(?:一点|一些|点)(?:吗)?$/)
   if(change){
     const rate=$('voiceRate')
     rate.selectedIndex=Math.max(0,Math.min(rate.length-1,rate.selectedIndex+(change[1]==='慢'?-1:1)))
     rate.dispatchEvent(new Event('change'))
     toast('语速已调到 '+rate.value+' 倍')
     if(player.paused)player.resume()
     return
   }
   const {steps,clarification,reference,review}=conversation.lesson(q)
   if(reference)q=reference
   if(review&&!guard(q)){
     player.conversation();voice.stop();voice.stopMic()
     message(q,'student')
     render({mode:'notice',text:review.text,ids:[],refs:[],review},fromVoice)
     return
   }
   if(clarification){
     player.conversation();voice.stop();voice.stopMic()
     message(q,'student')
     render({mode:'notice',text:clarification.text,ids:[],refs:[],clarification},fromVoice)
     return
   }
   const options=steps.length?[{op:'plan',steps,title:steps.map(title).join('、')}]:choices(!player.paused&&!player.running&&normalizeVoice(q)==='继续'?'继续演示':q)
   const intent=sceneIntent(q,!options.length)
   if(intent){
     player.conversation();voice.stop();voice.stopMic()
     message(q,'student')
     following=true
     try{
       const answer=conversation.run(intent)
       if(answer.topic&&nodes.has(answer.topic))context=[answer.topic]
       else if(intent.op==='back')context=[]
       render({...answer,mode:'scene',ids:[],refs:[]},fromVoice)
     }finally{following=false}
     return
   }
   if(options.length){
     player.conversation()
     voice.stop();voice.stopMic()
     message(q,'student')
     let chosen=options[0],mode='notice'
     if(enabled&&options.length>1){
       const request=abort=new AbortController()
       const waiting=message('本机正在选择镜头…','waiting')
       waiting.append(button('取消',interrupt))
       try{
         const res=await fetch('/direct',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q}),signal:AbortSignal.any([request.signal,AbortSignal.timeout(10000)])})
         const plan=res.ok?await res.json():null
         if(plan?.mode==='generated'&&Number.isInteger(plan.index)&&options[plan.index]){
           chosen=options[plan.index];mode=plan.mode
         }
       }catch{}
       if(abort!==request)return
       abort=null;waiting.remove()
     }
     following=true
     try{
       const reply=onDirect(chosen)
       if(reply.topic)context=[reply.topic]
       render({mode,text:reply.text,ids:[],refs:[]},fromVoice)
     }finally{following=false}
     return
   }
   if(player.handle(q)){
     disarm()
     if(live)liveStatus('正在聆听 · 可随时插问')
     return
   }
   if(!player.running)rememberRoute()
   player.conversation()
   voice.stop();voice.stopMic()
   const cloud=chat.active&&!/^(考考我|出题|小测|公布答案|查看答案|答案|看依据)$/.test(normalizeVoice(q))
   const reason=cloud&&guard(q)
   if(reason){render({mode:'notice',ids:[],text:notices[reason]},fromVoice);return}
   message(q,'student')
   const request=abort=new AbortController()
   if(fromVoice)liveStatus('正在准备回答 · 可直接打断')
   const waiting=message(cloud?'Flash 正在查阅图谱…':'正在根据图谱生成讲解…','waiting')
   waiting.append(button('取消',interrupt))
   const answer=cloud?await chat.ask('teacher',q,request.signal):null
   const result=answer?{mode:'notice',ids:[],text:answer.notice||answer.lines.join(''),flash:answer.lines?answer:null}:await generate(q,context,request)
   if(abort!==request)return
   abort=null;waiting.remove();$('query').disabled=false
   render(result,fromVoice)
 }
 function openLocalReader(){
   desk.fromPage()?.then(item=>{
     if(active)return
     open()
     if(item)ask(item.title,false,item)
     else ask('两册研读')
   })
 }
 toggle.onclick=()=>active?close():open()
 $('exitClass').onclick=close
 $('clearClass').onclick=()=>{chat.clear();conversation.clear();reset()}
 return {study,voice,ask,studySource:desk.studySource,openLocalReader,openBookQuestion,close,interrupt:leave,stopMic:voice.stopMic,get active(){return active},get following(){return following}}
}
