import {studyView} from './studyViews.js'
import {receiverPreview} from './receiverPreview.js'
import {setupRelationExport} from './relationExport.js'
import {creatorSequence} from './pathSequence.js'
import {creatorChoice,diaphragmPeer} from './creatorClip.js'
import {makerText} from './creatorLanguages.js'
import {setupMedia} from './sceneMedia.js'
import {describeShare} from './shareLink.js'
import {shortInput} from './lessonReceiver.js'
import {readPublicInput} from './deckLink.js'
import {publicDestination} from './receiverPolicy.js'
import {recommendedChoice,receiverOptions,receiverPolicy,shareTarget} from './shareTarget.js'
import {drawQr} from './localQr.js'

const $=id=>document.getElementById(id)

export function setupSharing({capture,pause,apply,toast,lens,series,compose,compare,groups,readPair,readShort,readWrist,readStop,readSeason}){
 const modal=$('sceneShare'),status=$('shareStatus'),url=$('sceneURL'),input=$('sceneText'),qr=$('shareQR')
 const receiver=$('shareReceiver'),original=$('sameVersion')
 let destination=null,expired=false
 let item,target,recommendation,editSequence
 const policy=()=>receiverPolicy(location.href,receiver.value)
 const relations=setupRelationExport(policy)
 const preview=receiverPreview()
 const media=setupMedia({lens,series,getItem:()=>item,getTarget:()=>target,policy})
 const message=text=>{status.textContent=text}
 function render(){
   media.reset()
   message('')
   target=shareTarget(item.hash,policy())
   url.value=target.url
   preview.render(target,destination,receiver.value==='here')
   original.hidden=!target.reduced
   original.open=false
   $('exactScene').value=target.original
   $('shareQR').setAttribute('aria-label',target.caption+'的二维码')
   qr.hidden=false
   try{drawQr(qr,url.value)}
   catch{qr.hidden=true;message('此浏览器无法创建二维码，可复制链接。')}
   const scope=$('shareScope')
   scope.dataset.limited=String(target.reduced)
   scope.setAttribute('role','status')
   const note=receiver.value==='here'?'':expired?'公开站记录已过期，请先确认接收版本。':!destination?'公开站版本未知，请先确认接收版本。':
     destination.source+' '+destination.version+' · '+(receiver.value===recommendation?'推荐选项。':'已手选。')
   if(target.locations&&target.reduced){
     scope.textContent=note+target.caption+'。可切换起点、终点或完整关系图。'
     return
   }
   if(target.endpoints){
     scope.textContent=note+'旧版网络会把两处按同侧打开。'+(target.reduced?
       target.caption+'。切换起点或终点可分别复制链接或扫码。':'完整跨侧网络需 4.2.1 或更新版。旧版请分别选择起点和终点。')
     return
   }
   scope.textContent=note+'对方将看到'+(target.reduced?'简化画面，'+target.caption:item.label+'。'+target.caption)+'。'+(receiver.value==='here'?'包含本站地址与路径，确认对方可访问后再分享。':
     target.reduced&&target.hasV40&&!target.withoutFrame?'同版图谱可用完整编号重新打开。':
     target.withoutFrame?'不保留定格。对方使用同版时可选完整场景。':
     target.frame?'请用同版图谱打开或粘贴。公开站版本较旧时，请选择兼容入口。':
     target.reduced?'不保留讲解与进度。可切换至完整场景。':target.extended?'旧站可能无法识别，请先确认接收版本。':'接收端会按屏幕取景。')
 }
 receiver.onchange=()=>{render();relations.refresh()}
 function open(scene,options){
   pause()
   message('')
   item=describeShare(scene||capture())
   const seriesList=media.chooseSeries(!scene&&item&&!item.linkOnly)
   const nested=!!document.querySelector('dialog[open]:not(#sceneShare)')
   $('importScene').hidden=nested
   const sequence=options?.composePath&&creatorSequence(item?.hash,options.language,options.resolveTrial)
   editSequence=sequence&&options.composePath
   const choice=sequence||!nested&&compose&&creatorChoice(item?.hash)
   $('shareCreator').hidden=!choice
   const inspect=!nested&&compare&&studyView(item?.hash)
   const current=!nested&&groups?.current()
   $('shareGroup').hidden=!current
   if(current)$('shareGroup').textContent=makerText('分享整组对照','Share set')+' · '+current.views.length
   $('compareStudy').hidden=!inspect
   $('compareStudy').textContent=makerText('原画面对照与来源','Compare views and sources')
   $('shareConversion').hidden=!choice&&!inspect&&!current
   $('shareChanges').textContent=choice?.notice||''
   $('shareChanges').hidden=$('keepScene').hidden=!choice?.notice
   $('keepScene').textContent=makerText('保留完整链接','Keep full link')
   const peer=choice&&!sequence&&diaphragmPeer(item.hash)
   $('peerControls').hidden=$('peerNotice').hidden=!peer
   if(peer){
     const cage=peer.scene.id==='cage'
     $('peerNotice').textContent=makerText('同名膈肌可在心肺和胸廓间对照。切换会更换取景和链接，保留呼吸阶段与单看选择。两幅均可定格创作。','Compare the diaphragm in two models. Switching changes the view and link, keeping phase and isolation. Both views support phase editing.')
     $('switchPeer').textContent=cage?makerText('切至胸廓同阶段','View this phase in the rib cage'):makerText('回到心肺同阶段','View this phase in the chest')
   }
   if(choice)$('shareCreator').textContent=choice.action
   $('sceneMedia').hidden=!!item?.linkOnly
   $('outgoingScene').hidden=!item
   $('importScene').open=!item
   $('shareLabel').textContent=item?.label||'请先选择人体、穴位、经脉、原典、时辰或三维漫游。'
   if(item){
     const full=shareTarget(item.hash)
     const extended=full.extended||!$('seriesOptions').hidden
     const targets=[full,...(seriesList||[]).map(shot=>shareTarget(shot.hash))]
     $('localHostChoice').hidden=!receiverOptions(receiver,extended,targets.some(t=>t.frame),targets.some(t=>t.hasV40),full.endpoints,full.locations)
     const site=publicDestination(location.href,document.querySelector('meta[name="guanluo-version"]')?.content)
     destination=site.receiver??null
     expired=site.state==='stale'
     recommendation=recommendedChoice(targets,destination)
     receiver.value=recommendation
     original.querySelector('summary').textContent=item.linkOnly?'查看完整场景编号':'保留原镜头与进度'
     original.querySelector('p').textContent='在同版图谱的「分享 → 在本机打开收到的场景链接」粘贴编号。'+(item.linkOnly?'':'也可保存离线知识卡。')
     $('shareHelp').textContent=item.linkOnly?'仅分享目录条目和公开选择，可先核对链接标题。':item.simplified?'此链接保留当前公开部位或单个镜头，省略个人编排、自定义图层与拆解状态。':'接收者可以自由转动。漫游默认暂停和静音，镜头按对方的屏幕取景。'
     const bar=$('studyCompareBar')
     if(bar&&!bar.hidden)$('shareHelp').textContent=makerText('仅分享当前一幅（','Only the current view (')+$('compareBack').textContent+makerText('）。也可选“分享整组对照”。','). Choose Share set for all views.')
     $('sendScene').hidden=typeof navigator.share!=='function'
     render()
   }
   if(!modal.open)modal.showModal()
   modal.scrollTop=0
   relations.open(item?.hash,options)
 }
 $('shareScene').onclick=()=>open()
 $('shareGroup').onclick=()=>{
   if($('shareGroup').hidden||!groups?.current())return
   modal.close();groups.publish()
 }
 $('compareStudy').onclick=()=>{
   const hash=item?.hash
   if($('compareStudy').hidden||!studyView(hash))return
   modal.close()
   compare(hash)
 }
 $('keepScene').onclick=()=>{
   if(!item||$('keepScene').hidden)return
   if(target.reduced){receiver.value='exact';render()}
   url.focus();url.select();url.scrollIntoView({block:'center'})
   message(makerText('已选中完整链接，可直接复制。','Full link selected for copying.'))
 }
 $('switchPeer').onclick=()=>{
   const next=diaphragmPeer(item?.hash)
   if(!next||$('peerControls').hidden)return
   apply(next.scene,true)
   open()
   $('switchPeer').focus()
   message(makerText('已切换至','Switched to ')+item.label)
 }
 $('shareCreator').onclick=()=>{
   if(editSequence&&!$('shareCreator').hidden){
     const start=editSequence
     modal.close()
     start()
     return
   }
   const choice=creatorChoice(item?.hash)
   if($('shareCreator').hidden||!choice)return
   const hash=item.hash
   modal.close()
   compose(hash,choice.structureOnly)
 }
 $('closeShare').onclick=()=>modal.close()
 modal.addEventListener('close',()=>{media.reset();relations.close();preview.close();input.value='';url.value='';$('exactScene').value='';item=target=editSequence=null})
 $('copyScene').onclick=async()=>{
   try{
     await navigator.clipboard.writeText(url.value)
     message('已复制场景链接。')
   }catch{
     url.focus();url.select()
     message('无法自动复制，链接已选中，请手动复制。')
   }
 }
 $('sendScene').onclick=async()=>{
   try{await navigator.share({url:url.value,title:'观络 · '+(target.reduced?target.caption:item.label)})}
   catch(error){if(error.name!=='AbortError')message('无法打开系统分享，请使用复制链接。')}
 }
 function present(target){
   if(target.kind==='shortLesson'){pause();readShort(target)}
   else if(target.kind==='deck')groups.receive(target.deck)
   else if(target.kind==='motionStop'){pause();readStop(target)}
   else if(target.kind==='wristLesson'){pause();readWrist(target)}
   else if(target.kind==='versePair'){pause();readPair(target.place??target.index)}
   else if(target.kind==='seasonPlace'){pause();readSeason(target.place)}
   else apply(target)
 }
 $('openScene').onsubmit=e=>{
   e.preventDefault()
   const target=shortInput(input.value)||readPublicInput(input.value)
   if($('importScene').hidden)return
   if(!target)return message('场景编号无效或版本不兼容。请检查复制的内容。')
   modal.close()
   present(target)
 }
 function receive(){
   if(document.body.dataset.reviewKit||!location.hash.startsWith('#scene/'))return
   const scene=shortInput(location.hash)||readPublicInput(location.hash)
   if(!scene)return toast('场景链接无效或版本不兼容。')
   if(document.querySelector('dialog[open]'))return toast('请先关闭当前窗口，再从分享面板粘贴链接。')
   present(scene)
 }
 return {open,listen(){receive();window.addEventListener('hashchange',receive)}}
}
