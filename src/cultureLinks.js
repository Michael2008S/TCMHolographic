import {sources} from './graphData.js'
import {nodes} from './graph.js'
import {partnerOf} from './pairedPaths.js'
import {readingPath} from './relationPath.js'
import {channels} from './routes.js'
import {readings,readingLink} from './readings.js'
import {readingWords} from './timeWords.js'
import {nodeText,say} from './relationLanguage.js'

// Questions are editorial observations about the language of each pair
// of excerpts. Only the separate PAIR records establish the pairing.
const questions={
 G22:['一个“起”字和一个“循”字，哪句交代起点，哪句写经过的地方？','One line says 起, the other 循. Which tells you where to start and which describes a place along the way?'],
 G25:['读到“腋下”和“小指”，试着在自己手臂上比画远近。哪个字提示了方向？','Compare the armpit and the little finger. Which character gives a direction?'],
 G28:['同样写“端”，这里的“大指”和肺经原句中的“大指”分别指哪里？','Compare 大指 in the Spleen passage with the same words in the Lung passage. Is each about the hand or the foot?'],
 G31:['对照“大指”和“两骨之间”，一句写到了末端，另一句怎样交代位置？','Compare 大指 with 兩骨之間. One passage reaches a tip. How does the other describe a location?'],
 G34:['一段从眼角写起，一段写到脚底。哪一句里的字让你想到斜着走？','One passage starts at the corner of the eye, the other describes the sole. Which word suggests a diagonal path?'],
 G37:['读“入”和“出”，古人怎样用两个动词写出不同方向？','Look for 入 and 出. How do these two verbs convey direction?']
}
const excerpts=new Map(readings.filter(r=>r.kind==='surface').map(r=>[r.id,r]))
export function excerptPath(r){
 if(!r||readings[r.index]!==r)return
 const pair=partnerOf(r.id)
 if(!pair)return
 if(r.kind==='fork')return readingPath('wrist','index')
 if(r.kind==='deep')return readingPath(r.id,pair.peer.to)
 return readingPath(channels[r.id].points[r.point].id,pair.peer.from)
}
export function inquiry(id,lang){
 const pair=partnerOf(id)
 if(!pair||!questions[pair.edge.id])return
 const {owner,edge,peer}=pair
 const active=nodes.get(id)
 const lines=[owner,peer].map(link=>{
   const r=excerpts.get(link.from),{plain}=readingWords(r,lang)
   const point=channels[r.id].points[r.point].id
   return {point,index:r.index,channel:r.id,line:r.line,plain,name:nodeText(r.id,lang),source:readingLink(r)}
 })
 const course=(from,to)=>readingPath(from,to)
 const paths=[course(owner.from,peer.from),course(owner.to,peer.to)]
 const start=active.type==='经穴'?id:lines[0].point
 paths.push(course(start,peer.to),course(start,peer.from))
 if(paths.some(p=>!p))return
 return {id:edge.id,lines,ask:say(lang,...questions[edge.id]),paths}
}
export function lungInquiry(entry,lang){
 if(entry?.id!=='G31')return
 const edges=entry.paths[0].edges
 if(edges.length!==3||!['G29','G30','G31'].every(id=>edges.some(e=>e.id===id&&e.source==='PAIR')))return
 const t=(a,b)=>say(lang,a,b)
 return [
   entry.ask,
   t('原文 · 逐句看两经写到的位置，点下方图解核对。','Passages · Compare the locations in both lines using the diagrams below.'),
   t('属 · G29 肺经属肺，G30 大肠经属大肠。表里 · G31 另据经脉关系资料。','Affiliation · G29 Lung channel to Lung and G30 Large Intestine channel to Large Intestine. Pairing · G31 comes from a separate source.'),
   t('编者对照 · 在人体上对照两处，返回后想一想，哪条资料讲表里？模型位置不能证明传统关系。','Editorial comparison · Compare the two structures and return. Which record names the pair? Model positions cannot establish this traditional relation.')
 ]
}
// Every lesson needs both affiliations and the independent pairing edge.
// Keep catalogue direction even when the reader starts on the second side.
const affiliations={G22:['G20','G21'],G25:['G23','G24'],G28:['G26','G27'],G34:['G32','G33'],G37:['G35','G36']}
export function pairInquiry(entry,lang){
 if(entry?.id==='G31')return lungInquiry(entry,lang)
 const ids=affiliations[entry?.id],path=entry?.paths?.[0]?.edges
 if(!ids||path?.length!==3)return
 const [left,right,link]=[...ids,entry.id].map(id=>path.find(e=>e.id===id&&e.source==='PAIR'))
 if(!left||!right||link?.relation!=='表里'||left.to!==link.from||right.to!==link.to)return
 const t=(a,b)=>say(lang,a,b)
 const name=id=>nodeText(id,lang)
 const affiliation=e=>e.id+' '+name(e.from)+t('属',' belongs to ')+name(e.to)
 const terms=entry.lines.map(l=>l.name).join(t('与',' and '))
 return [
   entry.ask,
   t('逐句看'+terms+'的段名与方向，再按原文核对图解。','Read the headings and direction words of '+terms+'. Check each diagram against its line.'),
   [affiliation(left),affiliation(right),link.id+' '+name(link.from)+t('与',' and ')+name(link.to)+t('的表里关系另据关系资料。',' are paired in a separate record.')].join(' · '),
   (entry.id==='G37'?t('只对读传统概念和经文。','Compare the traditional concepts and passages only.'):t('对照人体后返回，位置不能证明传统关系。','Return after comparing the models. Position cannot establish pairing.'))+
     t('哪条资料讲表里？',' Which record states the pairing?')
 ]
}

