// Prompt: prompts/six-keys.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'

export const names=Object.keys(sixSlots)
export const modes=['划范围','找关键','十九病机选例']
export const scopes=[
 {label:'一项表现',term:'症机',focus:'初记发热',needs:['heat'],ask:'这一次的发热怎样解释？只圈它出现的那一格。'},
 {label:'同段一组',term:'证机',focus:'初记发热与恶寒',needs:['heat','cold'],ask:'为什么当时又热又怕冷？要核对同一次的两项。'},
 {label:'全程',term:'病机（狭义）',focus:'三次热势变化',needs:['heat','middle','last'],ask:'从发热到热退，中间怎样变化？本课用狭义的病机问全程。'}
]
const records={heat:'初记发热',cold:'初记恶寒',middle:'复记',last:'末记'}
export const pulses=['未记','脉沉','脉浮']

// A scope is a question about the same ledger. The fixed last observation
// cannot replace an earlier one, even when both mention the same sign.
export function readScope(s){
 const scope=scopes[s.scope]
 const missing=scope.needs.filter(k=>k!=='last'&&!s[k]).map(k=>records[k])
 return {...scope,missing,basis:missing.length?'缺'+missing.join('、'):'所需记录齐'}
}

const sides=[
 {title:'甲 · 太阳提纲',caption:'只取两项，头项材料仍缺',sign:'cold',pulse:2,trace:'查太阳脉浮'},
 {title:'乙 · 少阴另段',caption:'初起另例，和提纲分开读',sign:'heat',pulse:1,trace:'查少阴提纲'}
]
export function readSides(s){
 return sides.map(side=>{
   const sign=records[side.sign].slice(2),present=s[side.sign]
   const missing=present?[]:[sign]
   if(!s.pulse)missing.push('脉位')
   const fit=s.pulse===side.pulse
   return {...side,sign,present,expected:pulses[side.pulse],
    match:!s.pulse?'待查':fit?'相合':'相反',
    verdict:missing.length?'缺'+missing.join('、'):fit?'两项相合':'脉位不合'}
 })
}

const scopeQuiz=['经过写全了，就能认定主证吗？',['可以认定','还要比较'],1,
 '三次都记下，只说明覆盖了经过。再去「找关键」比较哪条线索能改变判断。']
const clueQuiz=['热与恶寒都在，换什么能让两栏对调？',['病名','抄录次数','脉位'],2,
 '这道题固定热与恶寒，浮沉一换，两栏就对调。病名和重抄次数都没有交代脉位。']
export const samples=[
 {topic:'风掉眩',center:'肝',detail:'掉指摇动，眩说眼前昏旋。这一组从肝追问。另查少阳提纲的目眩，要连同口与咽的记录读。',
  quiz:['只记眩，能说相关色脉已经出现吗？',['已经见到','还缺记录'],1,'眩字没有写面色或脉象。另补的色脉只用来练习追问。']},
 {topic:'寒收引',center:'肾',detail:'收指收缩，引有牵紧之意。这里把寒与拘急并读。再查材料有没有交代寒与收引怎样相连。',
  quiz:['本例把哪两项合读？',['寒和拘急','寒和疮痒'],0,'收引说的是拘紧、牵引。疮痒来自另一例，不能搬来补足。']},
 {topic:'痛痒疮',center:'心',detail:'痛与痒说感受，疮另列。选段从感受谈心。还要问几项是否同见、何时出现。',
  quiz:['三项并列就能排出先后吗？',['可以排序','先后未明'],1,'同列只说明这几项放在一起讨论。要排先后，须补时点。']},
 {topic:'湿肿满',center:'脾',detail:'借湿把肿与满放在一起看，先从脾追问。还要找旁证，区分偏盛和不足。',
  quiz:['单看归属，还少哪一步？',['找归属','查盛虚'],1,'归属提示已经给出。是否偏盛或不足，还要有另外的记录。']},
 {topic:'暴强直',center:'风',detail:'暴说来得突然，强直说僵硬不柔。此例沿风的性质追问，不能照搬前四例的脏名格式。',
  quiz:['这里的风放在哪一类？',['病性线索','脏名'],0,'此处问的是风这一病性线索，不能由此直接指定一个脏。']}
]
export const seen=['未记','明见','明记未见']
export const strengths=['未记','偏盛','偏虚']
const observed=['待查色脉','见面青、脉弦','明记两项未见']
export const relations=[
 {label:'肾水',path:'水生木',excess:null,deficit:'水虚，木少所养'},
 {label:'肺金',path:'金克木',excess:'金盛，制木太过',deficit:'金虚，制木不足'},
 {label:'心火',path:'木生火',excess:'火盛，金受制',deficit:'火虚，子耗母气'},
 {label:'脾土',path:'木克土',excess:null,deficit:'土虚，培木不足'}
]

