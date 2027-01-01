// Prompt: prompts/six-yangming.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'
import {fresh,practise,quiz} from './timeAtlasSixRecheck.js'

export const modes=['两处说燥','需讼取象','胃家实','撤去再答']
export const scenes=[
 {clue:'秋令收降，蒸动渐少。',why:'讲者从整体收敛说凉，借金的收降解释燥金。'},
 {clue:'湿布近火，布面渐干。',why:'只看近火的一处。讲者把阳明失于收降时的燥热称作标燥。'}
]
export const exercises=[
 {task:'这里从本性讲燥。',items:['这里说到燥。','说的是秋令整体收降。'],remove:1,correct:[0,2],
  why:'只剩一个燥字，读不出所指的范围。',lookup:{ask:0}},
 {task:'两例中的燥都指整体的凉。',items:['近火一例只谈局部燥热。','另有一例讲秋令。'],remove:1,correct:[1,1],
  why:'局部燥热这一例仍在，足以反驳。',lookup:{ask:1}},
 {task:'眼前的六画是需。',items:['上卦是坎。','下卦是乾。'],remove:0,correct:[0,2],
  why:'只有下卦，不能定出六画。',lookup:{mode:1}},
 {task:'讲者在此借讼说湿。',items:['这里明确以讼比燥，与湿相对。','讼的上卦为乾。'],remove:0,correct:[1,2],
  why:'撤前有反证，撤后只知上卦。',lookup:{mode:1,flip:true}},
 {task:'后图中胃和肠都实。',items:['后图的胃栏记实。','后图的肠栏记实。'],remove:1,correct:[0,2],
  why:'胃栏不能代填肠栏。',lookup:{mode:2,same:true}},
 {task:'可以确定后图的肠为实。',items:['一项讲六腑传行。','另一项讲阳明的凉。'],remove:1,correct:[2,2],
  why:'这两项讲解都没有记录后图的肠。',lookup:{mode:2,gut:false}}
]

const hours=[...sixSlots.阳明]
export function startYangming({branch},shape){
 return {kind:'ym',name:'阳明',branch:hours.includes(branch)?branch:hours[0],
   mode:shape==='需'||shape==='讼'?1:0,ask:0,clues:[true,true],
   flip:shape==='讼',top:true,symbol:true,
   same:false,gut:true,theory:true,parts:[true,true,true],answer:null,...fresh()}
}

const images=['水在上，天在下，借此说湿。','天在上，水在下，借此说燥。']
// A missing trigram and a withheld analogy have different consequences.
// Use the atlas's lower-first encoding for both drawing and transport.
export function waterFigure(s,context){
 const low=s.flip?'坎':'乾',high=s.flip?'乾':'坎'
 const seq=context.hex(low,high)
 if(!s.top)return {low,seq:seq.slice(0,3)}
 return {...context.describe(seq),idea:s.symbol?images[Number(s.flip)]:null}
}
export function yangmingDestination(s,id,context){
 if(s.kind==='ym'&&s.mode===1&&id==='ymLab'&&s.top)return {section:5,seq:waterFigure(s,context).seq}
}

// The second bowel cell is the only difference between the two examples.
// An absent cell is neither empty nor full. The lesson cannot fill it in.
export const terms=['通','降','凉']
const gloss=['六腑传行','向下而行','收敛之凉']
export function stomachReading(s){
 const words=gloss.map((word,i)=>s.theory&&s.parts[i]?word:null)
 const edges=['通降相成','降凉相伴'].map((text,i)=>words[i]&&words[i+1]?text:null)
 const bowel=s.gut?(s.same?'实':'虚'):null
 const join=bowel&&words.every(Boolean)?
   s.same?'讲者用通、降、凉三者有失来解释胃肠同实。':'借虚实相替看传行。':null
 return {frames:[['虚','实'],['实',bowel]],words,edges,join}
}

export function yangmingQuiz(s){
 if(s.mode===0){
   const answer=s.clues[s.ask]?s.ask:2
   return quiz('甲乙'[s.ask]+'例的燥怎样读？',['从本讲凉','从标讲热','依据不足'],
     [...scenes.map(item=>item.why),'只有燥字，读不出这一例的范围。'],answer)
 }
 if(s.mode===1)return quiz('画面给出了哪种燥湿取象？',['湿','燥','依据不足'],
   [...images,s.top?'卦画仍在，讲者取象已收起。':'下卦不能单独定出六画。'],
   s.top&&s.symbol?Number(s.flip):2)
 if(s.mode===2)return quiz('这两幅图支持哪种读法？',['虚实相替','后图同实','依据不足'],
   ['胃与肠在两幅图里交换了虚实。','后图的胃和肠都标实，读到了家的范围。','缺了后图的肠栏，不能拿讲解来补。'],
   s.gut?Number(s.same):2)
}

export function changeYangming(s,id){
 if(typeof id!=='string')return s
 const update=patch=>({...s,...patch,answer:null})
 const mode=/^ymMode([0-3])$/.exec(id)
 if(mode)return +mode[1]===s.mode?s:update({mode:+mode[1],...fresh()})
 if(s.mode===3)return practise(s,id,exercises)
 if(s.mode===1){
   if(id==='ymTop')return update({top:!s.top})
   if(id==='ymSymbol'&&s.top)return update({symbol:!s.symbol})
   if(id==='ymFlip'&&s.top)return update({flip:!s.flip})
 }
 if(s.mode===2){
   if(id==='ymGut')return update({gut:!s.gut})
   if(id==='ymSwap'&&s.gut)return update({same:!s.same})
   if(id==='ymTheory')return update({theory:!s.theory})
 }
 const match=/^(ymAsk|ymClue|ymAnswer|ymPart|olHour)([0-2])$/.exec(id)
 if(!match)return s
 const i=+match[2]
 const toggle=field=>update({[field]:s[field].map((v,j)=>j===i?!v:v)})
 switch(match[1]){
  case 'ymAsk':return s.mode===0&&i<2&&s.ask!==i?update({ask:i}):s
  case 'ymClue':return s.mode===0&&i<2?toggle('clues'):s
  case 'ymPart':return s.mode===2&&s.theory?toggle('parts'):s
  case 'ymAnswer':return s.answer===i?s:{...s,answer:i}
  case 'olHour':return s.branch===hours[i]?s:{...s,branch:hours[i]}
 }
}

export function yangmingLookup(s){
 if(s.mode!==3||!s.shown)return s
 return {...startYangming(s),...exercises[s.at].lookup}
}
