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
