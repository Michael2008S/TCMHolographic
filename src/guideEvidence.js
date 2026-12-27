import {edges,sources} from './graphData.js'
import {sourceEdition} from './readingEdition.js'
import {traditionalText} from './chineseScript.js'
import {editionLabel} from './guideEdition.js'

const normLang=lang=>['zh-Hant','en'].includes(lang)?lang:'zh-CN'

// The graph reference and the local transcription have different provenance.
// Never attribute a transcription to the teaching guide or claim a PDF page
// has been checked just because the graph locator includes a page fragment.
const wrist={
 R03:{citation:'w0',title:['主线至拇指','主線至拇指','Main path to the thumb'],
   note:['金线示意主线经过鱼际，至拇指端。','金線示意主線經過魚際，至拇指端。','The gold line traces the main path past the base of the thumb to its tip.']},
 R04:{citation:'w1',title:['腕后分出','腕後分出','Branch at the wrist'],
   note:['腕后表示分出的区域，图中位置为示意。','腕後表示分出的區域，圖中位置為示意。','The branch leaves the wrist area. Its starting point in the diagram is approximate.']},
 R05:{citation:'w1',title:['支脉至食指','支脈至食指','Branch to the index finger'],
   note:['次指在此指食指，虚线示意走向食指内侧。','次指在此指食指，虛線示意走向食指內側。','The second finger here is the index finger. The dashed line leads to its inner side.']}
}
const sourceLabels={
 GX:['广西中医药大学《经络腧穴学》实验指导','廣西中醫藥大學《經絡腧穴學》實驗指導','Guangxi University of Chinese Medicine teaching guide'],
 CLASSIC:['《灵枢·经脉》原文与注解（教材 PDF，页码待核）','《靈樞·經脈》原文與註解（教材 PDF，頁碼待核）','Ling Shu · Jingmai and commentary (textbook PDF, page unverified)']
}

// Keep mutable drafts separate from the catalogue used to verify them.
export const wristRelations=()=>edges.filter(e=>Object.hasOwn(wrist,e.id)).map(e=>({...e}))

export function wristProofs(){
 const excerpts=sourceEdition('zh-CN')
 return wristRelations().map(({id,source,review})=>{
   const {citation}=wrist[id]
   const {quote,revision}=excerpts.find(s=>s.id===citation)
   const proof={type:'图谱关系',key:'graph/'+id,source,url:sources[source].url,citation,quote,revision,review}
   return {...proof,label:localizeProofLabel(proof,'zh-CN')}
 })
}

export function relationView(proof,lang){
 if(proof?.type!=='图谱关系')return
 const id=proof.key?.split('/')[1]
 if(!Object.hasOwn(wrist,id)||!Object.hasOwn(sourceLabels,proof.source))return
 const i=lang==='en'?2:lang==='zh-Hant'?1:0
 const {title,note}=wrist[id]
 const s=sourceEdition(lang).find(s=>s.id===proof.citation)
 if(!s)return
 const pos=s.ref.split(' · ').at(-1)
 const ref=['本地摘句 · 《灵枢·经脉》整理稿 · 第 '+pos+' 字','本地摘句 · 《靈樞·經脈》整理稿 · 第 '+pos+' 字',
   'Local excerpt · Ling Shu, Jingmai · char '+pos][i]+' · '+s.revision
 return {id,title:id+' '+title[i],note:note[i],ref,quote:proof.quote,url:proof.url,
   sourceLabel:proof.source+' · '+sourceLabels[proof.source][i],status:['待专业复核','待專業複核','Pending specialist review'][i]}
}

// Shared by the popup and the lightweight player. Keep the original text
// outside the graph link so the link cannot be mistaken for its edition.
export function appendRelation(parent,rel,linked=true){
 const doc=parent.ownerDocument
 const box=doc.createElement('div')
 box.dataset.relation=rel.id
 function line(tag,text){
   const node=doc.createElement(tag)
   node.textContent=text
   box.append(node)
   return node
 }
 line('strong',rel.title)
 line('blockquote',rel.quote).lang='zh-Hant'
 line('small',rel.ref)
 line('p',rel.note+' · '+rel.status)
 if(linked&&rel.url.startsWith('https://')){
   const a=line('a',rel.sourceLabel)
   a.href=rel.url
   a.target='_blank'
   a.rel='noopener noreferrer'
 }else line('small',rel.sourceLabel)
 parent.append(box)
}

