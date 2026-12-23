import {parseScene} from './shareLink.js'
import {publicStep,withHandBones} from './wristShot.js'
import {phaseStep} from './frameShots.js'
import {frameFor} from './teachingFrames.js'
import {studyText,activeLanguage} from './studyLanguages.js'
import {traditionalText} from './chineseScript.js'
import {studies,studyPieces} from './detailAtlas.js'
import {channels} from './routes.js'
import {limbFor} from './limbs.js'
import {checkedPlan,shotKey} from './shotOptions.js'

// Rebuild a single editing step from the same public token a recipient can
// inspect. Never pass a saved visit, conversation or current draft to the
// parser. Only the discrete catalogue controls have a storyboard equivalent.
function target(s){
 if(!s||s.xray||s.family||s.linkOnly)return
 if(s.kind==='show'||s.kind==='shot')return publicStep(s.steps[s.index],s.extra)
 if(s.kind==='image'&&s.symbol==='qi'&&s.frame)return {kind:'frame',id:'qi.'+s.frame}
 if(s.kind==='study'){
   const id=s.id+'.'+s.focus
   if(s.frame)return phaseStep(id,s.frame,s.solo)
   return {kind:s.solo?'solo':'detail',id,...(studies[s.id].bilateral?{side:s.side}:{})}
 }
 if(s.kind==='route')return s.point==null?{kind:'route',id:s.id,side:s.side}:{kind:'point',id:channels[s.id].points[s.point].id,side:s.side}
 if(s.kind==='parts'&&s.ids.length===1&&!s.closeup&&!limbFor(s.ids))return s.slice?{kind:'slice',id:s.ids[0],axis:s.slice.axis}:{kind:'part',id:s.ids[0]}
 if(['season','term','life'].includes(s.kind))return {kind:'topic',id:[s.kind,s.index,s.step].join('.')}
}
// These two atlases intentionally share a named reference, not a camera.
// Never infer a cross-model mapping from a translated label alone.
export function diaphragmPeer(hash){
 const s=parseScene(hash)
 if(s?.kind!=='study'||s.family||!['pulmonary','cage'].includes(s.id)||
    !['inhale','exhale'].includes(s.frame)||studyPieces(s.id,s.side)[s.focus]?.id!=='diaphragm')return
 const study=s.id==='pulmonary'?'cage':'pulmonary'
 const focus=studyPieces(study,s.side).findIndex(p=>p.id==='diaphragm')
 const target='#scene/1/study/'+[study,s.side,focus,+s.solo].join('/')+'~hold.'+s.frame
 const peer=parseScene(target)
 if(peer&&checked(study==='cage'?peer:s))return {hash:target,scene:peer}
}
function checked(s){
 const step=target(s)
 if(!step)return null
 try{
   const {view,axis}=step
   return checkedPlan([shotKey(step)],[{index:0,seconds:8,view,axis}])[0]
 }catch{return null}
}
export function creatorClip(hash){
 return checked(parseScene(hash))
}

// A reduced scene is a different editing action, never an implicit fallback.
// Only drop a valid frame from a detail link with a matching structure shot.
export function creatorChoice(hash,lang=activeLanguage(),useHands){
 const s=parseScene(hash)
 if(!s)return null
 const exact=checked(s)
 const structureOnly=!exact&&s.kind==='study'&&!!s.frame&&!s.family
 const clip=structureOnly?checked({...s,frame:undefined}):exact
 if(!clip)return null
 const en=lang==='en',notes=[]
 if(structureOnly){
   const name=studyText(frameFor(s,s.frame).label,lang)
   notes.push(en?'There is no shot for this part at '+name+'. Editing the structure drops this phase.':'这个部件没有“'+name+'”动作镜头。仅用结构创作将省略这一定格。')
 }else if(s.kind==='study'&&s.solo&&s.frame){
   notes.push(en?'Keep the held phase and isolated view.':'保留当前定格和单独观察。')
 }
 const keep=clip.kind==='fork'&&(useHands??!!clip.hands)
 if(keep)notes.push(en?'Use hand bones as a reference.':'保留手骨作位置参照。')
 const omitted=(s.extra||[]).filter(id=>!keep||id!=='hands')
 if(!keep&&clip.hands)omitted.push('hands')
 if(omitted.includes('hands'))notes.push(en?'The hand bones overlay will be omitted.':'创作中会省略叠加的手骨。')
 if(omitted.some(id=>id!=='hands'))notes.push(en?'Extra layers will be omitted.':'创作中会省略额外图层。')
 if(s.slice||clip.kind==='slice')notes.push(en?'Slices start at the preset depth.':'剖面从预设深度开始。')
 if(s.t>0)notes.push(en?'Playback starts at the beginning of this shot.':'从当前镜头的开头播放。')
 const translate=t=>lang==='zh-Hant'?traditionalText(t):t
 return {clip:withHandBones(clip,keep),structureOnly,notice:translate(notes.join(en?' ':'')),
   action:translate(structureOnly?(en?'Edit structure only':'仅用结构创作'):(en?'Use this shot':'用原镜头创作'))}
}

// Start with the requested phase and require an independently registered
// shot for the opposite phase, preserving isolation and the component.
export function breathPair(hash){
 const scene=parseScene(hash)
 if(scene?.kind!=='study'||!['cage','pulmonary'].includes(scene.id)||!['inhale','exhale'].includes(scene.frame))return
 const first=checked(scene),other=checked({...scene,frame:scene.frame==='inhale'?'exhale':'inhale'})
 if(first&&other)return [first,other].map(s=>({...s,seconds:10}))
}
