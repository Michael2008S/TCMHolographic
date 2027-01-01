// Prompt: prompts/six-taiyang.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'
import {fresh,practise,quiz} from './timeAtlasSixRecheck.js'

export const modes=['两腑与肺','三画取象','云雨升降','撤去再答']
export const organs=[
 {topic:'膀胱',pair:'足太阳之腑',fact:'藏津液，说到排出还要看气化。',extra:'讲者由水府想到贯穿太阳篇的水。',
  question:'排出与气化相连，凭哪一栏？',why:'职能栏已把气化与排出连在一起。',route:2,at:2},
 {topic:'小肠',pair:'手太阳之腑',fact:'受盛、化物，谈承接与变化。',extra:'旧注合读受盛。讲者单拈盛字，借精谷谈供养。',
  question:'拆读盛字来谈供养，凭哪一栏？',why:'拆字说供养是讲者的一种读法。',route:0,at:2},
 {topic:'肺',pair:'另段参读',fact:'另段谈肺朝百脉，也称肺为水之上源。',extra:'讲者由肺居高联想到太阳，两腑的名单照旧。',
  question:'从肺居高联系到太阳，凭哪一栏？',why:'这里借高位来参读，肺没有列入两腑。',route:1,at:1}
]
const figures=[
 {sign:'坎',line:'阳',image:'水',idea:'讲者借中间一阳，比作水得以上升的条件。',why:'中间连成一线，是阳爻。'},
 {sign:'坤',line:'阴',image:'地',idea:'这是改画对照。三画全阴，不能沿用中阳的解释。',why:'中间分为两截，是阴爻。'}
]
const sides=[
 {way:'水气上蒸为云。',link:'经证举汗，借上升的一侧作比。',question:'这里拿汗出比哪一侧？',why:'汗出和上蒸相对照，这里读的是比方。'},
 {way:'遇寒凝结成雨。',link:'腑证举渴，借雨未降、地面干作比。',question:'这里拿口渴比哪一侧？',why:'此处借雨未降说渴，没有记录饮量。'}
]
export const exercises=[
 {task:'这里把排出与气化相连。',items:['这一段写膀胱藏津。','谈排出时还特别提到气化。'],remove:1,correct:[0,2],
  why:'只凭贮藏一句，不能补写排出的条件。',lookup:{organ:0}},
 {task:'这里把肺也列为太阳的腑。',items:['两腑只列膀胱与小肠。','另一段写肺朝百脉。'],remove:1,correct:[1,1],
  why:'两腑的名单还在，已经排除了肺。',lookup:{organ:2}},
 {task:'这组三画的中爻是阳爻。',items:['上、下两画各分两截。','中间连成一线。'],remove:1,correct:[0,2],
  why:'上下两画没有交代中间的线。',lookup:{mode:1,middle:false}},
 {task:'改过的三画仍是坎。',items:['改画三爻皆阴，标作坤。','这里比较的是三画。'],remove:0,correct:[1,2],
  why:'撤前明写坤，撤后只知画数。',lookup:{mode:1,earth:true}},
 {task:'讲者把汗出放在升的一侧。',items:['经证的汗出用上蒸来比。','图的另一侧写遇寒。'],remove:1,correct:[0,0],
  why:'汗出的比方还在，判断可以保留。',lookup:{mode:2}},
 {task:'这些材料写明了喝水的量。',items:['举例写口渴。','讲者还打了云雨的比方。'],remove:1,correct:[2,2],
  why:'渴感和比方都没有给出饮量。',lookup:{mode:2,ask:1}}
]

const hours=[...sixSlots.太阳]
export function startTaiyang({branch},shape){
 const stack=shape==='坎'||shape==='坤'
 return {kind:'hs',name:'太阳',branch:hours.includes(branch)?branch:hours[0],
   mode:stack?1:0,organ:0,text:true,gloss:true,middle:true,earth:shape==='坤',explain:true,stack,
   parts:[true,true,true],bridge:true,ask:0,answer:null,...fresh()}
}

