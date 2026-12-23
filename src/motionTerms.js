import {frameShot,frameShots,soloFrames,phaseStep} from './frameShots.js'
import {displayShot} from './storyboard.js'
import {normalize} from './knowledge.js'
import {traditionalText,simplifiedCommand} from './chineseScript.js'
import {wristLines,blockedDemo} from './navigation.js'
import {lessonRequest} from './lessonLanguage.js'

// Index names only. No splitting arbitrary text into anatomical instructions.
const phases={
 fill:['充盈','充盈期'],eject:['射血','射血期'],closed:['等容','等容期'],
 inhale:['吸气末','吸气末期','吸气结束时'],exhale:['呼气末','呼气末期','呼气结束时']
}
function stageNames(entry){
 if(!entry.study)return []
 const part=entry.label.split(' · ')[0]
 return (phases[entry.frame.id]||[entry.frame.label]).flatMap(phase=>[part+phase,part+'的'+phase])
}
const phaseFirst=new RegExp('^(单看)?('+Object.values(phases).flat().join('|')+')的(.+)$')
function keyOf(text){
 const q=simplifiedCommand(normalize(text))
   .replace(/^(?:请|我想看|看一下|查看|看看|看|显示|搜索|showmethe|showthe|showme|show)+/,'')
   .replace(/^(?:只看|仅看|僅看|只显示|只顯示|单独看)/,'单看')
 // Reorder a known phase only. The remainder must still match a full
 // catalogue name or an explicitly supported clarification.
 return q.replace(phaseFirst,'$1$3的$2')
}
let index
function build(){
 const terms=new Map()
 for(const step of [...frameShots,...soloFrames]){
   const entry=frameShot(step)
   const {label,solo}=entry
   const english=displayShot(step,'en').title
   const names=[label,traditionalText(label),english,...stageNames(entry)]
   if(solo)for(const phrase of stageNames(entry))names.push('单看'+phrase,phrase+'单看')
   if(solo){
     const base={kind:'frame',id:step.id.slice(0,-5)}
     const name=frameShot(base).label
     names.push(name,traditionalText(name),displayShot(base,'en').title)
   }
   for(const word of new Set(names.map(keyOf))){
     if(!terms.has(word))terms.set(word,[])
     terms.get(word).push({step,label,english})
   }
 }
 return terms
}
export function motionTerms(text){
 if(typeof text!=='string'||text.length>120||/[<>\x00-\x1f]/.test(text))return []
 return (index??=build()).get(keyOf(text))||[]
}
// Clarify only named parts, organs and phases, never a partial match in
// arbitrary prose. A wrong pairing cannot turn into a generic organ tour.
export function motionChoice(text,total,lang,requested=false){
 const key=keyOf(text)
 const m=/^(单看)?(心脏?|瓣膜|心脏瓣膜|心瓣膜|[左右]?肺(?:部|叶|[上中下]叶)?|[左右]第6肋|心肺膈肌|膈肌|二尖瓣|三尖瓣|主动脉瓣|肺动脉瓣)?的?(充盈期?|射血期?|等容期?|[呼吸]气(?:末期?|结束时)?)(单看)?$/.exec(key)
 if(!m)return
 const [,front,part,phase,last]=m
 if(!part&&(!requested||!/末|射血|充盈|等容/.test(phase)))return
 const selected=Object.keys(phases).find(k=>phases[k].includes(phase))
 const list=(front||last?soloFrames:frameShots).map(step=>({step,entry:frameShot(step)})).filter(({entry:e})=>{
   if(!e.study)return false
   const name=e.label.split(' · ')[0]
   if(!part)return e.frame.id===selected
   if(/^(?:心脏?|心脏?瓣膜|瓣膜)$/.test(part))return e.frame.group==='heart'&&e.frame.id===selected
   if(/^[左右]?肺[部叶]?$/.test(part))return e.study==='pulmonary'&&name!=='心肺膈肌'&&(!/^[左右]/.test(part)||name[0]===part[0])&&(!selected||e.frame.id===selected)
   return name===part
 })
 const tr=(cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
 const mismatch=!!selected&&list.some(({entry})=>entry.frame.id!==selected)
 return {mismatch,text:mismatch?tr('没有这个部件与阶段的组合。请确认是否改看下列已有阶段。','This combination is unavailable. Choose a different phase to continue.'):
   list.length?tr('请确认要讲解的部件和阶段。','Choose the part and phase to explain.'):
   tr('没有这个部件与阶段的组合，请核对名称和阶段。','This part and phase are unavailable together. Check the requested combination.'),
   choices:list.map(({entry,step})=>({step,label:tr(entry.label,displayShot(step,'en').title),query:'用'+total+'秒讲解'+entry.label}))}
}

// Two different phases must be registered on the very same part and
// visibility mode. Candidate text is reconstructed from the catalogue.
const phaseWord='('+Object.values(phases).flat().sort((a,b)=>b.length-a.length).join('|')+')'
const pairWords=new RegExp('^(单看)?(心脏?瓣膜|瓣膜|[左右]?肺(?:部|叶|[上中下]叶)?|[左右]第6肋|心肺膈肌|膈肌|二尖瓣|三尖瓣|主动脉瓣|肺动脉瓣)的?'+phaseWord+'(?:和|与|跟|及|对照|对比|到)(?:(?:单看)?\\2的?)?'+phaseWord+'(?:有什么变化|有什么区别|有什么不同|有何不同|有何区别|的区别|的对照|怎么变化|对照|对比)?$')
export function phasePair(text,total,lang='zh-CN'){
 if(typeof text!=='string'||text.length>120||/[<>\x00-\x1f]/.test(text)||blockedDemo(text))return
 const raw=simplifiedCommand(normalize(text)).replace(/^(?:请)?(?:比较|对比|对照)(?:一下)?/,'')
 const m=pairWords.exec(keyOf(raw))
 if(!m)return
 const [,only,part,a,b]=m
 const phase=name=>Object.keys(phases).find(k=>phases[k].includes(name))
 const first=phase(a),last=phase(b)
 const tr=(cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
 const choices=[]
 for(const step of only?soloFrames:frameShots){
   const entry=frameShot(step)
   if(!entry.study||entry.frame.id!==first||first===last)continue
   const name=entry.label.split(' · ')[0]
   if(part!==keyOf(name)&&!(/^[左右]?肺[部叶]?$/.test(part)&&entry.study==='pulmonary'&&name!=='心肺膈肌'&&(!/^[左右]/.test(part)||part[0]===name[0]))&&
      !(/^(?:心脏?瓣膜|瓣膜)$/.test(part)&&entry.study==='cardiac'))continue
   const peer=phaseStep(entry.study+'.'+entry.focus,last,!!only)
   const other=frameShot(peer)
   if(!other)continue
   const title=name+' · '+entry.frame.label+' ⇄ '+other.frame.label+(only?' · 单看':'')
   const english=[step,peer].map(s=>displayShot(s,'en').title).join(' ⇄ ')
   const query='用'+total+'秒讲解'+(only?'单看':'')+name+'的'+entry.frame.label+'和'+other.frame.label
   choices.push({step,pair:[step,peer],query,label:tr(title,english),english})
 }
 return {choices,text:choices.length?tr('请选择要切换对照的部件。','Select a part to compare its phases.'):
   tr('请选择同一部件已收录的两个不同阶段。','Choose two different available phases of the same part.')}
}
// Search and the creator offer the exact same catalogue candidates as
// the lesson chooser. Only an explicit lesson carries a timed action.
export function motionMatches(raw,report){
 if(typeof raw!=='string'||raw.length>120||/[<>\x00-\x1f]/.test(raw)||blockedDemo(raw))return []
 const request=lessonRequest(raw)
 if(request?.linked)return []
 const text=request?.text||raw
 const comparison=phasePair(text,request?.total||25)
 if(comparison){
   if(report&&!comparison.choices.length)report.issue=comparison.text
   return comparison.choices.map(({step,pair,query,label,english})=>({step,pair,label,english,lesson:query,total:request?.total||25}))
 }
 const entries=motionTerms(text)
 if(entries.length&&!request)return entries
 const total=request?.total||60
 const question=entries.length?null:motionChoice(text,total,'zh-CN',!!request)
 if(question&&(question.mismatch||!question.choices.length)){
   if(report)report.issue='没有这个部件与阶段的组合，请核对名称和阶段。'
   return []
 }
 const candidates=entries.length?entries:question?.choices
 return (candidates||[]).map(({step,label})=>({
   step,label,english:displayShot(step,'en').title,...(request?{lesson:'用'+total+'秒讲解'+label,total}:{})
 }))
}
export function wristAlias(text){
 const word=simplifiedCommand(normalize(text))
 const english=/^(left|right)?(?:twopaths|twolinesatthewrist|wristbranch)$/.exec(word)
 return english?{side:english[1]?english[1]==='right'?'R':'L':undefined}:wristLines(word)
}
