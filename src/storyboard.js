import {localizeShot} from './shotLanguages.js'
import {activeLanguage} from './studyLanguages.js'
import {channelFor} from './channelLessons.js'
import {frameShot} from './frameShots.js'
import {topicTitle,topicCues,timeFor} from './topicShots.js'
import {catalog} from './structures.js'
import {detailFor,detailCues} from './detailShots.js'
import {relationFor,relationCues} from './relationShots.js'
import {resolveLesson} from './lecture.js'
import {channels,routeSide} from './routes.js'
import {nodes} from './graph.js'
import {displayText,blockedDemo,routeIntent,displaySubjects,forkIntent,wristLines,spoken} from './navigation.js'

const routes=Object.values(channels)
const organs={肺:'lungs',心:'heart',肝:'liver',脾:'spleen',胃:'digestive',胆:'gall',小肠:'small',大肠:'colon',肾:'kidneys',膀胱:'bladder'}
const names={...Object.fromEntries(catalog.map(([id,label])=>[id,label])),lungs:'肺轮廓与气道',heart:'心脏',liver:'肝脏',spleen:'脾脏',digestive:'食管与胃',gall:'胆囊',small:'小肠',colon:'大肠',kidneys:'双肾',bladder:'膀胱',chest:'心肺与膈肌'}
const byName=new Map()
for(const [name,id] of Object.entries(organs))byName.set(name,{kind:'organ',id})
for(const r of routes){
 const step={kind:'route',id:r.id}
 byName.set(r.name,step)
 if(!r.midline)byName.set(r.name.slice(3),step)
 for(const p of r.points)byName.set(p.name,{kind:'point',id:p.id})
}
for(const key of ['心肺','胸腔','呼吸','心跳'])byName.set(key,{kind:'organ',id:'chest'})
const tokens=new RegExp(['心包(?!经)','三焦(?!经)','剖面','剖开','切面',...[...byName.keys()].sort((a,b)=>b.length-a.length)].join('|'),'g')
export function conceptId(step){
 if(channelFor(step))return channelFor(step).from
 if(relationFor(step))return relationFor(step).edge.from
 if(step.kind==='point'||step.kind==='route'||step.kind==='fork')return step.id
 return Object.keys(organs).find(key=>organs[key]===step.id)
}
const position=side=>({R:'右侧',L:'左侧',M:'正中'})[side]||''
import {textEdition} from './readingEdition.js'
export function title(step){
 if(step.kind==='reading')return textEdition()[step.id].ref
 const {kind,id}=step,side=position(step.side),pair=relationFor(step)
 if(kind==='belongs')return side+channelFor(step).title+' '+id
 if(kind==='chain')return side+channelFor(step).title+' '+id
 if(kind==='frame')return frameShot(step).label
 const timed=topicTitle(step)
 if(timed)return timed
 const detail=detailFor(step)
 if(detail)return (detail.solo?'单独看':'原位 · ')+detail.label
 if(pair)return (kind==='recap'?'回顾 · ':'关系 · ')+pair.ref.label+' '+id
 if(kind==='fork')return side+'腕后 · 拇指与食指'+(step.hands?' · 手骨参照':'')
 if(kind==='point')return '定位'+side+nodes.get(id).name
 if(kind==='route')return side+channels[id].name+(channels[id].organ?'联动':'循行')
 return (kind==='slice'?'剖面 · ':'观察 · ')+names[id]
}
export function storyboard(raw,context){
 const q=displayText(raw)
 if(!q)return []
 const {steps:lecture,clarification,review}=resolveLesson(raw)
 if(lecture.length)return lecture
 if(clarification||review)return []
 if(blockedDemo(raw))return []
 if(/(?:关系|关联|联系)(?:的?(?:讲解|导览|短课))?$/.test(q))return []
 if(/^(?:用)?(?:\d+|[半一二两三])(?:秒|分钟)|(?:生成|编排|制作).*(?:讲解|解说|短课)/.test(q))return []
 if(forkIntent(q)||context?.fork){
   const side=wristLines(spoken(raw))?.side
   return [{kind:'route',id:'LU'},{kind:'fork',id:'LU',seconds:10}].map(s=>side?{...s,side}:s)
 }
 const explicit=/演示|展示|播放|看一看|看看|先看|查看|漫游|剖|切面|三维|动画|带我看|联动|怎么走/.test(q)
 const steps=[]
 let organ,cutNext=false
 function add(step){
   if(!step||steps.length>=6)return
   if(step.kind==='organ')organ=step.id
   if(step.kind==='route')organ=channels[step.id].organ
   if(steps.at(-1)?.kind!==step.kind||steps.at(-1)?.id!==step.id||steps.at(-1)?.side!==step.side)steps.push({...step})
   if(cutNext&&organ){cutNext=false;add({kind:'slice',id:organ})}
 }
 function concept(id){
   const node=nodes.get(id)
   if(node)add(byName.get(node.name))
 }
 const request=routeIntent(raw),selection=displaySubjects(raw)
 if(request?.play)add({kind:'route',id:request.route.id})
 else if(selection.length){
   for(const {name,side} of selection)add(side?{...byName.get(name),side}:byName.get(name))
 }
 else if(explicit){
   for(const word of q.match(tokens)||[]){
     if(/^(剖面|剖开|切面)$/.test(word)){
       if(organ)add({kind:'slice',id:organ})
       else cutNext=true
     }else add(byName.get(word))
   }
 }
 if(!steps.length&&context&&!context.notice){
   concept(context.id);concept(context.end)
 }
 if(!steps.length)return []
 if(steps.length===1){
   const s=steps[0]
   if(s.kind==='route'&&channels[s.id].organ)steps.unshift({kind:'organ',id:channels[s.id].organ})
   else if(s.kind==='organ')add({kind:'slice',id:s.id})
   else if(s.kind==='point'){
     const [,id,i]=nodes.get(s.id).action
     add({kind:'route',id,...(s.side?{side:routeSide(channels[id],s.side,i)}:{})})
   }
 }
 return steps
}

