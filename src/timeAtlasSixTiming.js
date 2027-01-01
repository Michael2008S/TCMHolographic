// Prompt: prompts/six-timing.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'
import {names,phaseTracks} from './timeAtlasSixPhases.js'
import {chapters} from './timeAtlasSixContextData.js'

export const sources=['欲解所列','相对推演','借时说方','本篇后文','另篇引申']
export const categories=[...sources,'依据不足']
const examples={
 太阴:{formula:'四逆辈',image:'借收藏说温里',note:'“辈”说的是一类方。',lens:'方类'},
 少阴:{formula:'四逆汤一类',image:'借复卦说初回',note:'这里借复卦，换试读支也不改这个比方。',lens:'复卦'},
 厥阴:{formula:'乌梅丸',image:'借冬春之交说寒温',note:'把寒与温放在一起读。',lens:'寒温'},
 少阳:{formula:'小柴胡汤',image:'借春气说舒展',note:'春气的舒展用来比喻枢的活动。',lens:'时相'},
 太阳:{formula:'麻黄汤',image:'借盛夏说开',note:'拿日中与盛夏相比，着眼于向外舒展。',lens:'借时'},
 阳明:{formula:'白虎汤',image:'借秋凉说降',note:'取秋令的凉意，读方论里的通降。',lens:'秋令'}
}

// Keep these six examples independent of the trial row and of the host clock.
export const tasks=[
 {text:'用巳午未的盛夏气象来讲麻黄汤的开。',correct:2,why:'盛夏在这里是解释方义的比方。',name:'太阳',ask:1},
 {text:'太阳一行从巳起到未止。',correct:0,why:'这里只记起止，未加解释。',name:'太阳',ask:0},
 {text:'从太阴的亥子丑移过半圈，得到巳午未。',correct:1,why:'这次的巳午未是从另一组地支推来的。',name:'太阴',ask:0},
 {text:'只因能移半圈，就给少阴补上一组欲剧时段。',correct:5,why:'图上可以移位，选读材料却没有列出这一项。',name:'少阴',ask:0},
 {text:'另一份讲解在六段转述后又加了当治时。',correct:4,why:'要在另一篇的引号外找。',name:'少阳',ask:2},
 {text:'讲过少阳方义，接下来又问服药时机。',correct:3,why:'这里接着同篇往下读。',name:'少阳',ask:2}
]
const unanswered={first:null,guess:null,shown:false}
const fresh=()=>({...unanswered,at:0,round:[]})
export function startTiming({name,branch}){
 return {kind:'tf',name,branch,mode:0,visible:sources.map(()=>true),ask:0,answer:null,...fresh()}
}

// The same three documented comparisons as in the phase lesson. An open
// but empty field is different from one the reader has deliberately hidden.
export function timingReading({name,visible}){
 const [direct,relative,analogy,later,quote]=visible
 const {slot,opposite}=phaseTracks({name,direct,relative})
 return {slot,opposite,other:relative?opposite||'本课未列':null,example:analogy?examples[name]:null,
   later:later?'另谈服药时机':null,quote:quote?'引号外的当治时':null,canTrace:!!(slot&&opposite)}
}

export function timingQuiz(s){
 const {slot,other,example,later,quote,canTrace}=timingReading(s)
 if(s.ask===2){
   const correct=later?(quote?2:0):(quote?1:3)
   const why=['只见本篇后文。','只见另篇引申。','同篇后文和另篇引申分属两处。','两份用时材料都收起了。']
   return {question:'眼下能读到哪几处用时讨论？',answers:['只见后文','只见另篇','两处都在','两处都遮'],correct,why:why[correct]}
 }
 const asksExample=s.ask===1
 const question=asksExample?'能把所列与方义并读吗？':'能把所列与推演并读吗？'
 const answers=['可以对读','材料已遮']
 if(!asksExample)answers.push('本课未列')
 if(!slot||!(asksExample?example:other))return {question,answers,correct:1,why:'对读要用的两栏还没全展开。'}
 if(!asksExample&&!canTrace)return {question,answers,correct:2,why:'相对栏已经展开，这行没有列出推演。'}
 return {question,answers,correct:0,why:asksExample?'时段与比方都有材料，各有出处。':'所列和推演都能查到。'}
}

function practice(s,id){
 if(!s.shown){
   if(id==='tfReveal'&&s.guess!=null){
     const {first,guess}=s
     return {...s,shown:true,round:[...s.round,{first,guess}]}
   }
   const guess=/^tfGuess([0-5])$/.exec(id)
   if(guess&&s.guess!==+guess[1])return {...s,first:s.first??+guess[1],guess:+guess[1]}
 }else if(s.at===tasks.length-1){
   if(id==='tfAgain')return {...s,...fresh()}
 }else if(id==='tfNext')return {...s,...unanswered,at:s.at+1}
 return s
}

function changeRow(s,name){
 const slot=sixSlots[name]
 return {...s,name,branch:slot.includes(s.branch)?s.branch:slot[0],answer:null}
}
export function changeTiming(s,id){
 if(typeof id!=='string')return s
 if(id==='tfMode0'||id==='tfMode1'){
   const mode=Number(id==='tfMode1')
   return mode===s.mode?s:{...s,...fresh(),mode}
 }
 if(s.mode)return practice(s,id)
 if(id==='tfAll'||id==='tfOnly'){
   const visible=sources.map((_,i)=>i===0||id==='tfAll')
   return visible.some((v,i)=>v!==s.visible[i])?{...s,visible,answer:null}:s
 }
 const match=/^(tfName|tfSource|tfAsk|tfAnswer|olHour)([0-5])$/.exec(id)
 if(!match)return s
 const i=+match[2]
 switch(match[1]){
  case 'tfName':return names[i]===s.name?s:changeRow(s,names[i])
  case 'tfSource':return sources[i]?{...s,visible:s.visible.map((v,j)=>j===i?!v:v),answer:null}:s
  case 'tfAsk':return i<3&&s.ask!==i?{...s,ask:i,answer:null}:s
  case 'tfAnswer':return timingQuiz(s).answers[i]&&s.answer!==i?{...s,answer:i}:s
  case 'olHour':return s.visible[0]&&i<3&&sixSlots[s.name][i]!==s.branch?{...s,branch:sixSlots[s.name][i]}:s
 }
}

// Only a revealed task can start a second, narrowly scoped visit. Its
// evidence switches never modify the original board or the round.
export function locateTiming(s){
 if(!s.mode||!s.shown)return s
 const {name,correct,ask}=tasks[s.at]
 const layer=correct===5?1:correct
 return {...changeRow(startTiming(s),name),ask,visible:sources.map((_,i)=>i===0||i===layer)}
}
export function timingEssay(s){
 const part=chapters.findIndex(c=>c.name===s.name)
 const lens=chapters[part].readings.findIndex(r=>r.label===examples[s.name].lens)
 return {part,lens}
}
// V5.59 indexes its six tabs in chapter order, not in branch order.
export function timingQuote(s,id){
 if(id!=='tfQuoteLink'||!timingLink(s,id))return
 const termNo=chapters.findIndex(c=>c.name===s.name)
 if(termNo>=0)return [59,{tab:3,termNo,outside:1}]
}
export function timingLink(s,id){
 if(s.mode)return id==='tfLocate'&&s.shown
 if(!s.visible[0]||id==='tfLocate')return false
 const r=timingReading(s)
 if(id==='tfTrace')return r.canTrace
 if(id==='tfEssay')return !!r.example
 if(id==='tfQuoteLink')return !!r.quote
 return true
}
