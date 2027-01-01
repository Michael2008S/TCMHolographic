// Prompt: prompts/six-outlines.prompt.md

import {organs} from './relations.js'
import {sixSlots} from './timeAtlasSixWindowsData.js'
import {outlines} from './timeAtlasSixOutlinesData.js'
import {changeEvidence,evidenceHtml,startEvidence} from './timeAtlasSixEvidence.js'
import {changeGates,startGates,gateDestination} from './timeAtlasSixGates.js'
import {gatesHtml,maskedGates,gateFeedback} from './timeAtlasSixGatesView.js'
import {changePhases,startPhases,readsHours} from './timeAtlasSixPhases.js'
import {phasesHtml,phaseFeedback} from './timeAtlasSixPhasesView.js'
import {changeKeys,startKeys,outlineTrace,studyLink as keyStudyLink} from './timeAtlasSixKeys.js'
import {keysHtml,keysFeedback} from './timeAtlasSixKeysView.js'
import {changeContext,startContext,traceQuestion,contextStudyLink} from './timeAtlasSixContext.js'
import {contextHtml,contextFeedback} from './timeAtlasSixContextView.js'
import {startSpatial,changeSpatial,spatialTrace} from './timeAtlasSixSpatial.js'
import {spatialHtml,spatialFeedback} from './timeAtlasSixSpatialView.js'
import {sixLessons} from './timeAtlasSixEntries.js'
import {chapters} from './timeAtlasSixContextData.js'
import {startLevels,changeLevels,levelsLookup,levelsScope} from './timeAtlasSixLevels.js'
import {levelsHtml,levelsFeedback} from './timeAtlasSixLevelsView.js'
import {startTaiyang,changeTaiyang,taiyangLookup,taiyangDestination,taiyangStudy} from './timeAtlasSixTaiyang.js'
import {taiyangHtml,taiyangFeedback} from './timeAtlasSixTaiyangView.js'
import {startYangming,changeYangming,yangmingLookup,yangmingDestination} from './timeAtlasSixYangming.js'
import {yangmingHtml,yangmingFeedback} from './timeAtlasSixYangmingView.js'
import {startShaoyang,changeShaoyang,shaoyangLookup,shaoyangDestination} from './timeAtlasSixShaoyang.js'
import {shaoyangHtml,shaoyangFeedback} from './timeAtlasSixShaoyangView.js'
import {startBearing,changeBearing,bearingLookup,bearingDestination,bearingStudy} from './timeAtlasSixBearing.js'
import {bearingHtml,bearingFeedback} from './timeAtlasSixBearingView.js'
import {startTransition,changeTransition,transitionLookup,transitionDestination} from './timeAtlasSixTransition.js'
import {transitionHtml,transitionFeedback} from './timeAtlasSixTransitionView.js'
import {startSleep,changeSleep,sleepLookup,sleepDestination} from './timeAtlasSixSleep.js'
import {sleepHtml,sleepFeedback} from './timeAtlasSixSleepView.js'
import {changeTiming,startTiming,timingLink,timingEssay,timingQuote,locateTiming} from './timeAtlasSixTiming.js'
import {timingHtml,timingFeedback} from './timeAtlasSixTimingView.js'
export {bindSpatial} from './timeAtlasSixSpatialStage.js'
export {readingStyle} from './timeAtlasSixOutlinesStyle.js'
export {contextEntry} from './timeAtlasSixContextView.js'
export {startEvidence,startGates,startPhases,startKeys,startContext,gateDestination,sleepDestination}

