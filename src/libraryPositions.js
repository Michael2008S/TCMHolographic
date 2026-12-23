import {rememberShelf} from './libraryResume.js'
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
   rememberShelf(store,'positions')
 })
}
export function positionLabel(item,lang=timeLang()){
 const w=(s,t)=>word(s,t,lang)
 if(item.section)return seasonLabel(item,lang)
 if(!item.pair)return courseLabel(item,lang)+' · '+item.anchor+(item.refs?w(' · 依据',' · Sources'):'')
 const i=pairIds.indexOf(item.pair)
 const index=keysForPair(i).indexOf(item.gloss)
 const row=i===0?wristGlosses(lang)[index]:digitRows(lang,i)[index]
 const context=row?.part?(i===2?w(row.part==='手'?'手指':'足趾',row.part==='手'?'Finger':'Toe')+' · ':'')+w('段名','Heading')+' '+row.reading.heading:''
 return [versePair(i,lang).title,row?.term,context,item.side,
   item.mode==='source'?w('出处','Source'):item.mode==='diagram'?w('图示','Diagram'):w('正文','Text'),
   item.plain?w('白话','Notes'):'',item.sources?w('依据','Sources')+' '+[1,2].filter(n=>item.sources&n).join('+'):''].filter(Boolean).join(' · ')
}
export function positionsNote(items,lang=timeLang()){
 return items?word('多处收藏将替换为以下 '+items.length+' 处。','Replace saved positions with '+items.length+' entries. ',lang)+items.map(p=>positionLabel(p,lang)).join(' / '):word('文件未含多处收藏，本机保留。','No positions in file. Local positions stay.',lang)
}

// Canonicalise each side before comparing. The union may exceed the storage
// limit while it is being previewed, but never at confirmation.
export function mergeCandidates(local,incoming){
 const rows=new Map()
 const slot=p=>p.pair?[p.pair,p.gloss,p.side]:p.section?[p.section,p.season,p.at]:[p.id,p.side,p.reverse,p.step]
 for(const [origin,items] of [['file',incoming],['local',local]]){
   for(const value of checkedPositions(items)){
     const id=JSON.stringify(value)
     const row=rows.get(id)||{value,file:false,local:false,slot:JSON.stringify(slot(value))}
     row[origin]=true
     rows.set(id,row)
   }
 }
 const list=[...rows.values()]
 const slots=new Map()
 for(const row of list){
   const group=slots.get(row.slot)||{local:false,file:false,different:false}
   group.local||=row.local
   group.file||=row.file
   group.different||=row.local!==row.file
   slots.set(row.slot,group)
 }
 return list.map(row=>{
   const group=slots.get(row.slot)
   return {...row,conflict:group.local&&group.file&&group.different&&list.some(r=>r!==row&&r.slot===row.slot)}
 })
}
export function positionChanges(local,picked){
 const original=new Set(checkedPositions(local).map(p=>JSON.stringify(p)))
 const next=checkedPositions(picked)
 const kept=next.filter(p=>original.has(JSON.stringify(p))).length
 return {kept,added:next.length-kept,removed:original.size-kept}
}

export function positionPicker(host,local,incoming,change){
 const choices=mergeCandidates(local,incoming)
 const note=document.createElement('p')
 note.textContent=word('勾选导入后要保留的多处收藏。默认按文件替换，可同时选两处。','Select positions to keep. File entries are initially selected. Select both to keep both.')
 host.append(note)
 const all=document.createElement('button')
 all.textContent=word('保留两边全部','Keep both sets')
 host.append(all)
 const counts=document.createElement('p');counts.setAttribute('role','status');host.append(counts)
 const inputs=choices.map(row=>{
   const label=document.createElement('label'),box=document.createElement('input')
   box.type='checkbox';box.checked=row.file;box.onchange=refresh
   label.style.cssText='display:flex;align-items:center;gap:10px;min-height:44px'
   const source=row.file&&row.local?word('两边相同','Both'):row.file?word('仅文件','File only'):word('仅本机','Local only')
   label.append(box,source+(row.conflict?word(' · 同处不同状态',' · Different state'):'')+' · '+positionLabel(row.value))
   host.append(label)
   return box
 })
 function refresh(){
   const picked=choices.filter((_,i)=>inputs[i].checked).map(row=>row.value)
   const valid=picked.length<=100
   counts.textContent=picked.length+' / 100'
   if(valid){
     const {kept,added,removed}=positionChanges(local,picked)
     counts.textContent+=word(' · 本机保留 '+kept+' · 新增 '+added+' · 将移除 '+removed,
       ' · Keep '+kept+' · Add '+added+' · Remove '+removed)
   }
   change(valid?checkedPositions(picked):null)
 }
 all.onclick=()=>{for(const box of inputs)box.checked=true;refresh()}
 refresh()
 return ()=>{all.disabled=true;for(const box of inputs)box.disabled=true}
}
