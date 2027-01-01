// Prompt: prompts/six-sleep.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'
import {turns,roles} from './timeAtlasSixGates.js'

export const modes=['字与记录','两处补文','晋与明夷','撤去再答']
export const words=[['力度','脉微','指下的力量弱'],['宽窄','脉细','脉形偏窄'],['感受','但欲寐','欲，表示想睡']]
const notes=['我有些困。','过了一会儿，我睡着了。','到这时我一直没睡着。']
const passages=[
 ['想吐却没吐出','心烦','仍有睡意'],
 ['五六日时自利','口渴','若小便色白']
]
const figures=[
 {low:'坤',high:'离',scene:'日出地上，借喻寤',from:'厥阴',organ:'借心讲开放'},
 {low:'离',high:'坤',scene:'日入地中，借喻寐',from:'阳明',organ:'借肾讲收藏'}
]

// Each example keeps the source of the judgement distinct from the question.
// Removing a detail can leave the judgement intact, including a negative one.
export const picks=['支持','相反','不足']
const result='例记已交代睡着了。'
export const exercises=[
 {task:result,items:['起初觉得困。','后来睡着了。'],remove:1,correct:[0,2],why:'撤去结果，只能读到困意。',lookup:{note:1,ask:1}},
 {task:result,items:['到这时一直没睡着。','有些困。'],remove:1,correct:[1,1],why:'明确否定仍在。',lookup:{note:2,ask:1}},
 {task:'补文把烦和睡意放在一处。',items:['想吐却没吐出。','心里烦，也想睡。'],remove:0,correct:[0,0],why:'留下的一份仍同时提到两项。',lookup:{mode:1}},
 {task:'这里实测并记录了颜色。',items:['自利时又觉得渴。','若见小便色白。'],remove:1,correct:[2,2],why:'假设本来就不能算实测。',lookup:{mode:1,pair:1}},
 {task:'这次读图借了入睡的比方。',items:['坤在上，离在下。','以日入地比作寐。'],remove:1,correct:[0,2],why:'比方已撤，剩下的是位置。',lookup:{mode:2,figure:1}},
 {task:'脉词交代了力度和宽窄。',items:['脉微。','脉细。'],remove:0,correct:[0,2],why:'留下的一项只说宽窄。',lookup:{note:null}}
]

const all=()=>[true,true,true]
const unanswered={first:null,pick:null,shown:false}
const fresh=()=>({...unanswered,at:0,round:[]})
const slot=sixSlots.少阴

export function startSleep({branch},shape){
 const at=['晋','明夷'].indexOf(shape)
 return {kind:'wm',name:'少阴',branch:[...slot].includes(branch)?branch:slot[0],mode:at<0?0:2,
   words:all(),idea:false,note:0,ask:0,pair:0,parts:all(),figure:at===1?1:0,
   image:true,gate:true,heart:true,answer:null,...fresh()}
}

// Only the projection is rendered. A concealed word, inference or image
// has no parallel copy in the drawing, guidance, or live announcement.
export function sleepReading(s,context){
 if(s.mode===0)return {
   terms:words.map((word,i)=>s.words[i]?word:null),
   idea:s.words[2]&&s.idea?'想睡而难入睡，醒时也难清爽':null,
   record:notes[s.note]
 }
 if(s.mode===1)return {pieces:passages[s.pair].map((text,i)=>s.parts[i]?text:null)}
 if(s.mode!==2)return
 const f=figures[s.figure]
 // Resolve the drawing in the host, keeping the time engine out of the lesson bundle.
 const {seq,high,low,name}=context.describe(context.hex(f.low,f.high))
 const view={seq,high,low,name}
 if(s.image){
   view.scene=f.scene
   if(s.gate){
     const {from,to}=turns.find(t=>t.from===f.from)
     view.join=from+roles[from].word+' → '+to+roles[to].word
     view.pivot='少阴'+roles.少阴.word
   }
   if(s.heart)view.organ=f.organ
 }
 return view
}

