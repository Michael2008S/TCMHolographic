import {shotId} from './wristShot.js'
import {activeLanguage} from './studyLanguages.js'
import {channelFor} from './channelLessons.js'
import {frameShot} from './frameShots.js'
import {timeFor,topicInfo} from './topicShots.js'
import {valveSource,heartSource} from './valveCycle.js'
import {breathingSource} from './studyCycle.js'
import {zaPart,zaStudy,zaRef,zaTerms} from './zaParts.js'
import {fingerSource} from './detailAtlas.js'
import {detailFor} from './detailShots.js'
import {relationFor} from './relationShots.js'
import {channels} from './routes.js'
import {nodes,sources} from './graph.js'
import {wristProofs,localizeProofLabel,proofTypeLabel} from './guideEvidence.js'
import {readings,readingLink,edition} from './readings.js'
import {cues,displayShot} from './storyboard.js'
import {catalog} from './structures.js'
import atlas from '../data/atlas.json' with {type:'json'}
import base from '../data/anatomy.json' with {type:'json'}

const groups={...base.groups,...atlas.groups}
export const shotReviewKey=s=>'shot/'+s.kind+'/'+shotId(s)+(s.kind==='slice'?'/'+(s.axis||'z'):'')
export const anatomyURL='https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html'
export const anatomyCredit=['BodyParts3D · 配准模型',anatomyURL]
// The surface model remains visible even when the primary reference only
// describes a point number, classical route or estimated organ contour.
export function addModelCredit(refs){
 if(!refs.some(r=>r.url===anatomyURL))refs.push({type:'模型参照',label:anatomyCredit[0],url:anatomyURL})
}
export const shotOrgans=id=>id==='chest'?['heart','lungs','diaphragm','airway']:id==='lungs'?['lungs','airway','vessels','diaphragm']:[id]
export function modelReferences(ids){
 const rows=[]
 for(const id of new Set(ids)){
   const label=catalog.find(r=>r[0]===id)?.[1]
   if(!label)continue
   if(id==='lungs'){
     rows.push({type:'估算外形',label:'肺轮廓 · 按两侧支气管树绘制，未使用实测肺表面或分叶。'})
     continue
   }
   const items=groups[id]?.items||[]
   if(items.length)rows.push({type:'现代解剖',label:label+' · BodyParts3D 4.0 · '+items.length+' 个部件，示例 '+items[0].slice(0,2).join(' / '),url:anatomyURL})
 }
 return rows
}
import {textEdition} from './readingEdition.js'
// The highlighted claim and the order of a walking tour can differ.
export function primaryRelation(step,refs){
 if(!['chain','relation','belongs'].includes(step.kind))return
 return refs.find(r=>r.key==='graph/'+step.id)
}
export function shotEvidence({kind,id,side,family}){
 if(kind==='reading'){
   const r=textEdition()[id]
   return [{type:'原典',label:r.ref+' · '+r.revision,url:r.url}]
 }
 const refs=[]
 const course=channelFor({kind,id})
 if(course){
   for(const edge of course.edges){
     const source=sources[edge.source]
     refs.push({type:'图谱关系',key:'graph/'+edge.id,label:edge.id+' · '+nodes.get(edge.from).name+' '+edge.relation+' → '+nodes.get(edge.to).name+' · '+source.locator+' · 待复核',url:source.url})
   }
   refs.push({type:'演示范围',label:course.limit})
   if(course.point)refs.push(...shotEvidence({kind:'point',id:course.point}))
   else if(course.channel)refs.push(...shotEvidence({kind:'route',id:course.channel}))
   else{
     refs.push(...modelReferences([course.from,course.to].map(k=>channels[k].organ).filter(Boolean)))
     addModelCredit(refs)
   }
   return refs
 }
 const motion=frameShot({kind,id})
 if(motion){
   const detail=motion.study?shotEvidence({kind:'detail',id:motion.study+'.'+motion.focus}):[]
   const source=motion.frame.source
   const evidence=[source,...detail.filter(r=>r.url!==source.url),{type:'演示范围',label:motion.note}]
   addModelCredit(evidence)
   return evidence
 }
 const pair=relationFor({kind,id})
 const detail=detailFor({kind,id,side})
 const topic=timeFor({kind,id})
 if(topic){
   const [label,url]=topicInfo(topic).source
   refs.push({type:'专题资料',label,url},...modelReferences(topic.ids))
 }else if(kind==='part')refs.push(...modelReferences(id==='lungs'?['lungs','airway']:[id]))
 else if(detail){
   const {part,label}=detail
   if(part.finger)refs.push({type:'指骨对照',...fingerSource})
   if(part.source)refs.push(part.source)
   if(zaPart(part))refs.push({...zaRef,label:label+' · '+part.items[0].source+' · '+zaRef.label},zaTerms)
   else if(part.id==='lungs')refs.push(...modelReferences(['lungs','airway']))
   else refs.push({type:'现代解剖',label:label+' · BodyParts3D 4.0 · '+(part.parent||part.items[0].fma)+' · '+part.items.length+' 个来源部件，配准待复核。',url:anatomyURL})
   if(detail.study==='cardiac'){
     if(!part.source)refs.push(heartSource)
     refs.push(valveSource)
   }
   if(['cage','pulmonary'].includes(detail.study))refs.push(breathingSource)
   if(!family&&!detail.solo&&!zaPart(part)&&zaStudy(detail.study))refs.push(zaRef,zaTerms)
 }else if(pair){
   const source=sources[pair.edge.source]
   refs.push({type:'传统关系',key:'graph/'+id,label:id+' · '+pair.ref.label+' · '+source.locator+' · 待复核',url:source.url},...modelReferences(pair.ref.ids))
 }else if(kind==='organ'||kind==='slice'){
   refs.push(...modelReferences(shotOrgans(id)))
 }else{
   const code=kind==='point'?nodes.get(id).action[1]:id
   const r=channels[code]
   if(kind!=='fork')refs.push({type:'编号依据',label:'GB/T 12346—2021 · '+r.name+' · '+(kind==='point'?nodes.get(id).name+' '+id:r.points[0].id+' 至 '+r.points.at(-1).id)+'。图中位置待复核。',url:sources.STD.url})
   if(kind!=='point'){
     const text=readings.find(rec=>rec.id===code&&rec.kind===(kind==='fork'?'fork':'surface'))
     if(text)refs.push({type:'古籍对读',key:'reading/'+text.key,short:'《灵枢·经脉》'+(kind==='fork'?'腕后段':text.heading)+' · 第 '+text.start+' 字',label:'《灵枢·经脉》 · '+edition.book+' · '+edition.chapter+' · '+text.heading+' 第 '+text.start+' 字起「'+text.line+'」。仅为摘句，待校勘。',url:readingLink(text)})
     if(kind==='fork'){
       refs.push(...wristProofs())
       refs.push(...modelReferences(['hands']))
     }
     if(kind==='route'&&r.organ){
       refs.push({type:'传统关联',label:'课程将经脉与同名脏腑并置。模型位置与传统脏腑概念分开理解。',url:sources.PAIR.url})
       refs.push(...modelReferences([r.organ]))
     }
   }
 }
 addModelCredit(refs)
 refs.push({type:'创作演示',label:'镜头、配色、配准和运动由观络编排，仅供科普观察。'})
 return refs
}
// The same anchors appear in the conversation, slide, link and export.
export function proofForEdges(ids){
 const list=[]
 if(ids.some(id=>['R04','R05'].includes(id)))list.push({kind:'fork',id:'LU'})
 for(const id of new Set(ids)){
   const course=channelFor({kind:'chain',id})
   if(course?.edges.every(e=>ids.includes(e.id)))list.push({kind:'chain',id})
   else if(channelFor({kind:'belongs',id}))list.push({kind:'belongs',id})
   else if(relationFor({kind:'relation',id}))list.push({kind:'relation',id})
 }
 return list
}
export function appendShotProof(parent,step){
 const details=document.createElement('details')
 details.className='shotProof'
 const summary=document.createElement('summary')
 const key=shotReviewKey(step)
 summary.textContent=activeLanguage()==='en'?'Sources · '+key+' · Pending review':activeLanguage()==='zh-Hant'?'展示依據 · '+key+' · 待複核':'展示依据 · '+key+' · 待复核'
 details.append(summary)
 for(const ref of shotEvidence(step))appendReference(details,ref)
 parent.append(details)
}
export const shotSeconds=s=>s.seconds??(s.kind==='route'?10:5)
export function appendReference(parent,ref,lang=activeLanguage()){
 const {type,label,url}=ref
 const line=document.createElement('p')
 line.textContent=type==='图谱关系'?proofTypeLabel(type,lang)+' · '+localizeProofLabel(ref,lang):type+' · '+label
 if(url&&/^https:\/\//.test(url)){
   const link=document.createElement('a')
   link.href=url;link.target='_blank';link.rel='noreferrer noopener'
   link.textContent=lang==='en'?' Source ↗':lang==='zh-Hant'?' 查閱資料 ↗':' 查阅资料 ↗'
   line.append(link)
 }
 parent.append(line)
}
export function renderShots(host,steps,active=-1,go,lang=activeLanguage()){
 host.replaceChildren()
 host.classList.add('shotSources')
 for(const [i,step] of steps.entries()){
   const item=document.createElement('details')
   const header=document.createElement('summary')
   const copy=displayShot(step,lang)
   const label=(cn,en,hant)=>lang==='en'?en:lang==='zh-Hant'?hant:cn
   header.textContent=(i+1)+' · '+copy.title+'　'+shotSeconds(step)+label(' 秒 · 待复核',' s · Pending review',' 秒 · 待複核')
   item.open=i===active
   item.append(header)
   const text=document.createElement('blockquote')
   text.textContent=copy.cues.map(([,line])=>line).join(' ')
   item.append(text)
   if(['en','zh-Hant'].includes(lang)){
     const original=document.createElement('p')
     original.className='originalScript'
     original.lang='zh-CN'
     original.textContent='原文 · '+cues(step).map(([,line])=>line).join(' ')
     item.append(original)
   }
   const key=document.createElement('small')
   key.textContent=label('复核编号 · ','Review ID · ','複核編號 · ')+shotReviewKey(step)
   item.append(key)
   for(const ref of shotEvidence(step))appendReference(item,ref,lang)
   if(go){
     const jump=document.createElement('button')
     jump.textContent=label('从这一镜继续','Resume here','從這一鏡繼續')
     jump.onclick=()=>go(i)
     item.append(jump)
   }
   host.append(item)
 }
}