// Keep handlers in the lazy seminar bundle. The day and Yi views only need
// names and button labels, so opening a chart does not load a reading.
const readings={
 wm:{start:startSleep,change:changeSleep,html:sleepHtml,feedback:sleepFeedback,
   lookup:sleepLookup,figure:sleepDestination,back:'返回寤寐辨读'},
 jt:{start:startTransition,change:changeTransition,html:transitionHtml,feedback:transitionFeedback,
   lookup:transitionLookup,figure:transitionDestination,back:'返回厥阴辨读'},
 ty:{start:startBearing,change:changeBearing,html:bearingHtml,feedback:bearingFeedback,
   lookup:bearingLookup,figure:bearingDestination,back:'返回太阴辨读'},
 sy:{start:startShaoyang,change:changeShaoyang,html:shaoyangHtml,feedback:shaoyangFeedback,
   lookup:shaoyangLookup,figure:shaoyangDestination,back:'返回少阳辨读'},
 ym:{start:startYangming,change:changeYangming,html:yangmingHtml,feedback:yangmingFeedback,
   lookup:yangmingLookup,figure:yangmingDestination,back:'返回阳明辨读'},
 hs:{start:startTaiyang,change:changeTaiyang,html:taiyangHtml,feedback:taiyangFeedback,
   lookup:taiyangLookup,figure:taiyangDestination,back:'返回太阳辨读'},
 lv:{start:startLevels,change:changeLevels,html:levelsHtml,feedback:levelsFeedback,
   lookup:levelsLookup,back:'返回病证辨读'}
}
export const recheckLesson=key=>typeof key==='string'&&Object.hasOwn(readings,key)
const ownLinks=key=>key==='sp'||key==='tf'||recheckLesson(key)
export function figureDestination(s,id,context){
 if(recheckLesson(s.kind))return readings[s.kind].figure?.(s,id,context)
}

export function studyLink(s,id){
 if(s.kind==='hs')return taiyangStudy(s,id)
 if(s.kind==='ty')return bearingStudy(s,id)
 if(recheckLesson(s.kind))return
 if(s.kind==='tf')return timingQuote(s,id)
 return s.kind==='cx'?contextStudyLink(s,id):keyStudyLink(s,id)
}

// Resolve only the actions available on the current board. Clock changes,
// focus and the dialog stack stay in the host, outside the lazy bundle.
const exits={olGrid:'grid',olTime:'time',olYi:'yi',olFamily:'family',gtMotion:'motion'}
export function readingExit(s,id,context,masked){
 const key=lessonKey(s)
 if(typeof id!=='string'||s.masked||s.mode===3&&(recheckLesson(key)||key==='cx'))return
 if(key==='ph'&&!readsHours(s)||key==='tf'&&(s.mode||!s.visible[0]))return
 if(id==='phMeasure'){
   if(key==='ph'&&s.mode===2&&!masked)return {type:'study',options:[86,{tab:0,branch:+(s.branch==='子')}]}
   return
 }
 if(Object.hasOwn(exits,id)){
   if(id==='gtMotion'&&key!=='gt')return
   if(id==='olFamily'&&!(key==='gt'||key==='ev'||key==='ol'&&s.tab===1))return
   return {type:exits[id],options:key==='gt'?gateDestination(s,masked):undefined}
 }
 const study=studyLink(s,id)
 if(study)return {type:'study',options:study}
 const figure=figureDestination(s,id,context)
 if(figure)return {type:'figure',options:figure}
}

const terms=Object.keys(sixSlots)
const tabs=['提纲辨读','名称多义','病机拆解']
const lenses=['本义','经脉','脏腑','六气','六子','病类']
const answers=['提纲所述','另段补充','解释推演']
const organNames=new Map(organs.flatMap(([a,,b,hand,foot])=>[[hand,a],[foot,b]]))

