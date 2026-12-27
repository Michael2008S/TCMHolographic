import {resolveTask} from './guideTask.js'
import {wristRelations,wristProofs} from './guideEvidence.js'
import {sourceEdition} from './readingEdition.js'
import {citationFor} from './lessonSources.js'
import {shotEvidence} from './shotEvidence.js'
import {shotKey} from './shotOptions.js'
import {versePair} from './verseCatalog.js'
import {displayShot} from './storyboard.js'
import {textStory} from './cultureTalk.js'
import {ensureShotIds} from './lessonResume.js'
import {traditionalText} from './chineseScript.js'
import {buildCueEvidence} from './guideScript.js'

export const evidenceIds={wrist:['w0','w1'],digits:['t1d0','t1d2']}
export const searchClassics=t=>sourceEdition(t.lang).filter(s=>evidenceIds[t.topic]?.includes(s.id))
export const queryKnowledge=wristRelations
export function findScene(t){
 const r=resolveTask(t)
 if(!r.steps?.length)throw Error(r.issue||'缺少可用镜头')
 return r
}
// Assign an identity to each occurrence, including repeated breathing phases.
export function createStoryboard(t,lesson,previous=[]){
 const rows=lesson.reading?textStory(lesson,0)?.scenes:lesson.steps.map((step,i)=>{
   const key=shotKey(step)
   const citation=lesson.story?.scenes[i]?.citation||(/^point:LU11:/.test(key)&&t.topic==='wrist'?'w0':undefined)
   return {key,seconds:step.seconds,...(citation?{citation}:{})}
 })
 if(!rows)throw Error('文字对读每句最多 20 秒，请选择 20 至 40 秒。' )
 const pool=previous.slice()
 const stripSide=k=>typeof k==='string'&&/:[LR]$/.test(k)?k.slice(0,-2):null
 const scenes=rows.map((r,i)=>{
   let same=pool.findIndex(v=>v.key===r.key)
   if(same<0&&t.topic==='wrist'){
     const base=stripSide(r.key)
     if(base)same=pool.findIndex(v=>stripSide(v.key)===base)
   }
   const uid=same<0?undefined:pool.splice(same,1)[0].uid
   return {...r,uid,step:lesson.reading?{kind:'reading',id:r.citation,seconds:r.seconds}:lesson.steps[i]}
 })
 ensureShotIds(scenes)
 return scenes
}
const kids={
 'detail:cage.31':['用手指指胸廓下面，像小伞一样的就是膈肌。','Point under the ribs to the small dome of the diaphragm.'],
 'frame:cage.31.inhale':['看画面吸气，用手指跟着膈肌往下移。','Point at the diaphragm moving down as you breathe in.'],
 'frame:cage.31.exhale':['看画面呼气，跟着膈肌往上拱起来。','Follow the diaphragm rising up as you breathe out.'],
 'solo:cage.31':['指一指画面里的膈肌，哪幅图它更低？','Point at the diaphragm alone and pick when it sits lower.']
}
const wristKids={
 'route:LU':['先用手指顺着画面上的金线，找找它指向哪儿。','Point to the bright gold line and follow it down the arm.'],
 'point:LU10':['摸摸拇指根部鼓起来的地方，画面亮着的就是它。','Touch the soft bump by your thumb and find the dot on screen.'],
 'point:LU11':['快指指你的拇指尖，画面上的亮点就停在这里。','Point to your thumb tip, then tap the dot right on screen.'],
 'fork:LU.hands':[
   [0,['先顺着画面上的金色光点指到拇指。','Follow the bright gold dot on screen to the thumb.']],
   [.5,['再顺着青色虚线指到食指，记住两条路线不同。','Now trace the blue dashed line on screen to the index finger.']]
 ],
 'belongs:G83':['顺着画面看金线走进胸口，猜猜它连着哪里。','Follow the gold line into the chest and point where it goes.'],
 'route:LI':['从食指尖指起，跟着画面上的线往肩膀走。','Start at the index finger and trace the line to the shoulder.']
}
const digitsKids={
 'reading:t1d0':['指指句里的“大指”，再指指脚上的大脚趾。','Point to 大指 on screen, then touch your big toe.'],
 'reading:t1d2':['再指指句里的“大指”，这次点点你的拇指。','Point to 大指 again, then tap your thumb on screen.']
}
const say=(t,[zh,en])=>t.lang==='en'?en:t.lang==='zh-Hant'?traditionalText(zh):zh
const wristShort={
 'route:LU':['先看金色主线，沿着手臂找到手腕。','One channel, two fingers. Follow the gold line toward the hand.'],
 'point:LU10':['“循魚際”说的是经过拇指根部隆起的区域。','The text describes a path past the base of the thumb.'],
 'point:LU11':['这里的“大指”是拇指，主线通到指端。','Here, “da zhi” means the thumb. The main path reaches its tip.'],
 'fork:LU.hands':['虚线从腕后分出，走向食指。两条线是对原文的示意。','From the wrist, the dashed branch leads to the index finger. These lines illustrate the text.']
}
export function generateNarration(t,rows,sources,relations=(t.topic==='wrist'?queryKnowledge():[])){
 return rows.map(r=>{
   const copy=displayShot(r.step,t.lang)
   const citation=r.citation&&sources.some(s=>s.id===r.citation)?citationFor(r,t.lang):null
   const baseKey=t.topic==='wrist'?r.key.slice(0,-2):r.key
   const childBreath=t.audience==='child'&&t.topic==='breath'&&kids[r.key]
   const childWrist=t.audience==='child'&&t.topic==='wrist'&&wristKids[baseKey]
   const childDigits=t.audience==='child'&&t.topic==='digits'&&digitsKids[r.key]
   const child=childBreath||childWrist||childDigits
   const short=!child&&t.topic==='wrist'&&t.seconds<=40&&wristShort[baseKey]
   const cues=childWrist&&Array.isArray(childWrist[0])
     ?childWrist.map(([at,pair])=>[at,say(t,pair)])
     :child?[[0,say(t,child)]]
     :short?[[0,say(t,short)]]
     :r.step.kind==='reading'?[[0,citation?.plain]]
     :copy.cues
   const next={...r,title:copy.title,citationData:citation,proof:r.step.kind==='reading'?[]:shotEvidence(r.step),
     cues,origin:child?'儿童版编者稿':short?'精简编者稿':'内置讲解',warning:copy.note}
   // A route introduction can cite the main path alone. The fork shot
   // carries all three relationships, including the two branch claims.
   if(t.topic==='wrist'&&baseKey==='route:LU')next.proof.push(...wristProofs().filter(p=>p.key==='graph/R03'))
   const rawEv=buildCueEvidence(t,next,sources,relations)
   // Canonical guideScript standardCueItems splits w0/w1 when cues.length >= 4.
   // Keep child fork at 2 concise cues while deriving cue 0's w0/R03 evidence canonically.
   const cueEvidence=childWrist&&baseKey==='fork:LU.hands'&&cues.length===2
     ?[buildCueEvidence(t,{...next,cues:[cues[0],cues[0],cues[1],cues[1]]},sources,relations)[0],rawEv[1]]
     :rawEv
   return {...next,cueEvidence}
 })
}
export function createQuiz(t,rows,focus){
 const at=prefix=>rows.find(r=>r.key.startsWith(prefix))?.uid
 const isChild=t.audience==='child'
 if(t.topic==='wrist'){
   if(focus==='overview'){
     if(isChild)return {
       prompt:say(t,['点一点屏幕，这里说的“大指”是哪根？','Tap the screen: which finger is 大指 here?']),
       choices:[say(t,['大拇指','Thumb (big finger)']),say(t,['食指','Index finger (pointer)'])],
       answer:0,target:at('point:LU10:')
     }
     return {prompt:say(t,['这段经文中的“大指”指什么？','What does 大指 mean here?']),
       choices:[say(t,['拇指','Thumb']),say(t,['食指','Index finger'])],answer:0,target:at('point:LU10:')}
   }
   if(isChild)return {
     prompt:say(t,['顺着青色虚线找，哪条线指向食指？','Follow the blue dashed line. Which one points to the index finger?']),
     choices:[say(t,['金色主线：走向拇指','Gold main line: to the thumb']),say(t,['青色虚线：走向食指','Blue dashed line: to the index finger'])],
     answer:1,target:at('fork:')
   }
   const v=versePair(0,t.lang)
   return {prompt:v.question,choices:v.lines.map(x=>x.reading.line),answer:v.answer,target:at('fork:')}
 }
 if(t.topic==='digits'){
   if(isChild)return {
     prompt:say(t,['找一找，哪句话里的“大指”说的是大脚趾？','Which card uses 大指 for your big toe?']),
     choices:rows.map(r=>r.citation==='t1d0'
       ?say(t,['脚上的段（脾经）','Foot card (Spleen)'])
       :say(t,['手上的段（肺经）','Hand card (Lung)'])),
     answer:rows.findIndex(s=>s.citation==='t1d0'),target:at('reading:t1d0')
   }
   return {prompt:say(t,['哪一段中的“大指”指脚趾？','Which passage uses 大指 for the big toe?']),
     choices:rows.map(r=>r.citationData?.ref),answer:rows.findIndex(s=>s.citation==='t1d0'),target:at('reading:t1d0')}
 }
 if(t.topic==='breath'){
   if(isChild)return {
     prompt:say(t,['学着吸一口气，哪幅图里的小伞降得更低？','Take a breath in: when does the dome sit lower?']),
     choices:[say(t,['吸气那幅','Breathing in']),say(t,['呼气那幅','Breathing out'])],
     answer:0,target:at('frame:cage.31.inhale')
   }
   return {prompt:say(t,['哪一幅里膈肌的位置更低？','When is the diaphragm lower in this model?']),
     choices:[say(t,['吸气','Inhale']),say(t,['呼气','Exhale'])],answer:0,target:at('frame:cage.31.inhale')}
 }
}
