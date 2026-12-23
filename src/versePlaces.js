import {rememberShelf} from './libraryResume.js'
import {digitGroups} from './verseDigits.js'
import {pairIds} from './verseCatalog.js'

// Stable catalogue keys survive translation, and old records may omit them.
export const glossIds=['thumb','index','inner','wrist','lieque','pairing','middle']
export const keysForPair=i=>i===0?glossIds:Object.hasOwn(digitGroups,i)?digitGroups[i]:[]
export const verseKey='guanluo.library.v1.verses'
export function checkedPlaces(list){
 const invalid=()=>{throw Error('对读书签无效')}
 if(!Array.isArray(list)||list.length>pairIds.length)invalid()
 const seen=new Set()
 return Array.from(list,item=>{
   if(!item||typeof item!=='object'||Object.keys(item).length!==3+Number(Object.hasOwn(item,'mode'))+Number(Object.hasOwn(item,'side'))+Number(Object.hasOwn(item,'gloss')))invalid()
   if(Object.hasOwn(item,'gloss')&&!keysForPair(pairIds.indexOf(item.pair)).includes(item.gloss))invalid()
   if(Object.hasOwn(item,'mode')&&!['diagram','source'].includes(item.mode))invalid()
   const {pair,plain,sources,side}=item
   if(Object.hasOwn(item,'side')&&(pair!==pairIds[0]||!['L','R'].includes(side)))invalid()
   if(!pairIds.includes(pair)||seen.has(pair)||typeof plain!=='boolean'||
     !Number.isInteger(sources)||sources<0||sources>3)invalid()
   seen.add(pair)
   return {pair,plain:item.mode?false:plain,sources,...(item.mode?{mode:item.mode}:{}),...(side?{side}:{}),...(item.gloss?{gloss:item.gloss}:{})}
 })
}
export function readPlaces(store){
 const raw=store.getItem(verseKey)
 return raw===null?[]:checkedPlaces(JSON.parse(raw))
}
export function savePlace(store,item){
 const [place]=checkedPlaces([item])
 const next=[place,...readPlaces(store).filter(v=>v.pair!==place.pair)]
 store.setItem(verseKey,JSON.stringify(next))
 rememberShelf(store,'verses')
 return next
}
export function lastPlace(){
 try{return readPlaces(localStorage)[0]}catch{return null}
}
export function refreshVerseHome(){
 const el=document.getElementById('openVerses')
 const place=lastPlace()
 if(el)el.textContent=place?'续读原文':'读原文'
}
