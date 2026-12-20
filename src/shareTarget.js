import {channelFor} from './channelLessons.js'
import {studyPieces} from './detailAtlas.js'
import {frameShot} from './frameShots.js'
import {parseScene,publicAtlas,shareBase} from './shareLink.js'
import {publicPart,topicKey} from './publicScene.js'
import {relationFor} from './relationShots.js'
import {timeFor} from './topicShots.js'
import {detailFor} from './detailShots.js'
import {nodes} from './graph.js'
import {topics} from './observationTopics.js'

// Never probe the destination. Select a compatible target explicitly.
export function receiverPolicy(href='',choice=''){
 const local=shareBase(href)
 const here=choice==='here'&&local!==publicAtlas
 return {base:here?local:publicAtlas,compat:choice==='legacy',v38:choice==='v38',v40:choice==='v40'}
}
export function receiverOptions(select,extended=true,hasFrame=false,hasV40=false){
 const base=shareBase(location.href),local=base!==publicAtlas
 select.replaceChildren()
 select.add(new Option(extended?'公开站 · 完整场景':'公开站','exact'))
 if(hasV40)select.add(new Option('兼容 4.0 · 简化镜头','v40'))
 if(hasFrame)select.add(new Option('兼容 3.8 · 省略定格','v38'))
 if(extended)select.add(new Option('兼容 3.3 · 可能简化','legacy'))
 if(local)select.add(new Option('当前 HTTPS 站点 · 完整场景','here'))
 select.value='exact'
 return extended||local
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
 if(kind==='fork'&&side)return 'route/LU/LU7/'+side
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
// The original is always available for pasting into the sender's version.
// Only catalogued IDs are used. A fallback never serializes a camera or text.
export function shareTarget(hash,policy=receiverPolicy()){
 const scene=parseScene(hash)
 if(!scene||!policy.base||shareBase(policy.base)!==policy.base)throw Error('请使用有效的公开场景与接收地址。')
 const foot=footTarget(scene)
 const chain=scene.kind==='shot'?channelFor(scene.steps[0]):undefined
 const graph=chain&&publicPart({kind:'network',root:chain.from,end:chain.to,mode:'2d',side:'L'})
 const backup=graph||foot||legacy(scene)
 const motion=scene.kind==='shot'?frameShot(scene.steps[0]):undefined
 const v38=graph||foot||motion&&(motion.study?['study',motion.study,'L',motion.focus,+!!motion.solo].join('/'):'image/qi')
 const v40=motion?.solo?v38+'~hold.'+motion.frame.id:null
 const withoutFrame=!!((scene.frame||motion)&&(policy.compat||policy.v38))
 const target=policy.v40&&v40?prefix+v40:policy.compat&&backup?prefix+backup:policy.v38&&v38?prefix+v38:withoutFrame?hash.split('~')[0]:hash
 const reduced=target!==hash
 const dest=reduced?parseScene(target):scene
 if(!dest)throw Error('没有可用的接收画面。')
 const detail=scene.kind==='study'?{study:scene.id,focus:scene.focus}:scene.kind==='shot'?detailFor(scene.steps[0]):null
 const minimum=v40?'4.1':chain||foot?'4.0':motion?'3.9':scene.frame?'3.8.1':scene.symbol==='qi'||scene.family||detail?.study==='wrist'&&detail.focus>=54||detail?.study==='pulmonary'&&detail.focus>=22?'3.8':'3.6'
 const caption=reduced&&policy.v40&&motion?.solo?'保留单看和定格 · 省略讲解与进度':reduced?'仅打开'+((scene.symbol==='qi'||motion?.frame.group==='qi')&&policy.compat?'肺气宣发示意':(dest.kind==='net'?'关系图 · ':'')+dest.label):
    backup||scene.frame?'完整场景 · 需要 '+minimum+' 或更新版':'打开公开场景'
 return {url:policy.base+target,original:hash,reduced,hasV40:!!v40,caption:caption+(withoutFrame?' · 无定格':''),extended:!!(backup||scene.frame),withoutFrame,frame:scene.frame||motion?.frame.id}
}
