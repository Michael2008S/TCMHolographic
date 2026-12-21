import {channelFor} from './channelLessons.js'
import {studyPieces} from './detailAtlas.js'
import {frameShot} from './frameShots.js'
import {parseScene,publicAtlas,shareBase} from './shareLink.js'
import {publicPart,topicKey} from './publicScene.js'
import {relationFor} from './relationShots.js'
import {timeFor} from './topicShots.js'
import {detailFor} from './detailShots.js'
import {nodes,pathBetween} from './graph.js'
import {anchorOf,sideAt} from './graphSide.js'
import {topics} from './observationTopics.js'

import receipt from '../data/public-receiver.json' with {type:'json'}

// Use an offline receipt for the fixed public destination. Never send a probe.
export function publicReceiver(href='',version='',record=receipt){
 const same=href.split(/[?#]/)[0]===publicAtlas
 const value=same?version:record?.url===publicAtlas?record.version:null
 const parts=/^(\d+)\.(\d+)\.(\d+)(?:-preview\.\d+)?$/.exec(value)
 if(!parts)return null
 const [,major,minor,patch]=parts.map(Number)
 return {major,minor,patch,source:same?'本站版本':'公开站记录',version:value}
}
export function recommendedChoice(targets,receiver=publicReceiver()){
 if(!receiver)return targets.some(t=>t.endpoints)?'start':'exact'
 const {major,minor,patch}=receiver
 const supports=minimum=>{
   const [a,b,c=0]=minimum.split('.').map(Number)
   return major>a||major===a&&(minor>b||minor===b&&patch>=c)
 }
 if(targets.some(t=>t.endpoints)&&!supports('4.2.1'))return 'start'
 const missing=targets.filter(t=>!supports(t.minimum)&&t.extended)
 if(!missing.length)return 'exact'
 if(supports('4.0')&&missing.every(t=>t.hasV40))return 'v40'
 if(supports('3.8')&&missing.every(t=>t.frame))return 'v38'
 return 'legacy'
}
export function receiverPolicy(href='',choice=''){
 const local=shareBase(href)
 const here=choice==='here'&&local!==publicAtlas
 return {base:here?local:publicAtlas,endpoint:choice==='start'?0:choice==='end'?1:null,compat:choice==='legacy',v38:choice==='v38',v40:choice==='v40'}
}
export function receiverOptions(select,extended=true,hasFrame=false,hasV40=false,endpoints,locations){
 const base=shareBase(location.href),local=base!==publicAtlas
 select.replaceChildren()
 const stops=endpoints||locations
 if(stops)stops.forEach(({label},i)=>select.add(new Option((i?'终点 · ':'起点 · ')+label,i?'end':'start')))
 select.add(new Option(endpoints?'完整网络 · 需 4.2.1 或更新版':locations?'公开站 · 完整关系图':extended?'公开站 · 完整场景':'公开站','exact'))
 if(hasV40)select.add(new Option('兼容 4.0 · 简化镜头','v40'))
 if(hasFrame)select.add(new Option('兼容 3.8 · 省略定格','v38'))
 if(extended&&!endpoints)select.add(new Option('兼容 3.3 · 可能简化','legacy'))
 if(local)select.add(new Option('当前 HTTPS 站点 · 完整场景','here'))
 select.value='exact'
 return extended||local||!!stops
}

const prefix='#scene/1/'
const oldSlices=new Set('chest lungs colon digestive spleen heart small bladder kidneys gall liver'.split(' '))
function hand(side){return 'parts/hands/hand/'+side+'/-'}
function outline(focus){return 'study/pulmonary/L/'+(focus<25?20:21)+'/0'}
function footTarget(s){
 const part=s.kind==='study'?{study:s.id,side:s.side}:s.kind==='shot'?detailFor(s.steps[0]):null
 if(part?.study!=='ankle')return
 const piece=part.part||studyPieces('ankle',part.side)[s.focus]
 return 'parts/'+(piece.id==='sole'?'sole':'feet')+'/foot/'+part.side+'/-'
}
function legacy(s){
 if(s.kind==='image'&&s.symbol==='qi')return 'lesson/spread'
 if(s.kind==='observe')return topics.find(t=>t.id===s.id).scene
 if(s.kind==='study'&&s.id==='pulmonary'&&s.focus>=22)return outline(s.focus)
 if(s.kind==='study'&&s.id==='wrist'&&(s.family||s.focus>=40))return hand(s.side)
 if(s.kind!=='shot')return
 const step=s.steps[0],{kind,id,side}=step
 if(kind==='point'&&side)return 'route/'+nodes.get(id).action[1]+'/'+id+'/'+side
 if(kind==='route'&&side)return 'route/'+id+'/-/'+side
 if(kind==='fork'){
   if(side)return 'route/LU/LU7/'+side
   if(step.hands)return 'shot/fork/LU/auto/'+Math.round(s.t*1000)
 }
 if(kind==='part'||kind==='slice'&&!oldSlices.has(id))return 'parts/'+id+'/-/L/-'
 const motion=frameShot(step)
 if(motion){
   if(!motion.study)return 'lesson/spread'
   if(motion.study==='pulmonary')return outline(motion.focus)
   return ['study',motion.study,'L',motion.focus,+!!motion.solo].join('/')
 }
 const local=detailFor(step)
 if(local){
   if(local.study==='pulmonary'&&local.focus>=22)return outline(local.focus)
   if(local.study==='wrist'&&local.focus>=40)return hand(local.side)
   return ['study',local.study,local.side,local.focus,+local.solo].join('/')
 }
 const time=timeFor(step)
 if(time)return topicKey(time)
 const pair=relationFor(step)
 if(pair)return publicPart({kind:'network',root:pair.edge.from,end:pair.edge.to,mode:'2d',side:'L'})
}
// Before 4.2.1 a network used its anchor side unchanged at every stop.
// A direct route token, however, already accepted a side for each point.
// Check intermediate channel nodes too (e.g. LI20 → LI → 大肠).
function networkStops(scene,base){
 if(scene.kind!=='net'||!scene.end)return
 const {root,end,side}=scene,anchor={id:anchorOf(root,end),side}
 const crosses=id=>{
   const place=sideAt(anchor,id)
   return place!=='M'&&place!==side
 }
 const crossing=pathBetween(root,end).some(e=>crosses(e.from)||crosses(e.to))
 if(!crossing&&![root,end].every(id=>nodes.get(id)?.type==='经穴'))return
 const stops=[root,end].map(id=>{
   const n=nodes.get(id),place=sideAt(anchor,id)
   const key=n.type==='经穴'||n.type==='经脉'?
     ['route',n.action[1],n.type==='经穴'?id:'-',place].join('/'):
     publicPart({kind:'network',root:id,mode:scene.mode,side})
   const hash=prefix+key,position=parseScene(hash)
   return {id,hash,url:base+hash,label:position.label,place:position.kind==='route'?place:null}
 })
 return crossing?{endpoints:stops}:{locations:stops}
}
// The original is always available for pasting into the sender's version.
// Only catalogued IDs are used. A fallback never serializes a camera or text.
export function shareTarget(hash,policy=receiverPolicy()){
 const scene=parseScene(hash)
 if(!scene||!policy.base||shareBase(policy.base)!==policy.base)throw Error('请使用有效的公开场景与接收地址。')
 const {endpoints,locations}=networkStops(scene,policy.base)||{}
 if(locations){
   const single=locations[policy.endpoint]
   return {minimum:'3.6',url:single?.url||policy.base+hash,original:hash,reduced:!!single,extended:false,locations,
     caption:single?'仅打开'+single.label:'完整关系图'}
 }
 if(endpoints){
   const index=policy.endpoint??(policy.compat||policy.v38||policy.v40?0:null)
   const single=endpoints[index]
   return {minimum:'4.2.1',url:single?.url||policy.base+hash,original:hash,reduced:!!single,extended:true,endpoints,
     caption:single?'仅打开'+single.label:'完整跨侧网络 · 需要 4.2.1 或更新版'}
 }
 const foot=footTarget(scene)
 const step=scene.kind==='shot'?scene.steps[0]:null
 const chain=step&&channelFor(step)
 const hands=!!step?.hands
 const point=chain?.point&&['route',chain.channel,chain.point,step.side||nodes.get(chain.point).action[3]].join('/')
 const graph=point||chain&&publicPart({kind:'network',root:chain.from,end:chain.to,mode:'2d',side:step.side||'L'})
 const backup=graph||foot||legacy(scene)
 const motion=frameShot(step)
 const v38=graph||foot||motion&&(motion.study?['study',motion.study,'L',motion.focus,+!!motion.solo].join('/'):'image/qi')
 // The old three-shot tour is fixed to the left wrist. Never mirror a
 // right wrist just to keep the bones. Drop that layer and say so instead.
 const wrist=hands&&(step.side==='R'?'shot/fork/LU/R/'+Math.round(scene.t*1000):'show/lung-two-fingers/2/'+Math.round(scene.t*1000)+'/hands')
 const v40=motion?.solo?v38+'~hold.'+motion.frame.id:chain&&step.side?graph:point||wrist
 const withoutFrame=!!((scene.frame||motion)&&(policy.compat||policy.v38))
 const alternate=policy.v40?v40:policy.compat?backup:policy.v38?v38||wrist:null
 const target=alternate?prefix+alternate:withoutFrame?hash.split('~')[0]:hash
 const reduced=target!==hash
 const dest=reduced?parseScene(target):scene
 if(!dest)throw Error('没有可用的接收画面。')
 const detail=scene.kind==='study'?{study:scene.id,focus:scene.focus}:scene.kind==='shot'?detailFor(scene.steps[0]):null
 const minimum=point||chain&&step.side?'4.2':v40?'4.1':chain||foot?'4.0':motion?'3.9':scene.frame?'3.8.1':scene.symbol==='qi'||scene.family||detail?.study==='wrist'&&detail.focus>=54||detail?.study==='pulmonary'&&detail.focus>=22?'3.8':'3.6'
 let caption=backup||scene.frame?'完整场景 · 需要 '+minimum+' 或更新版':'打开公开场景'
 if(reduced){
   if(point)caption='仅打开'+dest.label+' · 省略归属讲解和进度'
   else if(hands&&policy.compat)caption=step.side?'保留同侧列缺 · 省略双线、手骨与进度':'保留双线和进度 · 省略手骨'
   else if(hands)caption=step.side==='R'?'保留右侧双线和进度 · 省略手骨':'打开左腕漫游 · 保留手骨和进度'
   else if(policy.v40&&motion?.solo)caption='保留单看和定格 · 省略讲解与进度'
   else if((scene.symbol==='qi'||motion?.frame.group==='qi')&&policy.compat)caption='仅打开肺气宣发示意'
   else caption='仅打开'+(dest.kind==='net'?'关系图 · ':'')+dest.label
 }
 return {minimum,url:policy.base+target,original:hash,reduced,hasV40:!!v40,caption:caption+(withoutFrame?' · 无定格':''),extended:!!(backup||scene.frame),withoutFrame,frame:scene.frame||motion?.frame.id}
}
