import {readingsFile,previewReadings} from './field-measures.mjs'
import {fieldPhase,journeyText} from './field-journey.mjs'
import {tasks,conflict,phoneTasks,sheet,checked,countPeople,reviewNeeds} from './field-study.mjs'
import {checks,reviewRows,assessment,reviewFile,openStudy} from './field-review.mjs'
const $=id=>document.getElementById(id)
const version=$('version').textContent,build=$('build').textContent
let data=sheet(version,build),pending=null,revision=0,rows=[]
const report=msg=>$('notice').textContent=msg
let measuring,device
function clearMeasure(){
 measuring=null
 $('measurePreview').textContent=''
 $('measureApply').hidden=$('measureCancel').hidden=true
}
function changed(){
 clearMeasure()
 revision++
 pending=null;$('confirm').hidden=true
 report('仅保留在本页，请在离开前导出。')
}
function updateAdvice(needs){
 const {advice,decisions}=assessment(needs,rows)
 $('deviceAdvice').textContent=advice
 $('priorities').querySelectorAll('.decision').forEach((box,i)=>{
   const [action,message]=decisions[i]
   box.dataset.action=action
   box.textContent=message
 })
}
function summary(change){
 const s=countPeople(data)
 const alert=conflict(data)
 $('fieldAlert').textContent=alert
 $('journey').replaceChildren(...(alert?[]:journeyText(data,tasks)).map(text=>{
   const p=document.createElement('p');p.textContent=text;return p
 }))
 const needs=reviewNeeds(data)
 const {items,unknown}=needs
 rows=reviewRows(needs,rows,change)
 $('downloadReview').hidden=$('reviewHint').hidden=!rows.length
 const gaps=$('deviceGaps')
 gaps.hidden=!unknown.length
 gaps.querySelector('summary').textContent='设备清单 · '+unknown.length+' 项待测或需修正'
 gaps.querySelector('ul').replaceChildren(...unknown.map(text=>{
   const li=document.createElement('li');li.textContent=text;return li
 }))
 const list=$('priorities')
 list.replaceChildren()
 if(!items.length)list.textContent='尚未记录具体场景。'
 for(const item of items){
   const row=document.createElement('li')
   row.textContent=(item.count>1?'重复反馈':'单次反馈')+' · '+item.count+' 人 · '+({motion:'定格讲解',model:'模型位置',course:'关系对读'})[item.kind]
   const link=(text,href,parent=row)=>{
     const a=document.createElement('a')
     a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text+' ↗'
     parent.append(a)
   }
   link('复现 '+item.name,'atlas.html'+item.hash)
   if(item.count>1){
     const compare=document.createElement('div')
     compare.className='compare'
     compare.textContent=item.kind==='course'?'依次核对目录中间项 · '+item.middle+'。反读时按相反次序核对，原箭头仍指向所属经脉。':item.kind==='motion'?'对照同一部件的已有定格':'核对部件与周围结构'
     for(const view of item.comparisons)link(view.label,'atlas.html'+view.hash,compare)
     row.append(compare)
     if(document.body.hasAttribute('data-review-kit')){
       for(const [name,key] of item.reviews)link('复核 · '+name,'../review/review.html#'+key)
       if(item.reviews.some(([,key])=>key==='parts/lobe-fit'))link('查看肺叶空间对照','../review/lobe-fit.html')
     }
   }
   const refs=document.createElement('details')
   const title=document.createElement('summary')
   title.textContent='外部来源 · '+item.sources.length+' 项，需联网'
   refs.append(title);row.append(refs)
   for(const ref of item.sources)link(ref.label,ref.url,refs)
   if(item.count>1){
     const record=rows.find(r=>r.key===item.key)
     const decision=document.createElement('p')
     decision.className='decision'
     decision.setAttribute('role','status')
     row.append(renderRow('逐项复查',record,checks,()=>updateAdvice(needs)),decision)
   }
   list.append(row)
 }
 updateAdvice(needs)
 const count=(n,total)=>total?n+' / '+total:'未观察'
 $('result').textContent=alert?'':('首日完整观察 '+s.observed+' / 5，四项独立完成 '+s.independent+' 人。次日主动回访 '+count(s.voluntary,s.nextKnown)+'，独立找到续看 '+count(s.resume,s.resumeKnown)+'。')
 $('verdict').textContent=alert?'请先核对互相矛盾的记录。':s.observed<5?'首日未收齐，暂不判断。':s.independent>=4?'达到这轮试用的建议目标。':'低于建议目标，先排查首次卡点。'
}
function renderRow(title,row,list,update){
 const div=document.createElement('fieldset')
 const legend=document.createElement('legend')
 legend.textContent=title
 div.append(legend)
 const fields=list===tasks?['first','next','week','feedback'].flatMap(day=>tasks.filter(([k])=>fieldPhase(k)===day)):list
 for(const [key,label,values,max,min=1] of fields){
   const wrap=document.createElement('label')
   wrap.textContent=label
   const field=document.createElement(values?'select':'input')
   field.dataset[update?'check':'field']=key
   if(key==='course'){
     const filter=document.createElement('input')
     filter.type='search';filter.maxLength=48;filter.autocomplete='off'
     filter.placeholder='先筛选名称或编号，如 LU7 LU10'
     filter.setAttribute('aria-label',title+' 筛选对读候选')
     const box=document.createElement('div')
     box.className='courseFilter'
     const fill=()=>{
       const words=filter.value.normalize('NFKC').toUpperCase().trim().split(/[\s、，,与和]+/).filter(Boolean)
       field.replaceChildren()
       values.forEach((v,i)=>{
         if(!i||row[key]===i||words.every(w=>/^[A-Z]{2}\d+\+?$/.test(w)?v.split(' ').includes(w):v.includes(w)))field.add(new Option(v,i))
       })
       field.value=row[key]
     }
     filter.oninput=fill
     fill()
     box.append(filter,wrap);div.append(box)
   }else if(values)values.forEach((v,i)=>field.add(new Option(v,i)))
   else{field.type='number';field.min=String(min);field.max=String(max);field.step='1';field.placeholder='未测'}
   field.value=row[key]??''
   field.oninput=()=>{
     changed()
     const previous=row[key]
     row[key]=field.value===''?null:+field.value
     if(update)return update()
     const device=Object.keys(data.phones).find(k=>data.phones[k]===row)
     const affected=[previous,row[key]].map(n=>key+':'+n)
     summary(previous===row[key]?{}:{device,affected})
   }
   wrap.append(field);if(key!=='course')div.append(wrap)
   if(list===tasks)div.lastElementChild.dataset.phase=fieldPhase(key)
 }
 return div
}
function filterPhase(){
 const phase=$('phase').value
 for(const el of $('people').querySelectorAll('[data-phase]')){
   el.hidden=phase!=='all'&&el.dataset.phase!==phase
 }
}
$('phase').onchange=filterPhase
for(const button of document.querySelectorAll('[data-jump]'))button.onclick=()=>{
 const section=$(button.dataset.jump)
 section.scrollIntoView({block:'start'})
 section.focus({preventScroll:true})
}
function paint(change){
 $('people').replaceChildren(...data.people.map((row,i)=>renderRow('试用 '+(i+1),row,tasks)))
 $('phones').replaceChildren(...['ios','android'].map(k=>renderRow(k==='ios'?'iPhone · Safari':'安卓 · Chrome',data.phones[k],phoneTasks)))
 filterPhase()
 summary(change)
}
async function download(withReviews){
 const invalid=document.querySelector(':invalid')
 if(invalid){$('phase').value='all';filterPhase();return invalid.reportValidity()}
 if(conflict(data))return report(conflict(data))
 const turn=revision
 try{
   const record=withReviews?await reviewFile(data,rows,version,build):checked(data,version,build)
   if(turn!==revision)return
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
   a.download='观络-'+(withReviews?'匿名复查':'匿名验收')+'-'+build+'.json'
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   report(withReviews?'已请求导出匿名试用、实机和复查记录。':'已请求导出匿名记录，不含复查选项。')
 }catch{
   if(turn===revision)report('无法导出。请检查选项和数值，并使用本机离线文件或 HTTPS 页面。')
 }
}
$('download').onclick=()=>download(false)
$('downloadReview').onclick=()=>download(true)
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 clearMeasure()
 const turn=++revision
 const file=e.target.files[0]
 e.target.value=''
 pending=null;$('confirm').hidden=true
 if(!file)return
 if(file.size>32768)return report('文件过大，当前记录未改变。')
 try{
   const next=await openStudy(JSON.parse(await file.text()),version,build)
   if(revision!==turn)return
   pending=next
   report('将整体替换本页，含 '+countPeople(next.study).observed+' 份完整首日观察。'+
     (next.rows.length?'同时恢复 '+next.rows.length+' 项复查选项。':'文件不含复查选项，确认后清空本页复查选项。'))
   $('confirm').hidden=false
 }catch{if(revision===turn)report('请核对版本、构建、选项与文件完整性，当前记录未改变。')}
}
$('confirm').onclick=()=>{
 if(!pending)return
 revision++
 data=pending.study;rows=pending.rows;pending=null;$('confirm').hidden=true;paint();report('已读入，未写入浏览器存储。')
}
for(const b of document.querySelectorAll('[data-device]'))b.onclick=()=>{
 revision++;clearMeasure()
 pending=null;$('confirm').hidden=true
 device=b.dataset.device
 $('measureFile').click()
}
$('measureCancel').onclick=()=>{revision++;clearMeasure()}
$('measureFile').onchange=async e=>{
 const file=e.target.files[0],target=device,turn=++revision
 e.target.value=''
 clearMeasure()
 if(!file||!Object.hasOwn(data.phones,target))return
 try{
   if(file.size>2048)throw Error()
   const values=readingsFile(JSON.parse(await file.text()),version,build)
   if(turn!==revision)return
   measuring={values,target}
   $('measurePreview').textContent=previewReadings(values,target)
   $('measureApply').hidden=$('measureCancel').hidden=false
 }catch{if(turn===revision)$('measurePreview').textContent='请核对版本和测量文件。没有改动本页。'}
}
$('measureApply').onclick=()=>{
 if(!measuring)return
 const {values,target}=measuring
 Object.assign(data.phones[target],values)
 changed()
 paint({device:target})
 $('measurePreview').textContent='已更新测量值，实机操作结果仍需本人核对和填写。'
}
$('print').onclick=()=>window.print()
paint()
