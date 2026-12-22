import {verseKey,checkedPlaces,readPlaces,refreshVerseHome} from './versePlaces.js'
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
const covered=new Set([undo,last,pinKey,storageKey,pathKey,verseKey,records,choice,...ids.map(key)])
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
 return {format,edition,stars:[...new Set(stars)],current,progress:clean,map:cleanPins(value.map??[]),
   ...(Object.hasOwn(value,'networkPaths')?{networkPaths:cleanPaths(value.networkPaths)}:{}),
   ...(Object.hasOwn(value,'verses')?{verses:checkedPlaces(value.verses)}:{}),
   ...(Object.hasOwn(value,'visits')?{visits:cleanVisits(value.visits)}:{})}
}
// Use a journaled write. Release space first and restore the original keys
// on quota failure, including the previous undo copy.
export function replaceBackup(store,before,data){
 const updates=[
   [undo,JSON.stringify(before)],
   ...ids.map(id=>[key(id),data.stars.includes(id)?'1':null]),
   [last,data.current],[pinKey,JSON.stringify(data.map)],
   [storageKey,JSON.stringify(data.progress)]
 ]
 if(data.networkPaths)updates.push([pathKey,data.networkPaths.length?JSON.stringify(data.networkPaths):null])
 if(data.verses)updates.push([verseKey,data.verses.length?JSON.stringify(data.verses):null])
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
export function library(landing,tutor,dialog,toast,journal,openNetwork,openPair){
 const study=tutor.study
 let current=null,pending
 const changed=word('本机记录或恢复副本已更新。请重新预览后确认。','Records or the undo copy changed. Preview again.')
 function dismiss(note=''){
   pending=null
   const button=$('acceptBackup')
   if(!button)return
   button.hidden=true;button.disabled=false;button.onclick=null
   $('cancelBackup').hidden=true
   $('summary').textContent=note
 }
 function read(k){try{return localStorage.getItem(k)}catch{return null}}
 function save(k,v){
   try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}
   catch{toast('本机存储不可用，请检查浏览器设置或可用空间。');return false}
 }
 function snapshot(withVisits=false){
   const id=read(last)
   // The event for an update in another tab may not have arrived yet.
   const map=withVisits?cleanPins(JSON.parse(localStorage.getItem(pinKey)??'[]')):pins()
   const progress=withVisits?cleanProgress(JSON.parse(localStorage.getItem(storageKey)??'null')):study.snapshot()
   return {format:'guanluo/1',edition:version,map,stars:ids.filter(i=>read(key(i))),current:valid(id)?id:null,progress,...(withVisits?{visits:journal.snapshot(),networkPaths:readPaths(localStorage),verses:readPlaces(localStorage)}:{})}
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
   if(pending&&(!e.key||covered.has(e.key)))dismiss(changed)
   if(!e.key||e.key.startsWith(prefix)){
     star()
     if($('savedList')&&$('dialog').open){list();$('revert').hidden=!read(undo)}
   }
 })
 async function forgetVerses(next,expected,all=false){
   dismiss()
   const host=$('savedList')
   host.setAttribute('aria-busy','true')
   try{
     await withLibraryLock(()=>{
       if(!expected.matches()){dismiss(changed);return}
       const updates=[[verseKey,next.length?JSON.stringify(next):null]]
       if(all)updates.push(...ids.map(id=>[key(id),null]),[last,null],[pathKey,null])
       if(expected.undo!==null){
         let value=null
         try{
           const backup=parseBackup(JSON.parse(expected.undo))
           delete backup.verses
           if(all){backup.networkPaths=[];backup.stars=[];backup.current=null}
           value=JSON.stringify(backup)
         }catch{/* Never reuse a damaged undo copy. */}
         updates.push([undo,value])
       }
       applyChanges(localStorage,updates)
       refreshVerseHome()
     })
   }catch{toast('移除失败。请检查本机存储或可用空间。')}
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
     open.onclick=()=>openPair(item)
     remove.textContent=word('移除','Remove')
     remove.setAttribute('aria-label',remove.textContent+' '+open.textContent)
     remove.onclick=()=>{
       let expected
       try{expected=backupStamp(localStorage)}catch{toast('本机记录无法读取。');return}
       if(!confirm(word('移除这组对读书签？','Remove this bookmark?')))return
       if(read(verseKey)!==JSON.stringify(places)){list();toast(word('书签已更新，请重试。','Bookmarks changed. Try again.'));return}
       forgetVerses(places.filter(p=>p!==item),expected)
     }
     row.append(open,remove)
     host.append(row)
   }
 }
 function list(){
   const {stars,current}=snapshot()
   $('savedList').innerHTML=(current?visitLink(current,'接着看 · '+stories.find(s=>s[0]===current)[1]):'')+
    '<h3>收藏的问题 · '+stars.length+'</h3>'+(stars.map(id=>visitLink(id)).join('')||'<p>打开首页「好奇一问」，点 ☆ 收藏喜欢的问题。</p>')
   bookmarks()
   let paths
   try{paths=readPaths(localStorage)}
   catch{$('savedList').insertAdjacentHTML('beforeend','<p>无法读取关系路径，请检查版本和本机存储。</p>');return}
   if(paths.length){
     const buttons=paths.map((path,index)=>'<button data-saved-path="'+index+'">'+routeName(path)+'<span>'+path.via.length+' 步 ↗</span></button>')
     $('savedList').insertAdjacentHTML('beforeend','<h3>收藏的关系路径 · '+paths.length+'</h3><button id="combinePaths">组合个人关系地图 <span>选择路径 ↗</span></button>'+buttons.join(''))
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
     const backup=parseBackup(JSON.parse(raw))
     if(all)backup.current=null
     else if(!backup.visits)return true
     delete backup.visits
     return save(undo,JSON.stringify(backup))
   }catch{return save(undo,null)}
 })
 const favorites=()=>ids.filter(i=>read(key(i)))
 $('saved').onclick=()=>{
   dismiss()
   dialog('我的收藏',`<section class="visitLog"></section><div id="savedList"></div><h3>本机备份</h3>
   <p>包含收藏的问题、关系路径、对读书签、兴趣、探索进度、手动位置和足迹、上次看的问题、学习进度、测验统计和偏好。请妥善保管文件。不含年轮、打卡、录音、对话、复核笔记或自动记录授权。讲解与对照另在「科普创作 → 我的作品」备份。观察档案请在「七天回顾 → 数据与隐私」单独管理。</p>
   <div class="links"><button id="backup">导出备份</button><button id="restore">导入备份</button><button id="revert" hidden>恢复导入前记录</button><button id="eraseStars">清空收藏</button></div>
   <input type="file" hidden id="backupFile" accept=".json"><p id="summary" role="status"></p><button hidden id="acceptBackup">确认覆盖</button><button hidden id="cancelBackup">取消</button>`)
   journal.mount($('detail').querySelector('.visitLog'))
   list()
   $('revert').hidden=!read(undo)
   $('backup').onclick=()=>{
     let contents
     try{contents=JSON.stringify(snapshot(true))}
     catch{$('summary').textContent='本机记录无法完整读取。未导出，请检查存储设置。';return}
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([contents],{type:'application/json'}))
     a.download='观络-本机备份.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   }
   const button=$('acceptBackup')
   const active=token=>token===pending&&button.isConnected&&$('dialog').open
   const failure='未能导入。请检查本机记录、可用空间或浏览器设置。'
   $('cancelBackup').onclick=()=>dismiss('已取消。未覆盖任何记录。')
   $('restore').onclick=()=>{dismiss();$('backupFile').click()}
   $('eraseStars').onclick=()=>{
     let expected
     try{expected=backupStamp(localStorage)}catch{toast('本机记录无法读取。');return}
     if(!confirm('清空收藏的问题、关系路径、对读书签和上次的问题？探索足迹、学习记录和已导出的文件将保留。'))return
     forgetVerses([],expected,true)
   }
   async function preview(file){
     dismiss()
     let token
     try{
       token=pending=backupStamp(localStorage)
       $('cancelBackup').hidden=false
       const text=file?(file.size<=512000?await file.text().catch(()=>''):''):token.undo
       if(!active(token))return
       if(!token.matches())return dismiss(changed)
       const data=parseBackup(JSON.parse(text))
       $('summary').textContent=`将用 ${data.stars.length} 个收藏、${data.map.length} 个地图主题、${Object.keys(data.progress.courses).length} 门课程、${Object.keys(data.progress.scores).length} 条答题记录及偏好覆盖本机记录。保留一份覆盖前副本。`
       $('summary').textContent+=data.networkPaths?'本次导入含 '+data.networkPaths.length+' 条收藏的关系路径，将覆盖本机收藏的路径。':'此备份没有关系路径，保留当前路径收藏。'
       $('summary').textContent+=data.verses?'将用 '+data.verses.length+' 组对读书签覆盖本机书签。':'此备份没有对读书签，保留本机书签。'
       $('summary').textContent+=data.visits?
         `另含 ${data.visits.saved.length} 个位置和 ${data.visits.recent.length} 条自动足迹，将覆盖本机足迹及探索进度并暂停自动记录。`:'此备份没有足迹数据，保留当前足迹与自动记录设置。'
       button.hidden=false
       button.onclick=async()=>{
         if(!active(token)||button.disabled)return
         button.disabled=true
         $('summary').textContent='正在核对本机记录…'
         try{
           await withLibraryLock(()=>{
             if(!active(token))return
             if(!token.matches())return dismiss(changed)
             const before=snapshot(true)
             if(!token.matches())return dismiss(changed)
             replaceBackup(localStorage,before,data)
             dismiss('已恢复。重新打开应用后所有偏好生效。')
             tutor.close()
             // The journal already persisted progress. A second queued write
             // could overwrite a later import, so only refresh the live view.
             study.refresh()
             window.dispatchEvent(new Event('guanluo:interests'))
             journal.refresh();refreshVerseHome();star();list();$('revert').hidden=false
           })
         }catch{if(active(token))dismiss(failure)}
       }
     }catch{if(!token||active(token))dismiss(token?'文件损坏、过大或版本不兼容。未覆盖任何记录。':failure)}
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
