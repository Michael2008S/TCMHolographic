import {resumeShelf,shelfMetadata,resumeUpdate} from './libraryResume.js'
import {migrationPanel} from './migrationPanel.js'
import {restorePriority,unchangedShelf,undoBookmarks,bookmarkData,resumePreview,placeFormat,onlyBookmarks,bookmarkUpdates} from './migration.js'
import {positionsKey,readPositions,checkedPositions,positionLabel,positionsNote} from './libraryPositions.js'
import {courseKey,checkedCourses,readCourses,courseLabel,refreshCourseHome} from './coursePlaces.js'
import {wristGlosses} from './wristGuide.js'
import {digitRows} from './verseDigits.js'
import {keysForPair,verseKey,checkedPlaces,readPlaces,refreshVerseHome} from './versePlaces.js'
import {versePair,pairIds} from './verseCatalog.js'
import {word} from './timeWords.js'
import {pins,cleanPins,pinKey} from './trail.js'
import {stories} from './explore.js'
import {read as cleanProgress,storageKey,withLibraryLock} from './learning.js'
import {openCombined} from './combinedPanel.js'
import {cleanPaths,readPaths,pathKey,routeName} from './networkPaths.js'
import {cleanVisits} from './visits.js'
import {records,choice} from './journal.js'
import pkg from '../package.json' with {type:'json'}
const {version}=pkg
const $=id=>document.getElementById(id)
const prefix='guanluo.library.v1.',last=prefix+'last',undo=prefix+'undo'
const ids=stories.map(s=>s[0])
const key=id=>prefix+'star.'+id
const valid=id=>typeof id==='string'&&ids.includes(id)

