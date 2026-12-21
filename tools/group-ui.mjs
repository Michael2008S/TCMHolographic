import {choices,blankWork,mark,prepare,apply,progress,exportChecks} from './group-work.mjs'
const $=id=>document.getElementById(id)
const {catalog,reviewKeys}=JSON.parse($('data').textContent)
const keys=new Set(reviewKeys),work=blankWork()
const kinds={verse:'原典对读',field:'双结构',motion:'阶段试读',bridge:'跨结构试读'}
let active=catalog.groups[0],shown=[],turn=0,pending
const message=s=>$('notice').textContent=s
const add=(host,tag,s)=>{
 const el=document.createElement(tag)
 el.textContent=s
 host.append(el)
 return el
}
const link=(host,url,text)=>{
 const a=add(host,'a',text)
 a.href=url;a.target='_blank';a.rel='noreferrer noopener'
}
const source=v=>v.version+' / '+v.build
$('revision').textContent=source(catalog)
function observation(){
 const host=$('figures')
 host.replaceChildren()
 if(!work.observed)return add(host,'p','尚未读入本构建的匿名试用表。试用表未标记具体课组，仅在此显示总体统计。')
 const {tasks,devices,needsCheck}=work.observed
 const labels={find:'找到对读',drawing:'区分画法',peer:'同伴查回',bookmark:'保存书签',next:'次日续读',week:'第七天恢复'}
 add(host,'p','独立完成 / 实际观察。整表汇总，不分摊到单组。续读和恢复只计已保存且实际回访的观察。')
 add(host,'p',Object.entries(tasks).map(([k,[n,base]])=>labels[k]+' '+(base?n+' / '+base:'未观察')).join('　'))
 if(needsCheck)add(host,'p','回访或保存资料不齐 '+needsCheck+' 份，未计入对应项目。')
 for(const [os,code,sheet] of devices)add(host,'p',(os==='ios'?'iPhone':'Android')+'　同组接收 '+code+'　离线读本 '+sheet)
}
function evidence(host,f){
 const details=add(host,'details','')
 details.dataset.rows=f.key
 add(details,'summary','展开'+f.label+' · '+f.rows.length+' 条')
 const table=add(details,'dl','')
 for(const [k,v,url] of f.rows){
   add(table,'dt',k)
   const value=add(table,'dd',v)
   if(url)link(value,url,'　核对来源 ↗')
 }
 if(f.files)for(const [file,hash] of f.files){
   add(table,'dt',file)
   add(add(table,'dd',''),'code','SHA-256 '+hash)
 }
 add(details,'small','本项摘要 '+f.stamp)
}
function details(g,status){
 const restore=new Set([...$('facets').querySelectorAll('details[open]')].map(el=>el.dataset.rows))
 const changed=$('selection').dataset.group!==g.id
 $('selection').dataset.group=g.id
 if(changed){
   restore.clear()
   $('task').open=false
   $('refs').parentElement.open=false
 }
 $('where').textContent=kinds[g.kind]+' · '+g.id+'　功能起于 '+g.from
 $('name').textContent=g.title
 $('groupMeta').textContent=g.entry
 $('views').replaceChildren()
 link($('views'),'atlas.html'+g.hash,'打开配套图谱 ↗')
 link($('views'),'review.html#group/'+g.id,'查阅专业索引 ↗')
 $('taskName').textContent='功能验收 · '+status.test+'　查看步骤和预期'
 const info=$('instruction')
 info.replaceChildren()
 add(info,'p',g.task[2])
 add(info,'p','核对　'+g.task[3])
 add(info,'small','请在功能表中填写 '+g.id+'，再从本页读入。')
 const issues=$('issues')
 issues.replaceChildren()
 if(status.test==='不符合')add(issues,'p','功能未通过，请对照本组验收步骤复现。').className='warning'
 if(status.test==='条件不足')add(issues,'p','本次条件不足，仍需实测。')
 if(status.notes.length){
   const block=add(issues,'details','')
   add(block,'summary','专业意见 · '+status.notes.length+' 条　仅本页显示原文')
   for(const {key,stage} of status.notes){
     const n=work.notes.get(key)
     add(block,'strong',stage+' · '+key)
     add(block,'p',[n.basis,n.comment].filter(Boolean).join('\n')||'无补充文字').className='private'
   }
 }
 const host=$('facets')
 host.replaceChildren()
 for(const f of g.facets){
   const row=add(host,'section',''),head=add(row,'div','')
   head.className='row'
   add(head,'h3',f.label)
   if(f.absent){add(row,'small',f.absent);continue}
   const key=g.id+'/'+f.key
   const record=work.records.get(key),old=work.stale.get(key)
   const select=add(head,'select','')
   select.setAttribute('aria-label',f.label+'核对结果')
   select.dataset.check=f.key
   for(const [v,label] of choices)select.add(new Option(label,v))
   select.value=record?.choice||''
   row.dataset.flag=record&&record.choice!=='checked'?'return':''
   if(record)add(row,'small','记录来自 '+source(record))
   if(old)add(row,'p','材料已变。'+source(old)+' 的「'+choices.get(old.choice)+'」未沿用。').className='warning'
   select.onchange=()=>{
     clear()
     mark(catalog,work,g,f,select.value)
     render()
     message('已在本页更新。离开前请保存核对记录。')
     if(active===g)host.querySelector('[data-check="'+f.key+'"]').focus({preventScroll:true})
   }
   evidence(row,f)
   if(restore.has(f.key))row.querySelector('details').open=true
 }
 $('formal').textContent='正式复核待核 '+g.pending.length+' / '+g.keys.length+'　核对关联编号'
 $('refs').replaceChildren()
 for(const key of g.keys)link($('refs'),'review.html#'+key,(g.pending.includes(key)?'待核 ':'已登记 ')+key+' ↗')
}
function display(g,jump=false){
 active=g
 render()
 if(jump){$('name').focus({preventScroll:true});$('name').scrollIntoView({block:'nearest'})}
}
function render(){
 const info=progress(catalog,work)
 const totals=$('totals')
 totals.replaceChildren()
 for(const [title,count] of [
   ['内容组',info.groups.length],['未测或条件不足',info.groups.filter(s=>s.unmeasured).length],
   ['待核材料',info.groups.reduce((n,s)=>n+s.unchecked,0)],
   ['退回或不符合',info.groups.filter(s=>s.needsChanges).length+' 组'],
   ['旧项有变',info.groups.reduce((n,s)=>n+s.stale,0)]
 ]){
   const box=add(totals,'span',title)
   add(box,'b',String(count))
 }
 add(totals,'small','环境 · '+info.context)
 const stats=new Map(info.groups.map(s=>[s.id,s]))
 const filter=$('filter').value
 shown=catalog.groups.filter(g=>filter==='all'||(filter==='formal'?g.pending.length:stats.get(g.id)[filter]))
 if(!shown.includes(active))active=shown[0]
 const list=$('list'),choose=$('choose')
 const scroll=list.scrollTop
 list.replaceChildren();choose.replaceChildren()
 for(const g of shown){
   const s=stats.get(g.id),btn=add(list,'button','')
   const n=catalog.groups.indexOf(g)+1
   btn.dataset.group=g.id
   btn.setAttribute('aria-current',String(g===active))
   add(btn,'span',String(n).padStart(2,'0'))
   btn.append(g.title)
   const label=s.test+' · 未核 '+s.unchecked+(s.needsChanges?' · 需处理':'')+(s.stale?' · 有变':'')
   add(btn,'small',label)
   btn.onclick=()=>display(g,true)
   choose.add(new Option(n+'　'+g.title+' · '+label,g.id,false,g===active))
 }
 list.scrollTop=scroll
 choose.disabled=!active
 $('selection').hidden=!active
 $('empty').hidden=!!active
 observation()
 if(active){
   $('prev').disabled=active===shown[0]
   $('next').disabled=active===shown.at(-1)
   details(active,stats.get(active.id))
 }
}
$('filter').onchange=()=>{$('list').scrollTop=0;render()}
$('choose').onchange=e=>display(shown.find(g=>g.id===e.target.value))
$('prev').onclick=()=>display(shown[shown.indexOf(active)-1],true)
$('next').onclick=()=>display(shown[shown.indexOf(active)+1],true)
function clear(){
 turn++
 pending=null
 $('preview').hidden=true
 $('override').checked=false
}
$('cancel').onclick=()=>{clear();message('已取消，当前记录未改动。')}
$('confirm').onclick=()=>{
 if(!pending)return
 apply(work,pending,$('override').checked)
 if(pending.type==='observed')$('observed').open=true
 clear()
 render()
 message('已读入。核对记录、专业意见、试用表与功能表请分别留存。')
}
$('read').onclick=()=>$('file').click()
$('file').onchange=async event=>{
 const file=event.target.files[0]
 event.target.value=''
 if(!file)return
 clear()
 const request=turn
 message('正在核对文件…')
 try{
   if(file.size>8388608)throw Error('文件过大。')
   const next=await prepare(await file.text(),catalog,work,keys)
   if(turn!==request)return
   pending=next
   $('description').textContent=next.description
   $('replace').hidden=!next.conflicts?.length
   $('changes').replaceChildren()
   if(next.type==='checks')for(const r of [...next.conflicts,...next.stale.values()]){
     const [id,f]=r.key.split('/'),g=catalog.groups.find(g=>g.id===id)
     const before=next.stale.has(r.key)?'有变，不沿用':'冲突，当前为'+choices.get(work.records.get(r.key).choice)
     add($('changes'),'li',g.title+' · '+g.facets.find(v=>v.key===f).label+' · '+before+' · 文件中为'+choices.get(r.choice))
   }
   $('changes').hidden=!$('changes').children.length
   $('preview').hidden=false
   message('请核对后确认。')
 }catch(e){if(turn===request)message('无法读入。'+e.message+' 当前记录未改动。')}
}
function download(label,data){
 const a=document.createElement('a')
 a.download='观络-'+label+'-'+catalog.build+'.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('save').onclick=()=>{
 download('分组核对',exportChecks(catalog,work))
 message('已请求保存当前核对项。专业意见、试用和验收原表请单独保存。')
}
$('report').onclick=()=>{
 download('分组汇总',progress(catalog,work))
 message('已请求导出汇总。未包含专业意见原文、个人观察或签核凭据。')
}
render()
