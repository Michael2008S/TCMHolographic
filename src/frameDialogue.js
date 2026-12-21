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
 const comparison=compareIntent(q)
 if(comparison)return comparison
 const command=frameCommand(q)
 if(command)return command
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
const namesByGroup={air:'呼吸',heart:'瓣膜',qi:'气机'}
const byName=new Map(Object.values(frameGroups).flat().map(f=>[f.label,f]))
const namedFrame=new RegExp('^(?:把|让|将)?(呼吸|胸廓|膈肌|心脏|瓣膜|气机|气机图例|它|'+valve+')?(?:动画|演示)?(?:定格到|定格在|定格|停在|暂停在|切换到|换到|切到|切至|看一下|看看|显示|转到)(吸气末|呼气末|充盈|射血|等容|升|降|出|入)(?:期|阶段|这一步)?$')
const groupFor=name=>!name||name==='它'?'':name.startsWith('气机')?'qi':['呼吸','膈肌','胸廓'].includes(name)?'air':'heart'
function frameCommand(q){
 if(/^(?:看看|打开|显示|带我看|看一下|查看|切到|切换到)(?:气机图例|气机升降出入|气机意象|气机方向图)$/.test(q))return {op:'hold',id:'rise',target:'气机'}
 const m=q.match(namedFrame)
 if(m){
   const [,target,label]=m,f=byName.get(label),group=groupFor(target)
   if(group&&group!==f.group||f.group==='qi'&&!group&&/^(?:看看|显示|看一下)/.test(q))return null
   return {op:'hold',id:f.id,target}
 }
 const step=q.match(/^(?:看看|换到|切换到|切到|看|转到|再看|定格到)?(上|下)一(?:帧|个动作|个相位|个定格|个方向)$/)
 if(step)return {op:'hold',delta:step[1]==='上'?-1:1}
 const play=q.match(/^(暂停|恢复|继续|播放|继续播放|重新播放)(呼吸|心跳|心动周期|瓣膜|气机|气机图例|当前)(?:的)?(?:演示|动画|联动|开合)?$/)
 if(play)return {op:'motionPlay',group:play[2]==='当前'?'':groupFor(play[2]),play:play[1]!=='暂停'}
 return null
}
function choices(group){
 return frameGroups[group].map(f=>'定格到'+f.label)
}
export function frameControl(intent,s){
 const r=frameReading(s)
 const hints={air:'看看左肺上叶',heart:'看看二尖瓣',qi:'看看气机图例'}
 const pick=group=>({text:'请先打开相应的精细观察或图例，再选择对应动作。',prompts:group?[hints[group]]:Object.values(hints)})
 if(!s)return pick()
 if(intent.op==='motionPlay'){
   if(!r||intent.group&&r.group!==intent.group)return pick(intent.group)
   const verb=intent.play?'继续播放':'暂停'
   const done=intent.play?!r.paused&&!r.disabled:r.paused||r.disabled
   return {text:r.name+' · '+(done?'已在所选状态。':'已'+verb+namesByGroup[r.group]+'演示。'),source:'仅调节图谱演示。',reference:r.ref,
     action:done?null:{type:'motionPlay',play:intent.play,group:r.group},prompts:['现在是什么阶段','回到刚才']}
 }
 let f
 if(intent.delta){
   if(!r?.label)return pick()
   const list=frameGroups[r.group]
   const current=list.findIndex(v=>v.label===r.label)
   // "Next" cycles through teaching buttons, not arbitrary video times.
   f=current>=0?list[(current+intent.delta+list.length)%list.length]:list[r.label==='吸气'&&intent.delta>0||r.label==='呼气'&&intent.delta<0?1:0]
 }else f=Object.values(frameGroups).flat().find(v=>v.id===intent.id)
 if(!f)return pick()
 const {target}=intent
 let go
 if(Object.hasOwn(valveSpecs,target)&&target!==r?.name){
   const focus=studyPieces('cardiac').findIndex(p=>p.label===target)
   go={study:'cardiac',focus}
 }else if(target==='膈肌'||target==='胸廓'||target==='呼吸'&&r?.group!=='air'){
   go={study:'cage',focus:studyPieces('cage').findIndex(p=>p.id==='diaphragm')}
 }else if(f.group==='qi'&&groupFor(target)==='qi'&&r?.group!=='qi')go={symbol:'qi'}
 if(!go&&r?.group!==f.group)return pick(f.group)
 const name=go?.symbol?'气机图例':go?studyPieces(go.study)[go.focus].label:r.name
 const again=!go&&r.paused&&r.label===f.label&&selectedFrame(s)?.id===f.id
 const text=f.group==='qi'?'气机图例已停在「'+f.label+'」，'+f.tip+'。箭头表示传统概念的方向。':
   '已将'+name+'定格在'+f.label+'。'+(f.group==='heart'?f.tip+'。':'可对照膈肌和胸廓的变化。')
 return {text,reference:f.source,source:'本机图谱定格 · 示意动作待复核。',
   action:again?null:{type:'hold',id:f.id,group:f.group,go},
   prompts:['现在是什么阶段','下一帧','比较上一帧','回到刚才']}
}
export function frameReply(intent,s){
 const r=frameReading(s)
 const prompts=group=>group==='heart'?['看看二尖瓣','看看主动脉瓣']:group==='air'?['看看左肺上叶','看看胸廓']:['看看左肺上叶','看看二尖瓣','看看气机图例']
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
 return {text:r.text,source:'按本机图谱的演示状态读取。内容待复核。',reference:r.ref,prompts:['比较上一帧','镜头状态','回到刚才']}
}