// Keep the preview independent of both the host clock and the pinned column.
function previewBranch(name,branch){
 const slot=sixSlots[name]
 return slot.includes(branch)?branch:slot[0]
}
export function startOutline(column,preferred){
 const name=terms.includes(preferred)?preferred:column.names[0]
 return {name,branch:previewBranch(name,column.branch),
   tab:0,clue:0,lens:0,extra:false,choice:null}
}
export function changeOutline(s,id,concealed=false){
 if(recheckLesson(s.kind))return readings[s.kind].change(s,id)
 if(s.kind==='tf')return changeTiming(s,id)
 if(s.kind==='sp')return changeSpatial(s,id,concealed===true)
 if(s.kind==='cx')return changeContext(s,id)
 if(s.kind==='mk')return changeKeys(s,id)
 if(s.kind==='ph')return changePhases(s,id)
 if(s.kind==='gt')return changeGates(s,id)
 if(s.topic!=null)return changeEvidence(s,id)
 if(id==='olExtra'&&s.tab===2)return {...s,extra:!s.extra}
 const m=/^ol(Name|Tab|Clue|Lens|Answer|Hour)([0-5])$/.exec(id)
 if(!m)return s
 const i=+m[2]
 switch(m[1]){
  case 'Name':{
   const name=terms[i]
   if(name===s.name)return s
   return {...s,name,branch:previewBranch(name,s.branch),clue:0,extra:false,choice:null}
  }
  case 'Tab':return tabs[i]?{...s,tab:i}:s
  case 'Clue':return !s.tab&&outlines[s.name].clues[i]?{...s,clue:i}:s
  case 'Lens':return s.tab===1?{...s,lens:i}:s
  case 'Answer':return s.tab===2&&answers[i]?{...s,choice:i}:s
  case 'Hour':return i<3?{...s,branch:sixSlots[s.name][i]}:s
 }
}

export function meaning(name,lens,masked,{kin,hours,qi}){
 const {root,rootNote,question}=outlines[name]
 const [,gua,rank,...ids]=kin.find(k=>k[0]===name)
 switch(lens){
  case 0:return [root,rootNote]
  case 1:return masked?['已遮住','回到时相对读，点“显示配经”后再来核对。']:
    [ids.map(id=>hours.find(h=>h.id===id).name).join(' · '),'先手后足，两条经线都带这个名字。下方三支是文献时相，不能拿来给两条经线排班。']
  case 2:return [ids.map(id=>organNames.get(id)).join(' · '),'按手、足两条经线分别查所属脏腑。此处按经名归组，若问表里还要另查配对。']
  case 3:return [qi.find(q=>q.startsWith(name)),'这是运气中的六气名称。要问某一步的主气与客气，还需回到时序查年与节气。']
  case 4:return [gua+' · '+rank,'六子按经名看排行，下方消息卦按地支查。试着切换时辰，看看哪一个随之改变。']
  case 5:return [name+'病',question+' 病类名提出一组待辨的问题，不能单凭名称补齐表现。']
 }
}

function row(id,label,items,selected,cols){
 return '<div class="olRow ol'+cols+'" role="group" aria-label="'+label+'">'+items.map((item,i)=>
  '<button type="button" id="ol'+id+i+'" aria-pressed="'+(selected===i)+'">'+item+'</button>'
 ).join('')+'</div>'
}
function reading(s,d){
 const [term,detail]=d.clues[s.clue]
 return `<h3>${d.question}</h3>
   <p>${d.summary}</p>
   ${row('Clue','逐项看线索',d.clues.map(([word])=>word),s.clue,3)}
   <div class="olNote" aria-live="polite"><b>${term}</b><p id="olDetail">${detail}</p></div>`
}
function meanings(s,masked,context){
 const [value,note]=meaning(s.name,s.lens,masked,context)
 return `<h3>同一个“${s.name}”，这次问哪一层？</h3>
   ${row('Lens','选择含义',lenses,s.lens,6)}
   <div class="olNote" aria-live="polite">
    <div class="olPath">${lenses[s.lens]} <span aria-hidden="true">→</span> <span id="olValue">${value}</span></div>
    <p>${note}</p>
   </div>
   <button type="button" id="olFamily">看六子六经 <small>保留原时间 ↗</small></button>`
}
function breakdown(s,d){
 const [question,correct,reason]=d.quiz
 const mark=s.choice==null?'尚未作答':s.choice===correct?'答对了':'再辨一层'
 return `<div class="olLayers">
   <p><b>提纲所述</b>${d.summary}</p>
   <p><b>归类改写</b>${d.regroup}</p>
   <p><b>解释推演</b>${d.inference}</p>
   <button type="button" id="olExtra" aria-expanded="${s.extra}">${s.extra?'− 收起补充':'＋ 展开补充'}</button>
   ${s.extra?'<p id="olAdded"><b>另段补充</b>'+d.extra+'</p>':''}
  </div>
  <h3><small>辨一辨</small> ${question}</h3>
  ${row('Answer','这一句属于哪一层？',answers,s.choice,3)}
  <div class="olFeedback" role="status"><span id="olMark">${mark}</span>
    <p id="olReason">${s.choice==null?'这句话属于哪一层？可以重新作答。':reason}</p></div>`
}