// Scope the active line to this panel. Free text never triggers a scene change.
export function pairAnswer(entry,lang,text,selected){
 const route=pairInquiry(entry,lang)
 if(!route||typeof text!=='string'||text.length>80)return
 const t=(a,b)=>say(lang,a,b)
 const q=text.trim().toLowerCase().replace(/[？?。.]$/,'').trim()
 const line=entry.lines.find(l=>l.channel===selected)
 if(['回到两句','回到兩句','both lines','回到刚才那两句','回到剛才那兩句','show both lines again'].includes(q))return {stage:0,text:entry.lines.map(l=>l.name+' · '+l.line).join(' / '),links:entry.lines.map(l=>[l.name,l.source])}
 if(['哪条资料说表里','哪條資料說表裏','哪條資料說表里','which source states the pairing','表里关系出自哪里','表裡關係出自哪裡','表裏關係出自哪裡','what is the source of this pairing'].includes(q))return {
   stage:2,intent:'pair',text:route[2],links:[[entry.id+' · '+sources.PAIR.locator,sources.PAIR.url]]}
 if(['它属于哪里','它屬於哪裡','which affiliation'].includes(q)){
   if(!line)return {choose:true,text:t('请先选一句','Select a line first')}
   const link=entry.paths[0].edges.find(e=>e.from===selected)
   return {stage:2,intent:'affiliation',text:line.name+' · '+link.id+' · '+nodeText(link.to,lang),links:[[link.id,sources.PAIR.url]]}
 }
 const where=['它在画面哪里','它在畫面哪裡','where is it','它在哪儿','它在哪兒','where is it on the model'].includes(q)
 if(!where&&!['这句说什么','這句說什麼','what does this line mean','这句话是什么意思','這句話是什麼意思','what does this passage mean'].includes(q))return
 if(!line)return {choose:true,text:t('先选一句，再问这句或它。','Select one line first.')}
 const detail=!where?line.plain:entry.id==='G37'?t('只对读概念和经文，不对应实体器官。','Concepts and text only. No organ mapping.'):
   t('请看下方本段图解，编者参照点 ','See the diagram below. Editorial marker ')+line.point+t('，不能从位置推出表里。','. Position does not establish pairing.')
 return {stage:where?3:1,text:line.name+' · 「'+line.line+'」 · '+detail,links:[['《灵枢·经脉第十》',line.source]],segment:where&&entry.id!=='G37'?line:undefined}
}

