// A shared vocabulary for controls, public links and local questions.
// Only explicitly supported stills have identifiers. Camera coordinates,
// animation clocks, speech and personal notes never become URL fields.
import {studyPieces} from './detailAtlas.js'
import {studyRhythm,breathingSource} from './studyCycle.js'
import {valveFrames,valveSource} from './valveCycle.js'
import {directions,qiStage,qiSource} from './qiDirections.js'

export const frameGroups={
 air:['呼气末','吸气末'].map((label,i)=>({id:['exhale','inhale'][i],label,group:'air',time:i*2.4,source:breathingSource})),
 heart:valveFrames.map(([label,time,tip],i)=>({id:['fill','eject','closed'][i],group:'heart',label,time,tip,source:valveSource})),
 qi:directions.map(({name,text},i)=>({id:['rise','fall','out','in'][i],group:'qi',label:name,tip:text,phase:i/directions.length,source:qiSource}))
}
export function frameGroup(s){
 if(!s||s.exhibit||s.topic)return ''
 if(s.kind==='image')return s.symbol==='qi'?'qi':''
 if(['home','all'].includes(s.kind)&&s.layers?.xray?.symbol==='qi')return 'qi'
 const publicView=s.kind==='study'
 const plate=publicView?{study:s.id,focus:s.focus,solo:s.solo?s.focus:-1}:s.kind==='anatomy'?s.anatomy?.plate:null
 if(!plate?.study||!['pulmonary','cage','cardiac'].includes(plate.study))return ''
 const side=publicView?s.side:s.anatomy.closeSide
 const pieces=studyPieces(plate.study,side)
 if(!pieces?.[plate.focus])return ''
 const cycle=studyRhythm({...plate,pieces})
 return cycle==='both'?'air':cycle
}
export function frameFor(s,id){
 return frameGroups[frameGroup(s)]?.find(f=>f.id===id)
}
export function selectedFrame(s){
 const group=frameGroup(s)
 if(group==='qi'){
   const x=s.layers?.xray
   if(x&&!x.moving&&Number.isFinite(x.phase))return frameGroups.qi[qiStage(x.phase).index]
   return
 }
 // An ordinary model address can inherit a paused animation clock from
 // the last study. Only a subsequent explicit hold should tag that view.
 if(s?.anatomy?.plate?.unframed)return
 const p=s?.pose
 if(p?.paused===false)return
 if(!group||!p?.[group==='air'?'breathing':'beating'])return
 return frameGroups[group].find(f=>f.time===p.time)
}
export function framePose(pose,f){
 if(!f||f.group==='qi')return
 return {...pose,[f.group==='air'?'breathing':'beating']:true,time:f.time,paused:true}
}
