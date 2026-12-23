import {rememberShelf,resumeShelf} from './libraryResume.js'
import {word,timeLang} from './timeWords.js'
import {displayShot} from './storyboard.js'
import {revisit,revisitPanel} from './revisit.js'
import {bindDetailPanel,detailMark} from './detailProgress.js'
import {progressOf} from './atlasProgress.js'
import {personalMap} from './personalMap.js'
import {mapPanel} from './mapPanel.js'
import {addVisit,cleanVisit,cleanVisits,emptyVisits,describe,recentLimit,saveLimit,visitKey} from './visits.js'
const $=id=>document.getElementById(id)
export const records='guanluo.library.v1.visits',choice='guanluo.library.v1.track'
const hiddenRevisit='guanluo.library.v1.hideRevisit'
const latest=value=>[value.recent[0],value.saved[0]].filter(Boolean).sort((a,b)=>b.at-a.at)[0]
const timestamp=at=>new Date(at).toLocaleString(timeLang(),{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})

// Translate a saved frame from its stable scene, never from the last text
// displayed on the button. Leave quotations and source labels unchanged.
export function visitCaption(scene,entries,lang=timeLang()){
 const original=describe(scene,entries)
 if(scene.kind!=='projection'||scene.exhibit||lang==='zh-CN')return original
 const {steps,index}=scene.plan
 const {title}=displayShot(steps[index],lang)
 return [word('分镜','Scene',lang),title,original[2]]
}

