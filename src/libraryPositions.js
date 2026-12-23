import {checkedSeason,seasonLabel} from './seasonPlaces.js'
import {withLibraryLock} from './learning.js'
import {checkedCourses,courseLabel} from './coursePlaces.js'
import {checkedPlaces,keysForPair} from './versePlaces.js'
import {pairIds,versePair} from './verseCatalog.js'
import {wristGlosses} from './wristGuide.js'
import {digitRows} from './verseDigits.js'
import {word,timeLang} from './timeWords.js'

export const positionsKey='guanluo.library.v1.positions'
const invalid=()=>{throw Error('收藏位置无效或超过 100 处')}
export function checkedPositions(values){
 if(!Array.isArray(values)||values.length>100)invalid()
 const seen=new Set()
 return Array.from(values,item=>{
   if(!item||typeof item!=='object'||Array.isArray(item))invalid()
   const [value]=Object.hasOwn(item,'season')?[checkedSeason(item)]:Object.hasOwn(item,'pair')?checkedPlaces([item]):checkedCourses([item])
   const key=JSON.stringify(value)
   if(seen.has(key))invalid()
   seen.add(key)
   return value
 })
}
export function readPositions(store){
 return checkedPositions(JSON.parse(store.getItem(positionsKey)??'[]'))
}
export function pinPosition(store,item){
 const [value]=checkedPositions([item])
 return withLibraryLock(()=>{
   const list=readPositions(store).filter(v=>JSON.stringify(v)!==JSON.stringify(value))
   const next=checkedPositions([value,...list])
   store.setItem(positionsKey,JSON.stringify(next))
 })
}
export function positionLabel(item,lang=timeLang()){
 const w=(s,t)=>word(s,t,lang)
 if(item.section)return seasonLabel(item,lang)
 if(!item.pair)return courseLabel(item,lang)+' · '+item.anchor+(item.refs?w(' · 依据',' · Sources'):'')
 const i=pairIds.indexOf(item.pair)
 const index=keysForPair(i).indexOf(item.gloss)
 const row=i===0?wristGlosses(lang)[index]:digitRows(lang,i)[index]
 const context=row?.part?(w(row.part,row.part==='手'?'Hand':'Foot')+' · '+row.reading.heading):''
 return [versePair(i,lang).title,row?.term,context,item.side,
   item.mode==='source'?w('出处','Source'):item.mode==='diagram'?w('图示','Diagram'):w('正文','Text'),
   item.plain?w('白话','Notes'):'',item.sources?w('依据','Sources')+' '+[1,2].filter(n=>item.sources&n).join('+'):''].filter(Boolean).join(' · ')
}
export function positionsNote(items,lang=timeLang()){
 return items?word('多处收藏将替换为以下 '+items.length+' 处。','Replace saved positions with '+items.length+' entries. ',lang)+items.map(p=>positionLabel(p,lang)).join(' / '):word('文件未含多处收藏，本机保留。','No positions in file. Local positions stay.',lang)
}