// Only one excerpt goes on to compare these four relations. In that
// reading, silence, a stated absence and a hypothetical weakness are distinct.
export function readProbe(s){
 if(s.mode!==2||s.sample!==0)return null
 const result={observed:observed[s.seen]}
 if(s.seen!==2)return result
 const row=relations[s.via]
 const clue=[null,row.excess,row.deficit][s.strength]
 return {...result,path:row.path,label:row.label,
  explain:s.strength===0?'待查盛虚':clue??'选段未展开'}
}
export function keyQuiz(s){
 return s.mode===0?scopeQuiz:s.mode===1?clueQuiz:samples[s.sample].quiz
}

const resetProbe={seen:0,via:0,strength:0}
export function startKeys({name,branch},mode=0,scope=0){
 return {kind:'mk',name,branch,mode:Number.isInteger(mode)&&modes[mode]?mode:0,scope:Number.isInteger(scope)&&scopes[scope]?scope:0,
  heat:true,cold:true,middle:true,echo:true,pulse:1,sample:0,...resetProbe,answer:null}
}
function revise(s,field,value,extra){
 if(value===s[field])return s
 return {...s,[field]:value,...extra,answer:null}
}
export function changeKeys(s,id){
 if(typeof id!=='string')return s
 if(id==='mkMiddle'&&!s.mode)return revise(s,'middle',!s.middle)
 if(s.mode===1){
   if(id==='mkHeat')return revise(s,'heat',!s.heat)
   if(id==='mkCold')return revise(s,'cold',!s.cold)
   if(id==='mkEcho'&&s.heat)return revise(s,'echo',!s.echo)
 }
 const m=/^(mkMode|mkScope|mkPulse|mkCase|mkSeen|mkVia|mkStrength|mkAnswer|mkName|olHour)([0-5])$/.exec(id)
 if(!m)return s
 const i=+m[2],wind=s.mode===2&&s.sample===0
 switch(m[1]){
  case 'mkMode':return modes[i]?revise(s,'mode',i):s
  case 'mkScope':return !s.mode&&scopes[i]?revise(s,'scope',i):s
  case 'mkPulse':return s.mode===1&&pulses[i]?revise(s,'pulse',i):s
  case 'mkCase':return s.mode===2&&samples[i]?revise(s,'sample',i,resetProbe):s
  case 'mkSeen':return wind&&seen[i]?revise(s,'seen',i,{via:0,strength:0}):s
  case 'mkVia':return wind&&s.seen===2&&relations[i]?revise(s,'via',i,{strength:0}):s
  case 'mkStrength':return wind&&s.seen===2&&strengths[i]?revise(s,'strength',i):s
  case 'mkAnswer':return keyQuiz(s)[1][i]?{...s,answer:i}:s
  case 'mkName':{
    const name=names[i],slots=sixSlots[name]
    return name===s.name?s:{...s,name,branch:slots.includes(s.branch)?s.branch:slots[0]}
  }
  case 'olHour':{
    const branch=sixSlots[s.name][i]
    return branch&&branch!==s.branch?{...s,branch}:s
  }
 }
}

// The study room orders its questions from the whole course to one sign.
// Pass the question itself, not evidence, answers or the preview time.
export function studyLink(s,id){
 if(s.kind!=='mk')return
 if(id==='mkReason'&&!s.mode)return [23,{tab:2,layer:3,mech:2-s.scope}]
 if(id==='mkLogic'&&s.mode===1)return [40,{tab:2,passage:1,scope:1}]
 if(id==='mkPriority')return [118,{tab:1,ask:3,scope:+(!s.mode&&s.scope===2)}]
 if(id==='mkFive'&&s.mode===2&&!s.sample)return [83,{tab:2,extra:1}]
}

export function outlineTrace(s,id){
 if(s.kind!=='mk')return
 if(id==='mkTrace0'&&s.mode===1)return ['太阳',0]
 if(id==='mkTrace1'&&s.mode===1)return ['少阴',0]
 if(id==='mkTrace2'&&s.mode===2&&!s.sample)return ['少阳',2]
}
