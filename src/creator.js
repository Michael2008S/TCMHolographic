import {sourceContext,changesBetween,revisedCopy} from './sourceContext.js'
import {focusPassage,studyStages} from './cultureClass.js'
import {pairSequence,bridgeSequence} from './lessonOrigin.js'
import {seasonCode} from './passageAnchor.js'
import {publicAtlas} from './shareLink.js'
import {ensureShotIds,markPause,readerPosition,publicCopy,privateEdition,markReading,readingMarks} from './lessonResume.js'
import {receiverVersions,startOf,delivery,lessonMinimum,receiverPreview,missingReaderDetails} from './lessonReceiver.js'
import {publicDestination} from './receiverPolicy.js'
import {phaseSequence} from './phaseSequence.js'
import {drawQr} from './localQr.js'
import {lessonMovie} from './lessonMovie.js'
import {mountReview} from './lessonReview.js'
import {editionRange,exportEdition} from './lessonEdition.js'
import {editorialGuide,noteLabel,lessonSources,citationFor,citationRepairs,appendTimeEvidence} from './lessonSources.js'
import {digest} from './contentDigest.js'
import {readingParts,seriesCopies,timedStory,offerDuration} from './timedStory.js'
import {focusedEdit,followupEdit} from './lessonEdits.js'
import {localLesson,lessonContext,continueReading} from './localLesson.js'
import {worksPanel} from './works.js'
import {creatorIndex,creatorChoices,workName,makerText as say,makerStatus} from './creatorLanguages.js'
import {alignOrigin,generated,orderOf} from './storyOrigin.js'
import {guard} from './chatKnowledge.js'
import {reviewPanel} from './pathReview.js'
import {sceneWords} from './sceneLanguages.js'
import {catalogHint} from './packCatalog.js'
import {trialPanel} from './trialPanel.js'
import {creatorSequence} from './pathSequence.js'
import {creatorChoice,breathPair} from './creatorClip.js'
import {activeLanguage} from './studyLanguages.js'
import {draftHistory} from './draftHistory.js'
import {storyboard,displayShot} from './storyboard.js'
import {renderShots} from './shotEvidence.js'
import {licenses,validatePack,fromStep,storySteps} from './extensionPacks.js'
import {storySheet,downloadText} from './storySheet.js'
const $=id=>document.getElementById(id)
import {draftKey} from './workArchive.js'
import {draftStorage} from './draftStorage.js'
const slug=()=>'tour-'+Date.now().toString(36)
const fresh=()=>({
 format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:slug(),version:'1.0.0',
 title:say('从气道到肺经','From the airway to the Lung channel'),author:say('本机作者','Local author'),license:'CC-BY-4.0',source:say('依据观络内置图谱与逐镜资料编排。仅供科普，待专业复核。','Based on the Guanluo atlas and individual shot references. For learning only. Pending review.'),
 data:{scenes:[{key:'organ:lungs',view:'front',seconds:8},{key:'slice:lungs',axis:'z',seconds:7},{key:'route:LU',seconds:12}]}
})
const metadata=[['title','workTitle'],['author','workAuthor'],['license','workLicense'],['source','workSource']]
function button(parent,text,action,fn){
 const b=document.createElement('button')
 b.dataset.edit=action;b.textContent=text;b.type='button'
 b.onclick=fn;parent.append(b);return b
}
function options(parent,items,value,fn){
 const select=document.createElement('select')
 for(const [id,name] of items)select.add(new Option(name,id))
 select.value=value;select.onchange=()=>fn(select.value);parent.append(select)
 return select
}
export function playPack(pack,play,bookmark,resume){
 validatePack(pack)
 if(pack.kind!=='story')throw Error('只能播放分镜')
 if(pack.data.scenes.some(s=>s.key.startsWith('reading:'))){
   const dialog=document.createElement('dialog'),frame=document.createElement('iframe')
   const html=storySheet(pack,activeLanguage(),true)
   const at=resume?.index??startOf(pack.data.scenes)
   frame.title=pack.title;frame.style='width:80vw;height:72dvh;border:0;display:block'
   frame.srcdoc=html
   frame.onload=()=>frame.contentDocument?.getElementById('shot-'+(at+1))?.scrollIntoView()
   dialog.append(frame);document.body.append(dialog)
   button(dialog,say('关闭读本','Close reader'),'close-reader',()=>dialog.close())
   if(bookmark)button(dialog,say('记下当前段落','Mark passage'),'mark-reading',()=>{
     const rows=[...frame.contentDocument.querySelectorAll('article')]
     const i=rows.findIndex(r=>r.getBoundingClientRect().bottom>0)
     if(i>=0){dialog.close();bookmark(i,0)}
   })
   dialog.onclose=()=>dialog.remove()
   dialog.showModal()
   return
 }
 const notes=pack.data.scenes.map(s=>{
   const r=citationFor(s,activeLanguage(),pack.data.scenes)
   return [r&&'「'+r.quote+'」 '+r.ref,r?.relation,r&&(r.adapted?say('作者白话','Author reading'):say('内置白话','Atlas reading'))+' · '+r.plain,
     editorialGuide(s,activeLanguage()),s.note&&noteLabel(s,activeLanguage())+' · '+s.note].filter(Boolean).join(' ｜ ')
 })
 play(storySteps(pack),false,!!resume,{author:pack.author,notes,bookmark},undefined,resume?.index??startOf(pack.data.scenes),resume?.t??0)
}
export function setupCreator({guideMaker,projection,topic,dialog,play,extensions,openConcept,explore,openViews,openStudy,openCourse}){
 const trials=trialPanel({openViews,openStudy,openCourse})
 const saved=draftStorage()
 let draft,history,clean,updatePending=false
 function updateNotice(){
   const notice=$('workUpdate')
   if(notice&&updatePending)notice.textContent=say('新版已就绪，本次编辑没有刷新。请先保存或另存，下次打开时使用新版。','Update ready. This editor stayed open. Save your work or a copy before reopening.')
 }
 // The editor survives closing its dialog and previewing a lesson. A
 // service-worker reload would erase its in-memory copy in either case.
 window.addEventListener('guanluo:before-upgrade-reload',event=>{
   if(!draft||clean===JSON.stringify(draft)&&!$('creatorPage')?.hasAttribute('aria-busy')&&!$('workPrompt')?.value)return
   event.preventDefault()
   updatePending=true
   updateNotice()
 })
 function launch(item,hash,structureOnly=false,sequenceLanguage=activeLanguage(),resolveTrial,context){
   const reading=context?.topic??(!context?topic?.():undefined)
   const sequence=context?.entry?pairSequence(context,sequenceLanguage):context?.wrist?bridgeSequence(context.wrist,sequenceLanguage):context?.sequence??(context?.phase?phaseSequence(context.phase,sequenceLanguage):!item&&!structureOnly&&creatorSequence(hash,sequenceLanguage,resolveTrial))
   const choice=creatorChoice(hash)
   let clip=choice?.structureOnly===structureOnly?choice.clip:null
   if(item){
     if(validatePack(item).kind!=='story')return
     draft=JSON.parse(JSON.stringify(item))
     draft.id=slug()
   }
   if(!draft){draft=fresh();clean=JSON.stringify(draft)}
   if(item||!history)history=draftHistory(draft)
   window.dispatchEvent(new Event('guanluo:creator_open'))
   dialog('科普创作',`<section id="creatorPage">
    <div class="makerTabs"><strong>1 – 6 镜 · 本机创作</strong><button id="openViews">对照创作</button><button id="goExtensions">扩展管理</button></div>
    <details id="workShelf"></details><details id="trialPanel"></details>
    <section id="workSequence" hidden>
     <strong></strong><p></p><div id="workSequenceShots"></div>
     <small></small>
     <div class="makerTools"><button id="workSequenceStart"></button><button id="workSequenceCancel"></button></div>
    </section>
    <section id="workCapture" hidden>
     <strong></strong><p></p>
     <label id="workHandsOption" class="makerConfirm" hidden><input id="workHands" type="checkbox"><span></span></label>
     <div class="makerTools"><button id="workStart">以此新建</button><button id="workAppend">追加到末尾</button></div>
    </section>
    <p>选镜、调整观看顺序，或用一句话生成初稿。每镜 4 至 20 秒，资料依据随镜头自动附上。</p>
    <div class="makerRow"><input id="workPrompt" autocomplete="off" aria-label="编排提示" placeholder="用一分钟讲解心脏" maxlength="120"><button id="workGenerate">生成初稿</button></div>
    <button type="button" id="workWrist">腕后两线 · 从原文编排 30 秒</button>
    <div id="workStatus"  role="status"></div>
    <div id="workConflict" class="makerTools" hidden></div>
    <div id="workOptions" class="makerTools" hidden></div>
    <div id="workFields">
     <label>作品名称<input id="workTitle" maxlength="50" required></label><label>编排署名<input id="workAuthor" maxlength="70" required></label>
     <label>资料说明<input id="workSource" maxlength="210" required></label><label>编排许可<select id="workLicense"></select></label>
    </div>
    <div class="makerRow"><input id="workFilter" type="search" placeholder="搜镜头或编号" aria-label="搜镜头" maxlength="96"><select id="workSelect" aria-label="镜头目录"></select><button id="workAdd">添加镜头</button></div>
    <div class="makerTools"><button id="workUndo">撤销</button><button id="workRedo">重做</button><small>本次编辑 · 不改动已保存草稿</small></div>
    <section id="workResume"></section>
    <section id="workScenes"></section>
    <small id="workCount"></small><p id="workCompatibility" role="status"></p>
    <details id="workReferences"><summary>逐镜预览讲稿与出处</summary><div></div></details>
    <div class="makerTools"><button id="workPlay">预览分镜</button><button id="workSave">保存草稿</button><button id="workLoad">打开草稿</button><button id="workDiscard">删除草稿</button></div>
    <div id="workUpdate" role="status"></div>
    <p>保存将覆盖此浏览器的一份本机草稿。只在导出时填写希望公开的署名与说明。作者文字不会由语音朗读，也不会写入普通分享链接。</p>
    <label class="makerLanguage">讲义语言<select id="workLanguage"><option value="zh-CN">简体中文</option><option value="zh-Hant">繁體中文 ＋ 原文</option><option value="en">English ＋ 原文</option></select></label>
    <label class="makerLanguage">${say('讲义与媒体范围','Handout and media')}<select id="workRange"><option value="all">${say('全篇','All')}</option><option value="from">${say('从起点到末镜','From start mark')}</option><option value="single">${say('仅起点镜头','Start shot only')}</option></select></label>
    <details id="audience"><summary>${say('导出前核对 · 谁能看到什么','Review before export')}</summary>
     <p>${say('公开编号只含内置镜头和原文标识。署名文件包含下列文字。个人备份保留暂停、对照、来路和全部文字，仅供本人迁移。','Public IDs contain catalogue data only. Attributed files include the text below. Private backups include pauses, comparisons, origins and all text.')}</p>
     <label><input id="shareNotes" type="checkbox" checked>${say('包含复述和补充','Include notes')}</label>
     <label><input id="shareReadings" type="checkbox" checked>${say('包含白话改写','Include paraphrases')}</label>
     <p id="audiencePreview" style="overflow-wrap:anywhere"></p>
    </details>
    <p id="workRangeInfo" aria-live="polite"></p>
    <label class="makerConfirm"><input id="workConsent"  type="checkbox">我可以按所选许可分发编排与补充文字。内置素材沿用原许可。</label>
    <div class="makerTools"><button id="workPack">导出扩展包</button><button id="workSheet">导出讲义</button></div>
    <details id="lineReview"><summary>${say('逐镜复核与退修 · 文件含完整原稿，请先移除私人内容','Line review · file includes full draft, remove personal details')}</summary></details>
    <div class="makerTools" id="editionActions" ></div>
    <details id="workSend"><summary>给同伴预览</summary><p></p><textarea readonly rows="3" style="width:100%" aria-label="公开短课编号"></textarea><div class="makerTools"></div></details>
    <p>扩展包可在另一台设备的「扩展管理」中导入。讲义可离线阅读或打印，内含每一镜的公开图谱入口。</p>
   </section>`)
   function labels(){
     updateNotice()
     $('workPrompt').placeholder=say('用一分钟讲解心脏','Explain the mitral valve motion')
     $('workPrompt').setAttribute('aria-label',say('编排提示','Tour prompt'))
     $('workFilter').placeholder=say('搜镜头或编号','Find a shot or ID')
     $('workFilter').setAttribute('aria-label',say('搜镜头','Find a shot'))
     $('workSelect').setAttribute('aria-label',say('镜头目录','Shot catalogue'))
     if(clip){
       const box=$('workCapture')
       if(clip.kind==='fork'){
         $('workHandsOption').hidden=false
         $('workHandsOption').querySelector('span').textContent=say('显示手骨参照','Show hand bones')
         $('workHands').checked=!!clip.hands
         $('workHands').onchange=()=>{clip=creatorChoice(hash,activeLanguage(),$('workHands').checked).clip;labels()}
       }
       const name=displayShot(clip).title
       box.hidden=false
       box.querySelector('strong').textContent=(structureOnly?say('仅用结构 · ','Structure only · '):clip.kind==='fork'?say('将带入 · ','Selected · '):say('原镜头 · ','Original shot · '))+name
       box.querySelector('p').textContent=creatorChoice(hash,activeLanguage(),!!clip.hands).notice+say('只带入所列目录镜头，省略私有文字和视角缩放。新建后可撤销。',' Only the listed shot is included. Private text and zoom stay out. You can undo starting a new draft.')
     }
   }
   for(const license of licenses)$('workLicense').add(new Option(license,license))
   const message=(text,alert=false)=>{
     const box=$('workStatus')
     box.textContent=makerStatus(text);box.classList.toggle('makerError',alert)
     if(text)box.scrollIntoView({block:'nearest'})
   }
   const guarded=fn=>async()=>{
     try{await fn()}catch(e){message(e.message,true)}
   }
   const all=new Map(creatorIndex().map(row=>[row.key,row.step]))
   const select=$('workSelect')
   function filter(){
     const list=creatorChoices($('workFilter').value)
     const lang=activeLanguage()
     select.replaceChildren(...list.map(row=>new Option(row.caption(lang)+' · '+row.step.id,row.key)))
     if(!list.length)select.add(new Option(say('无匹配镜头','No matching shots'),''))
     $('workAdd').disabled=!list.length||draft.data.scenes.length>=6
   }
   const suggestions=$('workOptions')
   function clearSuggestions(){
     suggestions.hidden=true
     suggestions.replaceChildren()
   }
   $('workPrompt').oninput=()=>{
     clearSuggestions()
     $('workStatus').textContent=''
   }
   let lastOrder,previousLesson
   let encoding
   const clearReview=mountReview($('lineReview'),(assign=false)=>{
     if(assign)ensureShotIds(draft.data.scenes)
     return publicCopy(draft,{review:true})
   },()=>$('workLanguage').value,downloadText,guarded)
   const attributed=()=>publicCopy(draft,{notes:$('shareNotes').checked,readings:$('shareReadings').checked})
   const scoped=()=>editionRange(attributed(),$('workRange').value)
   for(const id of ['shareNotes','shareReadings'])$(id).onchange=()=>{
     $('workConsent').checked=false;encoding?.abort();previewRange()
   }
   button($('audience'),say('下载私人备份 · 仅供本人','Private backup · personal use'),'private-copy',guarded(()=>{
     downloadText(draft.id+'-private.json',JSON.stringify(privateEdition(validatePack(draft)),null,2))
   }))
   const audience=document.createElement('details')
   const heading=document.createElement('summary'),target=document.createElement('select'),report=document.createElement('div')
   heading.textContent=say('模拟接收 · 逐项核对发送内容','Simulate receipt · Check contents')
   target.setAttribute('aria-label',heading.textContent)
   for(const v of [...receiverVersions,'unknown','offline'])
     target.add(new Option(v==='unknown'?say('未知版本','Unknown'):v==='offline'?say('离线读本','Offline reader'):v===receiverVersions.at(-1)?say('当前版','Current')+' '+v:v,v))
   target.value='unknown';target.onchange=previewRange;audience.ontoggle=previewRange
   report.id='receiverPreview';report.style.overflowWrap='anywhere'
   audience.append(heading,target,report);$('audiencePreview').after(audience)
   function previewRange(){
     const shown=attributed()
     $('audiencePreview').textContent=[shown.title,shown.author,shown.license,shown.source,...shown.data.scenes.map((s,i)=>
       [i+1,s.key,s.paraphrase,s.note].filter(Boolean).join(' · '))].join(' ｜ ')
     if(audience.open){
       report.replaceChildren()
       try{
         const modes={all:say('整课','All shots'),first:say('仅起点画面','Opening frame only'),file:say('可导入','Importable'),reader:say('另送离线读本','Send a separate offline reader')}
         const labels={own:'作者标记',author:'署名',note:'说明',paraphrase:'改写',origin:'来路',uid:'私人镜号',pauseAt:'暂停',peer:'对照',key:'镜头',seconds:'时长',citation:'引文',start:'起点',title:'标题',source:'出处',license:'许可',view:'视角',axis:'方向'}
         const names=list=>list.map(k=>say(labels[k]||k,k)).join(' / ')
         for(const row of receiverPreview(draft,shown,target.value,activeLanguage())){
           const p=document.createElement('p')
           p.textContent=[row.name+' ≥ '+row.minimum,modes[row.mode]+(row.mode==='first'?' #'+row.start:''),row.warning,row.fallback,
             say('可见镜头 ','Visible shots ')+row.visible.length+'/'+row.scenes.length,names(row.visibleFields),
             row.lost.length?say('接收端不可读 ','Unavailable ')+names(row.lost):'',
             row.omitted.length?say('不含 ','Excluded ')+names(row.omitted):'',
             row.lines.join(' → ')].filter(Boolean).join(' · ')
           report.append(p)
         }
         report.append(say('按目录推算。读本仅供阅读，不恢复私人进度。请另行核对实际链接。','Catalogue estimate. Readers cannot restore private progress. Check the live link separately.'))
       }catch{report.textContent=say('请先补全作品再预览。','Complete the draft first.')}
     }
     const items=scoped().data.scenes
     const offset=$('workRange').value==='all'?0:startOf(draft.data.scenes)
     $('workRangeInfo').textContent=items.map((s,i)=>(i+1+offset)+' · '+s.key+' ('+s.seconds+'s)').join(' → ')+
       ' · '+items.reduce((n,s)=>n+s.seconds,0)+'s '+say('海报取所列首镜。讲义含署名、改写和说明。扩展包与整课编号始终使用全篇。','Poster uses first listed shot. Handout includes credit, readings and notes. Pack and lesson ID always cover all shots.')
   }
   function changed(edit){
     clearReview()
     previewRange()
     encoding?.abort()
     $('workSend').open=false
     $('workSend').querySelector('textarea').value=''
     previousLesson=null
     clearSuggestions()
     alignOrigin(draft,fresh().source,false,lastOrder)
     lastOrder=orderOf(draft)
     $('workSource').readOnly=generated(draft.source)
     $('workSource').title=generated(draft.source)?say('系统依据，作者补充请写在逐镜说明中','Catalogue source. Add notes to individual shots.'):''
     if(document.activeElement!==$('workSource'))$('workSource').value=draft.source
     history.record(draft,edit)
     $('workAppend').disabled=draft.data.scenes.length>=6
     $('workUndo').disabled=!history.canUndo
     $('workRedo').disabled=!history.canRedo
     $('workConsent').checked=false
     $('workStatus').textContent=''
     const items=draft.data.scenes
     const resume=$('workResume')
     resume.replaceChildren()
     const repairs=citationRepairs(draft,activeLanguage())
     if(repairs.length){
       const tip=document.createElement('p')
       tip.textContent=say('引文跨经。可保留作者联想，或创建同经副本并重置相应改写。','Cross-reading. Keep it or copy with matching lines and reset their paraphrases.')
       resume.append(tip)
       for(const {index,from,to} of repairs){
         const line=document.createElement('p')
         line.textContent=(index+1)+' · '+items[index].key+' · '+from.quote+' → '+to.quote
         resume.append(line)
       }
       button(resume,say('创建同经副本','Copy with matching lines'),'repair-lines',()=>{
         draft=structuredClone(draft);draft.id=slug()
         for(const {index,to} of repairs){
           const row=draft.data.scenes[index]
           row.citation=to.id;delete row.paraphrase
         }
         load()
       })
     }
     const held=readerPosition(items)
     if(held){
       button(resume,say('从私人暂停处继续','Resume private position')+' · '+(held.index+1)+' · '+Math.round(held.t*100)+'%','resume-pause',guarded(()=>preview(held)))
       button(resume,say('清除暂停','Clear pause'),'clear-pause',()=>{markPause(items,null);draw()})
     }
     const marks=readingMarks(items,activeLanguage())
     for(const [i,r] of marks.entries()){
       const panel=document.createElement('article')
       const text=document.createElement('p')
       text.textContent=[i?say('对照','Compare'):say('作者起点','Author start'),r.number,r.key,r.quote,r.ref,r.plain].filter(Boolean).join(' · ')
       panel.append(text)
       button(panel,say('回到这一镜','Find shot'),'locate',()=>{
         const details=hostSource(r.number-1)
         details.open=true;details.querySelector('summary').focus()
       })
       resume.append(panel)
     }
     if(marks.length)resume.append(say('请保存草稿或另存作品以保留此处。公开编号不含私人对照标记。','Save a draft or copy to keep these positions. Public IDs omit the comparison mark.'))
     $('workCompatibility').textContent=catalogHint(draft,activeLanguage())
     $('workCount').textContent=items.length+say(' / 6 镜 · 约 ',' / 6 shots · ~')+items.reduce((n,s)=>n+s.seconds,0)+say(' 秒',' s')
     $('workAdd').disabled=!select.value||items.length>=6
     if($('workReferences').open)references()
   }
   function references(){
     renderShots($('workReferences').querySelector('div'),storySteps(draft))
   }
   function editable(field,update){
     let edit
     field.onfocus=()=>{edit=Symbol()}
     field.oninput=()=>{update(field.value.trim());changed(edit)}
   }
   function sourceEditor(row,s,i){
     const box=document.createElement('details')
     const label=document.createElement('summary')
     const r=citationFor(s,activeLanguage())
     label.textContent=r?'「'+r.quote+'」 · '+r.ref+' · '+r.relation:say('选择原文与白话','Choose a passage')
     box.append(label)
     if(!s.key.startsWith('reading:'))options(box,[['',say('无引用','None')],...lessonSources(activeLanguage()).map(v=>[v.id,v.ref+' · '+v.quote+' · '+v.revision])],s.citation||'',id=>{
       delete s.origin
       if(id)s.citation=id
       else delete s.citation
       delete s.paraphrase
       draw()
       hostSource(i).open=true
     }).setAttribute('aria-label',say('引用原文','Passage'))
     if(r){
       const link=document.createElement('a')
       link.href=r.url;link.target='_blank';link.rel='noreferrer'
       link.textContent=say('查上下文 ↗','Read in context ↗')
       const plain=document.createElement('textarea')
       plain.rows=3;plain.maxLength=160;plain.style.width='100%'
       plain.setAttribute('aria-label',say('白话改写','Paraphrase'))
       plain.value=s.paraphrase||''
       plain.placeholder=say('另写白话 · 待审，原句保持不变','Optional unreviewed paraphrase')
       const gloss=document.createElement('p')
       gloss.textContent=say('内置白话 · ','Atlas reading · ')+citationFor({...s,paraphrase:undefined},activeLanguage(),draft.data.scenes).plain
       editable(plain,text=>{if(text)s.paraphrase=text;else delete s.paraphrase})
       if(s.origin){
         const back=link.cloneNode()
         back.href=publicAtlas+seasonCode(s.origin)
         back.textContent=say('回到所选段落与节气入口 ↗','Return to the selected passage and term ↗')
         box.append(back)
       }
       const stamp=document.createElement('small')
       const info=sourceContext(r)
       stamp.textContent=[info.header,info.locator,info.basis].join(' · ')
       box.append(stamp,link,gloss,plain)
       const revisions=lessonSources(r.lang).filter(v=>v.previous===r.id||v.id===r.previous)
       for(const next of revisions){
         const preview=document.createElement('p')
         const origin=lessonSources(r.lang).find(v=>v.id===s.citation)
         const labels={quote:say('原文','Text'),plain:say('白话','Reading'),url:say('链接','URL'),ref:say('出处','Source')}
         preview.textContent=next.revision+' · '+changesBetween(origin,next).map(d=>labels[d.field]+' · '+d.from+' → '+d.to).join(' ｜ ')
         box.append(preview)
         button(box,say('按此版本新建副本 · 重置本镜作者白话','Use this edition in a copy · reset this paraphrase'),'revise-edition',()=>{
           const copy=revisedCopy(draft,i,next.id,r.lang,slug())
           validatePack(copy);draft=copy
           load();hostSource(i).open=true
         })
       }
       button(box,say('恢复内置白话','Reset reading'),'reset-reading',()=>{delete s.paraphrase;draw();hostSource(i).open=true})
     }
     row.append(box)
   }
   const hostSource=i=>$('workScenes').children[i].querySelector('details')
   function draw(){
     const host=$('workScenes')
     host.replaceChildren()
     for(const [i,s] of draft.data.scenes.entries()){
       const row=document.createElement('article')
       row.className='workShot';row.dataset.order=i
       const step=s.key.startsWith('reading:')?{kind:'reading',id:s.citation}:all.get(s.key)
       const heading=document.createElement('strong')
       heading.textContent=(i+1)+'　'+displayShot(step).title
       row.append(heading)
       const controls=document.createElement('div')
       controls.className='makerTools'
       const items=draft.data.scenes
       const move=n=>{const j=i+n;[items[j],items[i]]=[items[i],items[j]];draw();host.children[j].querySelector('button:not(:disabled)').focus()}
       const mark=button(controls,say('播放起点','Play from here'),'start',()=>{
         markReading(items,i);draw()
       })
       mark.setAttribute('aria-pressed',String(i===startOf(items)))
       if(i===startOf(items))mark.textContent='▶ '+mark.textContent
       if(i!==startOf(items))button(controls,s.peer?say('取消对照','Remove comparison'):say('与起点对照','Compare with start'),'peer',()=>{
         markReading(items,i,true);draw()
       })
       if(i)button(controls,say('设为首镜','Make first'),'first',()=>{items.unshift(items.splice(i,1)[0]);draw()})
       button(controls,'上移','up',()=>move(-1)).disabled=!i
       button(controls,'下移','down',()=>move(1)).disabled=i===items.length-1
       button(controls,'删除','remove',()=> {
         if(s.pauseAt!=null){
           if(row.querySelector('[data-resolve-pause]'))return
           const choices=document.createElement('div')
           choices.dataset.resolvePause=''
           choices.textContent=say('删除后从哪里续读？','After deletion, resume from…')
           row.prepend(choices)
           for(const j of [i-1,i+1]){
             const target=items[j]
             if(!target)continue
             button(choices,(j<i?say('前一镜','Previous'):say('后一镜','Next'))+' · '+(j+1)+' '+target.key,j<i?'pause-prev':'pause-next',()=>{
               items.splice(i,1)
               if(s.start)for(const v of items)delete v.peer
               markPause(items,items.indexOf(target),0)
               draw()
             })
           }
           button(choices,say('保留原镜','Keep original'),'pause-keep',()=>choices.remove()).focus()
           return
         }
         items.splice(i,1)
         if(s.start)for(const v of items)delete v.peer
         draw()
       }).disabled=items.length===1
       const seconds=options(controls,Array.from({length:17},(_,j)=>[j+4,(j+4)+say(' 秒',' s')]),s.seconds,n=>{s.seconds=+n;changed()})
       seconds.dataset.edit='seconds';seconds.setAttribute('aria-label',say('第 '+(i+1)+' 镜时长','Shot '+(i+1)+' duration'))
       if(['organ','part'].includes(step.kind)){
         options(controls,[['auto',say('自动','Auto')],['front',say('正面','Front')],['rear',say('背面','Back')],['side',say('侧面','Side')]],s.view||'auto',v=>{s.view=v;changed()}).setAttribute('aria-label',say('机位','Camera'))
       }else if(step.kind==='slice'){
         options(controls,[['x',say('矢状','Sagittal')],['y',say('横断','Transverse')],['z',say('冠状','Coronal')]],s.axis||'z',v=>{s.axis=v;changed()}).setAttribute('aria-label',say('切面','Plane'))
       }
       const note=document.createElement('input')
       note.placeholder=say('作者补充 · 仅以待审字幕展示（可选）','Optional note · Unreviewed caption only')
       note.maxLength=100;note.setAttribute('aria-label',say('第 '+(i+1)+' 镜作者补充','Shot '+(i+1)+' author note'))
       const guide=editorialGuide(s,activeLanguage())
       if(guide){
         const p=document.createElement('p')
         p.dataset.editorial=''
         p.textContent=say('编者说明','Editorial guide')+' · '+guide
         row.append(p)
       }
       if(s.note&&!s.own)note.title=noteLabel(s,activeLanguage())
       note.value=s.note||''
       editable(note,text=>{if(text){s.note=text;s.own=true}else{delete s.note;delete s.own}})
       row.append(controls,note);sourceEditor(row,s,i);host.append(row)
     }
     changed()
   }
   function load(){
     lastOrder=orderOf(draft)
     for(const [key,id] of metadata){
       $(id).value=draft[key]
       editable($(id),text=>{draft[key]=text})
     }
     draw()
   }
   if(sequence){
     const box=$('workSequence')
     const tr=(cn,en)=>say(cn,en,sequenceLanguage)
     box.hidden=false
     box.lang=sequenceLanguage
     box.querySelector('strong').textContent=sequence.route
     box.querySelector('p').textContent=(sequence.label?sequence.label+' · ':'')+sequence.ids.join(' · ')+'　'+sequence.note
     renderShots($('workSequenceShots'),sequence.steps,-1,null,sequenceLanguage)
     for(const [i,s] of sequence.scenes.entries()){
       const row=citationFor(s,sequenceLanguage)
       if(row){
         const p=document.createElement('p')
         p.textContent=(i+1)+' · '+row.quote+' · '+row.ref
         $('workSequenceShots').append(p)
         appendTimeEvidence($('workSequenceShots'),s,sequenceLanguage)
       }
     }
     box.querySelector('small').textContent=tr('新建后可以撤销。已保存的草稿保持不变。','You can undo this. Your saved draft stays unchanged.')
     const confirm=$('workSequenceStart'),cancel=$('workSequenceCancel')
     confirm.textContent=tr('以整段新建','Start a new draft')
     cancel.textContent=tr('保留当前作品','Keep current draft')
     cancel.onclick=()=>{box.hidden=true;$('workTitle').focus()}
     const view=i=>{
       $('dialog').close()
       const back=()=>launch(null,null,false,sequenceLanguage,null,{...context,sequence,studyAt:i,model:false})
       play([sequence.steps[i]],false,false,{author:sequence.title,notes:[citationFor(sequence.scenes[i],sequenceLanguage)?.quote||''],bookmark:back,returnLabel:tr('返回本句','Return to passage')},sequenceLanguage)
     }
     const stages=studyStages(box,sequence,sequenceLanguage,{view,initial:context?.studyAt??startOf(sequence.scenes),
       retell:(i,row)=>{context={...context,retell:true,question:row?.question};confirm.click()}})
     if(context?.model)queueMicrotask(()=>view(context.studyAt))
     else if(context?.studyAt!=null)requestAnimationFrame(()=>{
       if(stages.isConnected&&$('dialog').open&&!box.hidden)focusPassage(stages)
     })
     confirm.onclick=guarded(()=>{
       const next={...fresh(),title:sequence.title,source:sequence.source,data:{scenes:sequence.scenes.map(s=>({...s}))}}
       validatePack(next)
       draft=next
       box.hidden=true
       load()
       if(context?.retell){
         const note=$('workScenes').lastElementChild.querySelector(':scope > input')
         if(note){
           note.placeholder=context.question||tr('哪句话写次指？哪条资料讲表里？','Which line mentions the index finger? Which record explains the pairing?')
           note.value=''
           note.dispatchEvent(new Event('input',{bubbles:true}))
           note.focus()
           message(note.placeholder)
           return
         }
       }
       message(tr('已带入整段分镜。可撤销，保存草稿前请核对。','Added all shots. You can undo this. Check before saving.'))
       $('workUndo').focus({preventScroll:true})
     })
   }
   if(clip){
     function apply(start){
       if(!start&&draft.data.scenes.length>=6)return
       if(start){
         draft=fresh()
         draft.title=workName(clip)
         draft.data.scenes=[]
       }
       draft.data.scenes.push(fromStep(clip))
       if(!start)alignOrigin(draft,fresh().source,false,lastOrder)
       load()
       message(say('已加入镜头。草稿仍需手动保存。','Added. Save the draft to keep it on this device.'))
     }
     const pair=breathPair(hash)
     if(pair){
       const box=$('workCapture')
       const preview=document.createElement('details'),label=document.createElement('summary')
       label.textContent=say('对照呼吸两端 · 从本幅开始','Compare both phases · current first')
       preview.append(label);box.append(preview)
       const shots=document.createElement('div')
       preview.append(shots);renderShots(shots,pair)
       button(preview,say('确认以两幅新建','Start with both phases'),'breath-pair',guarded(()=>{
         const next={...fresh(),title:workName(pair[0]),data:{scenes:pair.map(fromStep)}}
         validatePack(next);draft=next;load()
         message(say('两幅已带入，保留部件与单看状态。','Both phases added with view mode preserved.'))
       }))
     }
     $('workStart').onclick=()=>apply(true)
     $('workAppend').onclick=()=>apply(false)
   }
   $('workUndo').onclick=()=>{draft=history.undo();load()}
   $('workRedo').onclick=()=>{draft=history.redo();load()}
   $('workFilter').oninput=filter
   $('workReferences').ontoggle=()=>{if($('workReferences').open)references()}
   $('workAdd').onclick=()=>{
     if(!select.value||draft.data.scenes.length>=6)return
     draft.data.scenes.push({key:select.value,seconds:8})
     draw()
     $('workScenes').lastChild.scrollIntoView({block:'nearest'})
   }
   async function resumeSeries(parts){
     const lang=$('workLanguage').value
     const key='guanluo.series.'+await digest(parts)
     const position=Number(localStorage.getItem(key))
     $('dialog').close()
     let error
     try{await lessonMovie(parts,lang,projection(),{preview:true,position,save:t=>localStorage.setItem(key,String(t))})}
     catch(e){if(e.name!=='AbortError')error=e.message}
     launch(null,null,false,lang)
     if(error)$('workStatus').textContent=error
   }
   function series(host,parts){
     button(host,say('整课播放与续读','Play or resume series'),'series-play',guarded(()=>resumeSeries(parts)))
   }
   function generate(text){
     if(guideMaker?.request(text))return
     clearSuggestions()
     if(guard(text))throw Error(say('请输入不含私人信息的图谱科普请求。','Please enter an educational request without personal data.'))
     const before=previousLesson
     const focused=!before?.reading&&focusedEdit(text,draft.data.scenes)
     if(focused){
       if(focused.issue)return message(say('请核对镜号，每镜 4 至 20 秒。','Check shot number and duration (4–20 seconds).'))
       const copy=structuredClone({...draft,data:{...draft.data,scenes:focused.rows}})
       validatePack(copy)
       suggestions.hidden=false
       renderShots(suggestions,storySteps(copy))
       button(suggestions,say('确认只改这一镜','Apply single edit'),'apply-focus',()=>{draft=copy;load()})
       button(suggestions,say('取消','Cancel'),'cancel-focus',clearSuggestions)
       return
     }
     const continued=continueReading(text,previousLesson)
     if(continued?.clarification){
       for(const {label,query} of continued.clarification.choices)button(suggestions,label,'choose',guarded(()=>generate(query)))
       suggestions.hidden=!suggestions.childElementCount
       return message(continued.clarification.text,suggestions.hidden)
     }
     const edit=previousLesson&&!previousLesson.reading&&followupEdit(text,previousLesson.query,previousLesson.choices)
     if(edit?.issue)throw Error(edit.issue)
     const query=edit?.query||text
     const local=sceneWords(query)?.cn||query
     const result=continued||localLesson(local,{topic:reading,wrist:context?.wrist},activeLanguage())
     const {story}=result
     if(story?.chooseSide){
       suggestions.hidden=false
       for(const [side,en] of [['左','Left'],['右','Right']]){
         button(suggestions,say(side+'腕',en+' wrist'),'side-'+en,guarded(()=>generate('用'+story.total+'秒讲解'+side+'腕后两线')))
       }
       message(say('原文未指定腕侧，请选择。','Choose the wrist. The text gives no side.'))
       return
     }
     if(story){
       previousLesson=result.readingParent?lessonContext(result,local):null
       const next={...fresh(),title:story.title,source:story.source,data:{scenes:story.scenes.map(({note,...s})=>s)}}
       if(result.steps.some(s=>s.seconds>20)){
         const plan=timedStory(result.steps,next.data.scenes)
         const current=lessonContext(result,local)
         previousLesson=current
         offerDuration(suggestions,plan,{series,
           base:{...next,author:draft.author,license:draft.license},message,language:()=>$('workLanguage').value,
           keep:()=>{clearSuggestions();message(say('已保留当前稿。','Current draft kept.'))},
           shorten:scenes=>{
             draft=validatePack({...next,author:draft.author,license:draft.license,data:{scenes}})
             load();previousLesson=current
           },
           play:steps=>{$('dialog').close();play(steps,false,false,{author:story.title,notes:story.scenes.map(s=>s.note||editorialGuide(s,activeLanguage()))})}
         })
         return
       }
       validatePack(next)
       suggestions.hidden=false
       const box=document.createElement('section')
       suggestions.append(box)
       const intro=document.createElement('strong')
       intro.textContent=story.title+' · '+story.source
       box.append(intro)
       for(const row of story.refs){
         const p=document.createElement('p'),a=document.createElement('a')
         p.textContent=[row.quote,row.note].filter(Boolean).join(' · ')+' '
         a.textContent=row.ref+' ↗';a.href=row.url;a.target='_blank';a.rel='noreferrer'
         p.append(a);box.append(p)
       }
       renderShots(box,storySteps(next))
       button(box,story.scenes.length===4?say('确认以四镜新建','Start a four-shot draft'):say('确认新建短课','Create lesson'),'wrist-story',guarded(()=>{
         draft=next
         $('workPrompt').value=''
         load()
         previousLesson=lessonContext(result,local)
         message(say('分镜已带入，可编辑、撤销或另存。','Edit, undo or save this storyboard.'))
       }))
       button(box,say('保留原稿','Keep draft'),'cancel-story',()=>{previousLesson=before;clearSuggestions()})
       message(say('请先核对原句与镜头。确认前保留当前草稿。','Check the passages and shots. Draft unchanged until confirmed.'))
       return
     }
     if(!result.reading&&/(当前|眼前|这)两[句段]/.test(local)){
       message(say('请从原文选中两句，或输入两季名称，例如秋春对读。','Select two passages or name the seasons.'))
       return
     }
     if(result.reading){
       const previous=lessonContext(result,local)
       previousLesson=previous
       suggestions.hidden=false
       const host=document.createElement('section')
       suggestions.append(host)
       const at=result.at??(/(当前|眼前|这|current|these)/i.test(local)?reading?.passage?.at??0:0)
       const stop=mountTalk(host,result,{},at)
       const shorten=result.steps.some(s=>s.seconds>20)
       const editablePlan=shorten?{...result,steps:result.steps.map(s=>({...s,seconds:Math.min(20,s.seconds)}))}:result
       const build=hourStory(editablePlan,at)?hourStory:textStory(editablePlan,at)?textStory:seasonStory
       const story=build(editablePlan,at)
       if(story){
         if(shorten){
           const tip=document.createElement('p')
           tip.textContent=say('预览保留原时长。新建时每镜最多 20 秒，确认后全课为 ','Preview keeps the requested duration. The editable copy is limited to 20 s per shot. Total ')+story.scenes.reduce((n,s)=>n+s.seconds,0)+' s'
           host.append(tip)
           const plan=readingParts(result,story)
           const base={...fresh(),author:draft.author,license:draft.license,source:story.source}
           const copies=seriesCopies(plan,base),parts=copies.rows.map(r=>r.item)
           series(host,parts)
           const saveSeries=fn=>guarded(()=>{
             if(!$('workConsent').checked)throw Error(say('请先确认编排的分发许可。','Confirm distribution rights first.'))
             fn()
           })
           button(host,say('保留全长 · 分章包','Full duration · collection')+' '+plan.total+' s','save-series',saveSeries(()=>downloadText(base.id+'-series.json',JSON.stringify(copies))))
           button(host,say('完整离线读本','Complete reader'),'sheet-series',saveSeries(()=>downloadText(base.id+'-reader.html',storySheet(parts,$('workLanguage').value,true),'text/html')))
         }
         const first=options(host,result.steps.map((r,i)=>[i,say('首镜 · ','First · ')+r.ref]),at,()=>{})
         first.setAttribute('aria-label',say('选择首镜','Choose the first shot'))
         button(host,build===hourStory?say('以两个时辰新建','Create period comparison'):build===textStory?say('新建文字对读','Create reading'):result.steps.every(r=>r.item?.term!=null)?say('以两个节气新建','Create two solar terms'):say('确认以两季新建','Create two seasonal shots'),'season-story',guarded(()=>{
           const {scenes,title,source}=build(editablePlan,Number(first.value))
           const next={...fresh(),title,source,data:{scenes}}
           validatePack(next)
           stop();draft=next;$('workPrompt').value='';load();previousLesson=previous
           message(build===textStory?say('纯文字对读。可编辑、撤销或另存。','Text reading. Edit, undo or save a copy.'):say('可编辑、撤销或另存。模型任务由编者另选。','Edit, undo or save a copy. Model tasks are editorial.'))
         }))
         button(host,say('保留原稿','Keep draft'),'cancel-story',()=>{stop();previousLesson=before;clearSuggestions()})
       }else{
         const hint=document.createElement('p')
         hint.textContent=say('保留文字对读。选两季并指定 8 至 40 秒可编排两镜。','Text reading only. Choose two seasons and 8–40 seconds for two shots.')
         host.append(hint)
       }
       message(result.title+' · '+say('文本短讲预览，不改变当前草稿','Reading preview · draft unchanged'))
       return
     }
     const {steps,clarification,review,still}=result
     const current=lessonContext(result,local)
     previousLesson=current
     if(review&&!guard(text)){
       const leave=fn=>(...args)=>{$('dialog').close();fn(...args)}
       suggestions.append(reviewPanel(review,leave(openConcept),leave(explore)))
       suggestions.hidden=false
       message(review.text)
       return
     }
     if(clarification){
       for(const {label,query} of clarification.choices){
         button(suggestions,label,'choose',guarded(()=>generate(query)))
       }
       suggestions.hidden=!suggestions.childElementCount
       message(clarification.text,suggestions.hidden)
       return
     }
     if(still){
       button(suggestions,say('查看原定格','Open original view'),'still',()=>{$('dialog').close();openStudy(still)})
       suggestions.hidden=false
       message(result.label+' · '+say('此阶段可用原画面对照保留，暂无专属讲稿。当前草稿保持不变。','Use Compare views to keep this phase. No dedicated script. Your draft is unchanged.'))
       return
     }
     const list=steps.length?steps:storyboard(local)
     if(!list.length)throw Error('未匹配内置镜头。试试「用一分钟讲解肺经」。')
     const plan=timedStory(list)
     function replace(items){
       draft.data.scenes=items
       alignOrigin(draft,fresh().source,true)
       draft.title=workName(list[0],say(' · 我的导览',' · My tour'))
       $('workPrompt').value=''
       load()
       previousLesson=plan.shorter?lessonContext({steps:storySteps(draft)},local):current
       message(draft.source!==fresh().source?say('已保留作者资料说明，请确认仍适用于新主题。','Check the retained author source against this new topic.'):'已替换当前分镜，导出前请核对镜头与出处。')
     }
     if(plan.items)return replace(plan.items)
     const base={...fresh(),author:draft.author,license:draft.license,source:draft.source}
     alignOrigin(base,fresh().source,true)
     offerDuration(suggestions,plan,{series,
       base,shorten:replace,message,language:()=>$('workLanguage').value,
       keep:()=>{previousLesson=null;clearSuggestions();message(say('已保留当前稿。','Current draft kept.'))},
       play:steps=>{$('dialog').close();play(steps,false,false)}
     })
   }
   $('workWrist').textContent=say('腕后两线 · 从原文编排 30 秒','Two wrist lines · 30 s from the text')
   $('workWrist').onclick=guarded(()=>generate('用30秒讲解腕后两线'))
   button($('workGenerate').parentNode,say('立春读春秋','Spring and autumn'),'spring-example',guarded(()=>generate('用30秒讲解从立春到春秋段首')))
   $('workGenerate').onclick=guarded(()=>generate($('workPrompt').value.trim()))
   $('workPlay').onclick=guarded(()=>preview())
   function preview(resume){
     validatePack(draft)
     $('dialog').close()
     playPack(draft,play,(index,t)=>{
       ensureShotIds(draft.data.scenes)
       markPause(draft.data.scenes,index,t)
       launch()
       $('workStatus').textContent=say('已标记暂停。保存草稿或另存作品后可跨日续读。','Marked. Save your draft or a copy to resume another day.')
       $('workResume').scrollIntoView({block:'nearest'})
     },resume)
   }
   const conflict=$('workConflict')
   function openDraft(){
     draft=saved.open(localStorage)
     clean=JSON.stringify(draft)
     conflict.hidden=true
     load()
     message('已打开本机草稿。')
   }
   function offerRecovery(){
     conflict.replaceChildren()
     conflict.hidden=false
     button(conflict,say('另存当前讲解','Save a copy'),'copy',()=>{
       $('workShelf').open=true
       refreshShelf()
       $('workCopy')?.click()
       $('workShelf').scrollIntoView({block:'start'})
     })
     if(localStorage.getItem(draftKey)!==null){
       button(conflict,say('打开最新草稿','Open latest draft'),'load',guarded(openDraft))
     }else button(conflict,say('新建草稿','Save as new draft'),'create',guarded(()=>{
       if(confirm(say('将当前编辑保存为新草稿？','Save the current edit as a new draft?')))return persist(false,true)
     }))
   }
   async function persist(remove,create=false){
     if(owner.hasAttribute('aria-busy'))return
     owner.setAttribute('aria-busy','true')
     try{
       if(remove){
         saved.verify(localStorage)
         if(!confirm(say('删除本机保存的草稿？当前编辑画面会保留。','Delete the saved draft? The open editor will stay unchanged.')))return
       }
       clean=await saved.write(localStorage,remove?null:draft,create)
     }catch(e){
       try{saved.verify(localStorage)}catch{offerRecovery()}
       throw e
     }finally{owner.removeAttribute('aria-busy')}
     conflict.hidden=true
     refreshShelf()
     message(remove?'已删除本机草稿。':'已保存一份本机草稿。')
   }
   $('workSave').onclick=guarded(()=>persist(false))
   $('workLoad').onclick=guarded(openDraft)
   $('workDiscard').onclick=guarded(()=>persist(true))
   function publish(sheet){
     validatePack(draft)
     if(!$('workConsent').checked)throw Error('请先确认编排的分发许可。')
     if(sheet)downloadText(draft.id+'.html',storySheet(scoped(),$('workLanguage').value),'text/html')
     else downloadText(draft.id+'.json',JSON.stringify(attributed(),null,2))
     message('已生成本机文件，没有上传或发布。')
   }
   $('workLanguage').value=['en','zh-Hant'].includes(sequenceLanguage)?sequenceLanguage:'zh-CN'
   $('workPack').onclick=guarded(()=>publish(false))
   $('workSheet').onclick=guarded(()=>publish(true))
   const send=$('workSend')
   const prepareSend=guarded(()=>{
     const dest=publicDestination(location.href,document.querySelector('meta[name="guanluo-version"]')?.content)
     const data=delivery(draft,dest)
     const box=send.querySelector('textarea'),bar=send.querySelector('div')
     box.value=data.hash
     bar.replaceChildren()
     send.querySelector('p').textContent=say('在兼容版本的分享面板粘贴编号。保留镜序、侧别、时长、引用和起点，不含署名、白话改写与说明。','Paste the ID in Share on a compatible version. Order, side, timing, sources and start only. No byline or private text.')+
       (data.full?' · '+dest.receiver.version:!data.url?say(' 公开站版本未知、过期或不足。请复制同版编号或保存离线读本。',' Public site unverified or too old. Copy the ID or save an offline reader.'):say(' 公开站未确认支持整课。单镜链接仅保留第 '+(data.start+1)+' 镜，省略其他镜头、文字、引用与时长。可另存离线读本。',' Public site support unconfirmed. Single shot only, without sequence, text, references or timing. Save the offline reader for full content.'))
     const notice=document.createElement('small')
     notice.textContent='4.'+lessonMinimum(draft.data.scenes)+'+'+
       say(' · 文字图谱粘贴需 4.30。不会发送私人标记与节气来路。若需署名和补充，请先检查后导出读本。',' · Paste into text mode on 4.30. Private marks and term origins are excluded. Review before sending an attributed reader.')
     const warning=missingReaderDetails(draft.data.scenes,dest.receiver,activeLanguage())
     if(warning)notice.append(' · '+warning)
     bar.append(notice)
     if(data.full&&data.url&&data.url.length<=780){
       button(bar,say('显示整课二维码','Show lesson QR'),'lesson-qr',()=>{
         const old=bar.querySelector('canvas')
         if(old)return old.remove()
         const qr=drawQr(document.createElement('canvas'),data.url,420)
         qr.style.maxWidth='100%';qr.style.height='auto'
         qr.setAttribute('aria-label',say('公开整课链接','Public lesson link'))
         bar.append(qr)
       })
     }
     const copy=async text=>{
       try{await navigator.clipboard.writeText(text);message(say('已复制','Copied'))}
       catch{box.value=text;box.focus();box.select()}
     }
     button(bar,say('复制同版编号','Copy lesson ID'),'short-code',()=>copy(data.hash))
     if(data.url)button(bar,data.full?say('复制整课链接','Copy link'):say('仅复制起点单镜','Copy first view only'),'short-url',()=>copy(data.url))
     if(navigator.share)button(bar,say('分享同版编号','Share ID'),'short-send',guarded(async()=>{
       try{await navigator.share({text:data.hash})}catch(e){if(e.name!=='AbortError')throw e}
     }))
   })
   // The native toggle event is queued after opening. Populate the code
   // on activation so that the expanded panel never exposes an empty ID.
   send.querySelector('summary').onclick=()=>{if(!send.open)prepareSend()}
   send.ontoggle=()=>{if(send.open&&!send.querySelector('textarea').value)prepareSend()}
   const editions=$('editionActions')
   const projectLesson=preview=>guarded(async()=>{
     if(encoding)return
     if(!preview&&!$('workConsent').checked)throw Error(say('请先确认编排的分发许可。','Confirm distribution rights first.'))
     const copy=validatePack(scoped()),lang=$('workLanguage').value
     const range=$('workRange').value,notes=$('shareNotes').checked,readings=$('shareReadings').checked
     $('dialog').close()
     let result=preview?say('已返回编辑','Returned to editor'):say('三维作品已保存','3D recording saved')
     try{await lessonMovie(copy,lang,projection(),{preview})}
     catch(e){result=e.name==='AbortError'?say('已取消','Cancelled'):e.message+say(' · 可改用图文视频或读本。',' · Try a text video or reader.')}
     launch(null,null,false,lang)
     $('workRange').value=range;$('shareNotes').checked=notes;$('shareReadings').checked=readings
     $('workRange').dispatchEvent(new Event('change'))
     $('workStatus').textContent=result
     $('workStatus').scrollIntoView({block:'nearest'})
   })
   button(editions,say('预演原文与三维短课','Rehearse text and 3D lesson'),'preview-3d',projectLesson(true))
   button(editions,say('录制原文与三维短课','Record text and 3D lesson'),'record-3d',projectLesson(false))
   const cancel=button(editions,say('取消制作','Cancel export'),'cancel-export',()=>encoding?.abort())
   cancel.hidden=true
   const close=()=>encoding?.abort()
   $('dialog').addEventListener('close',close,{once:true})
   for(const [kind,label] of [['reader',say('离线读本','Offline reader')],['poster',say('节选海报','Excerpt poster')],['movie',say('无声图文视频','Silent text video')]]){
     button(editions,label,kind,guarded(async()=>{
       if(encoding)return
       if(!$('workConsent').checked)throw Error(say('请先确认编排的分发许可。','Confirm distribution rights first.'))
       encoding=new AbortController()
       cancel.hidden=false
       try{
         await exportEdition(scoped(),$('workLanguage').value,kind,encoding.signal,t=>message(Math.round(t*100)+'%'))
         if(!encoding.signal.aborted)message(say('已生成本机文件。','File created locally.'))
       }catch(e){
         if(e.name!=='AbortError')throw e
       }finally{
         if(encoding.signal.aborted&&editions.isConnected)message(say('已取消。','Cancelled.'))
         encoding=null;cancel.hidden=true
       }
     }))
   }
   $('workConsent').onchange=()=>encoding?.abort()
   $('workRange').onchange=()=>{encoding?.abort();$('workConsent').checked=false;previewRange()}
   $('workLanguage').onchange=()=>{encoding?.abort();$('workConsent').checked=false}
   $('goExtensions').onclick=extensions
   $('openViews').textContent=say('对照创作','Compare views')
   $('openViews').onclick=()=>{$('dialog').close();openViews()}
   const refreshShelf=worksPanel($('workShelf'),{
     current:()=>validatePack(draft),openDraft,series:resumeSeries,
     restored(){
       if(clean===JSON.stringify(draft)){
         openDraft()
         return say('已打开恢复的草稿。','Restored draft opened.')
       }
       offerRecovery()
       const note=say('草稿已恢复。当前编辑保留，可另存后打开最新草稿。','Draft restored. Save a copy of your current edits before opening it.')
       message(note)
       return note
     },
     removed(){saved.removed();clean=null;conflict.hidden=true},
     story:item=>{draft=item;load();$('workShelf').open=false;message('已打开副本，可撤销。')},
     deck:item=>{$('dialog').close();openViews(item)}
   })
   trials($('trialPanel'))
   labels();filter();load()
   if(context&&!sequence)guarded(()=>generate(context.request?context.request:context.wrist?'用30秒讲解腕后两线':'用30秒讲解当前两句'))()
   try{saved.verify(localStorage)}catch(e){
     message(e.message,true)
     try{offerRecovery()}catch{conflict.hidden=true}
   }
   const owner=$('creatorPage')
   let language=activeLanguage()
   function refresh(){
     if(!owner.isConnected||language===activeLanguage())return
     language=activeLanguage()
     const key=select.value
     labels();filter();select.value=key;draw();refreshShelf()
   }
   document.addEventListener('guanluo:language',refresh)
   $('dialog').addEventListener('close',()=>document.removeEventListener('guanluo:language',refresh),{once:true})
 }
 $('openCreator').onclick=()=>launch()
 return {open:launch,compose:context=>launch(null,null,false,activeLanguage(),undefined,context)}
}
import {mountTalk,seasonStory,textStory,hourStory} from './cultureTalk.js'
