// Prompt: prompts/six-transition.prompt.md

import {sixSlots,windowColumns} from './timeAtlasSixWindowsData.js'
import {fresh,practise,quiz} from './timeAtlasSixRecheck.js'

export const modes=['两组条件','四季交接','厥热先后','撤去再答']
export const exercises=[
 {task:'按提纲，眼前是进食接吐蛔。',items:['前提是进食。','后项为吐蛔。'],remove:0,correct:[0,2],why:'撤去进食，只剩后项。',lookup:{}},
 {task:'材料把下利不止接在进食之后。',items:['用过下法后，才接下利不止。','另一行谈进食和吐蛔。'],remove:1,correct:[1,1],why:'不同的前提仍写在留下的那一行。',lookup:{}},
 {task:'在列出的范围内，丑独居首位。',items:['丑三行，其余三个季末各一行。','另列寅，也有三行。'],remove:1,correct:[1,0],why:'撤去寅，比较范围只剩四个季末。',lookup:{mode:1,tiger:true}},
 {task:'两处冷热同刻并见。',items:['两条共用同一时点。','一处觉热，另一处觉冷。'],remove:0,correct:[0,2],why:'缺了共同的时点，无法定为同刻。',lookup:{mode:2}},
 {task:'两次的体温相差一度。',items:['初记手足逆冷。','再记手足温暖。'],remove:0,correct:[2,2],why:'手足冷温没有给出测温读数。',lookup:{mode:2,sample:1}},
 {task:'后段记温的次数更多。',items:['前段三次，冷冷温。','后段三次，冷温温。'],remove:0,correct:[0,2],why:'缺少前段，后段次数失去比较对象。',lookup:{mode:2,sample:2}}
]
const slot=sixSlots.厥阴
const original=()=>({leads:[true,true],flip:false,other:false})
const record=sample=>({sample,dated:true,reverse:false,drop:false,level:false})
export function startTransition({branch},shape,context){
 const at=shape?junctions.findIndex(pair=>[...pair].some(b=>context.find(b).gua===shape)):-1
 return {kind:'jt',name:'厥阴',branch:[...slot].includes(branch)?branch:slot[0],mode:at<0?0:1,
   ...original(),end:at<0?0:at,image:true,tiger:false,...record(0),answer:null,...fresh()}
}

const pairs=[['进食','吐蛔'],['用过下法','下利不止']]
export function conditions(s){
 return pairs.map(([lead],i)=>({lead:s.leads[i]?lead:null,tail:pairs[s.flip?1-i:i][1]}))
}

export const junctions=['丑寅','辰巳','未申','戌亥']
const seasons=['冬末接春初，换岁','春末接夏初，同岁','夏末接秋初，同岁','秋末接冬初，同岁']
const column=branch=>windowColumns.find(c=>c.branch===branch)
// Reading the two figures and counting rows are independent operations.
// Only the comparison control can change the set of columns being counted.
const ends=junctions.map(pair=>column(pair[0]))
const extra=column('寅')
export function junction(s,{find,months}){
 const figures=[...junctions[s.end]].map(find)
 const idea=s.end?'讲者借季末与下季相接，比方手足的顺接。':'讲者借冬春之交谈阴尽阳生，又以手足比作交接之处。'
 return {figures,months:figures.map(c=>months[c.index]+'月').join(' → '),season:seasons[s.end],
   idea:s.image?idea:null,ends,extra:s.tiger?extra:null}
}

const samples=[
 {times:['同刻','同刻'],items:['上部觉热','手足觉冷']},
 {times:['初记','再记'],items:['手足逆冷','手足温暖']},
 {times:['前段','后段'],items:[['冷','冷','温'],['冷','温','温']]}
]
// Keep the original observations immutable. Editing the later group also
// works after swapping groups. A gap revokes the count, not just its label.
export function records(s){
 const {times,items}=samples[s.sample]
 const ordered=s.reverse?[items[1],items[0]]:items
 return times.map((label,i)=>{
   const time=s.dated?label:null
   const item=ordered[s.level?0:i]
   if(!Array.isArray(item))return {time,text:item}
   const marks=item.map((value,j)=>s.drop&&i===1&&j===1?'缺记':value)
   const count=marks.includes('缺记')?null:marks.filter(v=>v==='温').length
   return {time,text:marks.join(' '),marks,count}
 })
}

