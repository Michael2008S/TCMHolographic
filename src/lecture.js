import {timeTarget,topicScript,partTarget,partScript} from './topicShots.js'
import {detailTarget,detailScript} from './detailShots.js'
import {pairScript} from './relationShots.js'
import {channels,routeSide} from './routes.js'
import {blockedDemo,spoken,sidedTarget} from './navigation.js'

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
const time={半分钟:30,一分钟:60,两分钟:120,二分钟:120,三分钟:180,三十秒:30,六十秒:60,九十秒:90}
function seconds(raw){
 return time[raw]??(raw?parseInt(raw)*(raw.endsWith('分钟')?60:1):60)
}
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
export function lecturePlan(raw,state){
 if(typeof raw!=='string'||raw.length>120||blockedDemo(spoken(raw)))return []
 let q=spoken(raw)
 const duration=q.match(/(?:半|[一二两三123])分钟|(?:三十|六十|九十|\d{2,3})秒/)
 const total=seconds(duration?.[0])
 if(total<20||total>180)return []
 if(duration)q=q.replace(duration[0],'').replace(/^用/,'').replace(/的$/,'')
 const make=q.match(/^(?:制作|做|编排|生成|来|播放|设计|创建)?(?:一个|一段|一节|一份)?(?:关于|有关|以)?(.+?)(?:为主题)?(?:的)?(?:三维|3d|科普|三维科普)?(?:讲解|导览|短课|小课|解说|讲解动画)$/)
 const tell=q.match(/^(?:生成|做|播放)?(?:一个|一段)?(?:三维|3d|科普)?(?:带我了解|带我认识|带我理解|带我探索|讲解一下|讲解|介绍一下|讲讲|介绍|说说|带我看)(?:一下)?(.+)$/)
 const relation=/(?:的|有|有什么|之间的)?(?:表里|相生|相克)?(?:关系|关联|联系)$/
 if(!make&&!tell)return []
 const subjectText=(make?.[1]||tell?.[1]).replace(/^的?(?:关于|有关)?/,'')
 const linked=relation.test(subjectText)
 const text=subjectText.replace(relation,'').replace(/(?:的区别|的走向|的路线|的循行|的结构)$/,'')
 const timePage=!linked&&timeTarget(text,state)
 const detail=!linked&&detailTarget(text,state)
 const n=Math.min(6,Math.floor(total/5))
 if(!make&&!duration&&!linked&&!timePage&&!detail&&!sidedTarget(text)&&!/三维|3d|科普|带我了解|带我认识|带我理解|带我探索/.test(q))return []
 const single=timePage||detail||!linked&&subject(text,state)
 const part=!single&&!linked&&partTarget(text,state)
 const parts=single||part?[single||part]:text.split(/与|和|及|跟/).map(word=>subject(word,state))
 if(parts.length>2||parts.some(p=>!p))return []
 let list
 if(linked)list=pairScript(parts,n,subjectText.match(/表里|相生|相克/)?.[0])
 else if(timePage)list=topicScript(timePage,n)
 else if(detail)list=detailScript(detail)
 else if(part)list=partScript(part)
 else if(single)list=script(single)
 else list=parts.flatMap(p=>script(p).slice(0,3))
 if(!linked&&n<6&&parts.length===2)list=[...list.slice(0,Math.ceil(n/2)),...list.slice(3,3+Math.floor(n/2))]
 // Even at 3 minutes every shot remains bounded to 30 seconds locally.
 return list.slice(0,n).map((step,i)=>({...step,seconds:Math.floor(total/n)+Number(i<total%n)}))
}