export function lessonKey(s){
 return s.kind||(s.topic!=null?'ev':'ol')
}

// Each lesson offers the other readings. Special links can instead locate
// a passage or start a drill. Check both the caller and what it can show.
export const links={
 spBlind:'cx',spTrace:'ol',
 tfTrace:'ph',tfEssay:'cx',tfBlind:'cx',tfLocate:'tf',
 mkTrace0:'ol',mkTrace1:'ol',mkTrace2:'ol'
}
for(const [,from] of sixLessons){
 if(recheckLesson(from)){
   links[from+'Blind']='cx'
   links[from+'Locate']=from
 }
 for(const [suffix,to] of sixLessons)if(from!==to)links[from+suffix]=to
}
export function linkFor(s,id){
 const from=lessonKey(s)
 if(typeof id!=='string'||!id.startsWith(from)||s.masked)return
 if(id==='cxTrace')return traceQuestion(s)?.key
 if(!Object.hasOwn(links,id))return
 const to=links[id]
 if(recheckLesson(from)){
   const lookup=id===from+'Locate'
   if(s.mode===3)return lookup&&s.shown?from:undefined
   return lookup?undefined:to
 }
 if(from==='tf')return timingLink(s,id)?to:undefined
 if(id==='spTrace')return spatialTrace(s)?'ol':undefined
 if(ownLinks(to)){
   if(from==='ph'&&!readsHours(s))return
   if(from==='cx'&&s.mode===3&&!traceQuestion(s))return
 }else if(from==='cx'&&s.mode===3)return
 return to
}
export function targetPassage(s,key,id){
 if(id==='cxTrace')return !!traceQuestion(s)
 // The material can differ from the trial row. In either direction
 // an explicit lesson link opens that row. Only Back restores a visit.
 if(ownLinks(s.kind)||ownLinks(key))return !!key&&linkFor(s,id)===key
 if(id==='phContext')return true
 if(s.kind==='mk')return !!outlineTrace(s,id)
 return s.kind==='ph'&&s.clue!=null&&(key==='ol'||key==='ev'&&(s.clue===0||s.clue===2))
}
// Trial names can come from a revealed exercise. Until reveal the question
// cannot be used as a row selector, even through a stale button.
function toLevels(entry,id){
 if(linkFor(entry,id??lessonKey(entry)+'Levels')!=='lv')return entry
 const q=traceQuestion(entry)
 if(q)return startLevels({name:q.name,branch:entry.column})
 const s=startLevels(entry)
 if(entry.tab===1&&entry.lens===5)return {...s,word:0}
 if(entry.tab===2&&entry.extra||entry.kind==='hs'&&entry.mode===2&&!entry.ask&&entry.bridge&&entry.parts[0]&&entry.parts[1])
   return {...s,extra:true}
 return s
}

function fromLevels(key,s,context){
 const {name,branch,mode,word,extra}=s
 if(key==='ol'){
   const row=startOutline(context.find(branch),name)
   if(!mode&&!word)return {...row,tab:1,lens:5}
   if(!mode&&extra)return {...row,tab:2,extra:true}
   const clue={太阴:2,少阴:2,厥阴:3,少阳:0,太阳:2,阳明:2}[name]
   return {...row,clue}
 }
 if(key==='ev'){
   if(mode===2||!mode&&extra&&name==='太阴')return changeEvidence(startEvidence(s,1),'evSource1')
   if(!mode&&name==='太阴')return {...startEvidence(s),field:2}
   return startEvidence(s)
 }
 if(key==='gt')return startGates(s)
 if(key==='ph')return startPhases(s)
 if(key==='mk')return startKeys(s,mode,levelsScope(s))
 if(key==='cx'){
   if(mode===2)return startContext(s,0)
   if(mode===1||name==='阳明')return {...startContext(s,1),route:Number(!mode&&!extra)}
   return startContext(s,2,{part:chapters.findIndex(ch=>ch.name===name)})
 }
 if(key==='sp')return startSpatial(s,!mode&&name==='少阳'&&!extra?1:2)
 if(key==='tf')return startTiming(s)
 // Each single-name lesson owns its row. Only follow a named excerpt
 // when the selected material actually belongs to that lesson.
 const target=readings[key].start(s)
 if(mode||!word||target.name!==name)return target
 if(key==='sy')return extra?{...target,mode:2}:{...target,point:0}
 if(key==='ym')return {...target,mode:2}
 if(extra){
   if(key==='wm')return {...target,mode:1}
   if(key==='jt')return {...target,mode:2,sample:1}
   if(key==='hs')return {...target,mode:2}
 }
 return target
}