// A question or a visual cue can open a shot before its cited sentence.
// Keep those other sources distinct from the evidence for the current cue.
export function otherShotSources(row,active){
 const key=x=>x.kind+'/'+x.id
 const seen=new Set((active?.items||[]).map(key))
 const extra=[]
 function add(x){
   if(!x.id||seen.has(key(x)))return
   seen.add(key(x))
   extra.push({...x,scope:'reference'})
 }
 for(const cue of row?.cueEvidence||[]){
   for(const item of cue?.items||[]){
     if(item.kind==='classic'||item.kind==='relation')add(item)
   }
 }
 // Some script choices omit the main path from the spoken comparison.
 // Only add graph entries already checked against this shot's proof.
 for(const proof of row?.proof||[]){
   if(proof.type!=='图谱关系')continue
   const id=proof.key?.split('/')[1]
   if(Object.hasOwn(wrist,id))add({kind:'relation',id,review:proof.review})
 }
 return extra
}

// Keep the versioned cue payload intact and resolve the relationship
// using the proof for this particular shot.
export function localizeCueItem(item,row,lang){
 if(item.kind==='relation'){
   const rel=relationView(row?.proof?.find(p=>p.key==='graph/'+item.id),lang)
   if(rel)return {...item,quote:rel.quote,ref:rel.sourceLabel,url:rel.url,note:rel.note+' · '+rel.ref}
 }
 if(lang==='en'&&item.kind==='classic'){
   const s=sourceEdition(lang).find(s=>s.id===item.id&&s.quote===item.quote&&s.url===item.url)
   if(s&&englishChapter[s.id])return {...item,ref:englishChapter[s.id],edition:'Zhongyi Dianji transcription',note:s.plain+' '+numberingNote}
 }
 if(lang==='en'&&item.kind==='anatomy_ref'){
   const proof=row?.proof?.find(p=>p.label===item.ref)
   if(proof)return {...item,ref:localizeProofLabel(proof,lang)}
 }
 return item
}

export const originLabels={
 'zh-CN':{
   aiNarration:'AI 依据式组稿 · 待复核',
   editorialNarration:'内置讲解',
   shortEditorial:'精简编者稿',
   childEditorial:'儿童版编者稿',
 },
 'zh-Hant':{
   aiNarration:'AI 依據式組稿 · 待複核',
   editorialNarration:'內建講解',
   shortEditorial:'精簡編者稿',
   childEditorial:'兒童版編者稿',
 },
 'en':{
   aiNarration:'AI-assisted narration · Pending review',
   editorialNarration:'Editorial narration',
   shortEditorial:'Concise editorial narration',
   childEditorial:'Child-friendly narration',
 }
}
const proofTypes={
 现代解剖:{'zh-CN':'现代解剖','zh-Hant':'現代解剖',en:'Modern anatomy'},
 模型参照:{'zh-CN':'模型参照','zh-Hant':'模型參照',en:'Model reference'},
 传统图示:{'zh-CN':'传统图示','zh-Hant':'傳統圖示',en:'Traditional diagram'},
 古籍:{'zh-CN':'古籍','zh-Hant':'古籍',en:'Classical text'},
 古籍对读:{'zh-CN':'古籍对读','zh-Hant':'古籍對讀',en:'Classical text'},
 原典:{'zh-CN':'原典','zh-Hant':'原典',en:'Primary text'},
 知识关系:{'zh-CN':'知识关系','zh-Hant':'知識關係',en:'Knowledge relation'},
 图谱关系:{'zh-CN':'图谱关系','zh-Hant':'圖譜關係',en:'Atlas relation'},
 传统关系:{'zh-CN':'传统关系','zh-Hant':'傳統關係',en:'Traditional relation'},
 传统关联:{'zh-CN':'传统关联','zh-Hant':'傳統關聯',en:'Traditional association'},
 估算外形:{'zh-CN':'估算外形','zh-Hant':'估算外形',en:'Estimated shape'},
 编号依据:{'zh-CN':'编号依据','zh-Hant':'編號依據',en:'Point numbering'},
 创作演示:{'zh-CN':'创作演示','zh-Hant':'創作演示',en:'Editorial visualization'},
 演示范围:{'zh-CN':'演示范围','zh-Hant':'演示範圍',en:'Display scope'},
 专题资料:{'zh-CN':'专题资料','zh-Hant':'專題資料',en:'Topic reference'},
 指骨对照:{'zh-CN':'指骨对照','zh-Hant':'指骨對照',en:'Phalanx reference'},
 节律资料:{'zh-CN':'节律资料','zh-Hant':'節律資料',en:'Breathing reference'},
 心动周期:{'zh-CN':'心动周期','zh-Hant':'心動週期',en:'Cardiac cycle'},
 心脏资料:{'zh-CN':'心脏资料','zh-Hant':'心臟資料',en:'Heart reference'},
 局部网格:{'zh-CN':'局部网格','zh-Hant':'局部網格',en:'Adapted mesh'},
 改编许可:{'zh-CN':'改编许可','zh-Hant':'改編許可',en:'Adaptation license'},
 解剖资料:{'zh-CN':'解剖资料','zh-Hant':'解剖資料',en:'Anatomy reference'}
}
export function proofTypeLabel(type,lang='zh-CN'){
 const l=normLang(lang)
 if(Object.hasOwn(proofTypes,type))return proofTypes[type][l]
 if(l==='en')return 'Reference'
 return l==='zh-Hant'?traditionalText(String(type||'')):String(type||'')
}

