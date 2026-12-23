import {positionPicker,positionsNote} from './libraryPositions.js'
import {word} from './timeWords.js'
import {downloadText} from './storySheet.js'
import {restoreBreakdown,selectedBookmarks,resumePreview,moveExport,moveState,countMoved,movePlan,applyMove,moveLimit} from './migration.js'

export function migrationPanel(dialog,api){
 const w=(zh,en)=>word(zh,en)
 const categories=[
   ['records',w('收藏与足迹','Saved & visits'),w('收藏问题、关系路径、兴趣地图、位置与足迹、学习进度、测验和偏好。不会带走自动记录授权、书签或作品。','Questions, paths, map, positions, visits, lessons, scores and settings. Excludes logging consent, bookmarks and works.')],
   ['places',w('对读与试读书签','Bookmarks'),w('保留原典组别、腕侧、正反读、幅次、阶段和依据展开状态。可单独读取旧版完整备份中的书签，不带走回答。','Keep reading pair, wrist side, order, step, phase and open sources. Can read just the bookmarks in a full backup. No answers.')],
   ['works',w('讲解与对照作品','Works'),w('命名副本、已存草稿和对照，含署名和作者文字。未保存编辑不在文件中。按原分类备份，合并时跳过重复。','Named copies, saved draft and comparisons with bylines and text. Unsaved edits are excluded. Preserve categories and skip duplicates on import.')],
   ['field',w('全身分层视图','Body layer views'),w('在分层里选好部件、参照和镜头，再保存单个视图文件。只能用完全相同的网格打开，不写入足迹。','Choose parts, reference and camera in Body layers. Save a separate file per view. Reopen only on the same mesh. No visits recorded.')],
   ['private',w('观察档案','Observations'),w('年轮、关注和七天打卡单独管理。明文文件可含日期、感受、定位和备注。只在数据与隐私页读取，备注默认不导出。','Body records, interests and check-ins stay separate. Plain files may include dates, feelings, positions and notes. Use Data & privacy. Notes are excluded by default.')]
 ]
 const control=(id,text)=>'<button id="'+id+'">'+text+'</button>'
 const close=w('回我的收藏','Back to Saved')
 dialog(w('分类迁移与恢复','Move and restore'),'<section id="moveGuide"><p>'+w('先在原设备逐类导出，妥善保管明文文件。换到新设备后选同一类，预览并确认。','Export each category on your old device. Keep plain files private. Select the same category here, preview and confirm.')+
   '</p><details id="moveReceipt"><summary></summary><ul></ul></details><div id="moveKinds" role="group" aria-label="'+w('资料分类','Data categories')+'"></div><h3 id="moveTitle"></h3><p id="moveScope"></p><p id="moveCurrent"></p><div class="links">'+
   control('moveSave',w('导出这一类','Export category'))+control('moveLoad',w('选择文件','Choose file'))+
   control('movePrivate',w('进入数据与隐私','Open Data & privacy'))+'<input type="file" id="moveFile" accept=".json,application/json" hidden></div>'+
   '<p id="moveMessage" role="status"></p><div class="links">'+control('moveApply',w('确认导入','Confirm import'))+
   control('moveCancel',w('取消','Cancel'))+control('moveUndo',w('撤回作品导入','Undo works import'))+
   control('moveRead',w('继续试读','Resume lesson'))+control('moveVerse',w('继续对读','Resume reading'))+'</div>'+
   '<div class="links">'+control('moveBack',close)+control('moveNext',w('下一类','Next category'))+'</div></section>')
 const $=id=>document.getElementById(id)
 const host=$('moveGuide'),modal=$('dialog')
 const file=$('moveFile'),status=$('moveMessage'),apply=$('moveApply'),cancel=$('moveCancel')
 let index,kind,request=0,undo=null,started=false
 const events=new Map()
 function record(id,action,message){
   if(!host.isConnected)return
   if(id){
     const item=events.get(id)||{}
     item[action]=message
     events.set(id,item)
   }
   const box=$('moveReceipt'),list=box.querySelector('ul')
   const n=key=>[...events.values()].filter(row=>row[key]).length
   box.querySelector('summary').textContent=w('本次核对 · 请求导出 '+n('sent')+' 类，已导入 '+n('received')+' 类','Session · Exports requested '+n('sent')+' · Imported '+n('received'))
   list.replaceChildren()
   for(const [key,name] of categories){
     const li=document.createElement('li')
     const row=events.get(key)
     li.textContent=name+' · '+(row?Object.values(row).filter(Boolean).join(' · '):
       ['private','field'].includes(key)?w('在独立页面核对','Check separately'):w('未操作','No activity'))
     list.append(li)
   }
 }
 record()
 const stale=w('本机内容已变。请重新预览。','Local records changed. Preview again.')
 const fail=w('未写入。请核对分类、文件版本、容量及本机权限。','No change. Check the category, version, space and storage permissions.')
 const readable=()=>host.isConnected&&modal.open
 function reset(msg=''){
   ++request
   $('movePositions')?.remove()
   status.textContent=msg
   apply.hidden=cancel.hidden=true
   apply.disabled=false;apply.onclick=null
   file.value=''
   started=false
 }
 function counts(){
   $('moveRead').hidden=$('moveVerse').hidden=true
   $('moveUndo').hidden=kind!=='works'||!undo
   $('moveCurrent').textContent=''
   if(kind==='private'||kind==='field')return
   try{
     const d=moveState(kind,localStorage,api.snapshot)
     $('moveCurrent').textContent=w('本机 · ','This device · ')+countMoved(kind,d)
     if(kind==='places'){
       $('moveRead').hidden=!d.coursePlaces.length
       $('moveVerse').hidden=!d.verses.length
     }
   }catch{$('moveCurrent').textContent=w('当前分类无法读取。','Could not read this category.')}
 }
 function show(i){
   reset()
   index=i
   const [id,title,info]=categories[i]
   kind=id
   $('moveTitle').textContent=(i+1)+' / '+categories.length+'　'+title
   $('moveScope').textContent=info
   for(const el of host.querySelectorAll('[data-move]'))el.setAttribute('aria-pressed',String(el.dataset.move===id))
   $('moveSave').hidden=$('moveLoad').hidden=kind==='private'
   $('movePrivate').hidden=kind!=='private'
   $('moveSave').textContent=kind==='field'?w('进入分层保存视图','Open layers to save a view'):w('导出这一类','Export category')
   $('moveNext').hidden=i===categories.length-1
   counts()
 }
 for(const [i,[id,name]] of categories.entries()){
   const el=document.createElement('button')
   el.textContent=name;el.dataset.move=id;el.onclick=()=>show(i);$('moveKinds').append(el)
 }
 $('moveBack').onclick=()=>{reset();$('saved').click()}
 $('moveNext').onclick=()=>show(index+1)
 $('movePrivate').onclick=()=>{reset();api.privacy()}
 $('moveSave').onclick=()=>{
   reset()
   if(kind==='field')return api.openView()
   try{
     const text=moveExport(kind,localStorage,api.snapshot)
     downloadText('guanluo-'+kind+'.json',text,'application/json')
     record(kind,'sent',w('已请求导出，需检查文件','Download requested. Check the file.'))
     status.textContent=w('已请求下载，请检查文件。','Download requested. Check your files.')
     counts()
   }catch{status.textContent=fail}
 }
 for(const [id,key,callback] of [['moveRead','coursePlaces',api.resume],['moveVerse','verses',api.openPair]])$(id).onclick=()=>{
   reset()
   try{
     const item=moveState('places',localStorage)[key][0]
     if(!item){counts();status.textContent=stale;return}
     callback(item)
   }catch{status.textContent=fail}
 }
 $('moveLoad').onclick=()=>{reset();file.click()}
 cancel.onclick=()=>{
   record(kind,'note',w('取消这次预览','Preview cancelled'))
   reset(w('已取消，没有覆盖记录。','Cancelled. Records kept.'))
 }
 $('moveUndo').onclick=async()=>{
   if(!undo||kind!=='works')return
   reset()
   const at=request
   try{
     const ok=await applyMove('works',localStorage,undo.next,{next:undo.before},api,()=>readable()&&request===at)
     if(ok){record('works','received','');record('works','note',w('已撤回','Undone'));undo=null;counts();status.textContent=w('已撤回本次作品导入。','Works import undone.')}
   }catch{if(request===at)status.textContent=stale}
 }
 file.onchange=async()=>{
   const f=file.files[0]
   reset()
   if(!f)return
   const at=request,here=kind
   started=true
   const active=()=>at===request&&readable()&&kind===here
   let before
   try{
     if(!f.size||f.size>moveLimit(kind))throw Error()
     cancel.hidden=false
     const state=kind==='records'||kind==='places'?api.stamp():null
     before=moveState(kind,localStorage,api.snapshot)
     const text=await f.text()
     if(!active())return
     const still=()=>!state||state.matches()
     if(!still())return reset(stale)
     const plan=movePlan(kind,text,before,api.parseBackup)
     if(plan.empty){record(kind,'note',plan.summary);return reset(plan.summary)}
     counts();status.textContent=plan.summary
     apply.hidden=false
     let freeze
     if(here==='places'&&plan.next.positions&&(before.positions.length||plan.next.positions.length)){
       const host=document.createElement('section')
       host.id='movePositions'
       status.before(host)
       const incoming=plan.next
       const base=plan.summary.slice(0,-(restoreBreakdown(here,before,incoming)+positionsNote(incoming.positions)+resumePreview(before,incoming)).length)
       freeze=positionPicker(host,before.positions,plan.next.positions,picked=>{
         apply.disabled=!picked
         if(!picked){
           status.textContent=w('超过 100 处，取消部分勾选后再确认。','Over 100 positions. Deselect some to continue.')
           return
         }
         plan.next=selectedBookmarks(incoming,picked)
         status.textContent=plan.summary=base+restoreBreakdown(here,before,plan.next)+positionsNote(picked)+resumePreview(before,plan.next)
       })
     }
     apply.onclick=async()=>{
       if(!active()||apply.disabled)return
       apply.disabled=true
       freeze?.()
       try{
         if(here==='field'){
           reset()
           api.openView(plan.text)
           return
         }
         const ok=await applyMove(here,localStorage,before,plan,api,()=>active()&&still())
         if(!active())return
         if(!ok)return reset(stale)
         record(here,'note','')
         record(here,'received',w('已导入 · ','Imported · ')+plan.summary+(here==='places'?w(' 在本类继续对读或试读。',' Resume from Bookmarks.'):''))
         if(here==='works')undo={before,next:plan.next}
         else api.refresh()
         reset(w('已导入。','Imported. ')+(here==='works'?w('退出向导前可撤回本次导入。','Undo is available until you exit.'):
           w('可在收藏中恢复导入前记录。','Restore previous records in Saved.')))
         counts()
       }catch{if(active()){reset(here==='works'?w('作品变化或存储空间不足，未合并。','Works changed or storage is full. Merge cancelled.'):fail);counts()}}
     }
   }catch(e){
     if(active())record(here,'note',w('文件未导入，请核对格式、版本和容量','Skipped. Check file, version and size.'))
     if(active())reset(here==='field'?w('文件无效或网格版本不符，不能套用。','Invalid file or mesh mismatch. View kept.'):
       here==='works'&&/96|24/.test(e.message)?w('合并会超出分类上限。先整理本机作品。','Category limit exceeded. Organise local works first.'):fail)
   }
 }
 function external(){
   if(started&&kind!=='field')reset(stale)
   counts()
 }
 const stop=()=>{
   observer.disconnect()
   modal.removeEventListener('close',stop)
   window.removeEventListener('storage',external)
   reset();undo=null
 }
 const observer=new MutationObserver(()=>{if(!readable())stop()})
 observer.observe($('detail'),{childList:true})
 modal.addEventListener('close',stop)
 window.addEventListener('storage',external)
 show(0)
}
