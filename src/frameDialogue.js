import {frameGroup,frameGroups,selectedFrame} from './teachingFrames.js'
import {studyPieces,studySide} from './detailAtlas.js'
import {rhythm} from './rhythm.js'
import {explainPhase,valvePhase,valveSpecs} from './valveCycle.js'
import {qiStage} from './qiDirections.js'

// Only phrases about what the illustration displays. The caller has
// already checked the complete, normalised question and its safety scope.
const valve='二尖瓣|三尖瓣|主动脉瓣|肺动脉瓣'
const gate=new RegExp('^(?:现在|当前|图中|画面中)?(它|这个瓣膜|瓣膜|'+valve+')(?:现在|当前)?(?:是|在)?(?:开着还是关着|打开还是关闭|开还是关|关闭还是打开|开启还是关闭|开了|关了|打开了|关闭了|开着|关着|处于什么状态|是什么状态|什么状态)$')
export function frameQuestion(q){
 const which=q.match(gate)?.[1]
 if(which)return {op:'motion',group:'heart',valve:Object.hasOwn(valveSpecs,which)?which:null,gate:true}
 if(/^(?:当前|现在|此刻|图中|画面中)?(?:是|在|正在)?(?:吸气还是呼气|呼气还是吸气|吸气末还是呼气末|呼气末还是吸气末|吸气|呼气|呼吸的?哪个阶段|呼吸的?什么阶段)$/.test(q)||
   /^(?:呼吸|肺部|肺)(?:现在|当前)?(?:是|在)?(?:什么阶段|哪个阶段|吸气还是呼气|呼气还是吸气)$/.test(q))return {op:'motion',group:'air'}
 if(/^(?:当前|现在|此刻|图中|画面中)?(?:气机|箭头|图例|气机图例)?(?:现在|当前)?(?:是|指向|表示|在)?(?:升还是降|降还是升|出还是入|入还是出|向上还是向下|向内还是向外|升降出入中的哪一个)$/.test(q)||
   /^(?:现在|当前)?(?:气机|箭头|图例|气机图例)(?:现在|当前)?(?:是|指向|表示|的)?(?:什么方向|哪个方向|哪个阶段|哪里|什么)$/.test(q))return {op:'motion',group:'qi'}
 if(/^(?:当前|现在|这里|当前画面)(?:的)?(?:是)?哪个方向$/.test(q))return {op:'motionDirection'}
 if(/^(?:这|当前|现在|此刻|这里|动画|心动周期|画面中|定格的)?(?:是|在|处于|停在|到|的)?(?:哪个|哪一个|什么|哪一)(?:阶段|帧|期|相位|动作|步)$/.test(q))return {op:'motion',group:q.startsWith('心动')?'heart':''}
 return null
}

function studyItem(s){
 const a=s?.anatomy,p=a?.plate
 if(!p?.study)return
 const part=studyPieces(p.study,a.closeSide)[p.focus]
 return {part,name:studySide(p.study,a.closeSide)+part.label}
}
export function frameReading(s,brief=false){
 const group=frameGroup(s)
 if(!group)return
 const {source}=frameGroups[group][0]
 if(group==='qi'){
   const x=s.layers?.xray
   if(!Number.isFinite(x?.phase))return
   const stage=qiStage(x.phase)
   return {group,name:'气机图例',label:stage.name,ref:source,paused:!x.moving,
     text:'图例'+(x.moving?'此刻演示':'停在')+'「'+stage.name+'」，'+stage.text+'。箭头只表示传统概念的方向，不代表真实气流、血流或经络路径。'}
 }
 if(!s.pose)return
 const {part,name}=studyItem(s),paused=!s.vitals
 const p=s.pose,cycle=rhythm(p.time,p)
 const prefix=brief?'':'当前观察'+name+'。'
 const mark=paused?'已暂停，':'正在播放，提问时为'
 if(group==='air'){
   if(!p.breathing)return {group,name,ref:source,text:prefix+'呼吸演示已关闭。',disabled:true}
   const label=(paused&&selectedFrame(s)?.label)||(cycle.inhaling?'吸气':'呼气')
   return {group,name,label,paused,ref:source,text:prefix+mark+label+'。可对照膈肌和胸廓的变化。'}
 }
 if(!p.beating)return {group,name,ref:source,text:prefix+'已关闭开合演示，显示原形。',disabled:true}
 const phase=valvePhase(cycle.cardiac)
 const spec=valveSpecs[part.label]
 const state=spec?name+(phase[spec.side]?'打开':'关闭')+'。':''
 return {group,name,paused,label:phase.label,ref:source,gate:!!spec,
   text:prefix+mark+phase.label+'阶段。'+state+explainPhase(phase.label)+'。开合为教学示意。'}
}
export function frameReply(intent,s){
 const r=frameReading(s)
 const prompts=group=>group==='heart'?['看看二尖瓣','看看主动脉瓣']:group==='air'?['看看左肺上叶','看看膈肌']:['看看左肺上叶','看看二尖瓣']
 if(intent.op==='motionDirection'){
   if(r?.group!=='qi')return
   return {text:'你想看图中箭头的方向，还是镜头的朝向？',prompts:['图例指向哪个方向','镜头状态']}
 }
 const group=intent.group
 const match=r&&(!group||group===r.group)
 if(!match){
   if(group==='qi')return {text:'当前没有显示气机方向，请先打开气机图例。',prompts:['看看气机图例']}
   return {text:'请先选择'+(group==='air'?'能显示呼吸的胸廓或心肺部件':group==='heart'?'心脏精细观察中的瓣膜':'要了解的动画或图例')+'，再问当前阶段。',prompts:prompts(group)}
 }
 if(intent.gate&&(!r.gate||intent.valve&&intent.valve!==r.name)){
   return {text:'当前观察'+r.name+'。请先选中'+(intent.valve||'要看的瓣膜')+'，再问它的开合。',prompts:intent.valve?['看看'+intent.valve]:prompts('heart')}
 }
 return {text:r.text,source:'按本机图谱的演示状态读取。内容待复核。',reference:r.ref,prompts:['镜头状态','回到刚才']}
}
