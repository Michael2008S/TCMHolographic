// Prompt: prompts/six-phases.prompt.md

import {sixSlots,windowColumns} from './timeAtlasSixWindowsData.js'

export const names=Object.keys(sixSlots)
export const modes=['数范围','看推演','分尺度']
const yin=names.slice(0,3),yang=names.slice(3)
const group=rows=>new Set(rows.flatMap(n=>[...sixSlots[n]]))
const shared=rows=>[...sixSlots[rows[0]]].filter(b=>rows.every(n=>sixSlots[n].includes(b))).join('')
const yinRange=group(yin),yangRange=group(yang)
export const scope={
 cells:windowColumns.reduce((sum,c)=>sum+c.names.length,0),
 size:windowColumns.length,yin:yinRange.size,yang:yangRange.size,
 both:[...yinRange].filter(b=>yangRange.has(b)).join(''),
 pairs:[[0,1],[1,2],[0,2]].map(pair=>shared(pair.map(i=>yin[i]))),
 common:shared(yin)
}

export function peaks(ends){
 const candidates=ends?windowColumns.filter(c=>'辰戌丑未'.includes(c.branch)):windowColumns
 const top=Math.max(...candidates.map(c=>c.names.length))
 return candidates.filter(c=>c.names.length===top).map(c=>c.branch)
}

// These are three individual readings. A geometric opposite alone never
// creates evidence for any of the remaining names.
const relative={太阳:'亥子丑',阳明:'寅卯辰',太阴:'巳午未'}
const moon={
 太阴:'晦日前后',少阴:'初一至上弦',厥阴:'初三以后约七天半',
 少阳:'上弦附近',太阳:'望日前后',阳明:'下弦附近'
}
const places={
 子:'尾闾',丑:'背堂',寅:'玄枢',卯:'夹脊',辰:'陶道',巳:'玉枕',
 午:'泥丸',未:'明堂',申:'膻中',酉:'中脘',戌:'神阙',亥:'气海'
}
export const clues={
 太阴:['哪一行另段谈不渴？','提纲谈自利，另段才把不渴与自利合读。去「同症异机对读」查这一段。'],
 少阴:['哪一行提纲明说脉微、细？','微说指下的力度，细说宽窄。提纲把两项并列。'],
 厥阴:['哪一行把饥和意愿分开？','饥感与想不想吃是两件事。可到「同症异机对读」分栏核对。'],
 少阳:['哪一行分说口、咽、目？','提纲分别写口中苦、咽部干和眼前的眩感。'],
 太阳:['哪一行把脉浮和恶寒并读？','提纲还要连着头项的不适读。凭一个时辰补不出这些线索。'],
 阳明:['哪一行以胃家实提问？','提纲用三个字概括。查提纲时可分别点开胃、家、实。']
}

export function phaseTracks(s){
 const available=s.name==='阳明'
 return {slot:s.direct?sixSlots[s.name]:null,
  opposite:s.relative?relative[s.name]||null:null,
  available,showCase:available&&s.special}
}

// Clock times, names of months and channels belong to the existing atlases.
// Time-of-day and month-of-year each have their own wrap boundary.
export function scaleReadings(s,{find,months},masked){
 const slot=sixSlots[s.name]
 const first=find(slot[0]),last=find(slot[2])
 const a=first.hour.span.split('–')[0],b=last.hour.span.split('–')[1]
 const m=months[first.index],n=months[last.index],crossYear=slot.includes('丑寅')
 return {
  daily:s.day?a+'–'+(a>b?'次日':'')+b:null,
  lunar:s.moon?moon[s.name]:null,
  annual:s.year?m+'月至'+(crossYear?'次年':'')+n+'月':null,
  place:!s.day?null:s.map?places[s.branch]:masked?null:find(s.branch).hour.name
 }
}

export function startPhases({name,branch},mode=0){
 return {kind:'ph',name,branch,mode,ends:false,clue:null,direct:true,relative:true,special:true,
  answer:null,day:true,moon:true,year:true,map:0}
}
export const readsHours=s=>s.mode!==2||s.day

function select(s,name,branch,clue=null){
 if(name===s.name&&branch===s.branch&&clue===s.clue)return s
 return {...s,name,branch,clue,answer:null}
}

export function changePhases(s,id){
 if(typeof id!=='string')return s
 if(s.mode===1){
   if(id==='phDirect')return {...s,direct:!s.direct}
   if(id==='phRelative')return {...s,relative:!s.relative}
   if(s.name==='阳明'){
     if(id==='phCase')return {...s,special:!s.special,answer:null}
     if(s.special&&/^phAnswer[01]$/.test(id))return {...s,answer:+id.at(-1)}
   }
 }
 if(s.mode===2){
   if(id==='phDay')return {...s,day:!s.day}
   if(id==='phMoon')return {...s,moon:!s.moon}
   if(id==='phYear')return {...s,year:!s.year}
   if(s.day&&/^phMap[01]$/.test(id))return {...s,map:+id.at(-1)}
 }
 const match=/^(phName|phCol|phMode|phRange|phClue|olHour)([0-9]|1[01])$/.exec(id)
 if(!match)return s
 const i=+match[2],name=names[i]
 switch(match[1]){
  case 'phName':
   if(!name||name===s.name)return s
   return select(s,name,sixSlots[name].includes(s.branch)?s.branch:sixSlots[name][0])
  case 'phMode':return modes[i]&&i!==s.mode?{...s,mode:i,clue:null,answer:null}:s
  case 'olHour':return readsHours(s)&&i<3&&sixSlots[s.name][i]!==s.branch?
    select(s,s.name,sixSlots[s.name][i]):s
  case 'phRange':return !s.mode&&i<2?{...s,ends:!!i}:s
  case 'phCol':{
   const c=windowColumns[i]
   if(s.mode||c.branch===s.branch)return s
   return select(s,c.names.includes(s.name)?s.name:c.names[0],c.branch)
  }
  case 'phClue':return !s.mode&&name&&sixSlots[name].includes(s.branch)?
    select(s,name,s.branch,s.clue===i?null:i):s
 }
}
