// Prompt: prompts/six-levels.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'
import {fresh,practise,quiz} from './timeAtlasSixRecheck.js'

export const modes=['层次辨词','同一前情','有无轻重','撤去再答']
export const names=Object.keys(sixSlots)
const words={
 太阴:{main:'食不下',extra:'不渴',tip:'与自行下利并读，别补进原提纲。'},
 少阴:{main:'想睡',extra:'心烦',tip:'另段把心烦和想睡放在一起。'},
 厥阴:{main:'有饥感',extra:'手足逆冷',tip:'另段讨论厥，所举的是手足发冷。'},
 少阳:{main:'口苦',extra:'脉弦细',tip:'与头痛、发热同读，别移到另一段脉文。'},
 太阳:{main:'恶寒',extra:'汗出',tip:'同组还举发热、恶风、脉浮。中风沿用这里的传统称呼。'},
 阳明:{main:'胃家实',extra:'便硬',tip:'从脾约一段摘取，不能推给所有来路。'}
}
// The last node can itself summarize the whole outline. Use the same
// distinction for both the question and the scope in the mechanism lesson.
const roles=['总称','分证','单项表现','提纲概括']
const roleIndex=s=>s.word===2&&s.name==='阳明'&&!s.extra?3:s.word
export const levelsScope=s=>s.mode?0:[2,1,0,2][roleIndex(s)]
const notes=['渴感一栏空着。','这次未察觉明显的渴感。','本人明确说不渴。','本人说有点渴。','本人说很渴。']
const degrees=[null,'病情较轻','病情较重']
export const exercises=[
 {task:'这里的汗出是分证名。',items:['这一组名为太阳中风证。','汗出列在这组的单项表现里。'],remove:1,correct:[1,2],
  why:'乙明确把汗出列作一项。只剩组名，就不能判定这个词的层次。',lookup:{name:'太阳',extra:true}},
 {task:'这一段用胃家实概括阳明病。',items:['旁边另抄了一项便硬。','提纲以胃家实概括阳明病。'],remove:0,correct:[0,0],
  why:'提纲的概括仍在，去掉另抄的一项不改变这一点。',lookup:{name:'阳明'}},
 {task:'两人在同样的前情下记了不同表现。',items:['甲乙都在饮食失节之后。','甲记下利，乙记呕吐。'],remove:0,correct:[0,2],
  why:'留下的是两条不同记录，不能再说前情相同。',lookup:{mode:1}},
 {task:'这里有本人明确否认口渴的记录。',items:['这一页只记本人说不渴。','这是一次问答。'],remove:0,correct:[0,2],
  why:'剩下的问答次数没有交代回答内容。',lookup:{mode:2,note:2}},
 {task:'这里明确说本人否认口渴。',items:['记录者没有察觉明显的渴感。','观察只在这一次进行。'],remove:1,correct:[2,2],
  why:'没有察觉与本人否认是两种记录。',lookup:{mode:2,note:1}},
 {task:'另页把病情记为较重。',items:['本人说很渴。','另页把病情记为较轻。'],remove:0,correct:[1,1],
  why:'另页仍明写较轻。渴感强弱不替代另页的判断。',lookup:{mode:2,note:4,degree:1,probe:1}}
]

function row(name,branch){
 const slot=sixSlots[name]
 return {name,branch:slot.includes(branch)?branch:slot[0],word:2}
}
export function startLevels({name,branch}){
 return {kind:'lv',...row(name,branch),mode:0,extra:false,cause:true,other:true,same:false,
   ask:0,note:0,degree:0,probe:0,answer:null,...fresh()}
}

const hasGroup=s=>s.name==='太阳'&&s.extra
function terms(s){
 const {name,extra,word}=s
 const source=words[name]
 const broad=name+'病',group=hasGroup(s)?'太阳中风证':null
 const item=extra?source.extra:source.main
 const selected=[broad,group,item][word]
 return {broad,group,item,tip:extra?source.tip:null,
  quiz:quiz(`“${selected}”在这里是哪一层？`,roles,[
   '病名圈定讨论范围，尚未说到哪一组表现。',
   '这个名称把几项表现合在一起，仍在太阳病的范围内。',
   item==='汗出'?'汗出是这组材料里的一项，单凭它不能定出分证。':'这里单列一项供核对，不能据它填上整组。',
   '胃家实概括提纲的着眼点，不能拆成一项感受。'
  ],roleIndex(s))}
}

