import {studySide} from './detailAtlas.js'
import {qiSource} from './qiDirections.js'
import {valveSource,heartSource} from './valveCycle.js'
import {breathingSource} from './studyMotion.js'
import {zaStudy,zaRef,zaTerms} from './zaParts.js'
import {envelope,parseNotes} from '../tools/review-notes.mjs'
import {appendReference} from './shotEvidence.js'
import {catalog} from './structures.js'
import {terms,calendarSource,positionSource} from './solarTerms.js'
import {stages} from './lifeStages.js'
import {hours,hourReading,moment} from './hours.js'
import {circadian} from './circadian.js'
import {readings,readingLink} from './readings.js'
import {channels} from './routes.js'
import {easySteps} from './easyView.js'

export const review=typeof __PUBLIC_REVIEW__==='undefined'?null:__PUBLIC_REVIEW__
export {shotReviewKey} from './shotEvidence.js'
export function sceneBasis({action,key,route,point,selected=[],topic,minute,reading,study,formula,path,herb,edges=[],caseId,ink,simple,symbol}){
 const entries=[],sources=[]
 const add=(id,name)=>{if(!entries.some(r=>r.id===id))entries.push({id,name})}
 const ref=(type,label,url)=>sources.push({type,label,url})
 const classic=r=>{
   if(!r)return
   add('reading/'+r.key,'古籍摘句')
   ref('原典对读','《灵枢·经脉》'+r.heading+'「'+r.line+'」 · 整理本待校勘',readingLink(r))
 }
 if(simple!=null)add('simple/'+simple,'极简导览 · '+easySteps[simple].title)
 if(topic){
   const {kind,index}=topic
   if(kind==='term'){
     add('term/'+terms[index].longitude,'节令 · '+terms[index].name)
     ref('历法资料','香港天文台 · 二十四节气',calendarSource)
     ref('近似推算','美国海军天文台 · 太阳位置',positionSource)
   }
   if(kind==='season')add('season/'+index,'四季观察')
   if(kind==='life'){
     const s=stages[index]
     add('life/'+index,s.stage+' · '+s.topic)
     ref('专题科普',...s.source)
     ref('展示范围','使用通用成人模型作位置参照，未模拟各年龄段的实际形态。')
   }else ref('创意编排','时令景物和身体部位是观察搭配，不说明它们存在生理联系。')
 }
 if(minute!=null){
   const {index}=moment(minute),h=hours[index],card=circadian[index]
   add('hour/'+h.id,h.label+' · 传统配属')
   add('clock/'+h.id,'现代节律对照')
   classic(hourReading(h.id))
   ref('传统配属','时辰与经脉 · 北京中医药大学','https://www.bucm.edu.cn/kxyj/9e6db65cac31466f9fbe1b5a19a9597a.htm')
   ref('现代资料',card.source.name,card.source.url)
 }
 if(reading)classic(readings.find(r=>r.key===reading.key))
 if(symbol&&symbol!=='off')add('symbol/'+symbol,'传统意象')
 if(symbol==='qi')sources.push(qiSource)
 if(symbol==='qi'||['cage','pulmonary'].includes(study?.id))add('motion/qi-compare','气机与呼吸对照')
 if(action==='anatomy'){
   if(study?.id==='cardiac'){
     add('motion/valves','心脏瓣膜开合')
     sources.push(valveSource,heartSource)
   }
   if(['cage','pulmonary'].includes(study?.id)){
     add('motion/study-breath','精细观察 · 呼吸联动')
     sources.push(breathingSource)
   }
   if(study?.id==='pulmonary')add('parts/lobe-fit','肺叶与分支配准')
   if(study&&(zaStudy(study.id)||study.id==='pulmonary'))sources.push(zaRef,zaTerms)
   if(study)add('parts/study-'+study.id+(studySide(study.id,study.side)?'-'+study.side:''),'局部配准')
   for(const id of selected)add('organ/'+id,catalog.find(c=>c[0]===id)?.[1]||id)
   ref('现代解剖','解剖部件来自独立模型，缩放、分层与切缘属于展示设计。请在下方核对模型来源。')
 }else if(action==='route'){
   const r=channels[route]
   if(point!=null)add('shot/point/'+r.points[point].id,r.points[point].name+' · 编号与讲解')
   add('route/'+route,r.name+' · 传统路线')
   if(!reading&&minute==null)classic(readings.find(r=>r.id===route&&r.kind==='surface'))
   ref('创意演示','路线依据传统记载与目录整理。光点提示阅读顺序，模型标记不能用于实际定位。')
 }else if(action==='formula'){
   for(const id of [formula.id,formula.compare].filter(Boolean))add('formula/'+id,'方剂资料 · '+id)
   ref('方解归纳','分组依照所列方解，用于观察配伍，不能用于选择个人处方。')
 }else if(action==='pathways'){
   add('pathway/'+path.id,'病机推演')
   ref('教学推演','几条路径来自不同语境，图中的先后顺序不构成个人诊断。')
 }else if(action==='simulation'){
   add('case/'+caseId,'病机示例')
 }else if(action==='tropism'||action==='graph'){
   for(const e of edges)add('graph/'+e.id,'关系 · '+e.id)
   ref('图谱关系',herb?'高亮表示传统分类。':'请对照资料中的关系方向与适用语境。')
 }else if(action==='all'||action==='relations'){
   for(const r of Object.values(channels))add('route/'+r.id,r.name)
   ref('图谱导读','图中的经络、传统脏腑关系与模型结构应分开阅读。')
 }
 if(key==='branch'||reading?.key==='LU-fork'){
   add('shot/fork/LU','腕后双线')
   if(!reading)classic(readings.find(r=>r.key==='LU-fork'))
 }
 if(key)add('card/'+key,'课程说明')
 if(ink)add('art/ink','东方水墨视觉')
 return {entries,sources}
}
export function feedback(index,key,comment,updated=Date.now()){
 if(!index||!Object.hasOwn(index.status,key)||!comment.trim())throw Error('请写下具体问题。')
 const note={key,stage:'discuss',basis:'观络 · 图谱读者意见，待独立核对',comment:comment.trim(),updated}
 const raw=JSON.stringify(envelope(index.digest,new Map([[key,note]])),null,2)
 parseNotes(raw,index.digest,new Set([key]))
 return raw
}
function add(parent,tag,text){
 const element=document.createElement(tag)
 if(text)element.textContent=text
 parent.append(element)
 return element
}
export function addReview(host,{entries,sources=[]},index=review){
 const panel=document.createElement('section')
 panel.className='whyPanel'
 add(panel,'h3','为什么这样展示')
 for(const ref of sources)appendReference(panel,ref)
 const available=entries.filter(e=>index&&Object.hasOwn(index.status,e.id))
 if(!available.length)add(panel,'p','当前画面没有可确认的签核记录，按待复核展示。')
 else{
   const count=available.filter(e=>index.status[e.id]===1).length
   add(panel,'p',count===available.length?'所列条目已核对。':'待专业复核 · 所列 '+available.length+' 项中已核对 '+count+' 项。资料可查不代表结论已经通过审核。')
   const details=add(panel,'details')
   add(details,'summary','查看复核编号与反馈')
   add(details,'small','内置资料 · '+index.digest.slice(0,12)+'　全库待核对 '+index.pending+' / '+index.total)
   const list=add(details,'ul')
   for(const {id,name} of available)add(list,'li',name+' · '+id+' · '+(index.status[id]?'已核对':'待复核'))
   const form=add(details,'form')
   const select=add(form,'select')
   select.setAttribute('aria-label','反馈条目')
   for(const {id,name} of available)select.add(new Option(name+' · '+id,id))
   const input=add(form,'textarea')
   input.setAttribute('aria-label','纠错意见')
   input.placeholder='只写内容或画面问题，请勿填写个人健康或联系方式。'
   input.required=true;input.maxLength=1200;input.rows=3
   add(form,'button','导出本机意见').type='submit'
   const result=add(form,'small','文件仅下载到本机，可导入同一版本的复核台。不会自动发送或改变签核。')
   result.setAttribute('role','status')
   form.onsubmit=e=>{
     e.preventDefault()
     try{
       const raw=feedback(index,select.value,input.value)
       const link=document.createElement('a')
       link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
       link.download='观络-复核意见-'+index.digest.slice(0,10)+'.json'
       link.click()
       setTimeout(()=>URL.revokeObjectURL(link.href),30000)
       result.textContent='已生成本机文件，仅包含条目编号、意见、时间与版本摘要。'
     }catch(err){result.textContent=err.message}
   }
 }
 host.prepend(panel)
}
