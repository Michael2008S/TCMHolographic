import {studyText,activeLanguage} from './studyLanguages.js'
import {structureNames,channelNames,channelName} from './atlasNames.js'
import {traditionalText} from './chineseScript.js'
import {englishTopic} from './topicEnglish.js'
import {timeFor} from './topicShots.js'
import {detailFor} from './detailShots.js'
import {partHint,studyPieces} from './detailAtlas.js'
import {frameShot} from './frameShots.js'
import {valveSpecs,valvePhase} from './valveCycle.js'
import {rhythm} from './rhythm.js'
import {channels} from './routes.js'
import {nodes} from './graph.js'
import {channelFor} from './channelLessons.js'
import {relationFor} from './relationShots.js'

const routes={
 LU:'From the chest, trace the inner arm toward the thumb. A branch from the wrist leads to the index finger.',
 LI:'Follow the index finger, outer arm, shoulder and neck. The path crosses near the upper lip toward the opposite side of the nose.',
 ST:'From below the eye, follow the face, neck, trunk and leg to the second toe. Thin lines mark additional branches.',
 SP:'From the inner big toe, follow the inner foot, ankle, knee and thigh toward the side of the chest.',
 HT:'Trace the inner arm from the armpit through the elbow and wrist to the little finger.',
 SI:'Follow the little finger and outer arm toward the shoulder blade, neck, cheek and ear.',
 BL:'Trace the path from the inner eye over the head. Two lines on the back meet behind the knee and continue toward the little toe.',
 KI:'Follow the sole around the inner ankle, then along the inner leg and abdomen toward the collarbone.',
 PC:'Trace the outer chest and inner arm toward the palm and middle finger. A branch leads toward the ring finger.',
 TE:'From the ring finger, follow the back of the hand and outer arm to the shoulder, neck, ear and brow. This is a traditional concept.',
 GB:'Trace the path from the outer eye around the ear, down the side of the trunk and leg to the fourth toe.',
 LR:'Start by the big toe. Trace the top of the foot, the inner ankle, knee and thigh toward the ribs.',
 CV:'Follow the front midline through the abdomen, chest and neck to below the lower lip.',
 GV:'Follow the back midline over the head to the face. The last marker is projected onto the outer lip.'
}
const shapes={...structureNames,chest:'Heart, lungs and diaphragm'}
const concept=id=>channelNames[nodes.get(id)?.action?.[1]]||channelNames[id]
const sideName={L:'Left · ',R:'Right · ',M:'Midline · '}
const traditionalLimit='Traditional concept for illustration. This is not an anatomical connection.'
const incomplete='No separate anatomical model of the pericardium or triple energizer is shown.'
const frameNames={exhale:'End of exhalation',inhale:'End of inhalation',fill:'Filling',eject:'Ejection',closed:'Isovolumic phase',rise:'Rising',fall:'Falling',out:'Outward',in:'Inward'}
const qi={
 rise:['Follow the arrow from bottom to top.','Use the top and bottom of the diagram to compare the opposite direction.'],
 fall:['Follow the arrow from top to bottom.','Compare the start and end with the rising arrow.'],
 out:['Follow the arrows away from the center.','Look at how the arrows move toward the edges of the diagram.'],
 in:['Follow the arrows toward the center.','Compare in and out around the center, then up and down.']
}
function englishFrame({frame,study,focus,solo}){
 const phase=frameNames[frame.id]
 if(!study)return {title:'Qi · '+phase,lines:qi[frame.id],note:'Direction diagram only. No air or blood flow is simulated.'}
 const part=studyPieces(study)[focus],name=studyText(part.label,'en')
 const title=(study==='pulmonary'&&part.id==='diaphragm'?'Pulmonary · ':'')+name+' · '+phase+(solo?' · Isolated':'')
 if(frame.group==='heart'){
   const open=valvePhase(rhythm(frame.time).cardiac)[valveSpecs[part.label].side]
   return {title,lines:[phase+'. The '+name.toLowerCase()+' is '+(open?'open':'closed')+' in this frame.',studyText(frame.tip,'en')+'. Compare the neighboring frames.'],note:'Illustration only. No pressure, sealing or flow simulation.'}
 }
 const second=part.id==='ribs'?'Compare the same rib at both ends of the cycle. It moves with the thorax. This cannot measure individual rib motion.':part.lobe?'Compare the same lobe in the other frame. The lobe and branches use different models.':frame.id==='inhale'?'Compare the chest expansion and diaphragm position with the end of exhalation.':'Use this as a reference and compare with the end of inhalation.'
 return {title,lines:[name+'. View held at the '+phase.toLowerCase()+'.',second],note:'Illustrative motion. Alignment pending review.'}
}
function englishChain(course){
 const {id,edges,channel,from,to}=course
 const noShape=!channels[from].organ
 const limit=noShape?incomplete:traditionalLimit
 if(channel){
   const text=channelName(channel,'en')+' → '+concept(to)
   return {title:text+' · '+id,lines:['Read the traditional link from the '+channelName(channel,'en')+' to the '+concept(to)+' concept.',limit],note:'Traditional association · Pending review'}
 }
 const a=concept(edges[0].to),b=concept(edges[2].to)
 return {title:a+' and '+b+' · Three links '+id,
  lines:['The two channels are linked through their traditional organ concepts. The middle link pairs '+a+' and '+b+'.',limit],
  note:from+' → '+a+' → '+b+' ← '+to+' · Pending review'}
}
function englishShot(s){
 const {kind,id,side,view,axis}=s,place=sideName[side]||''
 const time=timeFor(s),detail=detailFor(s),course=channelFor(s),pair=relationFor(s)
 const note='Illustration only. Placement and motion pending review.'
 if(kind==='frame')return englishFrame(frameShot(s))
 if(time)return {...englishTopic(time,kind==='reflection'),note:'Curated theme · Adult reference model'}
 if(course?.point){
   const {point,channel}=course,name=channelName(channel,'en')
   return {title:place+point+' → '+name+' '+id,
     lines:[point+' is listed under the '+name+'. Its channel code is '+channel+'.',
       'This is a catalogue relationship. The location on the model is an illustration pending review.'],
     note:'Point membership · Model position pending review'}
 }
 if(course){
   const copy=englishChain(course)
   return {...copy,title:place+copy.title}
 }
 if(pair){
   const {from,to,relation}=pair.edge
   const a=concept(from),b=concept(to),review=kind==='recap'
   const verb=({表里:'interior–exterior pairing',相生:'generation',相克:'restraint'})[relation]
   const text=relation==='表里'?a+' and '+b+' form a traditional interior–exterior pair.':'Follow the arrow from '+a+' to '+b+'. In the Five Phases this represents '+verb+'.'
   return {title:(review?'Review · ':'')+a+' → '+b+' · '+id,
    lines:review?['Does this line stand for a physical passage in the body?','It represents traditional '+verb+'. Open the title for the cited relationship.']:[text,traditionalLimit],
    note:id+' · Traditional relationship · Pending review'}
 }
 if(detail){
   const {part,label,study,solo}=detail,name=studyText(label,'en')
   return {title:(solo?'Isolate · ':'In context · ')+name,
    lines:[(solo?'Focus on ':'Gold highlights ')+name+'. Grouped under '+studyText(part.group,'en')+'.',solo?'Rotate the model to compare this part from different angles.':studyText(partHint(study,part),'en')],
    note:'Source meshes grouped for study. Alignment pending review.'}
 }
 if(kind==='fork')return {title:place+'Wrist · Two paths'+(s.hands?' · Hand bones':''),lines:[
   (s.hands?'The hand bones are a reference. ':'Look at the wrist. ')+'The gold line represents the main Lung channel.',
   'Follow the gold marker toward the thumb.',
   'Return to the wrist. The teal branch leads to the index finger.',
   'These paths illustrate the traditional account. The endpoints are approximate.'
 ],note:'Gold to thumb · Teal to index finger · Illustrative branch'}
 if(kind==='route'){
   const name=channelName(id,'en'),p=channels[id].points
   return {title:place+name,lines:[place+name+'. Start at '+p[0].id+'.',routes[id],'Follow the numbered markers to '+p.at(-1).id+'.'],note:traditionalLimit}
 }
 if(kind==='point'){
   const [,code,index]=nodes.get(id).action
   return {title:place+id+' · '+channelName(code,'en'),lines:[place+id+' is marker '+(index+1)+' on the '+channelName(code,'en')+'.','Location pending review. For observation only.'],note}
 }
 const name=shapes[id]
 if(kind==='slice')return {title:'Section · '+name,lines:['Move the section '+({x:'left to right',y:'vertically',z:'front to back'})[axis||'z']+'. Gold marks the cut edge.','Only modeled surfaces are shown. A blank area does not establish a cavity.'],note:'Gold marks the cut edge · Modeled surfaces only'}
 if(kind==='part'){
   const direction=({front:'Front',rear:'Back',side:'Side'})[view]||'Current view'
   return {title:direction+' · '+name,lines:[direction+'. Look at '+name.toLowerCase()+'.',id==='lungs'?'This lung outline is estimated.':'Rotate to compare the outlines and relative depth.'],note}
 }
 const guide={lungs:'Look outward from the airways. The lung outlines are estimates.',chest:'Compare both lung outlines, the heart and the moving diaphragm.',heart:'Observe the shape of the heart and the illustrated rhythm.'}
 return {title:'Explore · '+name,lines:[guide[id]||'Focus on '+name.toLowerCase()+'. Drag to change your viewpoint.'],note}
}
// The playback clock, hash, review ID, source quotation and private
// notes always refer to the canonical step. Only presentation is localized.
export function localizeShot(step,original,lang=activeLanguage()){
 if(lang==='zh-Hant')return {title:traditionalText(original.title),note:traditionalText(original.note),cues:original.cues.map(([at,text])=>[at,traditionalText(text)])}
 if(lang!=='en')return original
 const {title,note,lines}=englishShot(step)
 if(lines.length!==original.cues.length)throw Error('分镜译文与原文时间点不匹配')
 return {title,note,cues:original.cues.map(([at],i)=>[at,lines[i]])}
}