// The undo source is itself mutable. A count or timestamp would miss edits
// that keep the number of bookmarks unchanged.
const covered=new Set([undo,resumeShelf,last,pinKey,storageKey,pathKey,verseKey,courseKey,positionsKey,records,choice,...ids.map(key)])
export function backupStamp(store){
 const bytes=[...covered].map(k=>[k,store.getItem(k)])
 return {undo:bytes[0][1],matches:()=>bytes.every(([k,v])=>store.getItem(k)===v)}
}
export function parseBackup(value){
 const {format,edition,stars,current,progress}=value
 if(format!=='guanluo/1'||typeof edition!=='string'||edition.length>96||!Array.isArray(stars)||!stars.every(valid)||
   (current!==null&&!valid(current))||!['courses','scores','prefs'].every(k=>progress?.[k]&&typeof progress[k]==='object'&&!Array.isArray(progress[k])))throw Error('无法识别备份')
 if(progress.version!==1)throw Error('版本不兼容')
 const clean=cleanProgress(progress)
 for(const k of ['courses','scores','prefs']){
   if(Object.keys(clean[k]).length!==Object.keys(progress[k]).length)throw Error('版本不兼容')
 }
 return {format,edition,...shelfMetadata(value),stars:[...new Set(stars)],current,progress:clean,map:cleanPins(value.map??[]),
   ...(Object.hasOwn(value,'networkPaths')?{networkPaths:cleanPaths(value.networkPaths)}:{}),
   ...(Object.hasOwn(value,'positions')?{positions:checkedPositions(value.positions)}:{}),
   ...(Object.hasOwn(value,'verses')?{verses:checkedPlaces(value.verses)}:{}),
   ...(Object.hasOwn(value,'coursePlaces')?{coursePlaces:checkedCourses(value.coursePlaces)}:{}),
   ...(Object.hasOwn(value,'visits')?{visits:cleanVisits(value.visits)}:{})}
}
export function bookmarkSummary(data,lang){
 const w=(zh,en)=>word(zh,en,lang)
 return (data.verses?w('将用 '+data.verses.length+' 组对读书签覆盖本机书签。','Reading bookmarks will be replaced ('+data.verses.length+'). '):w('此备份没有对读书签，保留本机书签。','No reading bookmarks field. Local reading bookmarks stay. '))+
   (data.coursePlaces?w('将用 '+data.coursePlaces.length+' 个试读书签覆盖本机试读位置。','Lesson bookmarks will be replaced ('+data.coursePlaces.length+'). '):w('此备份没有试读书签，保留本机试读位置。','No lesson bookmarks field. Local lesson bookmarks stay. '))+positionsNote(data.positions,lang)
}
function backupSummary(data){
 const {stars,map,progress,networkPaths:paths,visits}=data
 const courses=Object.keys(progress.courses).length,scores=Object.keys(progress.scores).length
 return word('将用 '+stars.length+' 个收藏、'+map.length+' 个地图主题、'+courses+' 门课程、'+scores+' 条答题记录及偏好覆盖本机记录。保留一份覆盖前副本。',
   'Replace local records and preferences with saved questions ('+stars.length+'), map topics ('+map.length+'), courses ('+courses+') and quiz scores ('+scores+'). One undo copy will be kept. ')+
   (paths?word('本次导入含 '+paths.length+' 条收藏的关系路径，将覆盖本机收藏的路径。','Saved paths will be replaced ('+paths.length+'). '):word('此备份没有关系路径，保留当前路径收藏。','Local paths stay. '))+
   bookmarkSummary(data)+
   (visits?word('另含 '+visits.saved.length+' 个位置和 '+visits.recent.length+' 条自动足迹，将覆盖本机足迹及探索进度并暂停自动记录。',
     'Replace positions ('+visits.saved.length+'), visits ('+visits.recent.length+') and exploration progress. Pause automatic logging.'):
     word('此备份没有足迹数据，保留当前足迹与自动记录设置。','Local visits and logging settings stay.'))
}
// Use a journaled write. Release space first and restore the original keys
// on quota failure, including the previous undo copy.
// Only the local undo path may use a guard. Ignore any guard in a file.
export function undoBackup(store,raw){
 return restorePriority(store,parseBackup(raw),raw.resumeGuard)
}
export function replaceBackup(store,before,data){
 // Undo only the categories this import actually changes. A second undo
 // must not acquire newer bookmarks when the file omitted those fields.
 const previous={...before}
 for(const field of ['networkPaths','verses','coursePlaces','positions','visits']){
   if(!Object.hasOwn(data,field)||data[unchangedShelf]===field)delete previous[field]
 }
 const prior=before.resumeShelf
 if(prior&&!previous[prior]){
   if(data.resumeShelf&&before[prior]?.length)previous.resumeGuard={shelf:prior,first:before[prior][0]}
   delete previous.resumeShelf
 }
 const updates=[
   [undo,JSON.stringify(previous)],...resumeUpdate(store,data),
   ...ids.map(id=>[key(id),data.stars.includes(id)?'1':null]),
   [last,data.current],[pinKey,JSON.stringify(data.map)],
   [storageKey,JSON.stringify(data.progress)]
 ]
 if(data.networkPaths)updates.push([pathKey,data.networkPaths.length?JSON.stringify(data.networkPaths):null])
 if(data.verses&&data[unchangedShelf]!=='verses')updates.push([verseKey,data.verses.length?JSON.stringify(data.verses):null])
 if(data.positions&&data[unchangedShelf]!=='positions')updates.push([positionsKey,data.positions.length?JSON.stringify(data.positions):null])
 if(data.coursePlaces&&data[unchangedShelf]!=='coursePlaces')updates.push([courseKey,data.coursePlaces.length?JSON.stringify(data.coursePlaces):null])
 if(data.visits)updates.push([records,JSON.stringify(data.visits)],[choice,null])
 applyChanges(store,updates)
}
function applyChanges(store,updates){
 const changes=updates.map(([k,v])=>[k,v,store.getItem(k)]).filter(([,v,old])=>v!==old)
 const puts=([k,v])=>v==null?store.removeItem(k):store.setItem(k,v)
 const cost=([,v,old])=>(v?.length||0)-(old?.length||0)
 changes.sort((a,b)=>cost(a)-cost(b))
 let done=0
 try{for(const pair of changes){puts(pair);done++}}
 catch(err){
   for(const [k,,old] of changes.slice(0,done).reverse())puts([k,old])
   throw err
 }
}
export function library(landing,tutor,dialog,toast,journal,openNetwork,openPair,openCourse,tools){
 const study=tutor.study
 let current=null,pending
 const staleNotice=()=>word('本机记录或恢复副本已更新。请重新预览后确认。','Records or the undo copy changed. Preview again.')
 function dismiss(note=''){
   pending=null
   const button=$('acceptBackup')
   if(!button)return
   button.hidden=true;button.disabled=false;button.onclick=null
   $('cancelBackup').hidden=true
   $('courseImportPreview')?.remove()
   $('summary').textContent=note
 }
 function read(k){try{return localStorage.getItem(k)}catch{return null}}
 function save(k,v){
   try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}
   catch{toast(word('本机存储不可用，请检查浏览器设置或可用空间。','Storage unavailable. Check settings and free space.'));return false}
 }
 function snapshot(withVisits=false,withoutPlaces=false){
   const id=read(last)
   // The event for an update in another tab may not have arrived yet.
   const map=withVisits?cleanPins(JSON.parse(localStorage.getItem(pinKey)??'[]')):pins()
   const progress=withVisits?cleanProgress(JSON.parse(localStorage.getItem(storageKey)??'null')):study.snapshot()
   return {format:'guanluo/1',edition:version,map,stars:ids.filter(i=>read(key(i))),current:valid(id)?id:null,progress,...(withVisits?{visits:journal.snapshot(),networkPaths:readPaths(localStorage),...(withoutPlaces?{}:{verses:readPlaces(localStorage),coursePlaces:readCourses(localStorage),positions:readPositions(localStorage),...(read(resumeShelf)?{resumeShelf:read(resumeShelf)}:{})})}:{})}
 }
 function visitLink(id,label){
   return `<button data-story="${id}">${label||stories.find(s=>s[0]===id)[1]} <span>↗</span></button>`
 }
 function star(){
   if(!$('star'))return
   const active=Boolean(read(key(current)))
   $('star').textContent=active?'★ 已收藏':'☆ 收藏'
   $('star').setAttribute('aria-pressed',String(active))
 }
 $('insight').addEventListener('visit',e=>{
   current=e.detail
   if(read(choice)==='yes')save(last,current)
   const next=ids[(ids.indexOf(current)+1)%ids.length]
   $('insight').insertAdjacentHTML('beforeend',`<div class="links"><button id="star"></button><button data-story="${current}">再看一次</button><button data-story="${next}">下一问 →</button></div>`)
   star()
   $('star').onclick=()=>{save(key(current),read(key(current))?null:'1');star()}
 })
 window.addEventListener('storage',e=>{
   if(pending&&(!e.key||covered.has(e.key)))dismiss(staleNotice())
   if(!e.key||e.key.startsWith(prefix)){
     star()
     if($('savedList')&&$('dialog').open){list();$('revert').hidden=!read(undo)}
   }
 })
 async function forgetBookmarks(next,expected,all=false,course=false,pinned=false){
   dismiss()
   const host=$('savedList')
   host.setAttribute('aria-busy','true')
   try{
     await withLibraryLock(()=>{
       if(!expected.matches()){dismiss(staleNotice());return}
       const updates=[[pinned?positionsKey:course?courseKey:verseKey,next.length?JSON.stringify(next):null]]
       const shelf=pinned?'positions':course?'coursePlaces':'verses'
       const storage=pinned?positionsKey:course?courseKey:verseKey
       if(all||read(resumeShelf)===shelf&&JSON.stringify(JSON.parse(read(storage)||'[]')[0])!==JSON.stringify(next[0]))updates.push([resumeShelf,null])
       if(all)updates.push([courseKey,null],[positionsKey,null])
       if(all)updates.push(...ids.map(id=>[key(id),null]),[last,null],[pathKey,null])
       if(expected.undo!==null){
         let value=null
         try{
           const raw=JSON.parse(expected.undo)
           const {resumeGuard,...fields}=raw
           const backup=raw.format===placeFormat?onlyBookmarks(fields):parseBackup(raw)
           if(resumeGuard&&!all&&resumeGuard.shelf!==shelf)backup.resumeGuard=resumeGuard
           if(all||pinned)delete backup.positions
           if(!course&&!pinned||all)delete backup.verses
           if(course||all)delete backup.coursePlaces
           if(backup.resumeShelf&&!backup[backup.resumeShelf])delete backup.resumeShelf
           if(all&&backup.format!==placeFormat){backup.networkPaths=[];backup.stars=[];backup.current=null}
           if(backup.format!==placeFormat||backup.verses||backup.coursePlaces||backup.positions)value=JSON.stringify(backup)
         }catch{/* Never reuse a damaged undo copy. */}
         updates.push([undo,value])
       }
       applyChanges(localStorage,updates)
       refreshVerseHome();refreshCourseHome();journal.refresh()
     })
   }catch{toast(word('移除失败。请检查本机存储或可用空间。','Removal failed. Check storage and free space.'))}
   finally{host.removeAttribute('aria-busy')}
   star()
   if($('savedList')){list();$('revert').hidden=!read(undo)}
 }
 function bookmarks(){
   const host=$('savedList')
   let places
   try{places=readPlaces(localStorage)}
   catch{
     const warning=document.createElement('p')
     warning.textContent=word('对读书签无法读取，原记录保留。','Cannot read bookmarks. Originals kept.')
     host.append(warning)
     return
   }
   if(!places.length)return
   const header=document.createElement('h3')
   header.textContent=word('原典对读 · ','Reading bookmarks · ')+places.length
   host.append(header)
   for(const item of places){
     const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button')
     row.className='verseLibrary'
     open.textContent=versePair(pairIds.indexOf(item.pair)).title+(item.plain?word(' · 白话',' · Notes'):'')
     if(item.gloss){
       const n=pairIds.indexOf(item.pair),pos=keysForPair(n).indexOf(item.gloss)
       const row=n===0?wristGlosses()[pos]:digitRows(undefined,n)[pos]
       open.textContent+=' · '+(row.part||'')+row.term
     }
     open.onclick=()=>openPair(item)
     remove.textContent=word('移除','Remove')
     remove.setAttribute('aria-label',remove.textContent+' '+open.textContent)
     remove.onclick=()=>{
       let expected
       try{expected=backupStamp(localStorage)}catch{toast(word('本机记录无法读取。','Cannot read local records.'));return}
       if(!confirm(word('移除这组对读书签？','Remove this bookmark?')))return
       if(read(verseKey)!==JSON.stringify(places)){list();toast(word('书签已更新，请重试。','Bookmarks changed. Try again.'));return}
       forgetBookmarks(places.filter(p=>p!==item),expected)
     }
     row.append(open,remove)
     host.append(row)
   }
 }
 function courseMarks(){
   const host=$('savedList')
   let places
   try{places=readCourses(localStorage)}catch{
     const warning=document.createElement('p')
     warning.textContent=word('试读书签无法读取或版本不符。已保留原记录。','Incompatible lesson bookmark. Originals kept.')
     host.append(warning)
     return
   }
   if(!places.length)return
   const header=document.createElement('h3')
   header.textContent=word('试读书签 · ','Saved lessons · ')+places.length
   host.append(header)
   for(const item of places){
     const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button')
     row.className='courseLibrary'
     open.textContent=courseLabel(item)
     const changed=()=>{list();toast(word('试读位置已更新，请重试。','Saved places changed. Try again.'))}
     open.onclick=()=>read(courseKey)===JSON.stringify(places)?openCourse(item,true):changed()
     remove.textContent=word('移除','Remove')
     remove.setAttribute('aria-label',remove.textContent+' '+open.textContent)
     remove.onclick=()=>{
       let expected
       try{expected=backupStamp(localStorage)}catch{toast(word('本机记录无法读取。','Cannot read local records.'));return}
       if(!confirm(word('移除这个试读书签？','Remove this saved lesson?')))return
       if(read(courseKey)!==JSON.stringify(places))return changed()
       forgetBookmarks(places.filter(p=>p!==item),expected,false,true)
     }
     row.append(open,remove)
     host.append(row)
   }
 }
 function list(){
   const {stars,current}=snapshot()
   $('savedList').innerHTML=(current?visitLink(current,word('接着看 · ','Resume · ')+stories.find(s=>s[0]===current)[1]):'')+
    '<h3>'+word('收藏的问题 · ','Saved questions · ')+stars.length+'</h3>'+(stars.map(id=>visitLink(id)).join('')||'<p>'+word('打开首页「好奇一问」，点 ☆ 收藏喜欢的问题。','Open a question from Home and tap ☆ to save it.')+'</p>')
   bookmarks()
   courseMarks()
   try{
     const positions=readPositions(localStorage),expected=backupStamp(localStorage)
     const host=$('savedList')
     if(positions.length){
       const title=document.createElement('h3')
       title.textContent=word('多处收藏','Pinned positions')+' · '+positions.length+'/100'
       host.append(title)
     }
     positions.forEach((item,i)=>{
       const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button')
       row.className='verseLibrary pinnedPlace'
       open.textContent=positionLabel(item)
       open.onclick=()=>expected.matches()?(item.section?tools.openSeason(item):item.pair?openPair(item):openCourse(item,true)):list()
       remove.textContent=word('移除','Remove')
       remove.setAttribute('aria-label',remove.textContent+' '+open.textContent)
       remove.onclick=()=>forgetBookmarks(positions.filter((_,n)=>n!==i),expected,false,false,true)
       row.append(open,remove);host.append(row)
     })
   }catch{toast(word('无法读取多处收藏。','Cannot read pinned positions.'))}
   let paths
   try{paths=readPaths(localStorage)}
   catch{$('savedList').insertAdjacentHTML('beforeend','<p>'+word('无法读取关系路径，请检查版本和本机存储。','Cannot read paths. Check the version and local storage.')+'</p>');return}
   if(paths.length){
     const buttons=paths.map((path,index)=>'<button data-saved-path="'+index+'">'+routeName(path)+'<span>'+path.via.length+word(' 步',' steps')+' ↗</span></button>')
     $('savedList').insertAdjacentHTML('beforeend','<h3>'+word('收藏的关系路径 · ','Saved paths · ')+paths.length+'</h3><button id="combinePaths">'+word('组合个人关系地图','Build a personal map')+' <span>'+word('选择路径','Choose paths')+' ↗</span></button>'+buttons.join(''))
     $('combinePaths').onclick=()=>openCombined({paths,dialog,back:()=>$('saved').click(),open({from,to,side}){
       $('dialog').close();openNetwork(from,to,'3d',null,side)
     }})
     for(const b of $('savedList').querySelectorAll('[data-saved-path]'))b.onclick=()=>{
       const {from,to,side}=paths[+b.dataset.savedPath]
       $('dialog').close()
       openNetwork(from,to,'3d',null,side)
     }
   }
 }
 // A removed place must not reappear when the user undoes an import.
 journal.onErase((all=false)=>{
   if(all&&!save(last,null))return false
   dismiss()
   const raw=read(undo)
   if(!raw)return true
   try{
     const original=JSON.parse(raw)
     if(original.format===placeFormat)return true
     const backup=parseBackup(original)
     if(original.resumeGuard)backup.resumeGuard=original.resumeGuard
     if(all)backup.current=null
     else if(!backup.visits)return true
     delete backup.visits
     return save(undo,JSON.stringify(backup))
   }catch{return save(undo,null)}
 })
 function refresh(){
   tutor.close()
   study.refresh()
   window.dispatchEvent(new Event('guanluo:interests'))
   journal.refresh();refreshVerseHome();refreshCourseHome();star()
 }
 function writePlaces(v){applyChanges(localStorage,bookmarkUpdates(localStorage,v,undo))}
 const favorites=()=>ids.filter(i=>read(key(i)))
 $('saved').onclick=()=>{
   dismiss()
   dialog(word('我的收藏','Saved'),`<div class="links"><button id="moveData">${word('分类迁移与恢复','Move and restore')} ↗</button></div><section class="visitLog"></section><div id="savedList"></div><h3>${word('本机备份','Local backup')}</h3>
   <p>${word('包含收藏的问题、关系路径、多处收藏、对读书签、试读书签、兴趣、探索进度、手动位置和足迹、上次看的问题、学习进度、测验统计和偏好。请妥善保管文件。不含年轮、打卡、录音、对话、复核笔记或自动记录授权。讲解与对照另在「科普创作 → 我的作品」备份。观察档案请在「七天回顾 → 数据与隐私」单独管理。','Includes saved questions and paths, pinned positions, reading and lesson bookmarks, interests, exploration progress, positions, visits, the last question, course progress, quiz scores and preferences. Keep this file private. It excludes body records, check-ins, recordings, chats, review notes and consent to automatic logging. Back up works and comparisons in My works. Manage personal observations in Data & privacy.')}</p>
   <div class="links"><button id="backup">${word('导出备份','Export backup')}</button><button id="restore">${word('导入备份','Import backup')}</button><button id="revert" hidden>${word('恢复导入前记录','Undo import')}</button><button id="eraseStars">${word('清空收藏','Clear saved items')}</button></div>
   <input type="file" hidden id="backupFile" accept=".json"><p id="summary" role="status"></p><button hidden id="acceptBackup">${word('确认覆盖','Confirm replacement')}</button><button hidden id="cancelBackup">${word('取消','Cancel')}</button>`)
   $('moveData').onclick=()=>{
     dismiss()
     migrationPanel(dialog,{...tools,parseBackup,openPair,resume:item=>openCourse(item,true),
       stamp:()=>backupStamp(localStorage),snapshot:()=>snapshot(true,true),writePlaces,
       writeRecords:(before,data)=>replaceBackup(localStorage,before,data),refresh})
   }
   journal.mount($('detail').querySelector('.visitLog'))
   list()
   $('revert').hidden=!read(undo)
   $('backup').onclick=()=>{
     let contents
     try{contents=JSON.stringify(snapshot(true))}
     catch{$('summary').textContent=word('本机记录无法完整读取。未导出，请检查存储设置。','Could not read all local records. Nothing exported. Check storage settings.');return}
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([contents],{type:'application/json'}))
     a.download='观络-本机备份.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   }
   const button=$('acceptBackup')
   const active=token=>token===pending&&button.isConnected&&$('dialog').open
   const failure=word('未能导入。请检查本机记录、可用空间或浏览器设置。','Import failed. Check records, space and browser settings.')
   $('cancelBackup').onclick=()=>dismiss(word('已取消。未覆盖任何记录。','Cancelled. Records kept.'))
   $('restore').onclick=()=>{dismiss();$('backupFile').click()}
   $('eraseStars').onclick=()=>{
     let expected
     try{expected=backupStamp(localStorage)}catch{toast(word('本机记录无法读取。','Cannot read local records.'));return}
     if(!confirm(word('清空收藏的问题、关系路径、多处收藏、对读与试读书签和上次的问题？探索足迹、学习记录和已导出的文件将保留。','Clear saved questions, paths, pinned positions, reading and lesson bookmarks and the last question? Visits, learning history and exported files will stay.')))return
     forgetBookmarks([],expected,true)
   }
   async function preview(file){
     dismiss()
     let token
     try{
       token=pending=backupStamp(localStorage)
       $('cancelBackup').hidden=false
       const text=file?(file.size<=512000?await file.text().catch(()=>''):''):token.undo
       if(!active(token))return
       if(!token.matches())return dismiss(staleNotice())
       const raw=JSON.parse(text)
       const positions=raw.format===placeFormat
       const data=positions?(file?onlyBookmarks(raw):undoBookmarks(localStorage,raw)):(file?parseBackup(raw):undoBackup(localStorage,raw))
       $('summary').textContent=positions?
         word('只恢复书签。其他收藏与足迹保留。','Only bookmarks will change. Saved items and visits stay. ')+bookmarkSummary(data)+resumePreview(bookmarkData(localStorage),data):
         backupSummary(data)+resumePreview(bookmarkData(localStorage),data)
       const panel=document.createElement('details'),title=document.createElement('summary')
       panel.id='courseImportPreview'
       title.textContent=word('逐项核对私人位置、机位和图层','Check private positions, angles and layers')
       panel.append(title)
       for(const [label,snapshot] of [[word('本机','Local'),bookmarkData(localStorage)],[word('导入','Incoming'),data]]){
         for(const place of [...snapshot.coursePlaces||[],...snapshot.positions||[]]){
           const p=document.createElement('p')
           p.style.overflowWrap='anywhere'
           p.textContent=[label,positionLabel(place),place.solo===true&&word('单看','Isolated'),place.solo===false&&word('整体','Together'),JSON.stringify(place)].filter(Boolean).join(' · ')
           panel.append(p)
         }
       }
       if(panel.childElementCount>1)$('summary').after(panel)
       button.hidden=false
       button.onclick=async()=>{
         if(!active(token)||button.disabled)return
         button.disabled=true
         $('summary').textContent=word('正在核对本机记录…','Checking local records…')
         try{
           await withLibraryLock(()=>{
             if(!active(token))return
             if(!token.matches())return dismiss(staleNotice())
             const before=positions?null:snapshot(true)
             if(!token.matches())return dismiss(staleNotice())
             if(positions)writePlaces(data)
             else replaceBackup(localStorage,before,data)
             dismiss(word('已恢复。重新打开应用后所有偏好生效。','Restored. Reopen the app to apply all preferences.'))
             // A second queued write could overwrite a later import.
             refresh();list();$('revert').hidden=false
           })
         }catch{if(active(token))dismiss(failure)}
       }
     }catch{if(!token||active(token))dismiss(token?word('文件损坏、过大或版本不兼容。未覆盖任何记录。','Damaged, oversized or incompatible file. Original records kept.'):failure)}
   }
   $('revert').onclick=()=>preview()
   $('backupFile').onchange=e=>{
     const f=e.target.files[0]
     e.target.value=''
     if(f)preview(f)
   }
 }
 return favorites
}
