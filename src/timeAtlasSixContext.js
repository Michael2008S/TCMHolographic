// Prompt: prompts/six-context.prompt.md

import {sixSlots,windowColumns} from './timeAtlasSixWindowsData.js'
import {chapters,degrees,practice,routes,seasons,senses} from './timeAtlasSixContextData.js'

export const names=Object.keys(sixSlots)
export const modes=['四时脉','三路阳明','方论异读','跨图盲练']
const choice=(items,i)=>Number.isInteger(i)&&i>=0&&i<items.length
const unanswered={first:null,guess:null,hint:false,shown:false}
const freshRound=column=>({column,at:0,round:[],...unanswered})

export function startContext({name,branch},mode=0,essay){
 const chapter=choice(chapters,essay?.part)?essay.part:0
 const lens=chapter===1&&essay?.other===1?1:0
 return {kind:'cx',name,branch,mode:choice(modes,mode)?mode:0,
   season:0,pulse:0,degree:0,moon:false,route:0,source:true,sense:0,
   chapter,lens,argument:true,answer:null,...freshRound(branch)}
}

export function compareSeason({season,pulse,degree}){
 const ref=seasons[season]
 const fit=!ref?null:season!==pulse?'与本季参照不同':!degree?'同名，程度待查':
   degree===1?'本例与时令相应':'同名，仍须辨偏离'
 return {word:seasons[pulse].word,level:degrees[degree],ref,fit}
}
export function readRoute(s){
 if(!s.source)return {name:'阳明'}
 const entry=routes[s.route]
 return s.route===1?{...entry,sense:senses[s.sense]}:entry
}
export function readEssay(s){
 const part=chapters[s.chapter]
 const {label,topic,base,idea,map,detail}=part.readings[s.lens]
 return {part:part.name,labels:part.readings.map(r=>r.label),label,topic,base,
   ...(s.argument?{idea,map,detail}:{})}
}

const seasonsQuiz=['只凭一个脉名能定病吗？',['可以定病','还要旁证'],1,
 '时令只是背景，程度、力度和同次的其他记录都要另查。']
const routesQuiz=['只见“阳明”二字，能辨清来路吗？',['足以定来路','还要前情'],1,
 '三路都用这个名称。没有各自的前情，不能把其中一路当作结论。']
export function contextQuiz(s){
 if(s.mode===0)return seasonsQuiz
 if(s.mode===1)return routesQuiz
 if(s.mode!==2)return
 let question='从这里能推出服药时间吗？',why='借时段或图象解释方意，并没有给出个人的服用时点。'
 if(!s.argument){
   question='只靠保留的参照，能补回收起的解释吗？'
   why='参照有自己的依据，不能代替已经收起的论证。'
 }else if(s.chapter===5&&s.lens===1){
   question='单凭寒温分组，能推出酸收有助升发吗？'
   why='从寒温到酸收已换了问题，还需说明收敛与升发怎样相接。'
 }else if(s.chapter>=3){
   question='只凭篇次，能推出这一篇的唯一用方吗？'
   why='篇次用来定位。方类、单方和讲者选用的例子各有范围。'
 }else if(s.chapter===2&&s.lens===2)question='单看这些数字，能推出服药时间吗？'
 return [question,['不能据此推出','可以直接推出'],0,why]
}

// A practice column is local to the exercise. It must never select a row
// in the preview, move the clock, or make the previous row the answer.
export function questionSet(column){
 return practice.flatMap(pass=>pass.filter(q=>sixSlots[q.name].includes(column)))
}
export function traceQuestion(s){
 if(s.kind==='cx'&&s.mode===3&&s.shown)return questionSet(s.column)[s.at]
}
function practiceAction(s,id){
 const cards=questionSet(s.column)
 if(s.shown){
   const last=s.at===cards.length-1
   if(id==='cxAgain'&&last)return {...s,...freshRound(s.column)}
   if(id==='cxNext'&&!last)return {...s,...unanswered,at:s.at+1}
 }else if(s.first!=null){
   if(id==='cxHint'&&!s.hint)return {...s,hint:true}
   if(id==='cxShow'){
     const {first,guess,hint}=s
     return {...s,shown:true,round:[...s.round,{first,guess,hint}]}
   }
 }
 return s
}

function revise(s,key,value,extra){
 return value===s[key]?s:{...s,[key]:value,answer:null,...extra}
}
export function changeContext(s,id){
 if(typeof id!=='string')return s
 if(s.mode===0&&id==='cxMoon')return revise(s,'moon',!s.moon)
 if(s.mode===1&&id==='cxSource')return revise(s,'source',!s.source)
 if(s.mode===2&&id==='cxArgument')return revise(s,'argument',!s.argument)
 const m=/^(cxMode|cxSeason|cxPulse|cxDegree|cxRoute|cxSense|cxChapter|cxLens|cxGuess|cxCol|cxAnswer|cxName|olHour)([0-9]|1[01])$/.exec(id)
 if(!m)return s.mode===3?practiceAction(s,id):s
 const key=m[1],i=+m[2]
 if(key==='cxMode'&&choice(modes,i))return revise(s,'mode',i,freshRound(s.branch))
 if(s.mode===3){
   if(key==='cxCol'&&windowColumns[i]&&s.column!==windowColumns[i].branch)
     return {...s,...freshRound(windowColumns[i].branch)}
   if(key==='cxGuess'&&!s.shown&&names[i])return {...s,first:s.first??i,guess:i}
   return s
 }
 switch(key){
  case 'cxSeason':return !s.mode&&i<=4?revise(s,'season',i):s
  case 'cxPulse':return !s.mode&&seasons[i]?revise(s,'pulse',i):s
  case 'cxDegree':return !s.mode&&degrees[i]?revise(s,'degree',i):s
  case 'cxRoute':return s.mode===1&&routes[i]?revise(s,'route',i,{sense:0}):s
  case 'cxSense':return s.mode===1&&s.source&&s.route===1&&senses[i]?revise(s,'sense',i):s
  case 'cxChapter':return s.mode===2&&chapters[i]?revise(s,'chapter',i,{lens:0,argument:true}):s
  case 'cxLens':return s.mode===2&&chapters[s.chapter].readings[i]?revise(s,'lens',i,{argument:true}):s
  case 'cxAnswer':return i<2?{...s,answer:i}:s
  case 'cxName':{
   const name=names[i],slots=sixSlots[name]
   return !slots||name===s.name?s:{...s,name,branch:slots.includes(s.branch)?s.branch:slots[0]}
  }
  case 'olHour':{
   const branch=sixSlots[s.name][i]
   return !branch||branch===s.branch?s:{...s,branch}
  }
  default:return s
 }
}

export function contextStudyLink(s,id){
 if(s.kind!=='cx')return
 if(s.mode===0&&id==='cxWords')return [38,{tab:2,dimension:[5,6,0,0][s.pulse]}]
 if(s.mode===0&&id==='cxMix')return [117,{tab:2}]
 if(s.mode===1&&id==='cxAxis')return [97,{tab:0,motion:4}]
 if(s.mode===2&&id==='cxEssays')return [71,{tab:2,part:s.chapter,other:+(s.chapter===1&&s.lens===1)}]
}
