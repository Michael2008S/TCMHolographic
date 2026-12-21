import {bodyAlias} from './accessibleViews.js'
import {shortPair} from './finderPair.js'
import {pathReview} from './pathReview.js'
import {pointConnection} from './relationPath.js'
import {wristPlan} from './wristShot.js'
import {pointCourse,pointPlan} from './pointLessons.js'
import {channelLesson,channelPlan,channelChoices} from './channelLessons.js'
import {heldLesson} from './heldLesson.js'
import {motionTerms,motionChoice,phasePair} from './motionTerms.js'
import {motionScript,frameShot} from './frameShots.js'
import {timeTarget,topicScript,partTarget,partScript} from './topicShots.js'
import {detailTarget,detailScript} from './detailShots.js'
import {pairScript} from './relationShots.js'
import {channels,routeSide} from './routes.js'
import {sidedTarget,wristLines,spoken,blockedDemo,pointCodeQuery} from './navigation.js'
import {lessonRequest} from './lessonLanguage.js'

// Generate shots solely from the same catalog on disk as the player. The
// speaker's question never becomes a title, cue, link or model instruction.
const catalog=new Map()
for(const [id,r] of Object.entries(channels)){
 const route={kind:'route',id}
 for(const name of [r.name,id.toLowerCase(),...(!r.midline?[r.name.slice(3)]:[])])catalog.set(name,route)
 for(const p of r.points)for(const name of [p.name,p.id.toLowerCase()])catalog.set(name,{kind:'point',id:p.id,route:id})
}
for(const [id,names] of Object.entries({
 chest:'胸腔 胸部 心肺 呼吸 心跳 呼吸与心跳 呼吸和心跳 心肺联动 肺与呼吸 肺和呼吸',
 lungs:'肺 肺部 肺轮廓 气道',heart:'心 心脏 心脏和心跳',liver:'肝 肝脏',spleen:'脾 脾脏',
 digestive:'胃 食管与胃 胃部',gall:'胆 胆囊',small:'小肠',colon:'大肠',kidneys:'双肾 肾 肾脏',bladder:'膀胱'
}))for(const name of names.split(' '))catalog.set(name,{kind:'organ',id})
function subject(text,state){
 if(/^(这里|这个|这一幕|当前画面|选中的结构|它)$/.test(text)){
   const p=state?.path
   if(p&&Object.hasOwn(channels,p.id)){
     const item=p.point==null?{kind:'route',id:p.id}:catalog.get(channels[p.id].points[p.point]?.id.toLowerCase())
     return item&&{...item,side:p.side}
   }
   const ids=state?.anatomy?.selected||[]
   if(ids.length===1&&Object.values(channels).some(c=>c.organ===ids[0]))return {kind:'organ',id:ids[0]}
   if(ids.includes('lungs')&&ids.includes('heart'))return {kind:'organ',id:'chest'}
   return
 }
 const explicit=sidedTarget(text)
 if(explicit)return {...catalog.get(explicit.id.toLowerCase()),side:explicit.side}
 const item=catalog.get(text),p=state?.path
 if(item&&p&&(item.route||item.id)===p.id){
   const r=channels[p.id],to=item.kind==='point'?r.points.findIndex(v=>v.id===item.id):null
   return {...item,side:routeSide(r,p.side,p.point,to)}
 }
 return item
}
function script({kind,id,route,side}){
 const r=kind==='organ'?Object.values(channels).find(r=>r.organ===id):channels[route||id]
 const shape=kind==='organ'?id:r.organ
 const organ=(view,organ=shape)=>({kind:'organ',id:organ,view})
 const slice=axis=>({kind:'slice',id:shape,axis})
 const origin=kind==='point'?r.points.findIndex(p=>p.id===id):null
 const place=to=>side?{side:routeSide(r,side,origin,to)}:{}
 const point=p=>({kind:'point',id:p.id,...place(r.points.indexOf(p))})
 if(kind==='organ'&&id==='chest')return [organ('front'),organ('side','lungs'),slice('z'),organ('front','heart'),slice('y'),organ('side')]
 const path={kind:'route',id:r.id,...place()}
 const fork={kind:'fork',id:'LU',...place()}
 const landmarks=[point(r.points[0]),r.id==='LU'?fork:point(r.points[Math.floor(r.points.length/2)]),point(r.points.at(-1))]
 if(kind==='organ')return [organ('front'),organ('side'),slice('z'),path,landmarks[0],landmarks[1]]
 if(kind==='point'){
   const i=origin
   return [point(r.points[i]),path,...[i-1,i+1].filter(j=>r.points[j]).map(j=>point(r.points[j])),
     ...landmarks,...(shape?[organ('front')]:[]),path,point(r.points[i])]
 }
 return [path,...landmarks,...(shape?[organ('front'),slice('z')]:[path,point(r.points[1])])]
}
function wristScript(target,n,state){
 const side=target.side||(state?.path?.id==='LU'&&state.path.side)||state?.anatomy?.closeSide||'L'
 return wristPlan(side,n)
}
function compareSides(text,state){
 const words=text.split(/与|和|及|跟/)
 if(words.length!==2||!words.every(w=>/^(?:人体)?[左右]/.test(w)))return
 const parts=words.map(word=>detailTarget(word,state))
 if(parts.every(p=>['wrist','ankle'].includes(p?.study)&&p.study===parts[0].study)&&parts[0].side!==parts[1].side)return parts
}
function plan(request,state){
 const {text,total,linked,specific,explicit}=request
 const point=pointCourse(request,t=>subject(t,state))
 if(point){
   const n=Math.min(6,Math.floor(total/5))
   return timed(pointPlan(point.item,point.first,point.side,n),n,total)
 }
 const path=pointConnection(request,t=>subject(t,state),Math.min(6,Math.floor(total/5)))
 if(path)return timed(path,path.length,total)
 const channel=channelLesson(request)
 if(channel){
   const steps=channelPlan(channel.item,channel.first,channel.side)
   const n=Math.min(6,Math.floor(total/5))
   // Keep all three cited edges even in a 20 second course.
   return timed(n===4&&!channel.item.channel?steps.slice(1,5):steps,n,total)
 }
 const timePage=!linked&&timeTarget(text,state)
 const detail=!linked&&detailTarget(text,state)
 const wrist=!linked&&wristLines(text)
 const paired=!linked&&compareSides(text,state)
 const motion=!linked&&!request.structure&&motionScript(text,state,detail,total)
 const n=Math.min(6,Math.floor(total/5),motion?.length||6)
 if(motion)return timed(motion,n,total)
 if(!explicit&&!linked&&!timePage&&!detail&&!wrist&&!paired&&!sidedTarget(text))return []
 const single=timePage||detail||wrist||!linked&&subject(text,state)
 const part=!single&&!paired&&!linked&&partTarget(text,state)
 const parts=paired||(single||part?[single||part]:text.split(/与|和|及|跟/).map(word=>subject(word,state)))
 if(parts.length>2||parts.some(p=>!p))return []
 let list
 if(linked)list=pairScript(parts,n,specific)
 else if(wrist)list=wristScript(wrist,n,state)
 else if(paired)list=paired.flatMap(p=>detailScript(p).slice(0,3))
 else if(timePage)list=topicScript(timePage,n)
 else if(detail)list=detailScript(detail)
 else if(part)list=partScript(part)
 else if(single)list=script(single)
 else list=parts.flatMap(p=>script(p).slice(0,3))
 if(!linked&&n<6&&parts.length===2)list=[...list.slice(0,Math.ceil(n/2)),...list.slice(3,3+Math.floor(n/2))]
 return timed(list,n,total)
}
function timed(list,n,total){
 // Even at 3 minutes every shot remains bounded to 30 seconds locally.
 return list.slice(0,n).map((step,i)=>({...step,seconds:Math.floor(total/n)+Number(i<total%n)}))
}