export function transitionQuiz(s){
 if(s.mode===0){
   const rows=conditions(s)
   const wrong=rows.some(({lead,tail},i)=>lead&&tail!==pairs[i][1])
   return quiz('两组条件都和提纲配得上吗？',['两组都合','见到错接','前提不足'],
     ['两个后项各有自己的前提。','只要有一行明确接错，就能指出错接。','前提缺失，另段不能代填。'],
     wrong?1:rows.every(r=>r.lead)?0:2)
 }
 if(s.mode===1){
   const candidates=s.tiger?[...ends,extra]:ends
   const top=Math.max(...candidates.map(c=>c.names.length))
   const tie=candidates.filter(c=>c.names.length===top).length>1
   return quiz('在参与比较的列里，谁的行数最多？',['丑单独最多','丑寅并列'],
     ['只比四个季末，丑有三行，其余各一行。','添入寅，丑和寅各有三行，入列的经名不同。'],tie?1:0)
 }
 if(s.mode!==2)return
 const [a,b]=records(s)
 const missing='时点已撤，摆放顺序不能当作先后。'
 if(s.sample<2)return quiz('这两条能支持哪种时间关系？',['同刻并见','先冷后温','先温后冷','时点不足'],
   ['两处共用一个时点，只能说同刻并见。','初记冷，再记温，只说明这两次的先后。','初记温，再记冷，只说明这两次的先后。',missing],
   !a.time?3:a.time===b.time?0:a.text==='手足逆冷'?1:2)
 return quiz('按两段各三次比较，温的次数怎样变？',['温次增加','温次减少','温次相同','依据不足'],
   ['两段记全，温由一次增到两次。','两段记全，温由两次减到一次。','两段记全，温的次数相同。',
    !a.time?missing:'少了一次记录，不能把缺记算作冷或温。'],
   !a.time||b.count==null?3:a.count===b.count?2:a.count<b.count?0:1)
}

export const canReverse=s=>s.dated&&s.sample!==0&&!s.drop&&!s.level
export function changeTransition(s,id){
 if(typeof id!=='string')return s
 const update=patch=>({...s,...patch,answer:null})
 const mode=/^jtMode([0-3])$/.exec(id)
 if(mode)return s.mode===+mode[1]?s:update({mode:+mode[1],...fresh()})
 if(s.mode===3)return practise(s,id,exercises)
 const action=/^(olHour|jtAnswer|jtSource|jtEnd|jtCase)([0-3])$/.exec(id)
 if(action){
   const i=+action[2]
   switch(action[1]){
    case 'olHour':return slot[i]&&slot[i]!==s.branch?{...s,branch:slot[i]}:s
    case 'jtAnswer':return transitionQuiz(s).labels[i]&&s.answer!==i?{...s,answer:i}:s
    case 'jtSource':return !s.mode&&i<2?update({leads:s.leads.map((on,j)=>i===j?!on:on)}):s
    case 'jtEnd':return s.mode===1&&s.end!==i?update({end:i}):s
    case 'jtCase':return s.mode===2&&samples[i]&&s.sample!==i?update(record(i)):s
   }
 }
 if(s.mode===0){
   if(id==='jtFlip')return update({flip:!s.flip})
   if(id==='jtOther')return update({other:!s.other})
   if(id==='jtReset'&&(s.flip||s.other||s.leads.includes(false)))return update(original())
 }
 if(s.mode===1){
   if(id==='jtImage')return update({image:!s.image})
   if(id==='jtRange')return update({tiger:!s.tiger})
 }
 if(s.mode===2){
   if(id==='jtWhen')return update({dated:!s.dated})
   if(id==='jtReverse'&&canReverse(s))return update({reverse:!s.reverse})
   if(!s.dated||s.sample!==2)return s
   if(id==='jtDrop')return update({drop:!s.drop})
   if(id==='jtLevel'&&!s.drop)return update({level:!s.level})
 }
 return s
}

export function transitionLookup(s){
 if(s.mode!==3||!s.shown)return s
 return {...startTransition(s),...exercises[s.at].lookup}
}

export function transitionDestination(s,id,context){
 if(s.kind!=='jt'||s.mode!==1||id!=='jtLab0'&&id!=='jtLab1')return
 const {figures}=junction(s,context)
 return {section:5,seq:figures[+id.at(-1)].lines}
}
