import {motionLesson} from './motionLesson.js'
import {creatorClip} from './creatorClip.js'
import {fromStep} from './extensionPacks.js'
import {sceneHash} from './studyViews.js'
import {word} from './timeWords.js'

export function phaseSequence({id,index,solo},lang){
 const lesson=motionLesson(id,lang)
 if(!lesson||typeof solo!=='boolean'||!Number.isInteger(index)||!lesson.steps[index])return
 const w=(a,b)=>word(a,b,lang)
 const loop=lesson.steps.slice(0,-1)
 const ordered=Array.from({length:loop.length+1},(_,i)=>loop[(index+i)%loop.length])
 const steps=ordered.map(r=>creatorClip(sceneHash({...r.scene,solo})))
 if(steps.some(s=>!s))return
 const scenes=steps.map((s,i)=>({...fromStep(s),seconds:Math.floor(30*(i+1)/steps.length)-Math.floor(30*i/steps.length)}))
 const title=lesson.title+' · '+w('阶段对照','Phase study')
 return {title,route:title,ids:ordered.map(r=>r.label),steps,scenes,
   label:solo?w('单看','Isolated'):w('整体参照','In context'),note:lesson.limit,
   source:w('观络教学定格 · 由所选阶段起，回到同一帧。','Guanluo teaching frames · A cycle from the selected stop.')+' '+lesson.limit}
}
