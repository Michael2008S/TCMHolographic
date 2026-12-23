import {shelves,resumeShelf,shelfMetadata,resumeUpdate} from './libraryResume.js'
import rows from '../data/za-field-names.json' with {type:'json'}
import pkg from '../package.json' with {type:'json'}
import {verseKey,checkedPlaces,readPlaces} from './versePlaces.js'
import {positionsKey,readPositions,checkedPositions,positionsNote,positionLabel} from './libraryPositions.js'
import {courseKey,checkedCourses,readCourses} from './coursePlaces.js'
import {withLibraryLock} from './learning.js'
import {withDraftLock} from './draftStorage.js'
import {inventory,exportWorks,archiveLimit,planRestore,applyRestore} from './workArchive.js'
import {readFieldView,fieldFileLimit} from './fieldFile.js'
import {fieldName} from './fieldSearch.js'
import {timeLang,word} from './timeWords.js'

const w=(s,t)=>word(s,t)
export const placeFormat='guanluo-places/1'
const invalid=()=>{throw Error(w('文件与所选分类或版本不符。','The file does not match this category or version.'))}
export function bookmarkData(store){
 const values={format:placeFormat,edition:pkg.version,verses:readPlaces(store),coursePlaces:readCourses(store),positions:readPositions(store)}
 const key=store.getItem(resumeShelf)
 if(['positions','coursePlaces','verses'].includes(key)&&values[key].length)values.resumeShelf=key
 return values
}
export function onlyBookmarks(v){
 if(!v||![placeFormat,'guanluo/1'].includes(v.format)||typeof v.edition!=='string'||v.edition.length>96||
   !Object.hasOwn(v,'verses')&&!Object.hasOwn(v,'coursePlaces')&&!Object.hasOwn(v,'positions'))invalid()
 if(v.format===placeFormat&&Object.keys(v).some(k=>!['edition','format','verses','coursePlaces','positions','resumeShelf'].includes(k)))invalid()
 return {format:placeFormat,edition:v.edition,...shelfMetadata(v),
   ...(Object.hasOwn(v,'positions')?{positions:checkedPositions(v.positions)}:{}),
   ...(Object.hasOwn(v,'verses')?{verses:checkedPlaces(v.verses)}:{}),
   ...(Object.hasOwn(v,'coursePlaces')?{coursePlaces:checkedCourses(v.coursePlaces)}:{})}
}
export function onlyRecords(value){
 if(value?.format!=='guanluo/1')invalid()
 const {verses,coursePlaces,positions,resumeShelf,...out}=value
 return out
}
// A bookmark-only import never writes tracking consent, shelf progress or
// works, even when the user later restores the local undo copy.
export const unchangedShelf=Symbol('unchangedShelf')
export function bookmarkUpdates(store,data,undo){
 const before=bookmarkData(store),changes=[]
 for(const [field,key] of [['verses',verseKey],['coursePlaces',courseKey],['positions',positionsKey]]){
   if(!Object.hasOwn(data,field)||data[unchangedShelf]===field){delete before[field];continue}
   const values=data[field]
   changes.push([key,values.length?JSON.stringify(values):null])
 }
 if(before.resumeShelf&&!before[before.resumeShelf]){
   // Keep a conditional reference only in the local undo copy. Never
   // restore an old list over edits on a shelf omitted by this import.
   if(data.resumeShelf)before.resumeGuard={shelf:before.resumeShelf,first:bookmarkData(store)[before.resumeShelf][0]}
   delete before.resumeShelf
 }
 return [[undo,JSON.stringify(before)],...changes,...resumeUpdate(store,data)]
}
export function undoBookmarks(store,raw){
 const {resumeGuard,...fields}=raw
 const data=onlyBookmarks(fields)
 return restorePriority(store,data,resumeGuard)
}
export function restorePriority(store,data,resumeGuard){
 const key=resumeGuard?.shelf
 if(!shelves.includes(key)||Object.hasOwn(data,key))return data
 const live=bookmarkData(store)[key]
 if(live.length&&JSON.stringify(live[0])===JSON.stringify(resumeGuard.first)){
   data[unchangedShelf]=key
   data[key]=live
   data.resumeShelf=key
 }
 return data
}

