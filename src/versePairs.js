import {sharePassage} from './culturePosition.js'
import {mountWristGuide} from './wristGuide.js'
import {pinPosition} from './libraryPositions.js'
import {withLibraryLock} from './learning.js'
import {shareVerse} from './verseShare.js'
import {sourceCard} from './readings.js'
import {word,readingWords} from './timeWords.js'
import {verseGuide} from './verseGuide.js'
import {versePair,pairIds,pairCount,todayPair} from './verseCatalog.js'
import {digitLesson} from './verseDigits.js'
import {keysForPair,savePlace,lastPlace,refreshVerseHome} from './versePlaces.js'
export {pairCount,versePair,pairingFor,todayPair} from './verseCatalog.js'
export function verseShelf(dialog,reader,date=new Date(),initial,received=false,trial){
 const $=id=>document.getElementById(id)
 const today=todayPair(date)
 let wristSide
 const w=(cn,en)=>word(cn,en)
 function open(i,answerShown=false,sources=0,resumed=false,mode=answerShown?'plain':'text',gloss=null){
   if(i!==0)wristSide=undefined
   const guide=verseGuide(i)
   const modes=[['text',w('原句','Text')],['plain',w('白话','Plain')],['diagram',w('图解','View')],['source',w('依据','Source')]]
   const pair=versePair(i),{lines,question,answer}=pair
   const cards=lines.map(({reading:r,name,mark,plain},n)=>{
     const [before,after]=r.line.split(mark)
     const text=r.kind==='deep'?w('读文字说明','Read note'):w('在人体看','View diagram')
     return '<article><small>'+name+'</small>'+
       '<blockquote lang="zh-Hant">'+before+'<mark>'+mark+'</mark>'+after+'</blockquote>'+
       '<p class="versePlain" hidden>'+plain+'</p>'+
       '<p class="verseDiagram" hidden>'+readingWords(r).hint+'</p>'+
       '<div><button data-pick="'+n+'" aria-label="'+w('选这句','Choose')+' · '+r.line+'">'+w('选这句','Choose')+'</button><button data-onbody="'+n+'" aria-label="'+text+' · '+r.line+'">'+text+' ↗</button></div>'+
       sourceCard(r)+'</article>'
   }).join('')
   dialog(w('读一句《灵枢》','Read the Lingshu'),'<section id="verseShelf">'+
     '<header><small>'+w('经脉第十','Jingmai 10')+(i===today?w(' · 今日',' · Today'):'')+'</small>'+
     '<select id="verseSet" aria-label="'+w('切换对读','Choose a pair')+'"></select></header>'+
     (received&&(i===initial||pairIds[i]===initial?.pair)?'<small>'+w('收到的对读 · 不自动保存','Shared pair · No automatic save')+'</small>':'')+
     (trial?'<details id="firstWrist"><summary>'+w('新手导览 · 两句话怎样读到表里？','First tour · From two lines to a pairing')+'</summary><p>'+w('先对读“大指”和“次指”。用右手作例子，走到 G31 时找一找表里的资料。可随时保存本幅，最后用自己的话讲一遍。','Compare 大指 and 次指. Follow the right wrist to G31 and check the source. Save any stop and retell the story.')+'</p><button id="learnWrist">'+(i?w('先看两句','Show both lines'):w('从右腕开始','Start at right wrist'))+'</button></details>':'')+
     '<div id="verseModes" role="group" aria-label="'+w('阅读方式','Reading mode')+'">'+modes.map(([key,title])=>'<button data-verse-mode="'+key+'">'+title+'</button>').join('')+'</div>'+
     '<p id="verseAsk">'+question+'</p>'+
     (i===0?'<details id="wristGuide"></details><div id="verseHand"><span></span><button data-hand="L">'+w('左侧','Left')+'</button><button data-hand="R">'+w('右侧','Right')+'</button></div>':'')+
     (keysForPair(i).length&&i!==0?'<details id="digitLesson"></details>':'')+
     '<aside id="verseGuide" hidden></aside><div id="verseCards">'+cards+'</div>'+
     (i===0&&trial?'<div id="verseCourse"><strong>'+w('试读 · 从腕后读到大肠经','Trial · From the wrist to the Large Intestine channel')+'</strong><button data-bridge="L">'+w('看左侧','Left')+'</button><button data-bridge="R">'+w('看右侧','Right')+'</button></div>':'')+
     '<p id="verseResult" role="status"></p><footer><button id="versePlain"></button>'+
     '<button id="verseNext">'+w('下一组','Next pair')+' →</button></footer>'+
     '<div id="verseBookmarks"><button id="verseMark">'+w('保存书签','Bookmark')+'</button><button id="versePin">'+w('另存到多处收藏','Pin separately')+'</button><button id="verseToday">'+w('今日对读','Today')+'</button><small id="verseStatus" role="status"></small></div>'+
     '<details id="verseShare"></details>'+
     '<small>'+w('按字句选编，可自由换组。两句并读不表示两经相连。白话和图解待复核。','Grouped by wording. Read in any order. Pairing implies no connection between channels. Paraphrases and diagrams await review.')+'</small></section>')
   const host=$('verseShelf'),menu=$('verseSet'),reply=$('verseResult')
   for(let n=0;n<pairCount;n++)menu.add(new Option((n+1)+' / '+pairCount+'　'+versePair(n).title,n))
   shareVerse($('verseShare'),i,pair,index=>verseShelf(dialog,reader,new Date(),index,true,trial),
     trial&&(({side,step,reverse,companion})=>{
       if(!trial(side,hand=>{wristSide=hand??side;open(0)},step,reverse,true,companion))return false
       wristSide=side
       return true
     }),()=>selectedGloss?.())
   menu.value=i
   const origin=Array.from(host.querySelectorAll('.witness'))
   const sourceMask=()=>origin.reduce((mask,el,n)=>el.open?mask|(1<<n):mask,0)
   for(const [n,el] of origin.entries())el.open=!!(sources&(1<<n))
   function back(){
     const mask=sourceMask(),index=selectedGloss?.()
     return ()=>open(i,answerShown,mask,false,mode,index)
   }
   function updateHand(side){
     wristSide=side
     if(!host.isConnected||!$('verseHand'))return
     $('verseHand').querySelector('span').textContent=w('原句没有指定左右。','The text gives no side. ')+
       (side?side==='R'?w('图示选右侧','Showing right'):w('图示选左侧','Showing left'):w('图示默认左侧','Diagram defaults to left'))
     for(const b of host.querySelectorAll('[data-hand]'))b.setAttribute('aria-pressed',String(side===b.dataset.hand))
   }
   if(i===0){
     updateHand(wristSide)
     for(const b of host.querySelectorAll('[data-hand]'))b.onclick=()=>updateHand(b.dataset.hand)
   }
   function openLine(item){
     const run=back()
     $('dialog').close()
     const wrist=i===0&&item.kind!=='deep'
     reader.select(item.index,'sketch',{pair:true,label:w('回到对读','Back to the pair'),run,...(wrist?{chooseHand:updateHand}:{})},wrist?wristSide:undefined)
   }
   function openTrial(side,step=0){
     const resume=back()
     if(trial(side,hand=>{wristSide=hand??side;resume()},step))wristSide=side
     else $('verseStatus').textContent=w('先回到人体图谱，再打开试读。','Return to the atlas before trying the lesson.')
   }
   if(trial)$('learnWrist').onclick=()=>{
     if(!i)return openTrial('R')
     open(0)
     $('firstWrist').open=true
     $('learnWrist').focus()
   }
   const selectedGloss=i===0?mountWristGuide($('wristGuide'),{select:openLine,trial:trial&&openTrial,initial:gloss}):keysForPair(i).length?digitLesson($('digitLesson'),openLine,gloss,i):null
   for(const b of host.querySelectorAll('[data-bridge]'))b.onclick=()=>openTrial(b.dataset.bridge)
   const status=$('verseStatus')
   status.textContent=resumed?w('已回到保存的位置。','Saved place restored.'):w('手动保存，不记答题。','Save manually. Answers stay private.')
   $('verseToday').hidden=i===today
   $('verseToday').onclick=()=>open(today)
   $('verseMark').onclick=()=>keep(false)
   $('versePin').onclick=()=>keep(true)
   function currentPlace(){
     const term=selectedGloss?.()
     return {pair:pairIds[i],...(term!=null?{gloss:keysForPair(i)[term]}:{}),plain:answerShown,...(i===0&&wristSide?{side:wristSide}:{}),sources:sourceMask(),...(['diagram','source'].includes(mode)?{mode}:{})}
   }
   sharePassage($('verseBookmarks'),currentPlace)
   async function keep(pin){
     status.setAttribute('aria-busy','true')
     const place=currentPlace()
     try{
       if(pin){
         await pinPosition(localStorage,place)
         status.textContent=w('已加入多处收藏，首页优先续读此处。','Pinned. Resume here from Home.')
         return
       }
       await withLibraryLock(()=>savePlace(localStorage,place))
       refreshVerseHome()
       status.textContent=w('已保存。首页可续读，在收藏中管理。','Saved. Resume on Home or manage in Saved.')
     }catch{status.textContent=w('未保存。请检查本机空间和书签。','Not saved. Check storage and bookmarks.')}
     finally{status.removeAttribute('aria-busy')}
   }
   menu.onchange=()=>{open(+menu.value);$('verseSet').focus({preventScroll:true})}
   $('verseNext').onclick=()=>{open((i+1)%pairCount);$('verseSet').focus({preventScroll:true})}
   function present(next,restore=false){
     mode=next
     answerShown=next==='plain'
     for(const b of host.querySelectorAll('[data-verse-mode]'))b.setAttribute('aria-pressed',String(b.dataset.verseMode===next))
     $('versePlain').textContent=answerShown?w('收起白话','Hide notes'):w('对读白话','Read notes')
     $('versePlain').setAttribute('aria-expanded',String(answerShown))
     for(const el of host.querySelectorAll('.versePlain'))el.hidden=!answerShown
     for(const el of host.querySelectorAll('.verseDiagram'))el.hidden=next!=='diagram'
     const box=$('verseGuide')
     box.hidden=next==='text'
     box.textContent=next==='plain'?w('编者导读 · ','Reading note · ')+guide.words:
       next==='diagram'?w('编者图解 · ','Diagram note · ')+guide.drawing:
       w('两句分别查证。字序只按这份整理稿计算，图上标记另列。','Check the passages separately. Positions refer to this transcription. Diagram markers are listed separately.')
     if(!restore)for(const el of origin)el.open=next==='source'
   }
   present(mode,true)
   for(const b of host.querySelectorAll('[data-verse-mode]'))b.onclick=()=>present(b.dataset.verseMode)
   $('versePlain').onclick=()=>present(answerShown?'text':'plain')
   for(const b of host.querySelectorAll('[data-pick]'))b.onclick=()=>{
     const key=+b.dataset.pick,chosen=lines[key]
     for(const el of host.querySelectorAll('[data-pick]'))el.setAttribute('aria-pressed',String(el===b))
     const ok=answer===key
     reply.textContent=ok?
       '「'+chosen.mark+'」'+w('，找对了。再对照另一句里的',' is right. Compare it with ')+'「'+lines[1-key].mark+'」'+w('。','.') :
       '「'+chosen.mark+'」 '+chosen.plain+w('再试另一句。',' Try the other passage.')
     reply.dataset.correct=String(ok)
     if(ok)present('plain')
     reply.scrollIntoView({block:'nearest'})
   }
   for(const b of host.querySelectorAll('[data-onbody]'))b.onclick=()=>openLine(lines[+b.dataset.onbody].reading)
 }
 if(keysForPair(initial?.index)[initial?.gloss]&&Number.isInteger(initial.gloss))return open(initial.index,false,0,false,'text',initial.gloss)
 if(Number.isInteger(initial)&&pairIds[initial])return open(initial)
 const saved=initial||lastPlace()
 const index=pairIds.indexOf(saved?.pair)
 if(index<0)open(today)
 else{wristSide=saved.side;open(index,saved.plain,saved.sources,!received,saved.mode,saved.gloss?keysForPair(index).indexOf(saved.gloss):null)}
}
