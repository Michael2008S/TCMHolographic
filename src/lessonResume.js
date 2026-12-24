import {citationFor} from './lessonSources.js'
import {startOf} from './lessonReceiver.js'

// Attach the position to the occurrence, not the key. A cycle repeats its first frame.
export function markReading(items,index,compare=false){
 const old=startOf(items)
 if(!items[index]||compare&&index===old)throw Error('请选择另一镜')
 if(compare){
   const remove=items[index].peer
   for(const s of items)delete s.peer
   items[old].start=true
   if(!remove)items[index].peer=true
 }else{
   const swap=items[index].peer
   for(const s of items)delete s.start
   if(swap){delete items[index].peer;items[old].peer=true}
   items[index].start=true
 }
}
export function readingMarks(items,lang){
 if(!items.some(s=>s.start))return []
 return [startOf(items),items.findIndex(s=>s.peer)].filter(i=>i>=0).map(i=>{
   const s=items[i],r=citationFor(s,lang)
   return {number:i+1,key:s.key,quote:r?.quote,ref:r?.ref,plain:r?.plain}
 })
}

// Reader position belongs to the private draft, independent of the author's start.
export function markPause(items,index,progress){
 if(index!==null&&(!Number.isInteger(index)||!items[index]||!Number.isFinite(progress)||progress<0||progress>1))throw Error('无效暂停位置')
 for(const item of items)delete item.pauseAt
 if(index!==null)items[index].pauseAt=Math.round(progress*1000)
}
export function readerPosition(items){
 const index=items.findIndex(s=>s.pauseAt!=null)
 if(index>=0)return {index,t:items[index].pauseAt/1000}
}
export function publicCopy(draft,{notes=true,readings=true}={}){
 const copy=structuredClone(draft)
 for(const item of copy.data.scenes){delete item.pauseAt;delete item.peer;delete item.origin
   if(!notes)delete item.note
   if(!readings)delete item.paraphrase
 }
 return copy
}

export function privateEdition(draft){
 return {format:'guanluo-library/2',draft:structuredClone(draft),rows:[],decks:[]}
}
