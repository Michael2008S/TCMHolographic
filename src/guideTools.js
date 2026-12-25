import {resolveTask} from './guideTask.js'
import {edges} from './graph.js'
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
export const queryKnowledge=()=>edges.filter(e=>['R03','R04','R05'].includes(e.id))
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
 'detail:cage.31':['看胸廓下面，像小伞一样的部分是膈肌。','Look under the ribs. Find the dome-shaped diaphragm.'],
 'frame:cage.31.inhale':['看吸气这幅，膈肌往下移。','When you breathe in, the diaphragm moves down.'],
 'frame:cage.31.exhale':['看呼气这幅，膈肌向上拱起。','When you breathe out, the diaphragm rises.'],
 'solo:cage.31':['现在只看膈肌。想想刚才哪幅图里它更低？','Look at the diaphragm alone. When was it lower?']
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
   const child=t.audience==='child'&&t.topic==='breath'&&kids[r.key]
   const short=t.topic==='wrist'&&t.seconds<=40&&wristShort[r.key.slice(0,-2)]
   const cues=short?[[0,say(t,short)]]:child?[[0,say(t,child)]]:r.step.kind==='reading'?[[0,citation?.plain]]:copy.cues
   const next={...r,title:copy.title,citationData:citation,proof:r.step.kind==='reading'?[]:shotEvidence(r.step),
     cues,origin:short?'精简编者稿':child?'儿童版编者稿':'内置讲解',warning:copy.note}
   return {...next,cueEvidence:buildCueEvidence(t,next,sources,relations)}
 })
}
export function createQuiz(t,rows,focus){
 const at=prefix=>rows.find(r=>r.key.startsWith(prefix))?.uid
 if(t.topic==='wrist'){
   if(focus==='overview')return {prompt:say(t,['这段经文中的“大指”指什么？','What does 大指 mean here?']),
     choices:[say(t,['拇指','Thumb']),say(t,['食指','Index finger'])],answer:0,target:at('point:LU10:')}
   const v=versePair(0,t.lang)
   return {prompt:v.question,choices:v.lines.map(x=>x.reading.line),answer:v.answer,target:at('fork:')}
 }
 if(t.topic==='digits')return {prompt:say(t,['哪一段中的“大指”指脚趾？','Which passage uses 大指 for the big toe?']),
   choices:rows.map(r=>r.citationData?.ref),answer:rows.findIndex(s=>s.citation==='t1d0'),target:at('reading:t1d0')}
 if(t.topic==='breath')return {prompt:say(t,['哪一幅里膈肌的位置更低？','When is the diaphragm lower in this model?']),
   choices:[say(t,['吸气','Inhale']),say(t,['呼气','Exhale'])],answer:0,target:at('frame:cage.31.inhale')}
}
