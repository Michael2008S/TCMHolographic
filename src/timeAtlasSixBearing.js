// Prompt: prompts/six-bearing.prompt.md

import {sixSlots,windowColumns} from './timeAtlasSixWindowsData.js'
import {fresh,practise,quiz} from './timeAtlasSixRecheck.js'

export const modes=['坤的两义','四时分配','时段与条件','撤去再答']
export const exercises=[
 {task:'这项在讲者的承载一组。',items:['这一项写吃不下。','讲者把吃不下归入承载。'],remove:1,correct:[0,2],why:'留下的是材料，分组的解释已撤。',lookup:{}},
 {task:'这次下利明写为自行发生。',items:['明确否认自行发生，另记诱因。','旁边还记了腹满。'],remove:1,correct:[1,1],why:'否认自行发生的材料仍在。',lookup:{swap:3}},
 {task:'试点在所取范围内。',items:['试点在季末月倒数第十九日。','只取各季末十八日。'],remove:1,correct:[1,2],why:'没有划界方法，不能只凭试点判定。',lookup:{mode:1,rule:1}},
 {task:'能算出全年合计七十二日。',items:['一年取四段。','每段十八日，各段不重叠。'],remove:0,correct:[0,2],why:'还知道每段多长，缺少段数。',lookup:{mode:1,rule:1,day:1}},
 {task:'乙卡记录了当天实际发生的时刻。',items:['乙由甲移六位推得，没有实测。','甲列出三个时辰。'],remove:1,correct:[1,1],why:'推演的说明仍在，不能改作实测。',lookup:{mode:2,ask:1}},
 {task:'活动发生在午时。',items:['记有一次剧烈活动。','旁边另列五月和十一月。'],remove:1,correct:[2,2],why:'两份都没交代活动的钟点。',lookup:{mode:2,ask:2,pulse:true}}
]

const slot=[...sixSlots.太阴]
const terms=[
 ['腹满','grow'],
 ['呕吐','carry'],
 ['吃不下','carry','不想吃','只谈意愿，能否吃下仍未知。'],
 ['自利加重','carry','明写另有诱因的下利','另有明确诱因，不能照搬“自”字。'],
 ['腹痛时作','grow','一直腹痛','持续与间歇的时间关系不同。']
]
const original=()=>({items:terms.map(()=>true),swaps:terms.map(()=>false),image:true})

export function startBearing({branch}){
 return {kind:'ty',name:'太阴',branch:slot.includes(branch)?branch:slot[0],mode:0,
   ...original(),rule:0,month:0,day:0,ask:0,cards:[true,true,true],pulse:false,answer:null,...fresh()}
}

// Count the visible originals only. A counterexample can never vouch for a
// missing term. The projection omits the grouping when the analogy is hidden.
export function bearingWords(s){
 const groups=s.image?{carry:[],grow:[]}:null
 const rows=terms.map(([word,key,contrast,hint],i)=>{
   if(!s.items[i])return null
   if(s.swaps[i])return {text:contrast,canSwap:true,hint}
   if(groups)groups[key].push(i)
   return {text:word,canSwap:!!contrast}
 })
 return {rows,groups}
}

export const ends=[...'辰未戌丑']
export const rules=['季末整月','各十八日','长夏']
export const points=['倒数第十九日','倒数第十八日']
const days=18
const ranges=['四季各取末月','各季末十八日','春 · 夏 · 长夏 · 秋 · 冬']
export function allocation(s){
 const distance=19-s.day
 // The fifth season is a category with no start or end date on this chart.
 const inside=s.rule===2?null:s.rule===0||distance<=days
 return {inside,range:ranges[s.rule],point:points[s.day],
   total:s.rule===1?ends.length+' × '+days+' = '+ends.length*days+' 日':null}
}

// Use the existing twelve columns without pulling calendar calculations
// into the lesson bundle. The study dial numbers 子 as spoke zero.
const cycle=windowColumns.map(c=>c.branch)
const zero=cycle.indexOf('子')
export const branches=cycle.slice(zero).concat(cycle.slice(0,zero))
const across=b=>branches[(branches.indexOf(b)+branches.length/2)%branches.length]
export function bearingHours(s){
 const [listed,turn,activity]=s.cards
 const derived=listed&&turn
 return {
   values:[listed?slot.join(' · '):null,derived?slot.map(across).join(' · '):null,
     activity?'剧烈活动或烦劳':null],
   pair:derived?s.branch+' → '+across(s.branch):null,
   note:s.pulse?'另段用五月和十一月对读趋表与趋里。':null
 }
}

