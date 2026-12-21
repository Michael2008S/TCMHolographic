import {readings,sourceCard} from './readings.js'
import {word,timeLang,readingWords} from './timeWords.js'
import {channelName} from './atlasNames.js'

// Pair by wording or image only. This reading order is editorial and
// creates neither a new relation in the graph nor a new anatomical point.
const entries=[
 ['LU-surface','LU-fork','大指','次指',1,'两根手指','Two fingers','从手腕分出后，哪句走向食指？','Which line reaches the index finger after branching at the wrist?'],
 ['LI-surface','TE-surface','兩骨','兩指',0,'两种“之间”','What lies between?','哪句用两块骨头说明位置？','Which line describes a place between two bones?'],
 ['SP-surface','SI-surface','大指','小指',0,'手还是足','Hand or foot?','两句都写“起於”。哪句说的是脚趾？','Both start with 起於. Which one describes a toe?'],
 ['BL-surface','GB-surface','內眥','銳眥',1,'眼角的内外','Corners of the eye','哪句说的是离鼻梁较远的眼角？','Which line points to the outer corner, farther from the nose?'],
 ['HT-surface','PC-surface','出','入',1,'一出一入','Out and in','哪句用“入”写到了肘部？','Which line uses 入 to describe the elbow?'],
 ['KI-surface','LR-surface','足心','足跗',0,'脚底与脚背','Two sides of the foot','想从脚底看，应该先读哪句？','Which line would you choose to look at the sole?'],
 ['ST-surface','LU-deep','鼻外','中焦',1,'图上有与无','The limits of a diagram','两句都写“下”。哪句的起点在图上没有定位？','Both use 下. Which starts with a concept that has no location on this model?']
]
export const pairCount=entries.length
export function versePair(index,lang=timeLang()){
 const entry=entries[index]
 if(!Number.isInteger(index)||!entry)return
 const [first,second,one,two,answer,cn,en,ask,prompt]=entry
 const lines=[first,second].map((key,i)=>{
   const r=readings.find(v=>v.key===key)
   return {reading:r,mark:i?two:one,plain:readingWords(r,lang).plain,name:channelName(r.id,lang)}
 })
 return {lines,answer,title:word(cn,en,lang),question:word(ask,prompt,lang)}
}
export function pairingFor(key,lang){
 const i=entries.findIndex(e=>e[0]===key||e[1]===key)
 return versePair(i,lang)
}
export const todayPair=date=>(date.getDay()+6)%pairCount
export function verseShelf(dialog,reader,date=new Date(),initial=todayPair(date)){
 const $=id=>document.getElementById(id)
 const today=todayPair(date)
 const w=(cn,en)=>word(cn,en)
 function open(i,answerShown=false){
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
     '<p id="verseAsk">'+question+'</p><div id="verseCards">'+cards+'</div>'+
     '<p id="verseResult" role="status"></p><footer><button id="versePlain"></button>'+
     '<button id="verseNext">'+w('下一组','Next pair')+' →</button></footer>'+
     '<small>'+w('按字句选编，可自由换组。两句并读不表示两经相连。白话和图解待复核。','Grouped by wording. Read in any order. Pairing implies no connection between channels. Paraphrases and diagrams await review.')+'</small></section>')
   const host=$('verseShelf'),menu=$('verseSet'),reply=$('verseResult')
   for(let n=0;n<pairCount;n++)menu.add(new Option((n+1)+' / '+pairCount+'　'+versePair(n).title,n))
   menu.value=i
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
     $('dialog').close()
     reader.select(item.index,'sketch',{pair:true,label:w('回到对读','Back to the pair'),run:()=>open(i,answerShown)})
   }
 }
 open(initial)
}