// All follow-up buttons use fixed catalog requests. No model, browser or
// user-provided code chooses a theoretical interpretation for a vague prompt.
function clarify(request,state){
 const {text,total,subject,linked,specific}=request
 function suggest(text,pairs){
   return {text,choices:pairs.map(([label,name])=>({label,query:'用'+total+'秒讲解'+name}))}
 }
 if(linked&&!specific){
   if(/^(?:心[与和跟]肺|肺[与和跟]心|心肺)$/.test(text)&&!/中医|传统|五行/.test(subject)){
     return suggest('想从哪个角度看心和肺？传统五行与人体结构分开讲解。',[
       ['位置与结构','心脏和肺的区别'],['呼吸与心跳','呼吸与心跳'],['传统五行','心与肺的相克关系']
     ])
   }
   const choices=channelChoices(text)
   if(choices&&!/^(?:(?:手太阴)?肺经[与和跟](?:手阳明)?大肠经|(?:手阳明)?大肠经[与和跟](?:手太阴)?肺经)$/.test(text))return suggest('要看两条路线，还是按传统脏腑关系逐步对读？',choices)
   if(choices){
     return suggest('想对照两条经脉的路径，还是了解传统脏腑配对？',[
       ...choices,['肺与大肠的表里关系','肺与大肠的表里关系'],['腕后两条线','腕后两条线']
     ])
   }
 }
 if(!linked&&/^[左右](?:侧|边)?的?肺(?:部)?$/.test(text)){
   const side=text[0]
   return suggest(side+'肺可以看独立肺叶、主支气管或估算轮廓。外形与分支来自不同模型，分开对照。',[
     [side+'主支气管',side+'主支气管'],[side+'肺分叶',side+'肺分叶'],[side+'肺估算轮廓',side+'肺估算轮廓']
   ])
 }
 if(request.explicit&&/^(这里|这个|它|这一幕|当前画面|选中的结构)$/.test(text)&&!plan(request,state).length){
   return suggest('当前没有明确的讲解对象。可以先选一个部位，或从下面开始。',[
     ['腕后两条线','腕后两条线'],['心肺与呼吸','呼吸与心跳'],['手腕结构','手腕']
   ])
 }
}
export function resolveLesson(raw,state,lang='zh-CN'){
 raw=pointCodeQuery(bodyAlias(raw))
 let request=lessonRequest(raw)
 if(!request&&!blockedDemo(String(raw))&&!/关系|关联|联系|[?？]/.test(raw)){
   const pair=shortPair(raw)
   if(pair)request=lessonRequest('讲解'+pair+'的关系')
 }
 if(typeof raw==='string'&&raw.length<=120&&!/[<>\x00-\x1f]/.test(raw)&&!blockedDemo(raw)&&!request?.linked){
   const duration=request?.total||25
   const match=phasePair(request?.text||raw,duration,lang)
   if(match){
     if(match.choices.length!==1)return {steps:[],clarification:match}
     const [{pair}]=match.choices
     const n=Math.min(6,Math.ceil(duration/40)*2)
     const list=Array.from({length:n},(_,i)=>pair[i%2])
     return {steps:timed(list,n,duration),comparison:true}
   }
   const hit=motionTerms(request?.text||raw)[0]
   const motion=frameShot(hit?.step)
   if(motion?.study){
     const total=request?.total||60
     const {list}=heldLesson({text:'这一帧',total},{kind:'study',id:motion.study,focus:motion.focus,
       solo:!!motion.solo,frame:motion.frame.id},lang)
     return {steps:timed(list,Math.min(list.length,Math.floor(total/5)),total)}
   }
   if(!hit){
     const clarification=motionChoice(request?.text||raw,request?.total||60,lang,!!request)
     if(clarification)return {steps:[],clarification}
   }
 }
 if(!request){
   // A short direct question may need the same disambiguation. Keep normal
   // graph lookups and navigation intact unless it is an ambiguous relation.
   const simple=typeof raw==='string'&&raw.length<=60&&/[和与及跟到→关系联]/.test(raw)&&lessonRequest('讲解'+spoken(raw))
   const clarification=simple&&/(关系|关联|联系)/.test(raw)?clarify(simple,state):undefined
   const review=!clarification&&simple&&pathReview(simple,state)
   return {steps:[],clarification,...(review?{review}:{})}
 }
 const held=heldLesson(request,state,lang)
 if(held?.clarification)return {steps:[],clarification:held.clarification}
 if(held?.list){
   const n=Math.min(held.list.length,Math.floor(request.total/5))
   return {steps:timed(held.list,n,request.total)}
 }
 if(held?.structure){
   if(state?.anatomy?.plate?.study)return {steps:plan({...request,text:'选中的结构',structure:true},state)}
   if(state?.layers?.xray?.symbol==='qi')return {steps:[],clarification:{text:lang==='en'?'Qi is a direction diagram. Select an anatomical structure first.':'气机图例只表示方向。讲结构前请先选中人体部件。',choices:[]}}
   request.text='当前画面'
   request.explicit=true
   request.structure=true
 }
 const clarification=clarify(request,state)
 if(clarification)return {steps:[],clarification}
 const steps=plan(request,state)
 const review=!steps.length&&pathReview(request,state)
 return review?{steps,review}:{steps}
}
export function lecturePlan(raw,state){
 return resolveLesson(raw,state).steps
}
