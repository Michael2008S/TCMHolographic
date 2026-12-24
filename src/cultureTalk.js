import {hours,hourReading} from './hours.js'
import {hourWords,hourSource,scienceWords} from './timeWords.js'
import {circadian} from './circadian.js'
import {terms} from './solarTerms.js'
import {digitRows} from './verseDigits.js'
import {readingLink} from './readings.js'
import {pairIds} from './verseCatalog.js'
import {termWords,shapeReading,seasonReading,seasonSource} from './seasonCulture.js'
import {seasonPlace,topicPassage,passageRows} from './seasonPlaces.js'
import {word} from './timeWords.js'
import {lessonRequest} from './lessonLanguage.js'

// Text cuts keep a public reading destination. They never enter the 3D
// storyboard parser as model commands or turn a metaphor into a coordinate.
export function cultureTalk(raw,lang='zh-CN',topic){
 if(typeof raw==='string')raw=raw.trim().replace(/^(?:请问|請問|麻烦问一下)/,'')
 const question=/^为什么两句都写[“「]?大指[”」]?[?？]?$/.test(raw)
 // Direct time comparisons must match two entire catalogue names.
 const direct=typeof raw==='string'&&/^.{2}[与與和].{2}(?:的区別|的区别|的區別|有何不同|有什么区别|有什麼區別|对读|對讀)[?？]?$/.test(raw)
 const request=direct?'用30秒讲解'+raw.slice(0,5):raw
 const req=lessonRequest(question?'用30秒讲解两个大指':request)
 if(!req||req.linked)return
 const w=(cn,en)=>word(cn,en,lang)
 const subject=req.text
 if(direct&&!([hours.map(h=>h.label),terms.map(t=>t.name)].some(names=>{
   const pair=subject.split(/[与和]/)
   return pair.length===2&&pair.every(name=>names.includes(name))
 })))return
 const seasons='春夏秋冬'
 const spring=['从立春到春秋段首','立春到春秋'].includes(subject)
 const pairName=spring?['','春','秋']:/^([春夏秋冬])(?:与|和)?([春夏秋冬])对读$/.exec(subject)
 let rows,title
 const pair=subject.replace(/对读$/,'').split(/[和与]/).map(name=>terms.find(t=>t.name===name))
 const clock=subject.replace(/对读$/,'').split(/[和与]/).map(name=>hours.findIndex(h=>h.label===name))
 if(clock.length===2&&clock.every(i=>i>=0)&&clock[0]!==clock[1]){
   title=clock.map(i=>hourWords(hours[i],lang).label).join(' · ')
   rows=clock.map(i=>{
     const h=hourWords(hours[i],lang),r=hourReading(h.id)
     return {ref:h.label+' '+h.span+' · '+h.name,quote:r.line,note:h.guide,url:readingLink(r),
       item:{hour:i},science:scienceWords(circadian[i],i,lang)}
   })
 }else if(pair.length===2&&pair.every(Boolean)&&pair[0]!==pair[1]){
   title=pair.map(t=>termWords(t.index,lang).name).join(' · ')
   rows=pair.map(({index})=>{
     const item=seasonPlace(Math.floor(index/6),'opening',0,0,index)
     const opening=passageRows(item,lang)[0],term=termWords(index,lang)
     return {item,url:seasonSource,ref:term.name+' · '+opening.ref,quote:opening.quote,
       note:term.name+w(' · 相关季节段首。编者意象 · ',' · Related season opening. Editorial image · ')+term.poem+' · '+term.prompt}
   })
 }else if(['两个大指','手还是足','手足大指','手指和脚趾'].includes(subject)){
   title=w('读段名 · 手还是足','Read the headings · Hand or foot?')
   rows=digitRows(lang).filter((_,i)=>subject==='手还是足'||i!==1).map(({reading:r,id,note})=>({
     ref:r.heading,quote:r.line,note,url:readingLink(r),item:{pair:pairIds[2],gloss:id,plain:false,sources:0}
   }))
 }else if(['形','跨篇读形','被髮缓形','被发缓形','故能形与神俱'].includes(subject)){
   title=w('两个篇章里的“形”','形 in two chapters')
   rows=shapeReading(lang).map((r,i)=>({...r,item:seasonPlace(0,'shape',i)}))
   if(subject.startsWith('被'))rows.reverse()
 }else if(pairName||['当前两句','眼前两句','这两句','当前两段'].includes(subject)){
   if(pairName&&pairName[1]===pairName[2])return
   const p=pairName?seasonPlace(seasons.indexOf(pairName[1]),'opening',0,0,null,spring?0:undefined,seasons.indexOf(pairName[2])):topicPassage(topic)
   if(!p)return
   title=p.section==='shape'?w('两个篇章里的“形”','形 in two chapters'):seasonReading(p.season,lang,p.peer).title
   rows=passageRows(p,lang).map((r,i)=>({
     ref:r.ref,quote:r.quote,note:r.gloss||r.note,url:r.note?r.url:seasonSource,
     item:seasonPlace(p.season,p.section,i,p.step,p.term,p.via,p.peer)
   }))
   if(spring){
     const term=termWords(0,lang)
     title=term.name+' · '+title
     rows[0].note+=w(' 立春是节气，“'+term.poem+'”是编者意象。时辰用来分一天，和节气的年内位置分开读。',' Start of Spring marks a place in the year. “'+term.poem+'” is editorial imagery. The twelve double hours divide a day.')
     rows[1].note+=w(' 两句都写季节段首。另看人体是观察任务，不能据此推断器官的活跃时刻。',' Both lines open a season. Model tasks cannot establish organ timing.')
   }
 }else return
 const total=req.total
 const steps=rows.map((r,i)=>({...r,seconds:Math.round(total*(i+1)/rows.length)-Math.round(total*i/rows.length)}))
 return {reading:true,lang,title,total,steps}
}
export function mountTalk(host,plan,{open,read}={},initial=plan.at??0){
 const w=(a,b)=>word(a,b,plan.lang)
 const add=(tag,text,fn)=>{
   const el=document.createElement(tag)
   el.textContent=text
   if(fn){el.type='button';el.onclick=fn}
   host.append(el);return el
 }
 let index=0,timer
 const header=add('strong',''),quote=add('blockquote',''),note=add('p','')
 const link=add('a',w('核对原文 ↗','Check source ↗'))
 link.target='_blank';link.rel='noreferrer'
 const prev=add('button',w('上一段','Previous'),()=>show(index-1))
 const play=add('button','',()=>timer?pause():run(index))
 const next=add('button',w('下一段','Next'),()=>show(index+1))
 next.dataset.talkNext=''
 if(read)add('button',w('朗读本段','Read aloud'),()=>{pause();read(quote.textContent+'。'+note.textContent)})
 const extra=add('section','')
 if(open&&!plan.steps[0].science)add('button',w('到原文继续','Continue reading'),()=>{pause();open(plan.steps[index].item)})
 add('small',w(' · 编者导读待核。时长指自动翻页，朗读单独控制。',' · Notes pending review. Timing controls pages only.'))
 function pause(){
   clearTimeout(timer);timer=null
   play.textContent=w('连看','Play')
   document.removeEventListener('visibilitychange',pause)
 }
 function show(i){
   pause()
   const s=plan.steps[index=i]
   plan.at=i
   header.textContent=(index+1)+' / '+plan.steps.length+' · '+s.ref
   extra.replaceChildren()
   if(s.science){
     const source=document.createElement('a'),modern=document.createElement('p'),ref=document.createElement('a')
     source.href=hourSource;source.textContent=w('传统时辰配属资料 ↗','Traditional time reference ↗')
     modern.textContent=w('独立阅读 · 昼夜节律，与时辰配属无对应关系。','Independent circadian reading. No equivalence with the traditional period. ')+s.science.title+' · '+s.science.text
     ref.href=s.science.source.url;ref.textContent=s.science.source.name+' ↗'
     for(const a of [source,ref]){a.rel='noreferrer';a.target='_blank'}
     extra.append(source,modern,ref)
   }
   quote.textContent=s.quote;note.textContent=s.note
   link.href=s.url;prev.disabled=index===0;next.disabled=index===plan.steps.length-1
 }
 function run(i){
   if(!host.isConnected||document.hidden)return pause()
   show(i)
   play.textContent=w('暂停','Pause')
   document.addEventListener('visibilitychange',pause)
   timer=setTimeout(()=>index===plan.steps.length-1?pause():run(index+1),plan.steps[i].seconds*1000)
 }
 show(plan.steps[initial]?initial:0)
 return pause
}

