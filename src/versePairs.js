import {sourceCard} from './readings.js'
import {word} from './timeWords.js'
import {versePair,pairIds,pairCount,todayPair} from './verseCatalog.js'
import {savePlace,lastPlace,refreshVerseHome} from './versePlaces.js'
export {pairCount,versePair,pairingFor,todayPair} from './verseCatalog.js'
export function verseShelf(dialog,reader,date=new Date(),initial){
 const $=id=>document.getElementById(id)
 const today=todayPair(date)
 const w=(cn,en)=>word(cn,en)
 function open(i,answerShown=false,sources=0,resumed=false){
   const pair=versePair(i),{lines,question,answer}=pair
   const cards=lines.map(({reading:r,name,mark,plain},n)=>{
     const [before,after]=r.line.split(mark)
     const text=r.kind==='deep'?w('读文字说明','Read note'):w('在人体看','View diagram')
     return '<article><small>'+name+'</small>'+
       '<blockquote lang="zh-Hant">'+before+'<mark>'+mark+'</mark>'+after+'</blockquote>'+
       '<p class="versePlain" hidden>'+plain+'</p>'+
       '<div><button data-pick="'+n+'" aria-label="'+w('选这句','Choose')+' · '+r.line+'">'+w('选这句','Choose')+'</button><button data-onbody="'+n+'" aria-label="'+text+' · '+r.line+'">'+text+' ↗</button></div>'+
       sourceCard(r)+'</article>'
   }).join('')
   dialog(w('读一句《灵枢》','Read the Lingshu'),'<section id="verseShelf">'+
     '<header><small>'+w('经脉第十','Jingmai 10')+(i===today?w(' · 今日',' · Today'):'')+'</small>'+
     '<select id="verseSet" aria-label="'+w('切换对读','Choose a pair')+'"></select></header>'+
     '<div id="verseBookmarks"><button id="verseMark">'+w('保存书签','Bookmark')+'</button><button id="verseToday">'+w('今日对读','Today')+'</button><small id="verseStatus" role="status"></small></div>'+
     '<p id="verseAsk">'+question+'</p><div id="verseCards">'+cards+'</div>'+
     '<p id="verseResult" role="status"></p><footer><button id="versePlain"></button>'+
     '<button id="verseNext">'+w('下一组','Next pair')+' →</button></footer>'+
     '<small>'+w('按字句选编，可自由换组。两句并读不表示两经相连。白话和图解待复核。','Grouped by wording. Read in any order. Pairing implies no connection between channels. Paraphrases and diagrams await review.')+'</small></section>')
   const host=$('verseShelf'),menu=$('verseSet'),reply=$('verseResult')
   for(let n=0;n<pairCount;n++)menu.add(new Option((n+1)+' / '+pairCount+'　'+versePair(n).title,n))
   menu.value=i
   const origin=Array.from(host.querySelectorAll('.witness'))
   const sourceMask=()=>origin.reduce((mask,el,n)=>el.open?mask|(1<<n):mask,0)
   for(const [n,el] of origin.entries())el.open=!!(sources&(1<<n))
   const status=$('verseStatus')
   status.textContent=resumed?w('已回到保存的位置。','Saved place restored.'):w('手动保存，不记答题。','Save manually. Answers stay private.')
   $('verseToday').hidden=i===today
   $('verseToday').onclick=()=>open(today)
   $('verseMark').onclick=()=>{
     try{
       savePlace(localStorage,{pair:pairIds[i],plain:answerShown,sources:sourceMask()})
       refreshVerseHome()
       status.textContent=w('已保存。首页可续读，在收藏中管理。','Saved. Resume on Home or manage in Saved.')
     }catch{status.textContent=w('未保存。请检查本机空间和书签。','Not saved. Check storage and bookmarks.')}
   }
   menu.onchange=()=>{open(+menu.value);$('verseSet').focus({preventScroll:true})}
   $('verseNext').onclick=()=>{open((i+1)%pairCount);$('verseSet').focus({preventScroll:true})}
   function reveal(on){
     answerShown=on
     $('versePlain').textContent=on?w('收起白话','Hide notes'):w('对读白话','Read notes')
     $('versePlain').setAttribute('aria-expanded',String(on))
     for(const el of host.querySelectorAll('.versePlain'))el.hidden=!on
   }
   reveal(answerShown)
   $('versePlain').onclick=()=>reveal(!answerShown)
   for(const b of host.querySelectorAll('[data-pick]'))b.onclick=()=>{
     const key=+b.dataset.pick,chosen=lines[key]
     for(const el of host.querySelectorAll('[data-pick]'))el.setAttribute('aria-pressed',String(el===b))
     const ok=answer===key
     reply.textContent=ok?
       '「'+chosen.mark+'」'+w('，找对了。再对照另一句里的',' is right. Compare it with ')+'「'+lines[1-key].mark+'」'+w('。','.') :
       '「'+chosen.mark+'」 '+chosen.plain+w('再试另一句。',' Try the other passage.')
     reply.dataset.correct=String(ok)
     if(ok)reveal(true)
     reply.scrollIntoView({block:'nearest'})
   }
   for(const b of host.querySelectorAll('[data-onbody]'))b.onclick=()=>{
     const item=lines[+b.dataset.onbody].reading
     const mask=sourceMask()
     $('dialog').close()
     reader.select(item.index,'sketch',{pair:true,label:w('回到对读','Back to the pair'),run:()=>open(i,answerShown,mask)})
   }
 }
 if(Number.isInteger(initial)&&pairIds[initial])return open(initial)
 const saved=initial||lastPlace()
 const index=pairIds.indexOf(saved?.pair)
 if(index<0)open(today)
 else open(index,saved.plain,saved.sources,true)
}