export function enterLesson(key,entry,context,mode,id,scope){
 if(key==='lv'&&entry.kind!=='lv')return toLevels(entry,id)
 if(recheckLesson(entry.kind)){
   if(!key||linkFor(entry,id)!==key)return entry
   if(id===entry.kind+'Locate')return readings[entry.kind].lookup(entry)
   if(id===entry.kind+'Blind')return startContext(entry,3)
   if(entry.kind==='lv')return fromLevels(key,entry,context)
   if(entry.kind==='hs'){
     // The organ, trigram and weather boards ask about three different
     // senses of 太阳. A visit to 六子 still shows its family rank.
     if(key==='ol')return {...startOutline(context.find(entry.branch),entry.name),tab:1,lens:[2,4,3][entry.mode]}
     if(key==='ev')return {...startEvidence(entry,1),field:4}
     if(key==='ph')return startPhases(entry,1)
     if(key==='mk')return changeKeys(startKeys(entry,2),'mkCase1')
     if(key==='sp')return {...startSpatial(entry,0),route:Number(entry.mode===0&&entry.organ===1)}
     if(key==='cx'){
       if(entry.mode===0)return startContext(entry,1)
       if(entry.mode===1)return {...startContext(entry),season:1,pulse:1}
       // The cloud comparison continues in the essay for this row below.
     }
   }
   if(entry.kind==='ym'){
     // Keep the trial row on 阳明, even when the comparison is about
     // another passage (e.g. 咽干). Use the current board to pick a lens.
     if(key==='ol')return {...startOutline(context.find(entry.branch),entry.name),clue:entry.mode===2?1:2}
     if(key==='ev')return {...startEvidence(entry,1),field:4}
     if(key==='ph')return startPhases(entry,1)
     if(key==='mk')return changeKeys(startKeys(entry,2),'mkCase3')
     if(key==='sp')return {...startSpatial(entry,1),spot:1}
     if(key==='cx'){
       if(entry.mode===0)return {...startContext(entry),season:2,pulse:2}
       if(entry.mode===2)return {...startContext(entry,1),route:1,sense:1}
       // The hexagram board links to the autumn analogy in the essay below.
     }
   }
   if(entry.kind==='sy'){
     const spot=entry.mode===0&&entry.point<3?entry.point:2
     if(key==='ol')return {...startOutline(context.find(entry.branch),entry.name),clue:spot}
     if(key==='sp')return {...startSpatial(entry,1),spot,mask:entry.mode===0&&entry.table===0&&entry.point<3&&entry.cover}
     if(key==='ev')return {...startEvidence(entry,0),field:1}
     if(key==='mk')return startKeys(entry,2)
     if(key==='ph')return startPhases(entry,1)
   }
   const transition=entry.kind==='jt'
   if(key==='ol')return {...startOutline(context.find(entry.branch),entry.name),clue:transition?4:2}
   if(key==='ev'){
     if(entry.kind==='wm')return changeEvidence(startEvidence(entry,1),'evSource1')
     return {...startEvidence(entry,0),field:transition?3:2}
   }
   if(entry.kind==='ty'&&key==='ph')return startPhases(entry,1)
   // The destination asks about the two openings before revealing the turn.
   if(transition&&key==='gt')return changeGates(startGates(entry),'gtMode1')
   if(transition&&key==='ph')return changePhases(startPhases(entry),'phRange1')
   if(key==='mk')return startKeys(entry,0,transition?2:1)
   if(key==='cx')return startContext(entry,2,{part:chapters.findIndex(ch=>ch.name===entry.name)})
   if(key==='sp')return startSpatial(entry,2)
 }
 if(entry.kind==='tf'){
   if(!key||linkFor(entry,id)!==key)return entry
   if(id==='tfLocate')return locateTiming(entry)
   if(id==='tfTrace')return startPhases(entry,1)
   if(id==='tfBlind')return startContext(entry,3)
   if(id==='tfEssay'){
     const {part,lens}=timingEssay(entry)
     return changeContext(startContext(entry,2,{part}),'cxLens'+lens)
   }
 }
 if(id==='spTrace'){
   const trace=spatialTrace(entry)
   if(!trace||key!=='ol')return entry
   return {...startOutline(context.find(entry.branch),trace.name),clue:trace.clue}
 }
 if(recheckLesson(key)){
   if(id&&linkFor(entry,id)!==key)return entry
   const source=traceQuestion(entry)?{branch:entry.column}:entry
   return readings[key].start(source,scope,context)
 }
 if(key==='sp'||key==='tf'){
   if(id&&linkFor(entry,id)!==key)return entry
   const start=key==='sp'?startSpatial:startTiming
   if(entry.kind==='cx'&&entry.mode===3){
     const q=traceQuestion(entry)
     return q?start(startOutline(context.find(entry.column),q.name)):entry
   }
   return start(entry)
 }
 if(key==='cx')return startContext(entry,mode??(entry.kind==='ph'||id==='spBlind'?3:0),scope)
 if(id==='cxTrace'){
   const q=traceQuestion(entry)
   if(!q||q.key!==key)return entry
   const row=startOutline(context.find(entry.column),q.name)
   if(key==='ol')return {...row,clue:q.clue}
   if(key==='ev'){
     const practice=startEvidence(row,q.topic)
     return q.topic===1?changeEvidence(practice,'evSource1'):practice
   }
   return enterLesson(key,row,context,q.mode)
 }
 if(key==='mk')return startKeys(entry,mode??(entry.topic!=null||entry.tab===2?1:0),scope)
 if(key==='ph')return startPhases(entry,mode)
 if(key==='gt')return startGates(entry)
 // A question belongs to a particular passage. Only a revealed question
 // selects that passage. A plain row selection uses the normal defaults.
 const clue=targetPassage(entry,key)?entry.clue:null
 if(key==='ev')return clue===0?changeEvidence(startEvidence(entry,1),'evSource1'):startEvidence(entry)
 const trace=outlineTrace(entry,id)
 if(trace)return {...startOutline(context.find(entry.branch),trace[0]),clue:trace[1]}
 const s=startOutline(context.find(entry.branch),entry.name)
 if(clue===0)return {...s,tab:2,extra:true}
 if(clue===2)return {...s,clue:3}
 return s
}
export function firstControl(s){
 return s.kind?s.kind+'Mode'+s.mode:s.topic==null?'olName'+terms.indexOf(s.name):'evTopic'+s.topic
}