// Each opening has a separate editorial observation. Cross-chapter readings
// deliberately remain text-only when the catalogue has no matching activity.
export function seasonStory(plan,first=0){
 if(!plan?.reading||plan.steps.length!==2||![0,1].includes(first))return
 const scenes=[]
 for(const {item:p,seconds,quote} of plan.steps){
   if(p?.section!=='opening'||!Number.isInteger(seconds)||seconds<4||seconds>20)return
   const line=passageRows(p,plan.lang)[p.at]
   if(line.quote!==quote)return
   const note=p.term!==null?termWords(p.term,plan.lang).name+word(' · 相关季节段首，另看编者选取的观察任务。',' · Related season opening and editorial activity.',plan.lang):p.via===0&&p.season===0&&p.peer===2?
     (p.at?word('两季段首对读。人体为另选的观察任务。','Compare seasonal openings. The model task is editorial.',plan.lang):
       word('立春是年内节气，时辰划分一日。新芽是编者意象。','Solar terms mark a year, double hours a day. The bud is editorial imagery.',plan.lang)):undefined
   scenes.push({...(note?{note}:{}),key:p.term!==null&&line.index===p.season?'topic:term.'+p.term+'.0':'topic:season.'+line.index+'.'+p.step,citation:'s'+line.index,origin:{...p},seconds})
 }
 if(first)scenes.reverse()
 const w=(cn,en)=>word(cn,en,plan.lang)
 return {title:plan.title.slice(0,50),source:w('《素问·四气调神大论篇第二》 · 两季段首。模型观察由编者另选，待核。','Suwen · Chapter 2 · Season openings. Separate editorial model tasks pending review.'),scenes}
}

