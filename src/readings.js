import {word as w,timeLang,readingWords} from './timeWords.js'
import {channelName} from './atlasNames.js'
import {channels} from './routes.js'

// The text index is local to the named online transcription, not a folio
// number. Count from the first character of the paragraph, punctuation and
// interlinear variants included. Keep an explicit distinction from review.
export const edition={
 book:'《黃帝內經》',volume:'靈樞第三卷',chapter:'經脈第十',version:'中医典籍文字整理稿，源自维基文库转录',
 url:'https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/',checked:'2026-12-21',
 status:'整理稿待校勘，未逐字核对古刻本'
}
const source=[
 // channel, excerpt, previous visual cue, nearest point index, heading,
 // one-based offset, plain-language interpretation, displayed span (indices)
 ['LU','循魚際，出大指之端','看掌侧，再沿主线找到拇指。',9,'肺手太陰',70,'沿着拇指根部隆起的区域走，来到拇指末端。',[9,10]],
 ['LI','出合谷兩骨之間','放大手背，对照图谱中的合谷。',3,'大腸手陽明',23,'这一段提到合谷，写的是从两骨之间经过。',[2,4]],
 ['ST','下循鼻外','从面部观察鼻旁的体表段。',2,'胃足陽明',34,'沿着鼻子的外侧向下走。',[1,3]],
 ['SP','起於大指之端','从足部观察大趾一端。',0,'脾足太陰',8,'这里说从大脚趾末端开始。对照肺经的“大指”，留意手足之别。',[0,1]],
 ['HT','下出腋下','看腋下附近的体表段。',0,'心手少陰',52,'向下行，到腋下这一带显出。',[0,1]],
 ['SI','起於小指之端','从手的小指看起。',0,'小腸手太陽',9,'这一段以小指末端为起点。',[0,1]],
 ['BL','起於目內眥','观察眼角这一端。',0,'膀胱足太陽',9,'从靠近鼻梁的内眼角起。可与胆经的外眼角对读。',[0,1]],
 ['KI','斜走足心','转到脚底，对照足心附近。',0,'腎足少陰',15,'斜着走向脚底中央一带。模型只显示已有的足部标注。',[0,1]],
 ['PC','入肘中','在肘部观察这段走向。',2,'心主手厥陰心包絡',63,'经过肘部的中间区域。',[1,3]],
 ['TE','上出兩指之間','在手背观察指间的走向。',1,'三焦手少陽',18,'沿着前文提到的手指向上，从相邻两指之间走出。',[0,2]],
 ['GB','起於目銳眥','对照外眼角附近。',0,'膽足少陽',8,'这里的锐眦指外眼角，这一段从这里写起。',[0,1]],
 ['LR','上循足跗上廉','沿足背往上看。',2,'肝足厥陰',17,'沿着足背上缘向上行。',[1,3]]
]
export const classics=source.map(s=>s.slice(0,4))
const notes=[
 ['LU','起於中焦，下絡大腸','中焦没有经过复核的模型定位。保留原文，关闭穴位与经线。',null,'肺手太陰',8,'这段用中焦说起点，接着描述向下与大肠的联系。中焦与中府是不同概念。',null,'deep'],
 ['LU','從腕後直出次指內廉','看青色虚线从腕后向食指方向分出。虚线是教学示意。',null,'肺手太陰',84,'从手腕后方分出去，走向食指内侧。对照主线所到的拇指末端。',null,'fork']
]
export const readings=[...source,...notes].map(([id,line,hint,point,heading,start,plain,span,kind='surface'],index)=>({
 key:id+'-'+kind,id,line,hint,point,heading:heading+'之脈',start,plain,span,kind,index,review:'pending'
}))
export function readingLink(item){
 return edition.url+'#:~:text='+encodeURIComponent(item.heading)+','+encodeURIComponent(item.line)
}
export function sourceCard(item,lang=timeLang()){
 if(lang==='en')return `<details class="witness"><summary>Edition and location · Pending review</summary>
  <p>Huangdi Neijing · Lingshu, Vol. 3, Jingmai 10. Section 「${item.heading}」, starting at character ${item.start}, including punctuation and notes in this transcription.</p>
  <p>Excerpt checked against the online transcription on ${edition.checked}. Historical editions still need collation.</p>
  <p>${item.point===null?'No surface marker':channels[item.id].points[item.point].id+' · reference only'}. Paraphrase and placement await professional review.</p>
  <a href="${readingLink(item)}" target="_blank" rel="noreferrer">Open transcription ↗</a></details>`
 return w(chineseSource(item),'',lang)
}
function chineseSource(item){
 const ref=item.point===null?'无体表锚点':channels[item.id].points[item.point].id+' · 仅作参照'
 return `<details class="witness"><summary>版本与位置 · 待复核</summary>
  <p>${edition.book} · ${edition.volume} · ${edition.chapter} · 「${item.heading}」段，第 ${item.start} 字起。字序含标点和夹注，按此版计算。</p>
  <p>${edition.version}。${edition.status}。摘句已按网页检索核对（${edition.checked}）。</p>
  <p>${ref}。白话和空间对应均待专业复核。</p>
  <a href="${readingLink(item)}" target="_blank" rel="noreferrer">查看整理稿原段 ↗</a></details>`
}

