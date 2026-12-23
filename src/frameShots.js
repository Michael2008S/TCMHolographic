import {frameGroups} from './teachingFrames.js'
import {studyPieces} from './detailAtlas.js'
import {valveSpecs,valvePhase} from './valveCycle.js'
import {rhythm} from './rhythm.js'

// This closed catalogue is shared by playback, export, review and the
// optional planner. No clock value or caption is parsed from a request.
const catalogue=new Map()
const shot=id=>({kind:'frame',id})
function register(frame,study,focus){
 const part=study&&studyPieces(study)[focus]
 const name=study==='pulmonary'&&part.id==='diaphragm'?'心肺膈肌':part?.label||'气机'
 const id=(part?study+'.'+focus:'qi')+'.'+frame.id
 const label=name+' · '+frame.label
 let first,second,note
 if(frame.group==='qi'){
   first='看图例中的「'+frame.label+'」，方向是'+frame.tip+'。'
   second=({rise:'以图中的上下为参照。接下来对照反方向的「降」。',fall:'和「升」相比，箭头的起点和终点上下互换。',out:'现在以图心为参照，观察两边的箭头怎样远离图心。',in:'两边的箭头指向图心。升降看上下，出入看内外。'})[frame.id]
   note='传统方向图例 · 不表示真实气流或血流'
 }else if(frame.group==='heart'){
   const spec=valveSpecs[name]
   const state=valvePhase(rhythm(frame.time).cardiac)[spec.side]?'打开':'关闭'
   first='定格在'+frame.label+'阶段。图中'+name+state+'。'
   second=frame.tip+'。可对照前后两帧的瓣叶开合。'
   note='教学开合 · 未模拟密闭、压力或血流'
 }else{
   first='观察'+name+'，画面定格在'+frame.label+'。'
   second=frame.id==='inhale'?'与呼气末对照，注意胸廓的扩张和膈肌的下降。':'以这一帧作参照，切到吸气末再比较外形。'
   if(part.id==='ribs')second='对照同一根肋骨在呼吸两端的位置。模型随胸廓整体转动，不能量取单根肋骨的活动度。'
   if(part.lobe)second='与另一端的同名肺叶比较轮廓。分叶外形与分支来自不同模型。'
   note='呼吸幅度为演示设定 · 空间配准待复核'
 }
 catalogue.set(id,{id,frame,label,note,study,focus,cues:[[0,first],[.47,second]]})
}
for(const f of frameGroups.qi)register(f)
for(const [i,p] of studyPieces('cardiac').entries())if(Object.hasOwn(valveSpecs,p.label))for(const f of frameGroups.heart)register(f,'cardiac',i)
for(const study of ['cage','pulmonary'])for(const [i,p] of studyPieces(study).entries()){
 if(p.lobe||p.id==='diaphragm')for(const f of frameGroups.air)register(f,study,i)
}
// These two ribs use the existing chest-wall pivot. Their phase is a
// reference for the chest motion, never a measurement of joint excursion.
export const ribFocus=[9,23]
for(const i of ribFocus)for(const f of frameGroups.air)register(f,'cage',i)
export const frameShots=[...catalogue.keys()].map(shot)
// A single-part phase is a separate, allow-listed shot. Keep the original
// list intact for scripts which compare ordinary views and count phases.
export const phaseStep=(prefix,phase,solo=false)=>shot(prefix+'.'+phase+(solo?'.solo':''))
export const soloFrames=[]
for(const {id} of frameShots){
 const base=catalogue.get(id)
 if(!base.study)continue
 const step=shot(id+'.solo')
 catalogue.set(step.id,{...base,id:step.id,solo:true,label:base.label+' · 单看'})
 soloFrames.push(step)
}
export const frameShot=s=>s?.kind==='frame'?catalogue.get(s.id):undefined
export function motionScript(text,state,detail,total){
 const here=/^(?:这里|这个|当前画面|选中的结构|它|这一幕)$/.test(text)
 if(/^(?:气机|气机图例|气机(?:的)?升降出入|升降出入|气机方向图|气机意象)$/.test(text)||here&&state?.layers?.xray?.symbol==='qi'){
   const list=frameGroups.qi.map(f=>shot('qi.'+f.id))
   // Longer classes revisit both opposing pairs. A local shot lasts at most 30 s.
   return total>120?[list[0],list[1],list[0],list[2],list[3],list[2]]:list
 }
 let prefix
 const breath=/^(?:呼吸|呼吸的?两个端点|呼吸的?两端|吸气末和呼气末|呼气末和吸气末|膈肌的?运动|呼吸的?变化|呼吸起伏)$/.test(text)
 const valve=/^(二尖瓣|三尖瓣|主动脉瓣|肺动脉瓣)(?:的)?(?:开合|三个阶段|心动周期)$/.exec(text)
 const lobe=/^([左右]肺[上中下]叶)的?呼吸(?:变化|起伏)?$/.exec(text)
 if(breath&&!detail)prefix=frameShots.find(s=>s.id.startsWith('cage.')).id.split('.').slice(0,2).join('.')
 else if(valve||lobe){
   const study=valve?'cardiac':'pulmonary'
   const i=studyPieces(study).findIndex(p=>p.label===(valve||lobe)[1])
   if(i>=0)prefix=study+'.'+i
 }else if(detail?.study==='cardiac'&&!here)prefix=detail.study+'.'+detail.focus
 if(!prefix)return
 const stills=frameShots.filter(s=>s.id.startsWith(prefix+'.'))
 if(!stills.length)return
 const origin={kind:'detail',id:prefix},solo={kind:'solo',id:prefix}
 return [origin,...stills,solo,...(stills.length===2?[stills[0]]:[]),origin]
}