export function textStory(plan,first=0){
 if(!plan?.reading||!plan.steps[first])return
 const scenes=[]
 for(const {item,seconds,quote} of plan.steps){
   if(seconds<4||seconds>20)return
   const digit=digitRows(plan.lang).findIndex(v=>v.id===item?.gloss&&v.reading.line===quote)
   const shape=item?.section==='shape'&&shapeReading(plan.lang)[item.at]?.quote===quote
   if(!shape&&digit<0)return
   const citation=shape?'t1h'+item.at:'t1d'+digit
   scenes.push({key:'reading:'+citation,citation,seconds})
 }
 scenes[first].start=true
 return {title:plan.title,source:word('观络原典整理稿 4.31 / 1 · 纯文字对读，待校勘','Guanluo transcription 4.31 / 1 · Text only, pending review',plan.lang),scenes}
}

export function hourStory(plan,first=0){
 if(!plan?.reading||!plan.steps[first]||!plan.steps.every(s=>s.science&&s.seconds<=20))return
 const scenes=plan.steps.map(({item,seconds},i)=>({
   key:'route:'+hours[item.hour].id,citation:'h'+item.hour,seconds,...(i===first?{start:true}:{})
 }))
 return {title:plan.title,source:word('时辰配属与经脉摘句分读 · ','Traditional periods and separate channel excerpts · ',plan.lang)+hourSource,scenes}
}