function pair({cause,other,same,ask}){
 const before=cause?'两人都在饮食失节之后。':null
 const a='甲记下利。',b=other?(same?'乙记下利。':'乙记呕吐。'):null
 const question=ask?'只比所记的表现，两条怎样？':'在相同前情下，两条所记怎样？'
 const enough=b&&(ask||before)
 return {before,a,b,quiz:quiz(question,['所记不同','所记相同','依据不足'],[
   ask?'一条记下利，一条记呕吐，比较这两项不需要前情。':'前情相同，记下的表现有别。还不能由此认定同病异证。',
   '两条都写下利，只能说这一项相同。',
   b?'两条记录还在，缺少共同前情。':'缺了乙的记述，无法比较两人。'
  ],enough?Number(same):2)}
}

// A self-report and an independent assessment can disagree. Neither
// question may read the other column to fill in a missing value.
function records({note,degree,probe}){
 const grade=degrees[degree]
 const extent=note<3?null:note===3?'渴感较轻':'渴感较强'
 return {record:notes[note],extent,grade,quiz:probe?
  quiz('另页怎样记病情？',['较轻','较重','依据不足'],[
   '这里只复述另页写的病情较轻。','这里只复述另页写的病情较重。','另页未给，渴感的强弱不能代填病情。'
  ],grade?degree-1:2):
  quiz('这条记录能确认什么？',['明确否认','明确有渴','不能确定'],[
   '这里有明确的否定，只限这一次自述。','这次明确有渴感。它既是感受，也能作为比较变化的线索。',
   note?'未察觉明显渴感，仍没有本人明确否认。':'没有记录，连是否问过也不知道。'
  ],extent?1:note===2?0:2)}
}

export const levelsReading=s=>[terms,pair,records][s.mode]?.(s)

export function levelsLookup(s){
 if(s.mode!==3||!s.shown)return s
 const {name=s.name,...options}=exercises[s.at].lookup
 return {...startLevels({name,branch:s.branch}),...options}
}

export function changeLevels(s,id){
 if(typeof id!=='string')return s
 const update=patch=>({...s,...patch,answer:null})
 const mode=/^lvMode([0-3])$/.exec(id)
 if(mode)return +mode[1]===s.mode?s:update({mode:+mode[1],...fresh()})
 if(s.mode===3)return practise(s,id,exercises)
 if(id==='lvExtra'&&!s.mode)return update({extra:!s.extra,word:2})
 if(s.mode===1){
   if(id==='lvCause')return update({cause:!s.cause})
   if(id==='lvOther')return update({other:!s.other})
   if(id==='lvSwap'&&s.other)return update({same:!s.same})
 }
 const match=/^(lvName|lvWord|lvAsk|lvNote|lvDegree|lvProbe|lvAnswer|olHour)([0-5])$/.exec(id)
 if(!match)return s
 const i=+match[2]
 const select=(field,count)=>i<count&&s[field]!==i?update({[field]:i}):s
 switch(match[1]){
   case 'olHour':{
     const branch=sixSlots[s.name][i]
     return branch&&branch!==s.branch?{...s,branch}:s
   }
   case 'lvName':return !s.mode&&names[i]!==s.name?update(row(names[i],s.branch)):s
   case 'lvWord':return !s.mode&&(i!==1||hasGroup(s))?select('word',3):s
   case 'lvAsk':return s.mode===1?select('ask',2):s
   case 'lvNote':return s.mode===2?select('note',notes.length):s
   case 'lvDegree':return s.mode===2?select('degree',degrees.length):s
   case 'lvProbe':return s.mode===2?select('probe',2):s
   case 'lvAnswer':return i<(s.mode?3:roles.length)&&i!==s.answer?{...s,answer:i}:s
 }
}