const $=id=>document.getElementById(id)
export function readingList(){
 const lang=timeLang()
 if(lang==='en')return `<h3>Lingshu · Jingmai 10</h3><p>Read the original line, a plain paraphrase and the diagram. Nearby markers may be absent from the passage.</p>
 <div id="verses">${readings.filter(s=>s.kind==='surface').map((s,i)=>`<button data-verse="${i}"><small>${channelName(s.id,lang)}</small><b lang="zh-Hant">${s.line}</b></button>`).join('')}</div>
 <h3>Two Lung passages</h3><p>A dashed line shows the wrist branch. The passage starting at the Middle Jiao is text only.</p>
 <div class="relatedNotes">${readings.filter(s=>s.kind!=='surface').map(s=>`<button data-note-index="${s.index}" lang="zh-Hant">${s.line}</button>`).join('')}</div>
 <p><a href="${edition.url}" target="_blank" rel="noreferrer">Lingshu transcription</a> · Original characters retained. Interpretation and model pending review.</p>`
 return w(chineseList(),'')
}
function chineseList(){
 return `<h3>《灵枢》经脉第十</h3><p>选一句，对照白话和体表示意。模型使用附近的标记作参照，原句不一定包含这些穴名。</p>
 <div id="verses">${readings.filter(s=>s.kind==='surface').map((s,i)=>`<button data-verse="${i}"><small>${channels[s.id].name}</small><b>${s.line}</b></button>`).join('')}</div>
 <h3>肺经的两种画法</h3><p>从腕后分出的支脉可看虚线示意。起于中焦的内行段只读文字。</p>
 <div class="relatedNotes">${readings.filter(s=>s.kind!=='surface').map(s=>`<button data-note-index="${s.index}">${s.line}</button>`).join('')}</div>
 <p>据<a href="${edition.url}" target="_blank" rel="noreferrer">《灵枢·经脉》整理稿</a>，摘句保留本版字形。${edition.status}。释义和模型待复核。</p>`
}
export function createReader({show,go,showPoint,clip,openLinks}){
 const panel=$('reading')
 let item,tab='original',run=null,returnToHour=null,hand
 const wrist=()=>item?.id==='LU'&&item.kind!=='deep'
 function switchHand(){
   if(!wrist())return false
   const next=hand==='L'?'R':'L'
   returnToHour?.chooseHand?.(next)
   select(item.index,tab,returnToHour,next)
   return true
 }
 function leave(){
   run=null;item=null;returnToHour=null
   panel.hidden=true
 }
 function select(i,view='original',back=null,side='L'){
   const choice=readings[i]
   if(!choice)return
   if(choice.kind==='surface')showPoint(choice.id,choice.point,side)
   else go(choice.kind==='deep'?'inner':'branch',null,choice.kind==='fork'?side:'L')
   item=choice;returnToHour=back;hand=side
   panel.hidden=false
   const group=choice.kind==='surface'?classics.length:readings.length-classics.length
   const base=choice.kind==='surface'?0:classics.length
   const ordinal=choice.index-base
   const actions=[['original',w('原文','Text')],['plain',w('白话','Plain')],['sketch',w('图解','Diagram')]]
   panel.innerHTML=`<small>${w('灵枢 · 经脉第十','Lingshu · Jingmai 10')}${base?w(' · 补读',' · Extra'):''}　${ordinal+1} / ${group}</small>
   <h3>${choice.line}</h3><div id="readingModes">${actions.map(([k,s])=>`<button data-reading="${k}">${s}</button>`).join('')}</div>
   <section id="readingText"></section>${sourceCard(item)}
   <div><button id="askVerse" data-culture="plain">${w("问这句","Ask about this line")}</button><button id="allVerses">${w("原文目录","Contents")}</button><button id="nextVerse">${w("下一句 →","Next →")}</button><button id="endReading">${w("收起","Close")}</button></div>`
   for(const b of panel.querySelectorAll('[data-reading]'))b.onclick=()=>switchView(b.dataset.reading)
   if(wrist()){
     const button=document.createElement('button')
     button.id='readingHand'
     button.textContent=side==='R'?w('图示右侧 · 换到左侧','Right wrist · Switch to left'):w('图示左侧 · 换到右侧','Left wrist · Switch to right')
     button.onclick=switchHand
     $('readingModes').after(button)
   }
   if(openLinks){
     const jump=document.createElement('button')
     jump.id='verseLinks'
     jump.textContent=choice.kind==='fork'?w('读腕后两条线','Explore the wrist paths'):w('从原文看关系','Explore related concepts')
     jump.onclick=()=>{clip.play(false);openLinks(choice,wrist()?hand:undefined)}
     $('allVerses').parentElement.prepend(jump)
   }
   if(back?.inquiry){
     const button=document.createElement('button')
     button.id='returnInquiry'
     button.textContent=w('回到这条关系','Return to this relationship')
     button.onclick=()=>{clip.play(false);back.inquiry()}
     $('allVerses').parentElement.prepend(button)
   }
   if(back?.run){
     const button=document.createElement('button')
     button.id=back.pair?'returnPair':back.hand?'returnHand':'returnHour'
     button.textContent=back.label
     button.onclick=back.run
     $('allVerses').parentElement.prepend(button)
   }
   $('nextVerse').onclick=()=>select(base+(ordinal+1)%group,tab,back,side)
   $('allVerses').onclick=()=>{stop();show()}
   $('endReading').onclick=()=>{stop();leave()}
   switchView(view)
 }
 function stop(){
   if(run){clip.play(false);run=null}
 }
 function scrub(time){
   if(!run)return
   // Keep the excerpt and the route in the same time domain while scrubbing.
   // When the user leaves this span, the next excerpt starts from its beginning.
   const {start,end}=run
   if(time>start&&time<end){
     run.t=(time-start)/(end-start)
     setButton(false)
   }else{
     run=null
     $('readMotion').textContent=w('播放这一段','Play segment')
   }
 }
 function switchView(key){
   stop()
   tab=['original','plain','sketch'].includes(key)?key:'original'
   const out=$('readingText')
   for(const b of panel.querySelectorAll('[data-reading]'))b.setAttribute('aria-pressed',b.dataset.reading===tab)
   const {kind,id,plain,hint,span,heading,point}=readingWords(item)
   const channel=channels[id]
   const anchor=point==null?'':channel.points[point]
   if(tab==='original'){
     out.innerHTML=`<p>「${heading}」 · ${kind==='deep'?w('内行文字，暂无三维定位','Text only. No deep location is mapped.'):anchor?w('附近参照 ','Nearby marker ')+anchor.name+' '+anchor.id:w('腕后支脉示意','Wrist branch diagram')}</p>`
   }else if(tab==='plain')out.innerHTML=`<p>${plain}</p>`
   else if(kind==='deep')out.innerHTML=`<p>${hint}</p><strong>${w("无深部路径 · 不用体表点代替","No deep path or substitute point")}</strong>`
   else if(kind==='fork')out.innerHTML=`<p>${hint}</p><button id="pairVerse">${w("对照拇指主线 →","Compare thumb path →")}</button>`
   else{
     const marks=channel.points.slice(span[0],span[1]+1)
     out.innerHTML=`<p>${hint} ${w("亮点演示附近体表段，不能据此定位。","Dots show a nearby segment. Do not use for localization.")}</p>
       <ol id="readingPath">${marks.map((m,i)=>`<li data-mark="${i+span[0]}">${m.name}<small>${m.id}</small></li>`).join('')}</ol>
       <div><button id="readMotion">${w("播放这一段","Play segment")}</button><progress id="lineProgress" max="1" value="0" aria-label="${w('摘句动画进度','Segment progress')}"></progress>${id==='LU'?'<button id="pairVerse">'+w('对照支脉','Branch')+'</button>':''}</div>`
     $('readMotion').onclick=()=>{
       if(!run){
         run={start:clip.at(span[0]),end:clip.at(span[1]),t:0}
         clip.start(run.start)
         clip.play(true)
       }else clip.play(!clip.playing())
       setButton(clip.playing())
     }
   }
   if($('pairVerse'))$('pairVerse').onclick=()=>select(id==='LU'&&kind==='surface'?readings.length-1:0,'sketch',returnToHour,hand)
   if(tab==='sketch'&&span)align(clip.at(point),point)
   if(document.body.classList.contains('hasSheet')){
     const grip=$('sheetGrip')
     const target=tab==='original'?panel:tab==='sketch'&&span?$('readingPath'):$('readingModes')
     grip.parentElement.scrollTop+=target.getBoundingClientRect().top-grip.getBoundingClientRect().bottom-4
   }
 }
 function setButton(playing){
   if(run&&$('readMotion'))$('readMotion').textContent=playing?w('暂停片段','Pause'):run.t>=1?w('重播片段','Replay'):w('继续片段','Resume')
 }
 function tick(dt){
   if(!run)return false
   run.t=Math.min(1,run.t+dt/5.6)
   clip.seek(run.start+run.t*(run.end-run.start))
   if(run.t>=1)stop()
   return true
 }
 function align(time,index){
   if(!item?.span||tab!=='sketch'||!$('lineProgress'))return
   const [a,b]=item.span.map(n=>clip.at(n))
   $('lineProgress').value=Math.min(1,Math.max(0,(time-a)/(b-a)))
   for(const el of $('readingPath').children){
     const on=String(index===+el.dataset.mark)
     if(el.getAttribute('aria-current')!==on)el.setAttribute('aria-current',on)
   }
 }
 return {select,leave,stop,scrub,tick,align,setButton,switchHand,
   snapshot:()=>item?{key:item.key,tab,clip:run?.t??null,...(item.kind==='fork'?{side:hand}:{})}:null,
   get returnToHour(){return returnToHour},
   restore(s,back=null,side='L'){
     select(readings.findIndex(p=>p.key===s.key),s.tab,back,s.side||side)
     if(s.clip!=null&&item.span){
       run={start:clip.at(item.span[0]),end:clip.at(item.span[1]),t:s.clip}
       setButton(false)
     }
   }}
}