export function setupJournal({manualPlace,getBody,capture,restore,entries,toast,openPlace,openDetail}){
 let tracking=false,skip=null,broken=false,container=null,beforeErase=()=>true
 let status,disposeMap,hide=false
 function message(text){
   if(status){status.textContent=text;return}
   if($('dialog').open&&$('trailStatus'))$('trailStatus').textContent=text
   else toast(text)
 }
 function blocked(){
   // A full store can still fit the small opt-in flag but reject the first
   // position. Do not advertise a successful start or keep retrying writes.
   try{localStorage.removeItem(choice)}catch{}
   tracking=false
   $('saved').classList.remove('recording')
   if($('trackVisits')){
     $('trackVisits').textContent=word('开启自动记录','Start logging')
     $('trackVisits').setAttribute('aria-pressed','false')
   }
   message(word('本机存储不可用，记录未写入。请检查浏览器设置或剩余空间。','Could not save. Check storage settings and free space.'))
 }
 function read(){
   try{
     const raw=localStorage.getItem(records)
     const value=raw?cleanVisits(JSON.parse(raw)):emptyVisits()
     broken=false
     tracking=localStorage.getItem(choice)==='yes'
     hide=localStorage.getItem(hiddenRevisit)==='yes'
     return value
   }catch{broken=true;tracking=false;return emptyVisits()}
 }
 function changeTracking(on){
   try{
     if(on)localStorage.setItem(choice,'yes')
     else localStorage.removeItem(choice)
     tracking=on
     skip=null
     return true
   }catch{blocked();return false}
 }
 function write(value){
   try{
     if(value.saved.length||value.recent.length||value.archive)localStorage.setItem(records,JSON.stringify(value))
     else localStorage.removeItem(records)
     broken=false
   }catch{blocked();return false}
   home(value)
   return true
 }
 function record(manual=false,forced=false){
   if(!manual&&!tracking)return
   const raw=capture(manual)
   if(!raw){if(manual)message(word('请先打开人体、经脉、古籍、沙盘或分镜。','Open the body, a channel, a text, sandbox or scene first.'));return}
   const value=read()
   if(broken)return message(word('记录不兼容或浏览器禁用了存储。未覆盖旧记录。','Incompatible records or storage disabled. Original records kept.'))
   if(!manual&&!tracking)return
   let next
   try{
     if(!manual&&skip===visitKey(raw))return
     skip=null
     next=addVisit(value,raw,manual)
   }catch(err){
     if(manual)message(value.saved.length>=saveLimit?err.message:word('当前镜头还未就绪，请稍后再试。','View is loading. Try again shortly.'))
     return
   }
   if(value!==next){
     // A moving heartbeat alone must not continuously write to disk.
     if(!forced&&!manual&&value.recent.length){
       const visual=s=>JSON.stringify(s,(k,v)=>k==='pose'?{...v,time:detailMark(s).frame?.id||0}:v)
       if(visual(value.recent[0].scene)===visual(next.recent[0].scene))return
     }
     if(!write(next))return false
     if(manual)window.dispatchEvent(new Event('guanluo:exploration_save'))
   }
   if(manual){
     rememberShelf(localStorage,null)
     paint()
     message(word('已保存。可在「我的收藏」中接着看。','Saved. Resume from Saved.'))
     return true
   }
 }
 function open(s){
   if(!s)return
   if(!restore(cleanVisit(s)))message(word('人体尚未加载完成，请稍后再试。','The model is loading. Try again shortly.'))
   else window.dispatchEvent(new Event('guanluo:exploration_resume'))
 }
 function home(value){
   const first=latest(value),b=$('resumeVisit')
   b.hidden=!first
   $('saved').classList.toggle('recording',tracking)
   const pair=hide?null:revisit(value,new Date(),tracking)
   const compare=$('compareVisit')
   compare.hidden=!pair
   compare.onclick=pair?()=>{
     $('saved').click()
     $('yesterday')?.querySelector('button')?.focus({preventScroll:true})
     $('yesterday')?.scrollIntoView({block:'start'})
   }:null
   const place=manualPlace?.(),manual=$('resumeManual')
   const saved=value.saved[0]
   manual.hidden=true;manual.textContent='';manual.onclick=null
   if(place){
     manual.hidden=false
     manual.textContent=word('续读 · ','Resume reading · ')+place.label
     manual.onclick=()=>{
       const current=manualPlace()
       if(current?.key===place.key)current.open()
       else home(read())
     }
   }else if(saved&&saved!==first&&visitKey(saved.scene)!==visitKey(first.scene)){
     const [kind,label]=visitCaption(saved.scene,entries)
     manual.hidden=false
     manual.textContent=word('手动保存 · ','Saved · ')+kind+'　'+label
     manual.onclick=()=>{
       const value=read()
       if(value.saved[0]?.at===saved.at&&visitKey(value.saved[0].scene)===visitKey(saved.scene))open(value.saved[0].scene)
       else home(value)
     }
   }
   if(!first){b.textContent='';b.onclick=null;return}
   const [kind,label]=visitCaption(first.scene,entries)
   b.textContent=word('接着看 · ','Resume · ')+kind+'　'+label
   b.onclick=()=>open(latest(read())?.scene)
 }
 function rows(list,key){
   if(!list.length)return ''
   const heading=key==='saved'?word('我的位置','My positions'):word('最近足迹','Recent visits')
   return `<h3>${heading} · ${list.length}</h3><ol>${list.map(({at,scene},i)=>{
     const [kind,name,detail]=visitCaption(scene,entries)
     return `<li><button data-visit="${key}" data-index="${i}"><small>${kind}　${timestamp(at)}　${detail}</small><strong>${name}</strong></button><button data-remove="${key}" data-index="${i}" aria-label="${word('移除','Remove ')}${name}">${word('移除','Remove')}</button></li>`
   }).join('')}</ol>`
 }
 function paint(){
   const value=read()
   home(value)
   if(!container?.isConnected)return
   const unavailable=broken?'disabled':''
   disposeMap?.();disposeMap=null
   const isMap='map' in container.dataset
   const known=isMap&&!broken?progressOf(value):null
   const pair=broken||hide?null:revisit(value,new Date(),tracking)
   const map=known?mapPanel(value,!!latest(value),known):''
   container.innerHTML=map+`<h3>${word('探索足迹','Visits')}</h3>
     <div class="links"><button id="saveVisit" ${unavailable}>${word('保存当前画面','Save view')}</button>
     <button id="trackVisits" aria-pressed="${tracking}" ${unavailable}>${tracking?word('停止自动记录','Stop logging'):word('开启自动记录','Start logging')}</button>
     ${!broken&&(latest(value)||hide)?'<button id="revisitToggle" aria-pressed="'+!hide+'">'+(hide?word('开启昨日对照','Compare with yesterday'):word('关闭昨日对照','Hide yesterday'))+'</button>':''}
     ${broken||latest(value)||value.archive?'<button id="clearVisits">'+word('清空足迹','Clear visits')+'</button>':''}</div>
     <p>${broken?word('记录无法读取，请检查存储设置或备份。','Cannot read records. Check storage settings or your backup.'):word(`仅存本机。可手动保存 ${saveLimit} 个位置，${tracking?'正在':'开启后'}另记最近 ${recentLimit} 次探索。合并和超出上限的自动足迹只留去重的图谱编号。清空足迹也清除这些编号。恢复后暂停播放，不保存问题、对话或录音。`,`On this device only. Save up to ${saveLimit} positions. ${tracking?'Automatic logging keeps':'Enable logging to keep'} the latest ${recentLimit} visits. Merged and older automatic visits keep only unique atlas IDs until you clear visits. Restored scenes start paused. Questions, chats and recordings stay out of the visit log.`)}</p>
     <p id="trailStatus" role="status"></p>${rows(value.saved,'saved')}${rows(value.recent,'recent')}`
   if(pair){
     const current=fn=>scene=>{
       const updated=read()
       const other=!broken&&!hide&&revisit(updated,new Date(),tracking)
       if(!other||JSON.stringify(pair)!==JSON.stringify(other)){paint();return}
       fn(scene)
     }
     revisitPanel(container,pair,current(open),current(openDetail),current(openPlace))
   }
   if(map){
     disposeMap=personalMap($('mySky'),value,getBody,openPlace)
     bindDetailPanel($('partProgress'),known,openDetail)
   }
   container.onclick=e=>{
     const b=e.target.closest('button')
     if(!b)return
     if(b.dataset.series){
       const list=$('group-'+b.dataset.series)
       b.setAttribute('aria-expanded',String(list.hidden))
       b.lastChild.textContent=list.hidden?' −':' ＋'
       list.hidden=!list.hidden
       return
     }
     if(b.dataset.suggest)return openPlace(b.dataset.suggest)
     if(b.dataset.atlas)return openPlace(b.dataset.atlas)
     if(b.id==='atlasResume')return open(latest(read())?.scene)
     if(b.id==='pickInterest'){
       $('interests').querySelector('button').focus({preventScroll:true})
       $('interests').scrollIntoView({block:'start'})
       return
     }
     if(b.id==='atlasBackup'){
       $('saved').click()
       $('backup').focus({preventScroll:true})
       $('backup').scrollIntoView({block:'center'})
       return
     }
     if(b.id==='saveVisit')return record(true)
     if(b.id==='revisitToggle'){
       try{
         if(hide)localStorage.removeItem(hiddenRevisit)
         else localStorage.setItem(hiddenRevisit,'yes')
       }catch{message(word('本机不能保存此偏好。','Could not save this preference.'));return}
       paint()
       message(hide?word('昨日对照已关闭，原记录保留。','Comparison hidden. Records kept.'):word('昨日对照已开启，只读取昨天手动保存和已启用的自动记录。','Compare only the manual and enabled automatic visits from yesterday.'))
       return
     }
     if(b.id==='trackVisits'){
       if(!changeTracking(!tracking))return
       if(tracking&&record()===false)return
       paint()
       message(tracking?word('自动记录已开启，随时可停止。','Logging enabled. Stop at any time.'):word('已停止自动记录，已有足迹保留。','Logging stopped. Existing visits kept.'))
       return
     }
     const {visit,remove,index}=b.dataset
     if(visit)return open(value[visit][index].scene)
     if(!remove&&b.id!=='clearVisits')return
     if(remove){
       if(!confirm(word('移除这个位置？','Remove this position?')))return
       const current=read()
       if(broken||JSON.stringify(value)!==JSON.stringify(current)){paint();message(word('记录已变化，请重新选择。','Records changed. Select again.'));return}
       value[remove].splice(+index,1)
       const here=capture(false)
       if(here)skip=visitKey(here)
       if(!beforeErase()||!write(value))return
     }else{
       if(!confirm(word('停止自动记录，并清空本机所有手动保存的位置、足迹、上次打开的科普问题和探索进度？收藏、兴趣和学习进度保留。','Stop logging and clear all manual positions, visits, the last question and exploration progress? Saved items, interests and study progress stay.')))return
       if(!beforeErase(true)||!changeTracking(false)||!write(emptyVisits()))return
     }
     paint()
     message(remove?word('已移除。','Removed.'):word('已清空探索足迹。','Visits cleared.'))
   }
 }
 function mount(el){
   container=el;paint()
 }
 document.addEventListener('guanluo:manual-position',()=>home(read()))
 document.addEventListener('guanluo:language',paint)
 window.addEventListener('storage',e=>{if([null,records,choice,hiddenRevisit].includes(e.key))paint();else if(e.key===resumeShelf||/^guanluo\.library\.v1\.(positions|coursePlaces|verses)$/.test(e.key))home(read())})
 // Capture a settled frame and also flush on backgrounding, tab close and
 // before switching topics. No listener starts the microphone or playback.
 setInterval(()=>{if(tracking&&!document.hidden&&!$('dialog').open)record()},1100)
 const flush=()=>record(false,true)
 window.addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 document.addEventListener('click',e=>{
   if(tracking&&!$('dialog').open&&e.target.closest('#journeys,#myAtlas,#saved,#home,#brand,#nav button,#findAtlas,#prev,#next,.pointList [data-idx],[data-channel],[data-region],#projectStop,#nextVerse,#allVerses,#openPocket,#timeExhibit button'))flush()
 },true)
 paint()
 let stamp=new Date().toDateString()
 function dayChanged(){
   const current=new Date().toDateString()
   if(current!==stamp){stamp=current;paint()}
 }
 return {mount,dayChanged,save(output){
   status=output
   try{return record(true)}finally{status=null}
 },refresh:paint,onErase(fn){beforeErase=fn},snapshot(){
   const value=read()
   if(broken)throw Error('足迹无法读取')
   return value
 }}
}