export function moveLimit(kind){
 return kind==='works'?archiveLimit:kind==='field'?fieldFileLimit:['records','places'].includes(kind)?512000:0
}
export function moveExport(kind,store,snapshot){
 if(kind==='works')return exportWorks(store,true).text
 const text=JSON.stringify(kind==='places'?bookmarkData(store):kind==='records'?onlyRecords(snapshot()):invalid())
 if(new TextEncoder().encode(text).length>moveLimit(kind))invalid()
 return text
}
export function moveState(kind,store,snapshot){
 if(kind==='works')return inventory(store)
 if(kind==='records')return onlyRecords(snapshot())
 if(kind==='places')return bookmarkData(store)
 if(kind==='field')return null
 invalid()
}
export function countMoved(kind,d){
 if(kind==='works')return w('命名副本 '+d.rows.length+'/96 · 草稿 '+Number(!!d.draft)+' · 对照 '+d.decks.length+'/24',
   'Named copies '+d.rows.length+'/96 · Draft '+Number(!!d.draft)+' · Comparisons '+d.decks.length+'/24')
 if(kind==='places'){
   const count=k=>d[k]?.length??w('保留','unchanged')
   return w('对读 '+count('verses')+' · 试读 '+count('coursePlaces'),'Reading '+count('verses')+' · Lesson '+count('coursePlaces'))
 }
 if(kind==='records'){
   const saved=d.visits?d.visits.saved.length+' / '+d.visits.recent.length:w('保留','unchanged')
   const paths=d.networkPaths?.length??w('保留','unchanged')
   const progress=Object.keys(d.progress.courses).length+' / '+Object.keys(d.progress.scores).length
   return w('收藏 '+d.stars.length+' · 路径 '+paths+' · 地图 '+d.map.length+' · 位置与足迹 '+saved+' · 课程与答题 '+progress,
     'Stars '+d.stars.length+' · Paths '+paths+' · Map '+d.map.length+' · Saved / recent '+saved+' · Courses / results '+progress)
 }
 return ''
}
// The first item can change while selecting an import. Keep the incoming
// resume marker only when its original coordinate remains first.
export function selectedBookmarks(incoming,picked){
 const next={...incoming,positions:checkedPositions(picked)}
 if(next.resumeShelf==='positions'&&JSON.stringify(incoming.positions[0])!==JSON.stringify(next.positions[0]))delete next.resumeShelf
 return next
}
export function resumePreview(before,next){
 const prev=before?.resumeShelf
 const key=next.resumeShelf??(prev&&!Object.hasOwn(next,prev)?prev:undefined)
 const item=key&&(next[key]??before[key])?.[0]
 return item?w(' 首页续读 · ',' Resume on Home · ')+positionLabel(item):w(' 首页不指定优先书签。',' No priority bookmark on Home.')
}
// Compare contents, retaining duplicates and the order inside a story.
// Object property order can differ between app versions.
function difference(before=[],after=before){
 const id=item=>JSON.stringify(item,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
   Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
 const counts=new Map()
 for(const row of before){const key=id(row);counts.set(key,(counts.get(key)||0)+1)}
 let kept=0
 for(const row of after){
   const key=id(row),n=counts.get(key)
   if(n){kept++;counts.set(key,n-1)}
 }
 return [kept,after.length-kept,before.length-kept]
}
export function restoreBreakdown(kind,before,next){
 if(!before||kind==='field')return ''
 const values=d=>kind==='works'?[d.rows,d.draft?[d.draft]:[],d.decks]:
   kind==='places'?[d.verses,d.coursePlaces,d.positions]:
   [d.stars,d.networkPaths,d.map,d.visits?.saved,d.visits?.recent,Object.entries(d.progress.courses),Object.entries(d.progress.scores)]
 const labels=kind==='works'?w('命名副本|草稿|对照','Copies|Draft|Comparisons'):
   kind==='places'?w('对读|试读|多处收藏','Reading|Lesson|Pinned'):
   w('收藏|路径|地图|位置|足迹|课程|答题','Stars|Paths|Map|Saved|Recent|Courses|Results')
 const a=values(before),b=values(next)
 return w(' 逐项核对（保留 / 新增 / 移除） ',' Check each group (kept / added / removed) ')+
   labels.split('|').map((label,i)=>label+' '+difference(a[i],b[i]).join('/')).join(' · ')+w('。','. ')
}
export function movePlan(kind,text,before,parseBackup){
 if(typeof text!=='string'||!text||new TextEncoder().encode(text).length>moveLimit(kind))invalid()
 if(kind==='field'){
   const items=rows.map(([id,name,zh,side])=>({id,name,zh,side}))
   const view=readFieldView(items,text)
   const names=[...new Set([view.current,view.pin].filter(Boolean))].map(item=>fieldName(item,timeLang())+' · ZA-'+item.id)
   return {text,summary:names.join(' / ')+w(' · 同版网格。确认后在分层中打开。',' · Matching mesh. Confirm to open Body layers.')}
 }
 const data=JSON.parse(text)
 if(kind==='works'){
   const changes=planRestore(before,data)
   const {next,added,addDraft,conflicts,skipped,views,saveConflict}=changes
   const summary=w('新增副本 '+added+'，其中同名不同稿 '+conflicts+'，新增草稿 '+Number(addDraft)+'，对照 '+views+'，跳过重复 '+skipped+'。',
     'Add '+added+' copies ('+conflicts+' same name), '+Number(addDraft)+' draft and '+views+' comparisons. Skip '+skipped+' duplicates. ')+
     (saveConflict?w('本机草稿保留，外来草稿另存为副本。','Keep the local draft. Import the other draft as a copy. '):'')+countMoved(kind,next)
   return {summary:summary+restoreBreakdown(kind,before,next),next,empty:!added&&!views&&!addDraft}
 }
 const next=kind==='places'?onlyBookmarks(data):parseBackup(onlyRecords(data))
 const note=kind==='places'?w('只替换文件所含的书签。','Replace only included bookmarks. '):
   w('同时替换偏好与上次的问题。','Also replace preferences and the last question. ')+
   (next.visits?w('自动记录会暂停。','Automatic logging will pause. '):'')
 return {next,summary:w('导入后 · ','After import · ')+countMoved(kind,next)+w('。','. ')+note+
   w('保留一份导入前副本，替换上次的恢复副本。','Replaces the previous undo copy with this pre-import copy.')+restoreBreakdown(kind,before,next)+(kind==='places'?positionsNote(next.positions)+resumePreview(before,next):'')}
}
export function applyMove(kind,store,before,plan,api,valid){
 const lock=kind==='works'?withDraftLock:withLibraryLock
 return lock(()=>{
   if(!valid())return false
   if(kind==='works')applyRestore(store,before,plan.next)
   else if(kind==='places')api.writePlaces(plan.next)
   else if(kind==='records')api.writeRecords(before,plan.next)
   else invalid()
   return true
 })
}
