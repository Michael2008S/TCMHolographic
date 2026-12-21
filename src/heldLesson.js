import {selectedFrame,frameGroups,frameFor} from './teachingFrames.js'
import {frameShot,phaseStep} from './frameShots.js'
import {studyPieces} from './detailAtlas.js'
import {studyText} from './studyLanguages.js'
import {traditionalText} from './chineseScript.js'

// Only a discrete, stationary public phase can start a lesson. A timestamp
// alone is not a selection. The player, bookmarks and links use the same IDs.
export function heldSubject(s){
 if(!s||s.vitals||s.exhibit||s.topic)return
 const frame=s.frame&&['study','image'].includes(s.kind)?frameFor(s,s.frame):selectedFrame(s)
 if(!frame)return
 const plate=s.kind==='study'?{study:s.id,focus:s.focus,solo:s.solo?s.focus:-1}:s.anatomy?.plate
 const prefix=frame.group==='qi'?'qi':plate.study+'.'+plate.focus
 const solo=prefix!=='qi'&&plate?.solo>=0
 const first=phaseStep(prefix,frame.id,solo)
 return {frame,prefix,first:frameShot(first)?first:null,solo}
}

const dimension=/^(?:这一帧|这帧|当前帧|当前定格|这个动作|这一阶段)$/
const structure=/^(?:这个结构|当前结构|选中的结构|这个部件)$/
const current=/^(?:当前画面|这里|这一幕|这个|它|眼前的画面)$/
function label(cn,en,lang){
 return lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
}
export function heldChoices(s,lang){
 const h=heldSubject(s)
 if(!h)return []
 const options=[]
 if(h.first)options.push(label('讲这一帧','Explain this frame',lang))
 if(h.prefix!=='qi')options.push(label('讲这个结构','Explain this structure',lang))
 return options
}
function sequence(h,total){
 const {frame,prefix,first,solo}=h
 const group=frameGroups[frame.group]
 const order=group.indexOf(frame)
 const step=f=>phaseStep(prefix,f.id,solo)
 if(frame.group==='qi'){
   // Keep opposite pairs together even if the selected direction is second.
   const list=[first,step(group[order^1]),step(group[order^2]),step(group[order^3])]
   return total>120?[...list,list[1],first]:list
 }
 const frames=group.slice(order).concat(group.slice(0,order)).map(step)
 const origin={kind:'detail',id:prefix},single={kind:'solo',id:prefix}
 const view=solo?single:origin,other=solo?origin:single
 return frames.length===3?[...frames,view,other,first]:[...frames,view,other,frames[1],first]
}
export function heldLesson(request,s,lang){
 const {text,linked,total}=request
 if(linked)return
 if(structure.test(text))return {structure:true}
 const exact=dimension.test(text)
 if(!exact&&!current.test(text))return
 const h=heldSubject(s)
 if(!h&&!exact)return
 if(h?.first)return {list:sequence(h,total)}
 const option=(cn,en,what)=>({label:label(cn,en,lang),query:'用'+total+'秒讲解'+what})
 const choices=[]
 if(s?.anatomy?.plate?.study)choices.push(option('讲这个结构','Explain this structure','这个结构'))
 if(h?.prefix.startsWith('pulmonary.')&&studyPieces('pulmonary')[Number(h.prefix.split('.')[1])]?.id==='diaphragm'){
   choices.push(option('从胸廓同阶段开讲','Start at this phase in the rib cage','膈肌'+h.frame.label+(h.solo?'单看':'')))
 }else if(!h||h.frame.group==='air')choices.push(option('看膈肌呼吸','Diaphragm motion','呼吸两端'))
 if(!h||h.frame.group==='heart')choices.push(option('看二尖瓣开合','Mitral valve motion','二尖瓣的开合'))
 if(!h)choices.push(option('看气机四向','Qi directions','气机升降出入'))
 const name=h&&studyText(h.frame.label,lang)
 const reason=h?label('当前部件没有“'+name+'”动作镜头。可以保留结构，或另选一段动作讲解。','This part has no shot at '+name+'. Explain its structure or choose a different example.',lang):
   label('请先选定呼吸端点、瓣膜阶段或气机方向，再讲这一帧。也可以从下面的示例开始。','Select a breathing endpoint, valve phase or Qi direction first, or choose an example.',lang)
 return {clarification:{text:reason,choices}}
}
