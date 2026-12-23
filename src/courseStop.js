import {photo,record} from './sceneMedia.js'
import {comparisonCard} from './cultureBook.js'
import {saveBook} from './cultureBook.js'
import {dialogueIntent} from './courseDialogue.js'
import {motionLesson,motionKeys} from './motionLesson.js'
import {courseLook} from './coursePrompts.js'
import {word} from './timeWords.js'

// Only published discrete stops can travel. The local lesson, including
// its question, companion stop and sources, is rebuilt on both devices.
export function stopCode(id,at,to){
 if(!motionKeys.includes(id)||!Number.isInteger(at))return
 const lesson=motionLesson(id,'zh-CN'),step=lesson.steps[at]
 if(to!==undefined){
   const peer=lesson.steps[to]
   if(!step||!Number.isInteger(to)||!peer||to===at)return
   if(courseLook(lesson,at).to!==to&&courseLook(lesson,to).to!==at)return
   return ['#scene','1','lesson','2',id,at,step.phase.id,to,peer.phase.id].join('/')
 }
 if(step)return '#scene/1/lesson/1/'+id+'/'+at+'/'+step.phase.id
}
export function parseStop(hash){
 if(typeof hash!=='string'||hash.length>90)return null
 const pair=/^#scene\/1\/lesson\/2\/([a-z]+)\/(\d)\/[a-z]+\/(\d)\/[a-z]+$/.exec(hash)
 if(pair){
   const [,id,a,b]=pair
   return stopCode(id,+a,+b)===hash?{kind:'motionStop',id,step:+a,companion:+b}:null
 }
 const match=/^#scene\/1\/lesson\/1\/([a-z]+)\/(\d)\/[a-z]+$/.exec(hash)
 if(!match||stopCode(match[1],+match[2])!==hash)return null
 return {kind:'motionStop',id:match[1],step:+match[2]}
}
export function stopAnswer(lesson,i,raw,to){
 const s=lesson.steps[i]
 if(lesson.kind!=='motion'||!s||typeof raw!=='string'||raw.length>80)return
 const intent=dialogueIntent(raw)
 if(intent==='why')return [s.label,s.text,s.cue,...s.sources.map(v=>v.label)].join('\n')
 if(intent==='near')return word('请先选定要比较的结构。阶段画面不能证明空间相邻。','Choose a structure first. Stages cannot establish adjacency.',lesson.lang)
 if(intent==='text')return word('本幅为编者阶段讲稿，没有古籍原句。','This step is editorial and has no classical quotation.',lesson.lang)+' '+s.text
 if(intent==='art')return [s.cue,lesson.limit].join('\n')
 if(intent==='diff'&&lesson.steps[to]){
   const peer=lesson.steps[to]
   return [s.label+' · '+s.text,peer.label+' · '+peer.text].join('\n')
 }
 const q=raw.toLowerCase().trim().replace(/[?？。]$/,'')
 if(/^(?:what changes|变化|變化|哪里变了|哪裡變了|什么变了|什麼變了|what changed)$/.test(q))return s.text
 if(/^(?:limits|what is omitted|不能说明什么|不能說明什麼|看不出什么|看不出什麼|局限)$/.test(q))return lesson.limit
 if(/^(?:source|sources|依据|依據|出处|出處|来源|來源)$/.test(q))return [s.cue,...s.sources.map(x=>x.label)].join('\n')
}
export function mountStop(root,lesson,i,to,pause,compare,navigate){
 const t=(zh,en)=>word(zh,en,lesson.lang)
 const add=(tag,text)=>{
   const el=document.createElement(tag)
   el.textContent=text;root.append(el);return el
 }
 const ask=q=>{
   pause()
   const intent=dialogueIntent(q)
   if(intent==='compare')return compare()
   if(intent==='back'||intent==='next'){
     if(!navigate(intent))reply.textContent=intent==='back'?t('没有更早的画面。','No earlier view.'):t('已到最后一幅。可选择第一幅重读。','Last step. Select step 1 to restart.')
     return
   }
   reply.textContent=
     stopAnswer(lesson,i,q,to)||t('本课只对照指定两幅，不能换侧。可问“图上加了什么”“换幅”或“回到刚才”。','This comparison has no side control. Try What does the diagram add, Compare or Back.')
 }
 add('small',t('只按本幅讲稿回答 · 本机处理','Local answers from this step'))
 for(const q of [t('哪里变了','What changes'),t('不能说明什么','Limits'),t('依据','Sources'),t('两幅有什么不同','Compare changes')]){
   const b=add('button',q);b.type='button';b.dataset.stopQuery=q;b.onclick=()=>ask(q)
 }
 const input=add('input','')
 input.placeholder=t('下一幅、对照另一幅或回到刚才','Next, compare or back')
 input.setAttribute('aria-label',input.placeholder);input.maxLength=80
 input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();ask(input.value);input.value=''}}
 const reply=add('p','');reply.id='stopReply';reply.setAttribute('role','status')
 add('small',t('交给同伴 · 第 '+(i+1)+' 幅对照第 '+(to+1)+' 幅。4.18.1 起在分享面板粘贴编号。','Compare step '+(i+1)+' with '+(to+1)+'. Paste the code into Share in 4.18.1+.'))
 const code=add('input','');code.readOnly=true;code.id='stopCode'
 code.setAttribute('aria-label',t('定格编号','Stop code'))
 code.value=stopCode(lesson.id,i,to)
 if(code.value){
   const book=add('button',t('下载两幅动态读本','Download comparison reader'))
   let controller
   const poster=add('button',t('保存对照海报','Save poster'))
   const movie=add('button',t('导出双幅短片','Export two-view clip'))
   poster.dataset.pairPoster='';movie.dataset.pairClip=''
   const movieLabel=movie.textContent
   async function render(video){
     if(controller){controller.abort();return}
     pause()
     controller=new AbortController()
     const {signal}=controller
     poster.disabled=true;movie.disabled=!video
     if(video)movie.textContent=t('取消短片','Cancel clip')
     try{
       const card=await comparisonCard(stopCode(lesson.id,i,to),lesson.lang)
       if(signal.aborted||!movie.isConnected)return
       const blob=video?await record(card,signal,p=>{
         if(!movie.isConnected)controller.abort()
         reply.textContent=t('制作中 ','Rendering ')+Math.round(100*p)+'%'
       },8):await photo(card)
       if(signal.aborted||!movie.isConnected)return
       const a=document.createElement('a')
       a.download='guanluo-'+lesson.id+'-'+i+'-'+to+(video?(blob.type.startsWith('video/mp4')?'.mp4':'.webm'):'.png')
       a.href=URL.createObjectURL(blob)
       try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
       reply.textContent=t('已生成，查看下载。','Ready. Check downloads.')
     }catch(e){
       reply.textContent=e.name==='AbortError'?t('已取消','Cancelled'):t('导出失败，请改用静态读本。','Export unavailable. Try the reader.')
     }finally{
       controller=null;poster.disabled=movie.disabled=false;movie.textContent=movieLabel
     }
   }
   poster.onclick=()=>render(false);movie.onclick=()=>render(true)
   book.id=lesson.id==='cardiac'?'mitralBook':'breathBook'
   book.onclick=()=>{
     pause()
     try{saveBook(stopCode(lesson.id,i,to),lesson.lang)}
     catch{reply.textContent=t('未能导出，请复制编号。','Export failed. Copy code instead.')}
   }
 }
 const copy=add('button',t('复制定格与对照编号','Copy comparison code'))
 copy.type='button'
 copy.onclick=async()=>{
   pause()
   try{await navigator.clipboard.writeText(code.value);copy.textContent=t('已复制','Copied')}
   catch{code.focus();code.select();copy.textContent=t('请手动复制','Copy the selection')}
 }
}