// Read the actual destination and wall clock. A preview may differ from both.
const arrivalClock=key=>`钟表 <span id="${key}Clock" class="sixClock"></span>`
function panelArrival($,key){
 const grid=!$('sixBoard').hidden
 const title=$(grid?'sixTitle':'olTitle')
 title.querySelector('span').id=key+'Host'
 const when=grid?$('sixWhen'):$('sixPanel').querySelector('.olWhen')||title
 when.insertAdjacentHTML('beforeend',`<small id="sixArrival">${arrivalClock(key)}</small>`)
 $(key+'Clock').textContent=$('hour').value
}
export function lessonArrival($,key,measure=false){
 if(!key)return
 if($('sixPanel').open)return panelArrival($,key)
 const menu=$('yiLessons').hidden?$('tabs'):$('yiLessons')
 const current=measure?$('studyOptions').querySelector('[data-study="tab"][aria-pressed=true]')||$('studyHeading'):
   menu.querySelector('[aria-pressed=true]')
 if(!current)return
 const label={ph:'时相辨析',gt:'开合枢'}[key]||sixLessons.find(([,k])=>k===key)?.[2]
 $('trail').insertAdjacentHTML('beforebegin',
   `<div id="sixArrival" role="status">${label} → <span id="${key}Host"></span>　${arrivalClock(key)}</div>`)
 $(key+'Host').textContent=current.textContent
 $(key+'Clock').textContent=$('hour').value
}