const quiz=(question,labels,reasons,correct)=>({question,labels,correct,why:reasons[correct]})
export function sleepQuiz(s){
 if(s.mode===0){
   if(s.ask)return quiz('只看例记，睡着了吗？',
     ['未记结果','已经睡着','明确没睡','例记已遮'],
     ['记了困意，没记结果。','例记明确写了睡着。','例记明确说没睡着。','例记已经收起。'],s.note??3)
   const [force,width]=s.words
   return quiz('眼前的脉词写了哪些方面？',
     ['力度和宽窄','只有力度','只有宽窄','两项都遮'],
     ['两项脉词各有侧重。','只能查到力度。','只能查到宽窄。','两栏都已收起。'],force?(width?0:1):(width?2:3))
 }
 if(s.mode===1){
   const [context,detail,condition]=s.parts
   const enough=detail&&condition&&(!s.pair||context)
   return quiz('只看这处补文，能怎样并读？',
     ['烦与睡意同见','前情后接假设','尚缺依据'],
     ['烦和想睡在同一处，没说睡着与否。','前面交代自利和渴，后面另设条件。','要核对的片段没有全部展开。'],
     enough?s.pair:2)
 }
 if(s.mode===2)return quiz('图旁的取象现在讲什么？',
   ['借图讲寤','借图讲寐','只见卦形'],
   ['这一读以出地比醒来。','这一读以入地比入睡。','只看上下两卦，不能补出寤寐解释。'],s.image?s.figure:2)
}

function practise(s,id){
 if(s.shown){
   if(s.at===exercises.length-1)return id==='wmAgain'?{...s,...fresh()}:s
   return id==='wmNext'?{...s,...unanswered,at:s.at+1}:s
 }
 const match=/^wmPick([0-2])$/.exec(id)
 if(match&&+match[1]!==s.pick)return {...s,pick:+match[1]}
 if(s.pick==null)return s
 if(id==='wmRemove'&&s.first==null)return {...s,first:s.pick,pick:null}
 if(id==='wmReveal'&&s.first!=null)return {...s,shown:true,round:[...s.round,[s.first,s.pick]]}
 return s
}

const toggle=(flags,i)=>flags.map((v,n)=>i===n?!v:v)
export function changeSleep(s,id){
 if(typeof id!=='string')return s
 const update=patch=>({...s,...patch,answer:null})
 const mode=/^wmMode([0-3])$/.exec(id)
 if(mode)return s.mode===+mode[1]?s:update({mode:+mode[1],...fresh()})
 if(s.mode===3)return practise(s,id)
 const action=/^(wmAnswer|olHour|wmWord|wmAsk|wmNote|wmPair|wmPart)([0-3])$/.exec(id)
 if(action){
   const i=+action[2]
   switch(action[1]){
    case 'olHour':return slot[i]&&slot[i]!==s.branch?{...s,branch:slot[i]}:s
    case 'wmAnswer':return sleepQuiz(s).labels[i]&&s.answer!==i?{...s,answer:i}:s
    case 'wmWord':return !s.mode&&i<3?update({words:toggle(s.words,i),idea:i!==2&&s.idea}):s
    case 'wmAsk':return !s.mode&&i<2&&s.ask!==i?update({ask:i}):s
    case 'wmNote':return !s.mode&&notes[i]&&s.note!==i?update({note:i}):s
    case 'wmPair':return s.mode===1&&i<2&&s.pair!==i?update({pair:i,parts:all()}):s
    case 'wmPart':return s.mode===1&&i<3?update({parts:toggle(s.parts,i)}):s
   }
 }
 if(s.mode===0){
   if(id==='wmIdea'&&s.words[2])return update({idea:!s.idea})
   if(id==='wmHide'&&s.note!=null)return update({note:null})
   if(id==='wmOnly'&&(s.note!=null||s.idea||s.words.includes(false)))return update({words:all(),idea:false,note:null})
 }
 if(s.mode===1&&id==='wmWhole')return update({parts:all().fill(s.parts.includes(false))})
 if(s.mode===2){
   if(id==='wmSwap')return update({figure:1-s.figure})
   if(id==='wmImage')return update({image:!s.image})
   if(id==='wmGate'&&s.image)return update({gate:!s.gate})
   if(id==='wmHeart'&&s.image)return update({heart:!s.heart})
 }
 return s
}

export function sleepLookup(s){
 if(s.mode!==3||!s.shown)return s
 return {...startSleep(s),...exercises[s.at].lookup}
}

// These two exits carry a reading into Yi. Neither is a clock transfer.
export function sleepDestination(s,id,context){
 if(s.kind!=='wm'||s.mode!==2)return
 if(id==='wmLab')return {section:5,seq:sleepReading(s,context).seq}
 if(id==='wmWater'&&s.image&&s.heart)return {section:0}
}
