import {edges,nodes,sources} from '../src/graph.js'
import {course,book} from '../src/knowledge.js'
import {lectures} from '../src/lectures.js'
import {bank} from '../src/quiz.js'
import {channels,references} from '../src/routes.js'
import {themes} from '../src/themes.js'
import {readings,edition,readingLink} from '../src/readings.js'
import {production} from '../src/sceneryNotes.js'
import {stops} from '../src/inscriptions.js'
import {hours} from '../src/hours.js'
import {lessons} from '../src/cases.js'
import {conditions} from '../src/variations.js'
import {passages} from '../src/passages.js'
import {segments,sourceGroups} from '../src/segments.js'
import {symbols} from '../src/theory.js'

const unique=a=>[...new Set(a)]
const names={rights:'授权与分发范围',medical:'医学与科普内容',spatial:'空间与配准'}
const byId=new Map(edges.map(e=>[e.id,e]))
const nodeName=id=>nodes.get(id)?.name||book.concepts[id]?.[1]||id
const title=e=>[nodeName(e.from),e.relation,nodeName(e.to)].join(' → ')
const sourceFor=refs=>unique(refs.map(id=>byId.get(id)?.source).filter(Boolean))
const ref=(locator,url)=>({locator,url})
const bp=ref('BodyParts3D · 原始网格及编号','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html')
const link=s=>typeof s?.locator==='string'&&s.locator.trim().length&&s.url?.startsWith('https://')
function signed(entry){
  const date=entry?.date
  return typeof entry?.reviewer==='string'&&!!entry.reviewer.trim()&&typeof entry.reference==='string'&&!!entry.reference.trim()&&
    typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date)
}
export function reviewCatalog(record,digest){
 const rows=[],approved=new Set(),same=record.digest===digest
 let extended=false
 function add(key,name,description,valid,refs=[],links=[],scope=''){
   const ids=unique(refs)
   const evidence=sourceFor(ids).map(id=>sources[id])
   for(const item of links)if(item&&!evidence.some(s=>s?.url===item.url))evidence.push(item)
   rows.push({key,area:key.split('/')[0],name,description,ready:!!valid,extended,scope,refs:ids,sources:evidence.filter(link),uses:[]})
 }
 for(const [field,name] of Object.entries(names)){
   add('signoff/'+field,name,'登记有权复核人员、实际日期和凭据。凭据由维护者保管。',signed(record[field]))
 }
 add('signoff/digest','版本摘要','核对本次复核所对应的内容摘要。',same)
 for(const e of edges){
   const ok=e.review==='approved'&&link(sources[e.source])
   if(ok)approved.add(e.id)
   add('graph/'+e.id,title(e),e.context||'核对方向、限定语和出处。',ok,[],[sources[e.source]])
 }
 for(const e of book.relations)add('lung/'+e.id,title(e),e.context||'核对课程与图谱的一致性。',e.review==='approved'&&link(sources[e.source]),byId.has(e.id)?[e.id]:[],[sources[e.source]])
 for(const [id,c] of Object.entries(course.cards))add('card/'+id,c.tab+' · '+c.title,c.text,c.review==='approved',c.edges||[])
 for(const [id,c] of Object.entries(channels))add('route/'+id,c.name,c.summary,c.review==='approved',[],references.map(([name,url])=>ref(name,url)))
 const validRefs=ids=>ids.length&&ids.every(k=>approved.has(k))
 for(const [id,l] of Object.entries(lectures))l.slides.forEach((s,i)=>add('slide/'+id+'/'+i,l.title+' · '+s.title,s.text,validRefs(s.refs),s.refs))
 for(const [id,q] of bank)add('question/'+id,q.prompt,q.explain,validRefs(q.refs),q.refs)
 // Detailed checklists for the existing signoffs. No new identity or signoff
 // files are required. Aggregate approval is bound to this exact content hash.
 extended=true
 const extra=(key,name,text,scope,refs=[],links=[],ok=true)=>{
   const fields=scope.split(' ')
   const complete=same&&fields.every(k=>signed(record[k]))&&(!refs.length||validRefs(refs))&&ok
   add(key,name,text,complete,refs,links,fields.map(k=>names[k]).join('、'))
 }
 for(const t of themes)extra('theme/'+t.id,t.title,t.intro+' '+t.credit+' · '+t.license,'rights medical spatial',t.scenes.flatMap(s=>s.refs),[],t.review==='approved')
 for(const s of readings)extra('reading/'+s.key,s.line,s.plain+' '+s.hint+' '+s.heading+'第 '+s.start+' 字 · '+edition.status,
   s.kind==='deep'?'rights medical':'rights medical spatial',[],[ref(edition.book+' · '+edition.chapter+' · '+edition.version,readingLink(s))],s.review==='approved')
 for(const h of hours)extra('hour/'+h.id,h.label+' · '+h.name,h.span+' '+h.guide,'medical',[],[ref('北京中医药大学 · 时辰配属','https://www.bucm.edu.cn/kxyj/9e6db65cac31466f9fbe1b5a19a9597a.htm')])
 stops.forEach(([name,,meaning],i)=>extra('land/'+(i+1),name,meaning+' '+production[i],'rights medical',[],[ref('北京中医药大学博物馆 · 《内经图》读图资料','https://bowuguan.bucm.edu.cn/kpzl/ysmt/33957.htm')]))
 for(const [id,d] of Object.entries(passages))extra('passage/'+id,d.title,d.ids.join('、')+' · 沿切面插值的观察路径，核对左右、转向、表面缺口和示意声明。','spatial',[],[bp])
 for(const id of Object.keys(sourceGroups)){
   const parts=segments(id)
   if(parts.length)extra('parts/'+id,parts[0].label+'等 '+parts.length+' 个部件',parts.map(p=>p.label+' '+p.items.map(i=>i.source).join('、')).join(' ｜ '),'spatial',[],id==='lungs'?[]:[bp])
 }
 for(const [id,c] of Object.entries(conditions)){
   const l=lessons[id]
   extra('case/'+id,l.title,c.join(' ｜ ')+'。核对两图差异与常态解释。','medical spatial',[],l.sources.map(k=>sources[k]))
 }
 for(const [id,name] of Object.entries(symbols))if(id!=='off')extra('symbol/'+id,name,'意象属于传统理论及动画设计，核对文字、箭头与图例。','medical',[],/generate|restrain|combined/.test(id)?[sources.FIVE]:[])
 extra('motion/rhythm','呼吸与心跳','检查胸廓、肺轮廓、膈肌和心脏运动的示意范围与可独立暂停。','spatial medical')
 extra('motion/wrist','腕后双线特写','核对拇指、食指与手部曲线。教学示意不得标为操作定位。','spatial medical',['R03','R04','R05'])
 extra('language/model','模型导读模板','按图谱关系核对三种表述、限定语、讲解语序与回顾题。','medical')
 const lookup=new Map(rows.map(r=>[r.key,r]))
 if(lookup.size!==rows.length)throw Error('重复复核编号')
 for(const row of rows)for(const id of row.refs)lookup.get('graph/'+id)?.uses.push(row.key)
 for(const row of rows)if(row.refs.some(k=>!byId.has(k)))throw Error('索引缺少图谱关系 '+row.key)
 const missing=rows.filter(r=>!r.ready).map(r=>r.key)
 return {digest,rows,missing,approved:approved.size,edges:edges.length,baseline:rows.filter(r=>!r.ready&&!r.extended).length,additional:rows.filter(r=>!r.ready&&r.extended).length}
}