export function lessonFeedback($,s,id,parent){
 const origin=links[id]||parent
 if(recheckLesson(s.kind)){
   // On a hop between the two-pass lessons the caller owns the arrival
   // receipt. On a local edit or return label the current reading instead.
   if(s.mode!==3)panelArrival($,!id&&recheckLesson(parent)?parent:s.kind)
   return readings[s.kind].feedback($,s,id)
 }
 if(recheckLesson(origin)&&(!id||links[id]===origin))lessonArrival($,origin)
 if(s.kind==='tf')return timingFeedback($,s,id)
 if(origin==='tf'&&(!id||links[id]==='tf'))lessonArrival($,origin)
 if(s.kind==='sp')return spatialFeedback($,s,id)
 if(s.kind==='cx'){
   if(origin==='sp'&&s.mode!==3)lessonArrival($,origin)
   return contextFeedback($,s,id)
 }
 if(s.kind==='mk'){
   if(origin==='cx'||origin==='sp')lessonArrival($,origin)
   return keysFeedback($,s,id)
 }
 if(s.kind==='ph'){
   if(['mk','cx','sp'].includes(origin)&&readsHours(s))lessonArrival($,origin)
   return phaseFeedback($,s,id)
 }
 if(!s.masked&&['mk','ph','gt','cx','sp'].includes(origin))lessonArrival($,origin)
 if(s.kind==='gt')return gateFeedback($,s,id)
 $('sixAnnounce').textContent=s.topic==null?'':id?.startsWith('evAnswer')?
  $('evMark').textContent+'。'+$('evReason').textContent:
  id==='evNext'?$('evClaim').textContent:
  '主读'+s.name+'，'+$('evSupport').textContent+'。参照'+s.peer+'，'+$('evPeerSupport').textContent+'。'
 if(id)$(id)?.focus({preventScroll:true})
}