export function inquiryPanel(id,lang,{composePair,read,move,center,root,end,previousId,selected,intent,stage=0}){
 const entry=inquiry(id,lang)
 if(!entry||!read)return
 const tr=(cn,en)=>say(lang,cn,en)
 const box=document.createElement('details')
 box.id='netInquiry';box.lang=lang;box.dataset.relation=entry.id
 function add(host,tag,title){
   const el=document.createElement(tag)
   el.textContent=title;host.append(el)
   return el
 }
 const {lines,ask,paths}=entry
 add(box,'summary',tr('从《灵枢》读到表里','Read two Lingshu passages')+' · '+entry.id)
 add(box,'p',ask).className='pairQuestion'
 const route=pairInquiry(entry,lang)
 if(route){
   const guide=add(box,'section','')
   const status=add(guide,'p','')
   status.setAttribute('role','status')
   const nav=add(guide,'div','')
   nav.className='netActions'
   const prev=add(nav,'button',tr('上一步','Previous'))
   const next=add(nav,'button',tr('下一步','Next'))
   const source=add(guide,'a',tr(sources.PAIR.locator,'Beijing University of Chinese Medicine · channel pairs'))
   source.href=sources.PAIR.url;source.target='_blank';source.rel='noreferrer'
   const quiz=add(guide,'details','')
   add(quiz,'summary',tr('核对回答','Check answer'))
   add(quiz,'p',entry.id+' '+tr('记录表里。两句原文写循行，模型由编者选作位置参照。','records the pairing. The lines describe routes. The model is an editorial reference.'))
   const show=n=>{
     delete box.dataset.intent
     stage=route[n]?n:0
     box.dataset.stage=stage
     status.textContent=(stage+1)+' / '+route.length+' · '+route[stage]
     prev.disabled=!stage;next.disabled=stage===route.length-1
     source.hidden=stage<2;quiz.open=false;quiz.hidden=stage!==3
   }
   prev.onclick=()=>show(stage-1);next.onclick=()=>show(stage+1)
   next.dataset.pairNext=''
   const restart=add(nav,'button',tr('回到两句','Both lines'))
   restart.dataset.pairFirst=''
   if(composePair&&['G25','G28','G31'].includes(entry.id)){
     const make=add(nav,'button',tr('把两句编成短课','Edit as a lesson'))
     make.id='pairCreate'
     make.onclick=()=>composePair(entry,stage,select.value,box.dataset.intent)
   }
   restart.onclick=()=>{select.value='';select.onchange();show(0)}
   const askBox=add(guide,'details','')
   add(askBox,'summary',tr('问老师 · 本地资料问答','Ask the teacher · Local sources'))
   const select=add(askBox,'select','')
   select.style.maxWidth='100%'
   select.setAttribute('aria-label',tr('选一句','Select a line'))
   add(select,'option',tr('请选择一句','Select a line')).value=''
   for(const l of lines)add(select,'option',l.name+' · '+l.line).value=l.channel
   const bar=add(askBox,'div','')
   bar.className='netActions'
   const input=add(askBox,'input','')
   input.maxLength=80;input.style.maxWidth='100%'
   input.placeholder=tr('问当前两句','Ask about these lines')
   input.setAttribute('aria-label',input.placeholder)
   const send=add(askBox,'button',tr('提问','Ask'))
   const output=add(askBox,'p','')
   output.id='pairAnswer';output.setAttribute('role','status')
   select.onchange=()=>{box.dataset.selected=select.value;delete box.dataset.intent;output.replaceChildren();input.value=''}
   function answer(q){
     const r=pairAnswer(entry,lang,q,select.value)
     if(!r){output.textContent=tr('请用上方问题核对这组资料。','Choose one of the questions above.');return}
     if(!r.choose)show(r.stage)
     if(r.stage===0){select.value='';box.dataset.selected=''}
     if(r.intent)box.dataset.intent=r.intent
     output.textContent=r.text+' '
     for(const [label,url] of r.links||[]){
       const a=add(output,'a',label+' ↗ ')
       a.href=url;a.rel='noreferrer';a.target='_blank'
     }
     if(r.segment)add(output,'button',tr('看这句的图解','View this segment')).onclick=()=>read(r.segment,stage)
   }
   send.onclick=()=>answer(input.value)
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send.click()}}
   for(const q of [tr('这句说什么','What does this line mean'),tr('哪条资料说表里','Which source states the pairing'),tr('它在画面哪里','Where is it'),tr('回到两句','Both lines'),tr('它属于哪里','Which affiliation')]){
     add(bar,'button',q).onclick=()=>answer(q)
   }
   show(previousId&&entry.id!==previousId?0:stage)
   if(!previousId||previousId===entry.id){
     if(lines.some(l=>l.channel===selected))box.dataset.selected=select.value=selected
     if(intent)box.dataset.intent=intent
   }
 }
 for(const line of lines){
   const section=add(box,'section','')
   add(section,'small',line.name+' · '+tr('经脉第十','Jingmai 10'))
   add(section,'blockquote',line.line).lang='zh-Hant'
   add(section,'p',line.plain)
   const actions=add(section,'div','')
   actions.className='netActions'
   const open=add(actions,'button',tr('看这段图解','View segment')+' · '+line.point)
   open.dataset.excerpt=line.channel
   open.onclick=()=>read(line,stage)
   const link=add(actions,'a',tr('整理稿','Transcription')+' ↗')
   link.target='_blank';link.rel='noreferrer';link.href=line.source
 }
 const concept=paths[1]
 add(box,'p',tr('摘句写循行。下面的表里关系另据图谱。附近标记只供读图。','The passages describe routes. The pair comes from separate graph records. Markers are only visual guides.'))
 const buttons=add(box,'div','')
 buttons.className='netActions'
 if(concept.kind==='concepts'){
   const show=add(buttons,'button',tr('在人体上对照两处','Compare both structures'))
   show.id='netCompareBodies'
   show.onclick=()=>move(entry.id,stage)
 }else add(box,'small',tr('心包与三焦仅看传统概念和经脉图。','Pericardium and Triple energizer are shown as concepts and channels only.'))
 for(const p of paths){
   const name=key=>nodeText(key,lang)
   const b=add(buttons,'button',name(p.from)+' / '+name(p.to)+' · '+p.edges.length+tr(' 条资料',' links'))
   b.dataset.pairTo=p.to;b.dataset.pairFrom=p.from
   b.disabled=root===p.from&&end===p.to
   b.onclick=()=>center(p.from,p.to)
 }
 add(box,'small',tr('传统关系与空间位置分别待核。','Traditional links and model positions await separate reviews.'))
 return box
}