export function taiyangStudy(s,id){
 if(s.kind==='hs'&&s.mode===0&&id==='hsWater'&&s.text){
   const {route,at}=organs[s.organ]
   return [15,{route,at}]
 }
}

// The middle position can be missing. It is then neither a broken line
// nor a different trigram. Only explicit doubling creates a lab input.
function lines(s,context){
 if(!s.middle)return {seq:'0 0'}
 const {sign,line,image,idea}=figures[Number(s.earth)]
 const both=context.hex(sign,sign)
 return {seq:s.stack?both:both.slice(0,3),sign,line,image,idea:s.explain?idea:null}
}
export function taiyangDestination(s,id,context){
 if(s.kind==='hs'&&s.mode===1&&s.middle&&s.stack&&id==='hsLab')return {section:5,seq:lines(s,context).seq}
}

// Project the visible text, geometry and answer from the same evidence.
export function taiyangReading(s,context){
 if(s.mode===0){
   const {topic,pair,fact,extra,question,why}=organs[s.organ]
   const answer=s.organ===0?(s.text?0:2):(s.gloss?1:2)
   return {topic,pair,fact:s.text?fact:null,extra:s.gloss?extra:null,
     quiz:quiz(question,['职能叙述','讲者补读','依据不足'],[why,why,'要找的那一栏已经撤去，另一栏不能代答。'],answer)}
 }
 if(s.mode===1)return {...lines(s,context),
   quiz:quiz('中间这一爻怎样读？',['阳爻','阴爻','依据不足'],
     [...figures.map(f=>f.why),'只剩上下两画，不能代填中爻。'],s.middle?Number(s.earth):2)}
 if(s.mode===2){
   const [water,sun,cold]=s.parts
   const ways=[water&&sun,water&&cold].map((on,i)=>on?sides[i].way:null)
   const links=ways.map((way,i)=>way&&s.bridge?sides[i].link:null)
   return {ways,links,whole:ways.every(Boolean)?'上蒸与下降相接，合看一轮。':null,
     quiz:quiz(sides[s.ask].question,['借升来比','借降来比','依据不足'],
       [...sides.map(side=>side.why),'眼前没有这组对照，不能借另一侧补上。'],links[s.ask]?s.ask:2)}
 }
}

export function changeTaiyang(s,id){
 if(typeof id!=='string')return s
 const update=patch=>({...s,...patch,answer:null})
 const mode=/^hsMode([0-3])$/.exec(id)
 if(mode)return +mode[1]===s.mode?s:update({mode:+mode[1],...fresh()})
 if(s.mode===3)return practise(s,id,exercises)
 if(s.mode===0){
   if(id==='hsText')return update({text:!s.text})
   if(id==='hsGloss')return update({gloss:!s.gloss})
 }
 if(s.mode===1){
   if(id==='hsMiddle')return update({middle:!s.middle,stack:false})
   if(s.middle&&id==='hsChange')return update({earth:!s.earth})
   if(s.middle&&id==='hsExplain')return update({explain:!s.explain})
   if(s.middle&&id==='hsStack')return update({stack:!s.stack})
 }
 if(s.mode===2&&id==='hsBridge')return update({bridge:!s.bridge})
 const match=/^(hsOrgan|hsPart|hsAsk|hsAnswer|olHour)([0-2])$/.exec(id)
 if(!match)return s
 const i=+match[2]
 switch(match[1]){
  case 'hsOrgan':return s.mode===0&&s.organ!==i?update({organ:i}):s
  case 'hsPart':return s.mode===2?update({parts:s.parts.map((v,j)=>j===i?!v:v)}):s
  case 'hsAsk':return s.mode===2&&i<2&&s.ask!==i?update({ask:i}):s
  case 'hsAnswer':return s.answer===i?s:{...s,answer:i}
  case 'olHour':return s.branch===hours[i]?s:{...s,branch:hours[i]}
 }
}

export function taiyangLookup(s){
 if(s.mode!==3||!s.shown)return s
 return {...startTaiyang(s),...exercises[s.at].lookup}
}