export function outlineHtml(s,context,masked,fromGrid,nested=false,animate=false){
 const key=lessonKey(s),gates=key==='gt',compare=key==='ev'
 if(gates&&s.masked)return maskedGates(s)
 const {find}=context
 const d=outlines[s.name],c=find(s.branch)
 const slots=[...sixSlots[s.name]].map(find)
 // A named parent can give away the answer before a blind round is revealed.
 const practice=key==='cx'&&s.mode===3||key==='tf'&&s.mode===1||recheckLesson(key)&&s.mode===3
 const back=recheckLesson(nested)?(practice?'返回上一课':key===nested?'返回撤证题':readings[nested].back):
   nested?({gt:'返回开合枢',ev:'返回练习',ol:'返回提纲',ph:'返回辨析',mk:'返回病机课',cx:'返回对读课',sp:'返回三维辨读',tf:key==='tf'?'返回换例':'返回时相与方义'}[nested]||(compare?'返回提纲':'返回练习')):
   fromGrid?(key==='ol'?'返回对读':'返回时相'):'返回原处'
 const more=ownLinks(key)?'':`<button type="button" class="phOpen cxEntry" id="${key}Spatial">六经三维辨读 · 太阳头项与少阳口咽目 →</button>
    <button type="button" class="phOpen cxEntry" id="${key}Timing">六经时相与方义 · 分清所列、推演与比方 →</button>
    <button type="button" class="phOpen cxEntry" id="${key}Sleep">少阴寤寐辨读 · 想睡与睡着 →</button>
    <button type="button" class="phOpen cxEntry" id="${key}Transition">厥阴交接与厥热辨读 · 分清同见、先后与消长 →</button>
    <button type="button" class="phOpen cxEntry" id="${key}Bearing">太阴承载与四时辨读 · 分清藏纳、运化与季末 →</button>
    <button type="button" class="phOpen cxEntry" id="${key}Shaoyang">少阳窍位与脉文辨读 · 换表计数，分段看脉 →</button>
    <button type="button" class="phOpen cxEntry" id="${key}Yangming">阳明燥湿与通降凉辨读 · 对读需讼，分看胃肠 →</button>
    <button type="button" class="phOpen cxEntry" id="${key}Taiyang">太阳寒水与气化辨读 · 分栏读两腑，借云雨辨升降 →</button>
    <button type="button" class="phOpen cxEntry" id="${key}Levels">六经病与证层次辨读 · 分清总称、分证和单项表现 →</button>`
 const preview=`${more}${row('Hour','试读本经三支及消息卦',slots.map(col=>col.hour.label+' · '+col.gua),slots.indexOf(c),3)}
    <div class="olRow ol3 olActions">
     <button type="button" id="olGrid">看时相对读</button>
     <button type="button" id="olTime">带到天人时序</button>
     <button type="button" id="olYi">带到医易同观</button>
    </div>`
 if(recheckLesson(key))return readings[key].html(s,c,back,preview,context)
 if(key==='tf')return timingHtml(s,c,back,preview)
 if(key==='sp')return spatialHtml(s,c,back,preview,masked)
 if(key==='cx')return contextHtml(s,c,back,preview)
 if(key==='mk')return keysHtml(s,c,back,preview)
 if(key==='ph')return phasesHtml(s,context,masked,back,preview)
 const title=gates?'<span>三阴三阳开合枢</span>':compare?'<span>同症异机对读</span>':'<span>六经提纲</span> <span aria-hidden="true">/</span> <span id="olName">'+s.name+'</span>'
 const head=`<div class="olHead${gates?' gtHead':''}">
    <h2 id="olTitle">${title}</h2>
    <span class="olWhen"><span id="${key}Branch">${s.branch}</span>时 · <span id="${key}Gua">${c.gua}</span>卦</span>
    ${gates?'<button type="button" id="gtMask">遮名辨字</button>':''}
    <button type="button" id="${key}Back">${back}</button>
   </div>`
 const body=gates?gatesHtml(s,context,masked,animate):compare?evidenceHtml(s):`${row('Name','选择六经',terms,terms.indexOf(s.name),6)}
   ${row('Tab','选择读法',tabs,s.tab,3)}
   <div class="olBody">${s.tab===0?reading(s,d):s.tab===1?meanings(s,masked,context):breakdown(s,d)}</div>
   <div class="olMore"><button type="button" id="olEvidence">同症异机对读 <small>三段饮食 · 六经辨渴 →</small></button>
    <button type="button" id="olGates">三阴三阳开合枢 →</button></div>`
 return `${head}${body}
   <div class="olPreview">
    <div class="olPhaseEntry">
     <p id="olTogether"><b>${s.branch}时</b> 同列 · ${c.names.join('、')}</p>
     <button class="phOpen" type="button" id="${key}Keys">病机关键条件 →</button>
     <button class="phOpen" type="button" id="${key}Phases">六经时相辨析 →</button>
    </div>
    <button class="phOpen cxEntry" type="button" id="${key}Context">四时脉与方论异读 · 三路阳明与跨图盲练 →</button>
    ${compare?'<div class="evLinks"><button type="button" id="evOutline">查本经提纲</button><button type="button" id="evGates">三阴三阳开合枢</button><button type="button" id="olFamily">看六子六经</button></div>':''}
    ${preview}
   </div>
   <p id="olNotice">课堂转述，仅供文献辨读。${gates?'交接表示传统解释中的配合，不表示经线走向、传病顺序或诊断。时辰不驱动开合。':compare?'上方解释为传统读法，不据此诊断。':''}试选不改时间。带到时序或日图时，同支保留分钟，换支取当日时辰中心并结束旧对照。</p>`
}
