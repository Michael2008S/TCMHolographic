import {draftHistory} from './draftHistory.js'
import {makerText as say} from './creatorLanguages.js'
import {studyView} from './studyViews.js'
import {downloadText} from './storySheet.js'
import {newDeck,checkedDeck,readDecks,saveDeck,removeDeck} from './viewDeck.js'

const $=id=>document.getElementById(id)
function add(parent,tag,text,action){
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(action){el.type='button';el.onclick=action}
 parent.append(el)
 return el
}
export function viewCreator({dialog,show,viewSources,viewTitle,publish}){
 let draft=null
 const history=draftHistory(null)
 function open(origin,second){
   if(origin){draft=typeof origin==='object'?checkedDeck(origin):newDeck(origin,second);history.record(draft)}
   dialog(say('对照创作','Compare views'),`<section id="studyDeck">
     <p id="deckHint"></p>
     <div class="makerTools"><button id="deckImport"></button><input type="file" id="deckFile" accept=".json,application/json" hidden><button id="deckUndo"></button><button id="deckRedo"></button></div>
     <div id="deckStatus" role="status"></div>
     <div id="deckEdit"></div>
     <details id="deckSaved"><summary></summary><div></div></details>
   </section>`)
   const owner=$('studyDeck'),status=$('deckStatus')
   const report=msg=>{status.textContent=msg;if(msg)status.scrollIntoView({block:'nearest'})}
   const guarded=fn=>()=>{try{fn()}catch(e){report(e.message)}}
   $('deckHint').textContent=say('编排同一部件的原画面。保留侧别、单看与阶段，按目录重新取景。只保存画面编号，独立于讲解草稿。','Arrange original views of one part. The side, isolation and phase are retained. Only view IDs are saved, separately from narrated drafts.')
   function replace(next){
     draft=checkedDeck(next)
     history.record(draft)
     draw()
   }
   function change(list){replace({...draft,views:list})}
   function preview(index){
     const views=draft.views.map(studyView)
     show(views,index,()=>open(),draft)
   }
   function download(data){
     downloadText('guanluo-views.json',JSON.stringify(checkedDeck(data),null,2))
   }
   function shelf(){
     const panel=$('deckSaved'),host=panel.querySelector('div')
     host.replaceChildren()
     panel.querySelector('summary').textContent=say('本机作品','Saved on this device')
     try{
       const list=readDecks(localStorage)
       panel.querySelector('summary').textContent+=' · '+list.length
       if(!list.length)add(host,'p',say('尚未保存对照作品。','No saved comparisons yet.'))
       for(const item of list){
         const row=add(host,'article')
         add(row,'small',item.views.map(h=>viewTitle(studyView(h).label)).join(' → '))
         const tools=add(row,'div');tools.className='makerTools'
         add(tools,'button',say('打开','Open'),()=>{replace(item);owner.scrollIntoView({block:'start'})}).dataset.deck='open'
         add(tools,'button',say('导出','Export'),()=>download(item))
         const remove=add(tools,'button',say('移除','Remove'),()=>{
           remove.textContent=say('确认移除这份','Confirm removal')
           remove.onclick=guarded(()=>{removeDeck(localStorage,item);shelf();report(say('已移除本机保存的这一份。','Removed this saved copy.'))})
         })
         remove.dataset.deck='remove'
       }
     }catch{
       add(host,'p',say('无法读取本机作品。已有文件保持不变，仍可导出当前对照。','Local copies are unavailable. You can still export the current comparison.'))
     }
   }
   function draw(){
     const host=$('deckEdit')
     host.replaceChildren()
     report('')
     $('deckUndo').disabled=!history.canUndo
     $('deckRedo').disabled=!history.canRedo
     $('deckSaved').open=!draft
     shelf()
     if(!draft){
       add(host,'p',say('从精细观察打开分享，选择“原画面对照与来源”，再点“编排对照”。也可以导入已导出的对照文件。','Start with a detailed view, choose Share, then Compare views and sources, or import an exported comparison.'))
       return
     }
     const {views,origin}=draft
     const main=studyView(origin)
     for(const [i,hash] of views.entries()){
       const view=studyView(hash),row=add(host,'article')
       row.dataset.deckOrder=i
       add(row,'strong',(i+1)+'　'+viewTitle(view.label))
       if(hash===origin)add(row,'small',say('原画面','Original'))
       const tools=add(row,'div');tools.className='makerTools'
       function move(n){
         const sorted=views.slice()
         ;[sorted[n],sorted[i]]=[sorted[i],sorted[n]]
         change(sorted)
         host.children[n].querySelector('button').focus()
       }
       add(tools,'button',say('查看','View'),()=>preview(i)).dataset.deck='show'
       add(tools,'button',say('上移','Up'),()=>move(i-1)).disabled=!i
       add(tools,'button',say('下移','Down'),()=>move(i+1)).disabled=i===views.length-1
       if(hash!==origin&&views.length>2)add(tools,'button',say('移出','Exclude'),()=>change(views.filter(h=>h!==hash)))
       viewSources(row,view)
     }
     for(const {hash} of main.comparisons){
       if(views.includes(hash))continue
       add(host,'button','＋ '+viewTitle(studyView(hash).label),()=>change([...views,hash])).dataset.deck='add'
     }
     const tools=add(host,'div');tools.className='makerTools'
     add(tools,'button',say('预览对照','Preview'),()=>preview(0)).id='deckPlay'
     add(tools,'button',say('分享整组','Share set'),()=>publish(draft,{back:()=>open()})).id='deckShare'
     add(tools,'button',say('另存本机','Save a copy'),guarded(()=>{
       const saved=saveDeck(localStorage,draft)
       shelf()
       report(saved?say('已另存对照作品。','Saved on this device.'):say('本机已有相同作品。','This comparison is already saved.'))
     })).id='deckSave'
     add(tools,'button',say('导出对照文件','Export comparison'),()=>download(draft)).id='deckExport'
   }
   $('deckUndo').textContent=say('撤销','Undo')
   $('deckRedo').textContent=say('重做','Redo')
   $('deckUndo').onclick=()=>{draft=history.undo();draw()}
   $('deckRedo').onclick=()=>{draft=history.redo();draw()}
   $('deckImport').textContent=say('导入对照文件','Import comparison')
   const file=$('deckFile')
   $('deckImport').onclick=()=>file.click()
   file.onchange=async()=>{
     const f=file.files?.[0],before=draft
     file.value=''
     if(!f)return
     try{
       if(f.size>4096)throw Error()
       const next=checkedDeck(JSON.parse(await f.text()))
       if(!owner.isConnected||before!==draft)return
       replace(next)
       report(say('已导入，尚未保存。可撤销。','Imported. Not yet saved. You can undo this.'))
     }catch{report(say('对照文件或目录编号不匹配，当前作品未改。','Invalid comparison or view ID. No changes were made.'))}
   }
   draw()
 }
 return {open}
}