const phaseNames=[...byName.keys()].join('|')
const pair=new RegExp('^(对照|比较|对比)?('+phaseNames+')(?:期|阶段)?(?:和|与|跟|对比)('+phaseNames+')(?:期|阶段)?(有什么变化|有什么区别|有什么不同|的区别|有何区别|有何不同|怎么变化)?$')
function compareIntent(q){
 if(/^(?:比较|对照|对比)(?:一下)?(?:刚才|前一帧|上一帧|上一个动作|刚才的动作)(?:和现在)?$|^(?:现在|当前|这帧)?(?:和|与|跟)(?:刚才|上一帧)(?:相比|比)?(?:有什么不同|有什么变化|有何变化|哪里变了|有什么区别)$/.test(q))return {op:'frameCompare'}
 const m=q.match(pair)
 if(m&&(m[1]||m[4]||q.includes('对比')))return {op:'frameCompare',labels:[m[2],m[3]]}
}
export function lineFor(r,label){
 const f=byName.get(label)
 if(r.group==='air')return label+' · '+(label.startsWith('吸')?'胸廓扩张，膈肌下降':'胸廓和膈肌回到呼气一侧')
 if(r.group==='qi')return label+' · '+f.tip
 const spec=valveSpecs[r.name]
 const phase=valvePhase(rhythm(f.time).cardiac)
 return label+' · '+(spec?r.name+(phase[spec.side]?'打开':'关闭'):f.tip)
}
// Previous means the last reversible action, not the preceding animation
// tick. Named comparisons are read-only, even if playback is in progress.
export function frameComparison(intent,s,previous){
 const r=frameReading(s)
 if(!r)return {text:'请先选择要对照的演示。',prompts:['看看二尖瓣','看看左肺上叶','看看气机图例']}
 const options=choices(r.group)
 let labels=intent.labels
 if(!labels){
   const prev=frameReading(previous)
   if(!prev?.label||!r.label||prev.group!==r.group||prev.name!==r.name)
     return {text:'还没有同一部件或方向图的两次动作。请在'+r.name+'中切换定格再比较。',prompts:options}
   labels=[prev.label,r.label]
 }else if(!labels.every(l=>byName.get(l)?.group===r.group))return {
   text:'当前是'+r.name+'。请选择同一演示中的两个动作。气机图例、呼吸模型和心动周期分开对照。',prompts:options}
 const [a,b]=labels
 if(a===b)return {text:r.name+'的两次读数都是「'+a+'」。可以换一帧再比较。',reference:r.ref,source:'仅比较画面上的阶段名称。',prompts:options.filter(x=>x!=='定格到'+a)}
 const rows=[(intent.labels?'':'刚才 ')+lineFor(r,a),(intent.labels?'':'提问时 ')+lineFor(r,b)]
 return {text:r.name+'动作对照\n'+rows.join('\n')+(r.group==='qi'?'\n箭头只表示传统概念的方向。':''),comparison:true,
   source:'只比较教学示意，未改变当前画面。内容待复核。',reference:r.ref,
   prompts:[...new Set(labels.map(l=>'定格到'+(r.group==='air'&&!byName.has(l)?l+'末':l)))].concat(intent.labels?['当前画面是什么']:['回到刚才'])}
}
