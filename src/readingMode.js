import {shortInput,startOf} from './lessonReceiver.js'
import {displayShot} from './storyboard.js'
import {citationFor,appendTimeEvidence} from './lessonSources.js'
import {readPublicInput} from './deckLink.js'
import {pairIds} from './verseCatalog.js'
import {keysForPair,readPlaces} from './versePlaces.js'
import {readCourses,reopenCourse,coursePlace} from './coursePlaces.js'
import {readPositions,pinPosition,positionLabel,checkedPositions} from './libraryPositions.js'
import {seasonPlace,passageRows} from './seasonPlaces.js'
import {lifeWords} from './lifeStages.js'
import {inquiry,pairInquiry} from './cultureLinks.js'
import {edges,sources} from './graphData.js'
import {courseSpace,showObservationRows} from './courseSpace.js'
import {shapeReading,seasonReading,seasonSource,termWords} from './seasonCulture.js'
import {channels,sourceLinks} from './routes.js'
import {readings,sourceCard} from './readings.js'
import {anchorEntries} from './courseAnchor.js'
import {findEntries} from './atlasIndex.js'

import {digitRows} from './verseDigits.js'
import {versePair} from './verseCatalog.js'
import {verseGuide} from './verseGuide.js'
import {wristGlosses} from './wristGuide.js'
import {motionLesson} from './motionLesson.js'
import {bridgeLesson} from './bridgeLesson.js'
import {timeLang,word} from './timeWords.js'
import {studyPieces,studies} from './detailAtlas.js'
import {resultLabel} from './atlasNames.js'

const anatomyKinds=['organ','region','system','field','study','tissue']
export function textStructure(entry,lang=timeLang()){
 const {key,side,index,kind}=entry
 const piece=kind==='study'&&studies[key]&&Number.isInteger(index)?studyPieces(key,side)[index]:null
 const [title,detail]=resultLabel(entry,lang)
 const ids=[...new Set([piece?.lobe,piece?.parent,...(piece?.items||[]).flatMap(i=>[i.source,i.fma])].filter(s=>/^(ZA-|FMA|FJ)\d+$/.test(s)))]
 return {title:title||entry.title,detail:detail||entry.detail,ids,source:piece?.source,
   hint:lang==='en'?piece?.label:piece?.hint||studies[key]?.hint}
}

export function textPosition(value){
 const [item]=checkedPositions([value])
 const title=positionLabel(item)
 if(item.section)return {kind:'season',place:item,item,title}
 if(item.pair){
   const key=pairIds.indexOf(item.pair)
   return {kind:'verse',key,gloss:item.gloss?keysForPair(key).indexOf(item.gloss):null,item,title}
 }
 const {lesson,companion}=reopenCourse(item)
 return {kind:'course',lesson,step:item.step,companion,item,title}
}
export function textCode(q){
 const shared=shortInput(q,timeLang())
 if(shared)return {...shared,title:shared.sequence.title}
 const p=readPublicInput(q)
 if(p?.kind==='seasonPlace')return textPosition(p.place)
 if(p?.kind==='versePair')return textPosition(p.place||{pair:pairIds[p.index],plain:false,sources:0})
 if(p?.kind==='motionStop')return textPosition(coursePlace(motionLesson(p.id),p.step,false,p.companion))
 if(p?.kind==='wristLesson')return textPosition(coursePlace(bridgeLesson(p.side,timeLang(),p.reverse),p.step,false,p.companion))
}
export function textChoices(query,current){
 const q=query.trim()
 if(!q)return [...(current?[current]:[]),{kind:'verse',key:0,title:word('腕后两句','Two lines at the wrist')},
   ...Object.values(channels).map(r=>({key:r.id,title:r.name}))]
 if(q.startsWith('#scene/')||/^https:\/\//i.test(q)){
   const entry=textCode(q)
   return entry?[entry]:[]
 }
 const anchors=anchorEntries(q,current)
 if(anchors.length)return anchors.concat(findEntries(q).matches.filter(e=>e.kind==='network'&&e.reference))
 const {matches}=findEntries(q)
 if(/^(?:ZA-?|FJ)\d+$/i.test(q))return matches.filter(e=>['study','field'].includes(e.kind)).map(e=>({...e,kind:'reference',reference:q.toUpperCase()}))
 if(matches[0]?.reference)return matches.map(e=>inquiry(e.key,timeLang())?.id===e.reference?e:{...e,kind:'reference'})
 return matches.filter(e=>anatomyKinds.includes(e.kind)||['point','reading','course','verse','season','term','life','network'].includes(e.kind)||e.kind==='route'&&Object.hasOwn(channels,e.key))
}

