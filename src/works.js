import {completeSeries} from './timedStory.js'
import {readingMarks} from './lessonResume.js'
import {withDraftLock} from './draftStorage.js'
import {downloadText} from './storySheet.js'
import {makerText as say} from './creatorLanguages.js'
import {worksKey,checkedWorks,collection,inventory,displayedWorks,exportWorks,archiveLimit,restoreChoices,selectedBackup,planRestore,restoreDifferences,applyRestore} from './workArchive.js'
export {worksKey,checkedWorks,collection,mergeWorks} from './workArchive.js'
export function worksPanel(host,handlers){
 const add=(parent,tag,text='',click)=>{
   const el=document.createElement(tag)
   el.textContent=text
   if(click)el.onclick=async()=>{try{await click()}catch(e){status.textContent=e.message}}
   parent.append(el)
   return el
 }
 const heading=add(host,'summary')
 const input=add(host,'input')
 const status=add(host,'p')
 status.setAttribute('role','status')
 const scope=add(host,'small')
 function language(){
   heading.textContent=say('我的作品 · 讲解与对照','My works · Tours and comparisons')
   input.placeholder=say('按作品名查找','Search by name')
   input.setAttribute('aria-label',input.placeholder)
   scope.textContent=say('仅私下保存。包含署名、作者文字、已存草稿和对照，不含未保存编辑及探索足迹。普通备份合并为副本，超过 96 份自动按原分类备份（需 4.10.1 或新版）。','Keep private. Includes bylines, notes, saved draft and comparisons. Excludes unsaved edits and visit history. Backups restore as copies. Above 96 entries, categories are kept automatically (requires 4.10.1+).')
 }
 language()
 const backup=add(host,'div')
 const list=add(host,'div')
 let previous,after
 function controls(){
   backup.replaceChildren()
   const save=exact=>{
     const data=exportWorks(localStorage,exact)
     downloadText(data.exact?'观络-分类备份-v2.json':'观络-作品备份.json',data.text)
     status.textContent=say('已生成 '+data.count+' 份作品的备份。','Backed up '+data.count+' works. ')+
       (data.exact?say('分类备份需用 4.10.1 或新版打开。','Restore by category with 4.10.1 or later.'):say('导入时合并为命名副本。','Restores as named copies.'))
   }
   add(backup,'button',say('导出作品备份','Export backup'),()=>save(false))
   add(backup,'button',say('按原分类备份','Keep original categories'),()=>save(true))
   const file=add(backup,'input')
   file.type='file';file.hidden=true;file.accept='.json'
   add(backup,'button',say('导入作品备份','Import backup'),()=>{selectItems=false;file.click()})
   let selectItems=false
   add(backup,'button',say('逐项预览并选择导入','Preview and select items'),()=>{selectItems=true;file.click()})
   file.oncancel=()=>{selectItems=false}
   file.onchange=async()=>{
     const select=selectItems
     selectItems=false
     const f=file.files[0];file.value=''
     if(!f)return
     try{
       if(f.size>archiveLimit)throw Error(say('文件超过 1 MiB。','File exceeds 1 MiB.'))
       let data=JSON.parse(await f.text())
       if(!file.isConnected)return
       const before=inventory(localStorage)
       if(select){
         const choices=restoreChoices(data),box=add(backup,'section')
         const selected=choices.map(({name,item,type})=>{
           const row=add(box,'details'),label=add(row,'summary')
           const check=add(label,'input')
           check.type='checkbox';check.checked=true
           label.append(' '+type+' · '+name)
           if(item.kind==='story')for(const [i,s] of item.data.scenes.entries()){
             const marks=[s.start&&say('起点','Start'),s.peer&&say('私人对照','Private comparison'),s.pauseAt!=null&&say('暂停','Pause')+' '+s.pauseAt/10+'%',s.view,s.axis,s.citation]
             add(row,'p',[i+1,s.key,s.seconds+'s',...marks].filter(Boolean).join(' · '))
           }
           const same=before.rows.filter(r=>r.name===name).map(r=>r.item)
           if(type==='draft'&&before.draft)same.push(before.draft)
           for(const prior of same)add(row,'p',say('本机','Local')+' · '+JSON.stringify(prior)).style.overflowWrap='anywhere'
           add(row,'p',say('导入','Incoming')+' · '+JSON.stringify(item)).style.overflowWrap='anywhere'
           return check
         })
         const ok=await new Promise(resolve=>{
           add(box,'button',say('核对所选项目','Review selection'),()=>resolve(true))
           add(box,'button',say('取消选择','Cancel selection'),()=>resolve(false))
         })
         box.remove()
         if(!ok||!file.isConnected)return
         data=selectedBackup(choices.filter((_,i)=>selected[i].checked))
       }
       const plan=planRestore(before,data)
       const {next,added,conflicts,views,addDraft,saveConflict,skipped}=plan
       if(!added&&!views&&!addDraft){status.textContent=say('没有新增作品。','No new works.');return}
       const summary=say('新增命名副本 '+added+' 份（同名不同内容 '+conflicts+' 份），对照 '+views+' 份，草稿 '+Number(addDraft)+' 份。跳过重复 '+skipped+' 份。合并后副本 '+next.rows.length+'/96。',
         'Add '+added+' copies ('+conflicts+' same name), '+views+' comparisons and '+Number(addDraft)+' draft. Skip '+skipped+' duplicates. Copies after merge '+next.rows.length+'/96.')
       const keep=saveConflict?say('保留本机草稿，导入的草稿另作副本。','Your draft stays. The imported draft becomes a copy.'):''
       const incoming=[...next.rows.slice(before.rows.length).map(r=>r.item),...(addDraft?[next.draft]:[])]
       const places=incoming.flatMap(item=>{
         const i=item.kind==='story'?item.data.scenes.findIndex(s=>s.pauseAt!=null):-1
         if(i<0)return []
         const shot=item.data.scenes[i]
         return [item.title+' · '+(i+1)+' · '+shot.key+' · '+Math.round(shot.pauseAt/10)+'%']
       })
       const preview=places.length?'\n'+say('将恢复私人暂停','Restore private positions')+' ('+places.length+')\n'+places.slice(0,6).join('\n')+'\n':''
       const value=v=>v===undefined?'—':JSON.stringify(v)
       const differences=restoreDifferences(before,plan)
       const lines=differences.map(({name,diff})=>name+' · '+(diff.length?diff.map(([field,a,b])=>field+' '+value(a)+' → '+value(b)).join(' / '):say('不同版本或对照内容','Different version or comparison')))
       const compare=lines.length?'\n'+say('本机 → 导入（同名另存，暂停按千分比）','Local → Incoming (copies kept, pause in thousandths)')+'\n'+lines.join('\n').slice(0,1200)+'\n':''
       backup.querySelector('[data-differences]')?.remove()
       if(lines.length){
         const box=add(backup,'details')
         box.dataset.differences=''
         add(box,'summary',say('查看同名差异','Review conflicts'))
         for(const line of lines)add(box,'p',line).style.overflowWrap='anywhere'
       }
       if(!confirm(summary+keep+preview+compare+say('确认导入？',' Import now?')))return
       await withDraftLock(()=>{
         if(!file.isConnected)return
         applyRestore(localStorage,before,next)
         previous=before;after=next;draw()
         status.textContent=summary+keep+(addDraft?handlers.restored():'')
       })
     }catch(e){status.textContent=say('未导入。','Import failed. ')+e.message}
   }
   if(previous)add(backup,'button',say('撤回本次导入','Undo import'),()=>withDraftLock(()=>{
     if(!previous||!host.isConnected)return
     applyRestore(localStorage,after,previous)
     if(!previous.draft&&after.draft)handlers.removed()
     previous=null;draw()
     status.textContent=say('已撤回导入，编辑区保留。','Import undone. The open editor is unchanged.')
   }))
 }
 function write(rows){
   localStorage.setItem(worksKey,JSON.stringify(checkedWorks(rows)))
   draw()
 }
 function draw(){
   list.replaceChildren()
   try{
     const state=inventory(localStorage),rows=state.rows
     status.textContent=say('命名副本 '+rows.length+' · 草稿 '+Number(!!state.draft)+' · 对照 '+state.decks.length+'。64 份副本后只可合并备份。','Copies '+rows.length+' · Draft '+Number(!!state.draft)+' · Comparisons '+state.decks.length+'. Above 64 copies, import only.')
     const stamp=JSON.stringify(rows)
     function persist(next){
       if(JSON.stringify(collection(localStorage))!==stamp)throw Error(say('作品已更新，请重新展开作品列表。','Works updated. Reopen this list.'))
       write(next)
     }
     const save=(item,name,index)=>{
       const next=prompt(say('本机副本名称','Name this copy'),name)?.trim()
       if(!next)return
       if(index==null){
         if(rows.length>=64)throw Error(say('已达 64 份命名副本上限，请先整理作品。','64 copies reached. Organise copies before saving.'))
         rows.unshift({name:next,item})
       }
       else rows[index].name=next
       persist(rows)
     }
     add(list,'button',say('另存当前讲解','Save a copy of this tour'),()=>save(handlers.current(),handlers.current().title)).id='workCopy'
     const items=displayedWorks(state)
     controls()
     for(const parts of completeSeries(rows.map(r=>r.item))){
       add(list,'button',say('整课续读 · ','Resume series · ')+parts[0].title,()=>handlers.series(parts))
     }
     for(const [i,{name,item}] of items.entries()){
       if(!name.toLowerCase().includes(input.value.trim().toLowerCase()))continue
       const row=add(list,'article')
       add(row,'p',(item.kind?say('讲解 · ','Tour · '):say('对照 · ','Comparison · '))+name)
       const held=item.kind==='story'?item.data.scenes.findIndex(s=>s.pauseAt!=null):-1
       if(held>=0)add(row,'small',say('私人暂停','Private pause')+' · '+(held+1)+' · '+Math.round(item.data.scenes[held].pauseAt/10)+'%')
       if(item.kind==='story')for(const r of readingMarks(item.data.scenes,'zh-CN')){
         add(row,'small','#'+r.number+' · '+(r.quote||r.key))
       }
       add(row,'button',say('打开','Open'),()=>item===state.draft?handlers.openDraft():item.kind?handlers.story(structuredClone(item)):handlers.deck(item))
       add(row,'button',i<rows.length?say('重命名','Rename'):say('命名副本','Save a copy'),()=>save(item,name,i<rows.length?i:null))
       if(i<rows.length)add(row,'button',say('移除副本','Remove copy'),()=>{
         if(confirm(say('移除这份命名副本？','Remove this named copy?')))persist(rows.filter((_,j)=>j!==i))
       })
     }
   }catch(e){status.textContent=say('读取失败，原记录保留。','Cannot load. Original records kept. ')+e.message}
 }
 host.ontoggle=()=>{if(host.open)draw()}
 input.oninput=draw
 return ()=>{language();if(host.open)draw()}
}
