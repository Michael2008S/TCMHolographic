import {snapshot,limit,exportObservation,parseObservation,replaceObservation} from './observationArchive.js'

const summary=d=>d.records.length+' 条自述、'+d.follows.length+' 个关注、'+Object.keys(d.plans).length+' 期七天观察'
export function manageObservation(root,changed){
 const box=document.createElement('dialog')
 box.id='privacy'
 box.setAttribute('aria-labelledby','privacyTitle')
 box.innerHTML=`<header><h2 id="privacyTitle">观察数据与隐私</h2><button id="done">关闭</button></header>
 <p id="counts"></p>
 <small>年轮档案、关注和七天打卡以明文留在当前浏览器。仅本次记录刷新即清除。共用设备的其他使用者可能看见记录，请使用虚构内容体验。清理站点数据后可能无法找回。</small>
 <small>这些数据不会随场景链接、模型提问、统计或收藏备份发送。导出文件也是明文，包含日期、部位、感受、定位和打卡。请妥善保管。</small>
 <label><input type="checkbox" id="includeNotes"> 导出时包含自述备注</label>
 <nav><button id="exportRecords">导出观察备份</button><button id="pickRecords">导入备份</button></nav>
 <input type="file" hidden id="recordsFile" accept=".json,application/json">
 <p id="preview" role="status"></p>
 <button id="applyRecords" class="main" hidden>确认覆盖三类本机数据</button>
 <details><summary>删除范围</summary><p>单条记录和关注可在年轮里管理，单期打卡可在七天回顾中删除。清空会同时移除三类本机数据和本页临时记录。已下载的文件需要自行删除。</p>
 <button id="clearRecords">清空观察数据</button></details>`
 root.append(box)
 const $=id=>box.querySelector('#'+id)
 const apply=$('applyRecords'),file=$('recordsFile'),preview=$('preview')
 let before=null,pending=null,serial=0
 function reset(){
   serial++
   pending=null;file.value='';apply.hidden=true;preview.textContent=''
 }
 function read(){
   reset()
   before=null
   $('includeNotes').checked=false
   $('exportRecords').disabled=$('pickRecords').disabled=$('clearRecords').disabled=true
   try{
     before=snapshot(localStorage)
     $('clearRecords').disabled=!before.some(v=>v!==null)&&!changed.temporary()
     const current=parseObservation(exportObservation(before))
     $('counts').textContent='当前有 '+summary(current)+'。另有 '+changed.temporary()+' 条临时记录，不参与导入和导出。'
     $('exportRecords').disabled=!before.some(v=>v!==null)
     $('pickRecords').disabled=false
   }catch{
     $('counts').textContent=before?'本机格式无法识别，未覆盖原数据。请先核对使用的版本。':'无法读取本机存储。请检查浏览器设置。'
   }
 }
 $('done').onclick=()=>box.close()
 box.addEventListener('close',()=>{before=null;reset();$('counts').textContent=''})
 $('exportRecords').onclick=()=>{
   reset()
   try{
     if(snapshot(localStorage).some((v,i)=>v!==before[i]))return preview.textContent='记录已变化，请重新打开管理页。'
     const text=exportObservation(before,$('includeNotes').checked)
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}))
     a.download='观络-观察备份.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
     preview.textContent='已请求下载明文文件，'+($('includeNotes').checked?'包含备注。':'未包含备注。')
   }catch{preview.textContent='导出未完成，请检查本机存储或档案格式。'}
 }
 $('pickRecords').onclick=()=>{reset();file.click()}
 file.onchange=async()=>{
   const f=file.files?.[0]
   reset()
   if(!f)return
   const token=serial
   if(f.size>limit)return preview.textContent='备份超过 8 MiB，未导入。'
   try{
     const text=await f.text()
     if(serial!==token||!box.open)return
     const next=parseObservation(text)
     preview.textContent='将覆盖为 '+summary(next)+'。'+(next.notes?'文件可能包含备注。':'文件不含备注，现有备注也将被移除。')+'本页临时记录保留。请先自行导出备份。'
     pending=text;apply.hidden=false
   }catch{if(token===serial)preview.textContent='文件或版本无法识别，未导入。'}
 }
 function write(text){
   try{replaceObservation(localStorage,before,text)}
   catch(e){reset();preview.textContent=e.message;return}
   changed.refresh(text===null)
   read()
   preview.textContent=text===null?'已清空观察数据。':'已导入，当前页已刷新。'
 }
 apply.onclick=()=>{if(pending)write(pending)}
 $('clearRecords').onclick=()=>{
   if(confirm('清空本机年轮档案、关注和七天打卡，以及此页的临时记录？此操作无法撤销。'))write(null)
 }
 return ()=>{read();box.querySelector('details').open=false;box.showModal();box.scrollTop=0}
}
