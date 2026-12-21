import {readings} from './readings.js'
import {word,timeLang,readingWords} from './timeWords.js'
import {channelName} from './atlasNames.js'

// Pair by wording or image only. This reading order is editorial and
// creates neither a new relation in the graph nor a new anatomical point.
const entries=[
 ['LU-surface','LU-fork','大指','次指',1,'两根手指','Two fingers','从手腕分出后，哪句走向食指？','Which line reaches the index finger after branching at the wrist?'],
 ['LI-surface','TE-surface','兩骨','兩指',0,'两种“之间”','What lies between?','哪句用两块骨头说明位置？','Which line describes a place between two bones?'],
 ['SP-surface','SI-surface','大指','小指',0,'手还是足','Hand or foot?','两句都写“起於”。哪句说的是脚趾？','Both start with 起於. Which one describes a toe?'],
 ['BL-surface','GB-surface','內眥','銳眥',1,'眼角的内外','Corners of the eye','哪句说的是离鼻梁较远的眼角？','Which line points to the outer corner, farther from the nose?'],
 ['HT-surface','PC-surface','出','入',1,'一出一入','Out and in','哪句用“入”写到了肘部？','Which line uses 入 to describe the elbow?'],
 ['KI-surface','LR-surface','足心','足跗',0,'脚底与脚背','Two sides of the foot','想从脚底看，应该先读哪句？','Which line would you choose to look at the sole?'],
 ['ST-surface','LU-deep','鼻外','中焦',1,'图上有与无','The limits of a diagram','两句都写“下”。哪句的起点在图上没有定位？','Both use 下. Which starts with a concept that has no location on this model?']
]
export const pairCount=entries.length
// Bind saved/shared positions to the two actual excerpts, not a weekday.
export const pairIds=entries.map(([a,b])=>a+'_'+b)
export function versePair(index,lang=timeLang()){
 const entry=entries[index]
 if(!Number.isInteger(index)||!entry)return
 const [first,second,one,two,answer,cn,en,ask,prompt]=entry
 const lines=[first,second].map((key,i)=>{
   const r=readings.find(v=>v.key===key)
   return {reading:r,mark:i?two:one,plain:readingWords(r,lang).plain,name:channelName(r.id,lang)}
 })
 return {lines,answer,title:word(cn,en,lang),question:word(ask,prompt,lang)}
}
export function pairingFor(key,lang){
 const i=entries.findIndex(e=>e[0]===key||e[1]===key)
 return versePair(i,lang)
}
export const todayPair=date=>(date.getDay()+6)%pairCount
