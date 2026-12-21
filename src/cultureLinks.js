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
export function inquiryPanel(id,lang,{read,move,center,root,end}){
 const entry=inquiry(id,lang)
 if(!entry||!read)return
 const tr=(cn,en)=>say(lang,cn,en)
 const box=document.createElement('details')
 box.id='netInquiry';box.lang=lang
 function add(host,tag,title){
   const el=document.createElement(tag)
   el.textContent=title;host.append(el)
   return el
 }
 const {lines,ask,paths}=entry
 add(box,'summary',tr('从《灵枢》读到表里','Read two Lingshu passages')+' · '+entry.id)
 add(box,'p',ask).className='pairQuestion'
 for(const line of lines){
   const section=add(box,'section','')
   add(section,'small',line.name+' · '+tr('经脉第十','Jingmai 10'))
   add(section,'blockquote',line.line).lang='zh-Hant'
   add(section,'p',line.plain)
   const actions=add(section,'div','')
   actions.className='netActions'
   const open=add(actions,'button',tr('看这段图解','View segment')+' · '+line.point)
   open.dataset.excerpt=line.channel
   open.onclick=()=>read(line)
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
   show.onclick=()=>move(entry.id)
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