const $=key=>document.getElementById(key)
export function setupReadingMode(pause,current=()=>null,resume){
 const issue=$('displayIssue'),reader=$('textAtlas'),list=$('textIndex')
 const summary=$('textArticle'),input=$('textSearch')
 input.maxLength=800
 function select(id,index){
  const route=channels[id]
  const title=document.createElement('h3')
  title.textContent=route.name
  const intro=document.createElement('p')
  intro.textContent=route.summary
  summary.replaceChildren(title,intro)
  const points=document.createElement('div')
  for(const [n,point] of route.points.entries()){
   const mark=document.createElement(n===index?'mark':'span')
   mark.textContent=point.name+' '+point.id
   points.append(mark)
  }
  summary.append(points)
  for(const line of readings.filter(r=>r.id===id)){
   const quote=document.createElement('blockquote')
   quote.textContent=line.line
   const plain=document.createElement('p')
   plain.textContent=line.plain
   summary.append(quote,plain)
   summary.insertAdjacentHTML('beforeend',sourceCard(line))
  }
  summary.insertAdjacentHTML('beforeend','<details><summary>图谱参考资料</summary>'+sourceLinks+'</details>')
  summary.scrollTop=0
  for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.id===id&&b.dataset.index===String(index)))
 }
 function article(entry){
   summary.replaceChildren()
   summary.scrollTop=0
   const add=(tag,text)=>{
     const el=document.createElement(tag)
     el.textContent=text;summary.append(el)
     return el
   }
   if(entry.kind==='shortLesson'){
     const {steps,scenes,label,source}=entry.sequence
     add('p',source)
     const start=startOf(scenes)
     let focus
     for(const [i,s] of scenes.entries()){
       const {title,cues}=displayShot(steps[i],timeLang())
       const heading=add('h3',(i===start?word('起点 · ','Start · '):'')+(i+1)+' · '+title+' · '+s.seconds+'s')
       if(i===start)focus=heading
       add('small',s.key)
       const r=citationFor(s,timeLang())
       if(r){
         add('blockquote',r.quote)
         add('p',r.plain+' · '+r.relation)
         const link=add('a',r.ref)
         link.href=r.url;link.target='_blank';link.rel='noreferrer'
       }
       appendTimeEvidence(summary,s,timeLang())
       add('p',cues.map(c=>c[1]).join(' '))
     }
     summary.scrollTop=focus.getBoundingClientRect().top-summary.getBoundingClientRect().top
     return
   }
   if(entry.ordered){
     const {season,at,peer}=entry.ordered
     return article(textPosition(seasonPlace(season,'opening',at,0,null,undefined,peer)))
   }
   const {key,gloss,item}=entry
   if(entry.kind==='life'||entry.kind==='network'){
     const link=(label,url)=>{
       const a=add('a',label);a.href=url;a.target='_blank';a.rel='noreferrer'
     }
     if(entry.kind==='life'){
       const s=lifeWords(key)
       add('h3',s.stage+' · '+s.topic);add('strong',s.question)
       add('p',s.text);add('p',s.prompt)
       add('small',word('各阶段共用成人参考模型，科普待审，不评估个人发育。','Same adult reference at all stages. Pending review. No individual assessment.'))
       link(...s.source)
     }else{
       add('h3',timeLang()==='en'?entry.english||entry.title:entry.title)
       const lesson=inquiry(key,timeLang())
       if(lesson&&entry.via?.includes(lesson.id)){
         const route=pairInquiry(lesson,timeLang())||[lesson.ask]
         route.forEach((text,i)=>add(i?'p':'strong',(i+1)+' · '+text))
         for(const r of lesson.lines){
           add('blockquote',r.line);add('p',r.plain);link(r.name,r.source)
         }
       }
       for(const id of entry.via||[]){
         const e=edges.find(edge=>edge.id===id),s=sources[e?.source]
         if(!e)continue
         add('p',[id,e.from,e.relation,e.to].join(' · '))
         if(s?.url)link(s.locator,s.url)
       }
       add('small',word('关系资料待核，空间位置不能证明传统关系。','Pending review. Model positions cannot establish traditional relations.'))
     }
     const back=add('button',word('回到图谱这一处','Resume in atlas'))
     back.id='textResume';back.disabled=issue.open
     back.onclick=()=>{if(!issue.open){reader.close();resume(entry)}}
     return
   }
   if(item){
     add('small',entry.title)
     const restore=add('button',word('回到图谱这一处','Resume in atlas'))
     restore.id='textResume'
     restore.disabled=issue.open
     restore.onclick=()=>{if(!issue.open){reader.close();resume(item)}}
     if(!item.section){
       const pin=add('button',word('另存到多处收藏','Pin separately'))
       pin.onclick=async()=>{
         try{await pinPosition(localStorage,item);pin.textContent=word('已收藏','Pinned')}
         catch{pin.textContent=word('无法保存，请检查容量','Check storage')}
       }
     }
   }
   const line=(r,plain)=>{
     add('blockquote',r.line);add('p',plain||r.plain)
     summary.insertAdjacentHTML('beforeend',sourceCard(r))
   }
   if(anatomyKinds.includes(entry.kind)){
     const row=textStructure(entry)
     add('h3',row.title)
     add('p',row.detail)
     if(row.hint)add('p',row.hint)
     if(row.ids.length)add('p',row.ids.join(' · '))
     if(row.source?.url){
       const a=add('a',row.source.label);a.href=row.source.url;a.target='_blank';a.rel='noreferrer'
     }
     add('p',word('人体结构目录 · 文字参照。空间位置待核。下方的节气等关联仅供延伸阅读。','Anatomy catalogue · Spatial review pending. Related terms are separate cultural readings.'))
     return
   }
   if(entry.kind==='reference'){
     add('h3',entry.title+' · '+entry.reference)
     add('p',entry.detail)
     const edge=edges.find(e=>e.id===entry.reference),source=sources[edge?.source]
     if(source){
       const a=add('a',source.locator)
       a.href=source.url;a.target='_blank';a.rel='noreferrer'
     }
     add('p',word('仅核对资料，位置和关系待复核。','Reference only. Alignment and relationships await review.'))
     return
   }
   if(entry.shape!=null||entry.place){
     const place=entry.place??seasonPlace(0,'shape',entry.shape)
     const row=passageRows(place)[place.at]
     add('h3',row.ref);add('blockquote',row.quote);add('p',row.note||row.gloss)
     const a=add('a',word('核对出处','Source'));a.href=row.note?row.url:seasonSource;a.target='_blank';a.rel='noreferrer'
     add('button',word('对照另一句','Compare')).onclick=()=>article(textPosition(seasonPlace(place.season,place.section,1-place.at,place.step,place.term,place.via,place.peer)))
     const b=add('button',word('收藏本句','Pin passage'))
     b.onclick=async()=>{
       try{await pinPosition(localStorage,place);b.textContent=word('已收藏','Pinned')}
       catch{b.textContent=word('无法写入，请重试','Unable to save. Retry')}
     }
     return
   }
   if(entry.kind==='season'||entry.kind==='term'){
     let index=key
     if(entry.kind==='term'){
       const t=termWords(key)
       add('h3',t.name+' · '+t.title);add('p',t.prompt)
       index=t.season
     }
     const pair=seasonReading(index)
     add('h3',pair.title)
     for(const [at,row] of pair.rows.entries()){
       row.forEach((line,i)=>add(i===1?'blockquote':'p',line))
       add('button',word('定位本句','Focus here')).onclick=()=>article(textPosition(seasonPlace(index,'opening',at,0,entry.kind==='term'?key:null)))
     }
     add('p',pair.note)
     const source=add('a',word('核对出处','Check source'))
     for(const row of shapeReading()){
       const a=add('a',row.ref)
       a.href=row.url;a.target='_blank';a.rel='noreferrer'
       add('blockquote',row.quote);add('p',row.note)
     }
     source.href=seasonSource;source.target='_blank';source.rel='noreferrer'
     return
   }
   if(entry.kind==='reading')return line(readings[key])
   if(entry.kind==='verse'){
     const pair=versePair(key),guide=verseGuide(key)
     add('h3',pair.title)
     for(const [n,g] of digitRows(undefined,key).entries()){
       if(gloss!=null&&n!==gloss)continue
       add('h4',g.question);line(g.reading);add('p',g.note)
     }
     if(key===0)for(const g of wristGlosses().filter((_,i)=>gloss==null||gloss===i)){
       const box=add('details','')
       const name=document.createElement('summary')
       name.textContent=g.term+' · '+g.question;box.append(name)
       box.append(document.createTextNode(g.note+' '+g.view))
       const link=document.createElement('a')
       link.href=g.source.url;link.target='_blank';link.rel='noreferrer';link.textContent=' '+g.source.label;box.append(link)
       box.open=gloss!=null
     }
     if(key!==2)for(const {reading,plain} of pair.lines)line(reading,plain)
     add('p',guide.words);add('p',guide.drawing)
     return
   }
   const lesson=entry.lesson||(key==='wrist-bridge'?bridgeLesson(entry.side||'L',timeLang(),!!entry.reverse):motionLesson(key))
   const at=entry.step??0
   add('h3',lesson.title)
   if(item?.tick)add('p',lesson.steps[at].transition)
   for(const [i,s] of lesson.steps.entries()){
     const box=add('details','')
     const label=document.createElement('summary')
     label.textContent=(i+1)+' · '+s.label;box.append(label)
     for(const text of [s.quote,s.text,s.cue,...s.arrows||[]].filter(Boolean)){
       const p=document.createElement('p');p.textContent=text;box.append(p)
     }
     for(const source of s.sources){
       const a=document.createElement('a')
       a.textContent=source.label+' ↗ ';a.href=source.url;a.target='_blank';a.rel='noreferrer';box.append(a)
     }
     if(i===at)showObservationRows(box,lesson,s,entry.anchor)
     if(entry.anchor?.startsWith('wrist-')&&i===at){
       for(const [text,ids] of courseSpace(lesson,s).groups)if(ids.includes(entry.anchor))box.append(text+' · '+entry.anchor)
     }
     box.open=i===at||i===entry.companion||!!item?.tick&&i===at+1
   }
   add('p',lesson.limit)
 }
 function render(){
  const query=input.value.trim()
  const matches=textChoices(query,current())
  list.replaceChildren()
  if(!query){
    const seen=new Set()
    for(const read of [readPositions,readPlaces,readCourses])try{
      for(const p of read(localStorage)){
        const id=JSON.stringify(p)
        if(!seen.has(id))matches.push(textPosition(p))
        seen.add(id)
      }
    }catch{/* A stale shelf must not hide the others. */}
  }
  for(const entry of matches.slice(0,query?20:matches.length)){
   const id=entry.route||entry.key
   const button=document.createElement('button')
   if(anatomyKinds.includes(entry.kind)||['shortLesson','reference','reading','verse','course','season','term','life','network'].includes(entry.kind)){
     const title=anatomyKinds.includes(entry.kind)?textStructure(entry).title:entry.culture?resultLabel(entry,timeLang())[0]:entry.title
     button.textContent=title+(entry.anchor?' · '+word(entry.detail,entry.enDetail):entry.side?' · '+entry.side:'')
     button.onclick=()=>{
       for(const el of list.children)el.setAttribute('aria-pressed',String(el===button))
       article(entry)
     }
     list.append(button)
     continue
   }
   if(!Object.hasOwn(channels,id))continue
   button.textContent=entry.title
   button.dataset.id=id
   button.dataset.index=String(entry.index)
   button.onclick=()=>select(id,entry.index)
   list.append(button)
  }
  if(matches[0]?.choose&&matches[0].anchor){
   const first=matches[0]
   summary.textContent=word(first.title+' · 请选择腕侧与读序。',first.english+' · Choose wrist and reading direction.')
  }else if(matches[0]?.choose&&matches.filter(e=>e.choose).length>1&&['verse','season'].includes(matches[0].kind)){
    summary.textContent=word('有多处原文，请先选一句，再看语境。','Choose a passage to read in context.')
  }else if(list.firstElementChild)list.firstElementChild.click()
  else summary.textContent='可搜索“腕后两句”“次指是哪个手指”、经脉或编号，例如 LU7、G31。'
  list.scrollLeft=0;list.scrollTop=0
 }
 function open(){
  pause()
  input.value=issue.open&&!document.body.dataset.reviewKit&&textCode(location.hash)?location.hash:''
  reader.showModal()
  render()
 }
 input.oninput=render
 reader.onkeydown=e=>{
  if(e.key!=='Escape'||e.isComposing)return
  e.preventDefault();e.stopPropagation();reader.close()
 }
 reader.onclose=()=>{input.value='';list.replaceChildren();summary.replaceChildren()}
 $('readOffline').onclick=open
 $('closeText').onclick=()=>reader.close()
 $('reloadAtlas').onclick=()=>location.reload()
 // Leave reading available after a lost context. Three.js recreates GPU resources
 // on restore. The main animation loop then paints the existing camera and layers.
 function issueLang(){
   const active=document.querySelector('#guideMaker[open]')?.lang
     ||(location.hash.startsWith('#guide/')?location.hash.split('/')[4]:'')
     ||document.documentElement.lang
   return active==='en'||active==='zh-Hant'?active:'zh-CN'
 }
 function ensureGuideTextButton(lang){
   const footer=issue.querySelector('footer')
   if(!footer)return
   let btn=$('readGuideText')
   if(!btn){
     btn=document.createElement('button')
     btn.id='readGuideText'
     btn.type='button'
     btn.onclick=()=>issue.close()
     footer.prepend(btn)
   }
   const showGuide=!!document.querySelector('#guideMaker[open]')||location.hash.startsWith('#guide/')
   btn.hidden=!showGuide
   btn.textContent=lang==='en'?'Continue in text tour':lang==='zh-Hant'?'繼續瀏覽文字導覽':'继续浏览文字导览'
 }
 function report(temporary){
  pause()
  const lang=issueLang()
  issue.lang=lang
  const copy={
    'zh-CN':{
      title:temporary?'三维画面暂时中断':'暂时无法打开三维人体',
      body:temporary?'已暂停当前演示，等待浏览器恢复。你也可以先阅读文字图谱。':'请检查网络和离线资源，或使用开启了硬件加速、支持 WebGL 2 的浏览器。',
      offline:'打开文字图谱',
      reload:'重新加载'
    },
    'zh-Hant':{
      title:temporary?'三維畫面暫時中斷':'暫時無法開啟三維人體',
      body:temporary?'已暫停目前演示，等待瀏覽器恢復。你也可以先閱讀文字圖譜。':'請檢查網路與離線資源，或使用已開啟硬體加速、支援 WebGL 2 的瀏覽器。',
      offline:'開啟文字圖譜',
      reload:'重新載入'
    },
    en:{
      title:temporary?'3D view temporarily interrupted':'Unable to open 3D atlas',
      body:temporary?'Playback paused while waiting for the browser to recover. You can continue reading the text atlas.':'Check your connection and offline assets, or use a browser with hardware acceleration and WebGL 2 enabled.',
      offline:'Open text atlas',
      reload:'Reload'
    }
  }[lang]
  $('issueTitle').textContent=copy.title
  $('issueBody').textContent=copy.body
  $('readOffline').textContent=copy.offline
  $('reloadAtlas').textContent=copy.reload
  ensureGuideTextButton(lang)
  if(!issue.open)issue.showModal()
 }
 issue.oncancel=e=>e.preventDefault()
 $('atlas').addEventListener('webglcontextlost',e=>{e.preventDefault();report(true)})
 $('atlas').addEventListener('webglcontextrestored',()=>{issue.close();const b=$('textResume');if(b)b.disabled=false})
 return {open,fail:()=>report(false),get blocked(){return issue.open||reader.open}}
}