export function localizeOrigin(r,lang){
 const c=originLabels[normLang(lang)]
 if(r.basis)return r.origin.startsWith('AI ')?c.aiNarration:editionLabel(lang)
 if(r.origin==='精简编者稿')return c.shortEditorial
 if(r.origin==='儿童版编者稿')return c.childEditorial
 return c.editorialNarration
}
const numberingNote='Character numbers include punctuation and inline notes in this section. Text pending collation.'
const englishChapter={
   w0:'Ling Shu · Jingmai (Ch. 10) · Lung channel · char 70',
   w1:'Ling Shu · Jingmai (Ch. 10) · Lung channel · char 84',
   t1d0:'Ling Shu · Jingmai (Ch. 10) · Spleen channel · char 8',
   t1d2:'Ling Shu · Jingmai (Ch. 10) · Lung channel · char 70'
}
export function localizeCitationLabel(citation,lang){
 const l=normLang(lang)
 if(l==='zh-CN')return citation.ref+' · '+citation.edition+' · '+citation.revision
 if(l==='zh-Hant')return traditionalText(citation.ref)+' · '+traditionalText(citation.edition)+' · '+citation.revision
 const chapter=englishChapter[citation.id]
 return (chapter||citation.id)+' · '+citation.revision+(chapter?' · Zhongyi Dianji transcription. '+numberingNote:'')
}
export function localizeProofLabel(proof,lang){
 const l=normLang(lang)
 const rel=relationView(proof,l)
 if(rel)return [rel.title,'「'+rel.quote+'」',rel.note,rel.ref,rel.sourceLabel,rel.status].join(' · ')
 if(l==='zh-CN')return proof.label
 if(l==='zh-Hant')return traditionalText(proof.label)
 const {type,label}=proof
 if(type==='模型参照')return 'BodyParts3D · Aligned reference model'
 if(type==='创作演示')return 'Camera, palette, alignment, and motion are authored by GuanLuo for cultural education.'
 if(type==='估算外形')return 'Lung outline · Derived from bronchial branches; not a measured lung surface or lobe geometry.'
 if(type==='传统关联')return 'Traditional channel–organ pairing shown alongside the model; anatomical and classical concepts are distinct.'
 if(type==='图谱关系')return 'Atlas relation · Pending review'
 if(type==='古籍对读'){
   const pos=label.match(/第\s*(\d+)\s*字/)?.[1]
   return 'Ling Shu · Jingmai'+(pos?' · char '+pos:'')+' · Excerpt pending collation.'
 }
 if(type==='编号依据'){
   const range=label.match(/(LU\d+\s*至\s*LU\d+)/)?.[1]?.replace('至','to')||label.match(/([A-Z]{2,}\d+)/)?.[1]||''
   return 'GB/T 12346—2021 · Lung channel'+(range?' · '+range:'')+'. Model positions pending review.'
 }
 if(type==='现代解剖'){
   const fma=label.match(/(FMA\d+)/)?.[1]
   const count=label.match(/(\d+)\s*个(?:来源)?部件/)?.[1]
   const subject=label.includes('手骨')?'Hand bones':label.includes('膈肌')?'Diaphragm':'Anatomy'
   return subject+' · BodyParts3D 4.0'+(fma?' · '+fma:'')+(count?' · '+count+' parts':'')+'. Alignment pending review.'
 }
 if(type==='节律资料')return 'NHLBI · Diaphragm and rib cage motion during breathing'
 if(type==='演示范围')return 'Illustrative breathing amplitude · Alignment pending review'
 if(type==='心动周期')return 'NCBI Bookshelf · Cardiac cycle'
 if(type==='心脏资料')return 'NHLBI · How the heart beats'
 if(type==='指骨对照')return 'Johns Hopkins Medicine · Anatomy of the hand'
 if(/BodyParts3D/i.test(label))return 'BodyParts3D 4.0 · Alignment pending review'
 return 'Reference metadata · Pending review'
}