// Short, source-bound cues. Never render arbitrary model output or read a
// private query aloud. A cue may finish late, in which case its frame waits.
export function cues({kind,id,axis,side,view,hands}){
 if(kind==='reading')return [[0,textEdition()[id].quote]]
 if(kind==='chain'||kind==='belongs')return channelFor({kind,id}).cues
 if(kind==='frame')return frameShot({kind,id}).cues
 if(kind==='part'||timeFor({kind,id}))return topicCues({kind,id,view})
 if(['detail','solo'].includes(kind))return detailCues({kind,id,side})
 if(relationFor({kind,id}))return relationCues({kind,id})
 if(kind==='fork')return [[0,'先看'+position(side)+'腕部。'+(hands?'手骨只作位置参照。':'')+'金色实线代表肺经主线。'],[.22,'顺着金色光点，主线走向拇指。'],[.5,'回到腕后，看青色虚线。支脉由这里分出，走向食指。'],[.85,'两条线画的是传统循行记载，末端位置仅为示意。']]
 if(kind==='route'){
   const r=channels[id]
   return [[0,position(side)+r.name+'，从图中的'+r.points[0].name+'看起。'],[.27,r.summary],[.8,'沿体表标记看向'+r.points.at(-1).name+'。']]
 }
 if(kind==='slice')return [[0,'沿'+({x:'左右',y:'上下',z:'前后'})[axis||'z']+'方向切入，观察金色切缘。'],[.55,'这里只显示已有模型表面，空白处不代表真实空腔。']]
 if(kind==='point'){
   const p=nodes.get(id),[,code,i]=p.action
   return [[0,position(side)+p.name+'，图中位于'+channels[code].name+'的第'+(i+1)+'个标记。'],[.6,'位置为待复核示意，仅供观察。']]
 }
 const guide={
   lungs:'从气道向两侧看。肺的外形是估算轮廓。',
   chest:'比较两侧肺轮廓、心脏与膈肌的运动。',
   heart:'观察心脏的外形和节律示意。'
 }
 return [[0,guide[id]||'现在单独观察'+names[id]+'。可拖动人体换一个角度。']]
}
export function displayShot(s,lang){
 if(s.kind==='reading'){
   const r=textEdition(lang)[s.id]
   return {title:r.ref,cues:[[0,r.quote]],note:lang==='en'?'Text only':'文字对读'}
 }
 const note=channelFor(s)?.path||(s.kind==='chain'?'传统配属 · 解剖仅作位置参照 · 待复核':'')||frameShot(s)?.note||(timeFor(s)?'主题配对为创作 · 成人参考模型':detailFor(s)?'原始部件分组 · 配准待复核 · 仅作观察':relationFor(s)?s.id+' · 传统关系与人体位置分开看 · 待复核':s.kind==='fork'?'金色至拇指 · 青色至食指 · 分支位置为示意':s.kind==='route'?'传统关联示意 · 不代表解剖通道':s.kind==='slice'?'金色为切缘 · 仅显示已建模的表面':'空间配准与节律均为示意')
 return localizeShot(s,{title:title(s),cues:cues(s),note},lang)
}
export function projector({enter,draw,leave,toggle,voice,finishTurn}){
 const $=id=>document.getElementById(id)
 const bar=$('projection'),range=$('projectSeek'),line=$('projectLine'),soundBtn=$('projectSound')
 let steps=[],i=0,t=0,paused=false,sound=false,credit=null
 let script=[],cue=-1,reading=false,serial=0,lessonLanguage
 const currentLanguage=()=>lessonLanguage||activeLanguage()
 function barLabels(lang){
   if(lang==='en')return {
     prev:'Previous',next:'Next',done:'Done',pause:'Pause',resume:'Resume',stop:'Exit',
     soundOn:'Mute',soundOff:'Audio',ask:'Ask',save:'Save',saveTitle:'Save scene',
     saveAria:'Save current shot',titleTip:'Transcript and sources',seekAria:'Shot progress',
     retry:'Retry',barAria:'3D tour'
   }
   if(lang==='zh-Hant')return {
     prev:'上一步',next:'下一步',done:'完成',pause:'暫停',resume:'繼續',stop:'退出',
     soundOn:'關講解',soundOff:'聽講解',ask:'插問',save:'儲存',saveTitle:'儲存至我的收藏',
     saveAria:'儲存當前分鏡',titleTip:'逐鏡講稿與出處',seekAria:'當前鏡頭進度',
     retry:'重試',barAria:'三維分鏡'
   }
   return {
     prev:'上一步',next:'下一步',done:'完成',pause:'暂停',resume:'继续',stop:'退出',
     soundOn:'关讲解',soundOff:'听讲解',ask:'插问',save:'保存',saveTitle:'保存到我的收藏',
     saveAria:'保存当前分镜',titleTip:'逐镜讲稿与出处',seekAria:'当前镜头进度',
     retry:'重试',barAria:'三维分镜'
   }
 }
 function applyBarLanguage(lang){
   const t=barLabels(lang)
   const prev=$('projectPrev'),next=$('projectNext'),pauseBtn=$('projectPause'),stopBtn=$('projectStop')
   const askBtn=$('turnAsk'),saveBtn=$('saveScene'),titleBtn=$('projectTitle'),retryBtn=document.querySelector('#meshStatus button')
   if(bar)bar.setAttribute('aria-label',t.barAria)
   if(prev)prev.textContent=t.prev
   if(next)next.textContent=steps.length&&i===steps.length-1?t.done:t.next
   if(pauseBtn)pauseBtn.textContent=paused?t.resume:t.pause
   if(stopBtn)stopBtn.textContent=t.stop
   if(soundBtn)soundBtn.textContent=sound?t.soundOn:t.soundOff
   if(askBtn)askBtn.textContent=t.ask
   if(saveBtn){saveBtn.textContent=t.save;saveBtn.title=t.saveTitle;saveBtn.setAttribute('aria-label',t.saveAria)}
   if(titleBtn)titleBtn.title=t.titleTip
   if(range)range.setAttribute('aria-label',t.seekAria)
   if(retryBtn)retryBtn.textContent=t.retry
 }
 function hush(){
   serial++;reading=false;voice.stop()
 }
 function narrate(){
   hush()
   const token=serial
   const text=script[cue][1],language=currentLanguage()
   line.textContent=text
   if(!sound||paused){bar.dataset.audioState='captions_only';return}
   reading=true
   credit?.clock?.audioEvent?.({type:'requested',language})
   voice.prepareGuide?.(credit?.tour,i,cue)
   voice.speak(text,{
     language,
     publicText:true,
     isClassical:steps[i]?.kind==='reading',
     caption:(sentence,index,silent)=>{
       if(serial===token)line.textContent=(silent?(language==='en'?'Captions · ':language==='zh-Hant'?'僅字幕 · ':'仅字幕 · '):'')+sentence
     },
     onEvent:evt=>{
       credit?.clock?.audioEvent?.(evt)
       if(serial!==token)return
       if(evt.type==='start')bar.dataset.audioState='speaking'
       else if(evt.type==='no_voice')bar.dataset.audioState='no_voice_fallback'
       else if(evt.type==='error')bar.dataset.audioState='error_fallback'
       else if(evt.type==='interrupted'&&bar.dataset.audioState!=='no_voice_fallback'&&bar.dataset.audioState!=='error_fallback')bar.dataset.audioState='interrupted'
     },
     done(){if(serial===token)reading=false}
   })
 }
 function stop(){
   if(!steps.length)return
   finishTurn('end');hush()
   steps=[];bar.hidden=true;credit=null;lessonLanguage=undefined
   delete bar.dataset.audioState
   applyBarLanguage(activeLanguage())
   $('creatorCaption').replaceChildren();$('creatorCaption').hidden=true
   document.body.classList.remove('projecting')
   leave()
 }
 function pause(value){
   if(!steps.length)return
   if(!value)finishTurn('resume')
   paused=value
   if(paused){credit?.clock?.pause();bar.dataset.audioState='captions_only'}
   else credit?.clock?.resume()
   applyBarLanguage(currentLanguage())
   toggle(value)
   if(paused)hush()
   else narrate()
 }
 function position(next){
   t=Math.min(1,Math.max(0,next))
   draw(steps[i],t)
   range.value=Math.round(t*1000)
   const index=script.reduce((n,[at],j)=>at<=t?j:n,0)
   if(cue!==index){cue=index;narrate()}
 }
 function scriptFor(s){
   const lang=currentLanguage(),copy=displayShot(s,lang)
   const note=$('creatorCaption')
   note.hidden=!credit
   const prefix=lang==='en'?'Author sequence · Pending review · ':lang==='zh-Hant'?'作者編排 · 待複核 · ':'作者编排 · 待复核 · '
   const author=credit?.tour
     ?(lang==='en'?(credit.tour.script?'GuanLuo · AI-assisted guide':'GuanLuo · Editorial guide')
       :lang==='zh-Hant'?(credit.tour.script?'觀絡 · AI 輔助導覽':'觀絡 · 編者導覽')
       :(credit.tour.script?'观络 · AI 辅助导览':'观络 · 编者导览'))
     :credit?.author
   note.textContent=credit?prefix+author+(credit.notes[i]?'　'+credit.notes[i]:''):''
   note.lang=lang
   if(credit?.bookmark){
     const b=document.createElement('button')
     b.textContent=credit.returnLabel||(lang==='en'?'Mark here and edit':lang==='zh-Hant'?'記下此處並回到創作':'记下此处并回到创作')
     b.id='markPause'
     b.onclick=()=>{
       const save=credit.bookmark,index=i,progress=t
       stop();save(index,progress)
     }
     note.prepend(b)
   }
   line.lang=$('projectTitle').lang=$('projectNote').lang=lang
   script=credit?.tour?.rows[i]?.cues||copy.cues
   $('projectTitle').textContent=(i+1)+' / '+steps.length+'　'+copy.title
   $('projectNote').textContent=copy.note
 }
 document.addEventListener('guanluo:language',()=>{
   if(!steps.length||cue<0)return
   if(credit?.tour)return
   lessonLanguage=undefined
   applyBarLanguage(currentLanguage())
   scriptFor(steps[i])
   narrate()
 })
 function jump(index,progress=0,advance=false){
   if(!advance)credit?.clock?.seek()
   if(index>=steps.length){
     const current=credit
     stop()
     if(current?.tour)current.complete?.(current.tour,current.clock.finish())
     return
   }
   finishTurn('jump');hush()
   i=Math.max(0,index)
   const s=steps[i]
   bar.dataset.shot=s.kind
   line.hidden=false;range.hidden=false
   scriptFor(s);cue=-1
   $('projectPrev').disabled=!i
   applyBarLanguage(currentLanguage())
   enter(s)
   toggle(paused)
   position(progress)
 }
 function setSound(on){
   sound=!!on
   soundBtn.setAttribute('aria-pressed',String(sound))
   applyBarLanguage(currentLanguage())
 }
 $('projectPrev').onclick=()=>jump(i-1)
 $('projectNext').onclick=()=>jump(i+1)
 $('projectPause').onclick=()=>pause(!paused)
 $('projectStop').onclick=stop
 soundBtn.onclick=()=>{setSound(!sound);narrate()}
 range.oninput=()=>{credit?.clock?.seek();pause(true);position(+range.value/1000)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)})
 window.addEventListener('pagehide',()=>pause(true))
 return {
   prepareGuide(draft,unlock=false){voice.prepareGuide?.(draft,0,0,unlock)},
   replay(index){
     if(!Number.isInteger(index)||index<0||index>=steps.length)return
     paused=false;jump(index)
   },
   get active(){return steps.length>0},
   get paused(){return this.active&&paused},
   get current(){return steps[i]},
   get sound(){return sound},
   get language(){return currentLanguage()},
   get tour(){return credit?.tour},
   snapshot:()=>({steps:steps.map(s=>({...s})),index:i,t,sound}),
   start(list,options={}){
     if(!list.length)return
     credit=options.credit||null
     lessonLanguage=['zh-CN','zh-Hant','en'].includes(options.language)?options.language:undefined
     steps=list;bar.hidden=false
     document.body.classList.add('projecting')
     paused=!!options.paused||matchMedia('(prefers-reduced-motion: reduce)').matches
     setSound(options.sound)
     if(!paused)credit?.clock?.resume()
     jump(options.index||0,options.t||0,!options.index&&!options.t)
   },
   stop,pause,jump,
   preview(t){if(paused&&steps.length)draw(steps[i],t)},
   tick(dt){
     if(!steps.length||paused||document.hidden)return
     const s=steps[i],next=t+dt/(s.seconds??(s.kind==='route'?10:5))
     if(reading&&next>=(script[cue+1]?.[0]??1))return
     position(next)
     if(t>=1&&!reading)jump(i+1,0,true)
   }
 }
}