export function bearingQuiz(s){
 if(s.mode===0){
   const {groups}=bearingWords(s)
   const a=groups?.carry.length,b=groups?.grow.length
   return quiz('按眼前的取象，哪一路还有原项可对照？',['两路都有','仅承载','仅资生','依据不足'],
     ['两路各有材料能接上。','只有藏纳一路还接得上。','只有运化一路还接得上。','眼前没有能接上解释的原项。'],
     a?(b?0:1):(b?2:3))
 }
 if(s.mode===1){
   const {inside}=allocation(s)
   return quiz('按这种取法，试点落在所取时段内吗？',['在内','在外','资料不足'],
     [s.rule===0?'两个试点都在季末那个月。':'倒数第十八日正是起点。','倒数第十九日比范围早一天。','五时并列，没有给出长夏的起止日。'],
     inside==null?2:inside?0:1)
 }
 if(s.mode===2)return quiz('甲乙丙'[s.ask]+'卡的材料从哪里来？',['时段所列','相对推演','活动举例','依据不足'],
   ['甲列的是欲解时的三支。','从所列各支走半圈才得到乙。','这是一种情形，未写发生时刻。','缺了所查材料，别的卡和旁证不能代填。'],
   bearingHours(s).values[s.ask]?s.ask:3)
}

const toggle=(values,i)=>values.map((v,k)=>i===k?!v:v)
export function changeBearing(s,id){
 if(typeof id!=='string')return s
 const update=patch=>({...s,...patch,answer:null})
 const mode=/^tyMode([0-3])$/.exec(id)
 if(mode)return s.mode===+mode[1]?s:update({mode:+mode[1],...fresh()})
 if(s.mode===3)return practise(s,id,exercises)
 if(s.mode===0){
   if(id==='tyImage')return update({image:!s.image})
   if(id==='tyReset'&&(!s.image||s.swaps.includes(true)||s.items.includes(false)))return update(original())
 }
 if(s.mode===2&&id==='tyPulse')return update({pulse:!s.pulse})
 const match=/^(olHour|tyAnswer|tyItem|tySwap|tyRule|tyMonth|tyDay|tyAsk|tyCard)([0-4])$/.exec(id)
 if(!match)return s
 const i=+match[2]
 const select=(mode,key,values)=>s.mode===mode&&i<values.length&&s[key]!==i?update({[key]:i}):s
 switch(match[1]){
  case 'olHour':return slot[i]&&slot[i]!==s.branch?{...s,branch:slot[i]}:s
  case 'tyAnswer':return bearingQuiz(s).labels[i]&&s.answer!==i?{...s,answer:i}:s
  case 'tyItem':return s.mode===0?update({items:toggle(s.items,i)}):s
  case 'tySwap':return s.mode===0&&s.items[i]&&terms[i][2]?update({swaps:toggle(s.swaps,i)}):s
  case 'tyRule':return select(1,'rule',rules)
  case 'tyMonth':return select(1,'month',ends)
  case 'tyDay':return select(1,'day',points)
  case 'tyAsk':return select(2,'ask',s.cards)
  case 'tyCard':return s.mode===2&&i<s.cards.length?update({cards:toggle(s.cards,i)}):s
 }
}

export function bearingLookup(s){
 if(s.mode!==3||!s.shown)return s
 const {swap,...selection}=exercises[s.at].lookup
 const start=startBearing(s)
 return swap==null?{...start,...selection}:changeBearing(start,'tySwap'+swap)
}

export function bearingDestination(s,id,context){
 if(s.kind==='ty'&&s.mode===0&&id==='tyLab')return {section:5,seq:context.hex('坤','坤')}
}

export function bearingStudy(s,id){
 if(s.kind!=='ty'||s.mode!==1||id!=='tyScale')return
 // Earth in the study atlas includes a fourth, spatial, reading at index 0.
 return [32,{tab:1,earth:[2,3,1][s.rule],spoke:branches.indexOf(ends[s.month])}]
}
