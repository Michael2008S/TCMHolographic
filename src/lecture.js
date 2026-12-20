import {timeTarget,topicScript,partTarget,partScript} from './topicShots.js'
import {detailTarget,detailScript} from './detailShots.js'
import {pairScript} from './relationShots.js'
import {channels,routeSide} from './routes.js'
import {sidedTarget,wristLines} from './navigation.js'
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
 const fork={kind:'fork',id:'LU',side}
 const point=id=>({kind:'point',id,side})
 return [fork,{kind:'route',id:'LU',side},point('LU7'),point('LU10'),point('LU11')].slice(0,n-1).concat(fork)
}
function compareWrists(text,state){
 const words=text.split(/与|和|及|跟/)
 if(words.length!==2||!words.every(w=>/^(?:人体)?[左右]/.test(w)))return
 const parts=words.map(word=>detailTarget(word,state))
 if(parts.every(p=>p?.study==='wrist')&&parts[0].side!==parts[1].side)return parts
}
export function lecturePlan(raw,state){
 const request=lessonRequest(raw)
 if(!request)return []
 const {text,total,linked,specific,explicit}=request
 const timePage=!linked&&timeTarget(text,state)
 const detail=!linked&&detailTarget(text,state)
 const wrist=!linked&&wristLines(text)
 const paired=!linked&&compareWrists(text,state)
 const n=Math.min(6,Math.floor(total/5))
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
 // Even at 3 minutes every shot remains bounded to 30 seconds locally.
 return list.slice(0,n).map((step,i)=>({...step,seconds:Math.floor(total/n)+Number(i<total%n)}))
}
