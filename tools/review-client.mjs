import {compareUI} from './review-diff-ui.mjs'
import {domains,domainText,openRefs,evidenceGap,progressMatches,nextEntry,noteSubset} from './review-work.mjs'
import {stages,workspace,envelope,csvCell,parseNotes,compareNotes,mergeNotes} from './review-notes.mjs'
const $=id=>document.getElementById(id),data=JSON.parse($('data').textContent)
const labels={group:'分组核对',observation:'今日观察',rings:'身体年轮',check:'观察小测',addon:'扩展示例',flight:'沉浸漫游',glossary:'辞典',organ:'人体导读',simple:'极简科普',shot:'逐镜讲稿',formula:'组方配伍',pathway:'多路径推演',public:'大众功能',signoff:'签核',graph:'图谱',lung:'肺经原始资料',card:'课程卡片',route:'经脉',slide:'课程段落',question:'题目',theme:'分镜专题',reading:'原典对读',hour:'十二时辰',clock:'时辰分栏',term:'二十四节气',season:'四季',life:'人生阶段',art:'画风',land:'内经图',passage:'内部漫游',parts:'拆解部件',case:'沙盘条件',symbol:'传统意象',motion:'动态示意',language:'讲稿模板',story:'首页探索'}
const all=new Map(data.rows.map(r=>[r.key,r]))
const ordered=data.rows.slice().sort((a,b)=>b.uses.length-a.uses.length)
const order=new Map(ordered.map((r,i)=>[r.key,i]))
const statusLabel=r=>r.ready?'检查通过':'待核对'
function text(el,tag,value){
 const item=document.createElement(tag);item.textContent=value;el.append(item);return item
}
for(const [k,v] of [['原有待核对',data.baseline],['本轮补列待核对',data.additional],['已核图谱关系',data.approved+' / '+data.edges],['待核对项合计',data.missing.length]]){
 const el=text($('stats'),'div',k);text(el,'b',v)
}
$('digest').textContent=(data.build?'三维复核包 · 构建 '+data.build+'　':'')+'内容 SHA-256　'+data.digest
$('area').add(new Option('全部类别',''))
for(const [id,name] of Object.entries(labels))$('area').add(new Option(name,id))
const log=workspace(()=>window.localStorage,data.digest,all)
for(const [key,label] of stages)$('noteFilter').add(new Option(label,key))
for(const [id,domain] of Object.entries(domains))$('roleFilter').add(new Option(id==='rights'?'授权与分发':domain,id))
const progress=r=>progressMatches(r,log.notes,$('noteFilter').value,all)
function queueState(){
 const subset=noteSubset(visible,log.notes)
 const gaps=[...subset.values()].filter(evidenceGap).length
 $('workNotes').disabled=!subset.size
 $('workNotes').textContent='导出所选意见 JSON · '+subset.size
 $('queueCounts').textContent='未记录 '+(visible.length-subset.size)+' · 待补 '+gaps+' · 已填全 '+(subset.size-gaps)
 $('queueNext').disabled=!nextEntry(visible,selected,order)
 if($('noteNext'))$('noteNext').disabled=$('queueNext').disabled
}
function counts(){
 $('noteCount').textContent='本机意见　'+log.notes.size+' / '+all.size+' 条'
 $('storageState').classList.toggle('problem',!!log.error)
 $('storageState').textContent=log.error||'输入后自动存到本浏览器，仅适用当前内容版本。请定期导出备份。'
 $('downloadNotes').disabled=!log.notes.size
}
function badge(el,n){
 el.textContent=stages.get(n?.stage)||''
 el.dataset.stage=n?.stage||''
}
function editor(view,row){
 view.append($('annotate').content.cloneNode(true))
 const state=$('noteState'),stage=$('noteStage'),basis=$('noteBasis'),comment=$('noteText')
 for(const [key,label] of stages)stage.add(new Option(label,key))
 $('noteNext').disabled=$('queueNext').disabled
 $('noteNext').onclick=()=>$('queueNext').click()
 const n=log.notes.get(row.key)
 stage.value=n?.stage||'draft'
 basis.value=n?.basis||''
 comment.value=n?.comment||''
 function update(){
   const current=log.notes.get(row.key)
   $('dropNote').disabled=!current
   const gap=evidenceGap(current)
   $('noteHint').textContent=(gap||'依据与意见已填全')+'。本机进度不代表签核。'
   $('noteHint').classList.toggle('problem',!!current&&!!gap)
   state.classList.toggle('problem',!!log.error)
   state.textContent=log.error||(current?'已存本机 · '+new Date(current.updated).toLocaleString('zh-CN'):'尚未记录 · 个人意见不改变签核状态')
   view.querySelector('.notePrint').textContent=current?['个人意见 · '+stages.get(current.stage),current.basis,current.comment].join('\n'):''
 }
 function commit(){
   endUndo()
   const before=progress(row)
   log.edit(row.key,stage.value,basis.value,comment.value)
   update();counts()
   if(before!==progress(row))render(true)
   else{
     queueState()
     const mark=Array.from($('items').children).find(b=>b.dataset.key===row.key)?.querySelector('em')
     if(mark)badge(mark,log.notes.get(row.key))
   }
 }
 stage.onchange=basis.oninput=comment.oninput=commit
 $('dropNote').onclick=()=>{
   if(!confirm('移除本条个人意见？其他记录和项目审核状态保持不变。'))return
   stage.value='draft';basis.value=comment.value=''
   commit()
 }
 update()
}
counts()
let visible=[],selected
const comparison=compareUI(data.rows,text,render)
function display(r){
 const view=$('view')
 selected=r
 queueState()
 for(const b of $('items').children)b.setAttribute('aria-pressed',String(r?.key===b.dataset.key))
 view.replaceChildren()
 if(!r)return text(view,'p','没有匹配的条目。请调整筛选条件。')
 text(view,'code',r.key+'　 /　'+labels[r.area]+'　 /　'+statusLabel(r))
 text(view,'h2',r.name)
 const refs=openRefs(r,all)
 const hint=r.refs.length?'　·　所用关系待核对 '+refs.length+' / '+r.refs.length:''
 text(view,'p','专业分工 · '+domainText(r)+hint).className='routing'
 text(view,'p',r.description)
 comparison.show(view,r)
 if(r.targets?.length){
   const block=text(view,'section','')
   block.className='scenes'
   text(block,'h3','在同版图谱中核对 · 新窗口')
   const many=r.targets.length>5
   let container=block
   for(const [i,t] of r.targets.entries()){
     if(i===1&&many){
       const more=text(block,'details','')
       text(more,'summary','展开其余画面 · '+(r.targets.length-1)+' 处')
       container=text(more,'div','')
     }
     const a=text(container,'a',t.label+' ↗')
     a.dataset.token=t.token
     a.href='./atlas.html#inspect/'+data.digest+'/'+encodeURI(t.token)
     a.target='_blank';a.rel='noreferrer noopener'
   }
 }
 if(r.details.length){
   const fields=text(view,'dl','')
   for(const [name,value] of r.details){text(fields,'dt',name);text(fields,'dd',value)}
 }
 if(r.sources.length){
   text(view,'h3','核对出处')
   for(const s of r.sources){
     const a=text(view,'a',s.locator+' ↗')
     a.href=s.url;a.rel='noreferrer noopener';a.target='_blank'
   }
 }
 editor(view,r)
 for(const [title,keys] of [['所用图谱关系',r.refs.map(id=>'graph/'+id)],['引用位置',r.uses]]){
   if(!keys.length)continue
   text(view,'h3',title+' · '+keys.length)
   for(const id of keys){
     const item=all.get(id)
     if(!item)continue
     const btn=text(view,'button',id+'　'+item.name)
     btn.dataset.go=id
     btn.onclick=()=>{display(item);view.focus({preventScroll:true});view.scrollIntoView({block:'nearest'})}
   }
 }
 if(r.scope)text(view,'aside','专项核对　'+r.scope+'。请按当前版本留存复核凭据。')
 const btn=text(view,'button','打印此条')
 btn.onclick=()=>window.print()
}
function render(retain=false){
 const query=$('q').value.trim().toLowerCase(),filter=$('filter').value,area=$('area').value
 const role=$('roleFilter').value
 visible=ordered.filter(r=>comparison.match(r)&&(!role||r.roles.includes(role))&&progress(r)&&(!area||r.area===area)&&(filter==='all'||filter==='open'&&!r.ready||filter==='old'&&!r.extended||filter==='new'&&r.extended)&&
   (!query||[r.key,r.name,r.description,...r.details.flat(),...r.refs,...r.sources.map(s=>s.locator)].join(' ').toLowerCase().includes(query)))
 $('match').textContent='共 '+visible.length+' 项，按直接引用次数排序'
 $('items').replaceChildren();$('items').scrollTop=0
 for(const r of visible){
   const b=text($('items'),'button','')
   b.dataset.key=r.key
   text(b,'small',labels[r.area]+' · '+r.key+(r.uses.length?' · 引用 '+r.uses.length+' 次':''))
   text(b,'span',r.name)
   badge(text(b,'em',''),log.notes.get(r.key))
   b.onclick=()=>{display(r);if(matchMedia('(max-width:760px)').matches)$('view').scrollIntoView({block:'nearest'})}
 }
 if(retain===true){
   queueState()
   for(const b of $('items').children)b.setAttribute('aria-pressed',String(selected?.key===b.dataset.key))
   if(!visible.includes(selected))$('match').textContent+=' · 当前条目已移出筛选，仍可继续编辑'
 }else display(visible[0])
}
$('queueNext').onclick=()=>{
 const next=nextEntry(visible,selected,order)
 if(!next)return
 display(next)
 $('items').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 $('view').focus({preventScroll:true});$('view').scrollIntoView({block:'nearest'})
}
$('clear').onclick=()=>{comparison.reset();$('roleFilter').value='';$('q').value='';$('area').value='';$('filter').value='open';$('noteFilter').value='';render()}
let undo=null
const transfer=(value='',bad=false)=>{
 $('transferStatus').textContent=value
 $('transferStatus').classList.toggle('problem',bad)
}
function endUndo(){
 if(undo){undo=null;$('undoNotes').hidden=true;transfer()}
}
function showChanges(incoming){
 const changes=compareNotes(log.notes,incoming)
 const panel=$('mergePanel'),box=$('mergeDetails'),apply=$('applyMerge')
 const {additions,conflicts,same}=changes
 $('mergeSummary').textContent='新增 '+additions.length+' 条 · 相同 '+same+' 条 · 冲突 '+conflicts.length+' 条'
 const replace=new Set()
 const refresh=()=>{
   apply.disabled=!additions.length&&!replace.size
   apply.textContent='确认合并 '+(additions.length+replace.size)+' 条'
 }
 const describe=n=>[stages.get(n.stage),n.basis,n.comment].filter(Boolean).join('\n')
 const title=k=>k+' · '+all.get(k).name
 box.replaceChildren()
 if(additions.length){
   const details=text(box,'details','')
   text(details,'summary','展开新增意见 · '+additions.length+' 条')
   for(const n of additions)text(details,'p',title(n.key)+'\n'+describe(n))
 }
 for(const {key,prior,next} of conflicts){
   const section=text(box,'section','')
   text(section,'h3',title(key))
   text(section,'p','本机　'+describe(prior))
   text(section,'p','导入　'+describe(next))
   const label=text(section,'label','')
   const check=document.createElement('input')
   check.type='checkbox'
   check.onchange=()=>{
     if(check.checked)replace.add(key)
     else replace.delete(key)
     refresh()
   }
   label.append(check,'使用导入意见替换这一条')
 }
 refresh()
 apply.onclick=()=>{
   const previous=log.notes
   const next=mergeNotes(previous,changes,replace)
   log.replace(next)
   undo=previous
   $('undoNotes').hidden=false
   panel.close()
   counts();render()
   transfer('已合并 '+additions.length+' 条新意见，替换 '+replace.size+' 条。再次编辑、合并或关闭本页前可撤销。')
 }
 panel.showModal()
 panel.scrollTop=0
 $('cancelMerge').focus({preventScroll:true})
}
$('readNotes').onclick=()=>$('noteFile').click()
$('noteFile').onchange=async e=>{
 const file=e.target.files[0]
 e.target.value=''
 if(!file)return
 if(file.size>8*1024*1024)return transfer('文件大于 8 MB，未导入。',true)
 try{
   const incoming=parseNotes(await file.text(),data.digest,all)
   if(!incoming.size)return transfer('这份文件没有可导入的意见。')
   transfer()
   showChanges(incoming)
 }catch(err){transfer(err.message,true)}
}
$('mergePanel').onclose=()=>{
 $('applyMerge').onclick=null
 $('mergeDetails').replaceChildren()
}
$('cancelMerge').onclick=()=>$('mergePanel').close()
$('undoNotes').onclick=()=>{
 if(!undo)return
 log.replace(undo)
 endUndo();counts();render()
 transfer('已恢复合并前的个人意见。')
}
function saveAs(file,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('downloadNotes').onclick=()=>{
 const json=JSON.stringify(envelope(data.digest,log.notes),null,2)
 saveAs(new Blob([json],{type:'application/json'}),'观络-复核意见-'+data.digest.slice(0,10)+'.json')
}
$('workNotes').onclick=()=>{
 const subset=noteSubset(visible,log.notes)
 if(!subset.size)return
 const json=JSON.stringify(envelope(data.digest,subset),null,2)
 saveAs(new Blob([json],{type:'application/json'}),'观络-筛选意见-'+data.digest.slice(0,10)+'.json')
}
$('export').onclick=()=>{
 const rows=[['编号','类别','状态','条目','说明','图谱引用','被引用次数','引用位置','出处','链接','版本摘要','核对明细','本机进度','核对依据','复核意见','专业分工','仍待核对的关系','填写情况','对照清单摘要','变动','变动字段与关系'],...visible.map(r=>{
   const n=log.notes.get(r.key)
   return [r.key,labels[r.area],statusLabel(r),r.name,r.description,r.refs.join(' '),r.uses.length,r.uses.join(' '),
     r.sources.map(s=>s.locator).join(' ｜ '),r.sources.map(s=>s.url).join(' '),data.digest,r.details.map(a=>a.join(' · ')).join(' ｜ '),
     stages.get(n?.stage)||'',n?.basis||'',n?.comment||'',domainText(r),openRefs(r,all).join(' '),evidenceGap(n)||'已填全',...comparison.columns(r)]
 })]
 const file=new Blob(['\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 saveAs(file,'观络-复核清单.csv')
}
$('roleFilter').onchange=$('noteFilter').onchange=render
$('q').oninput=$('area').onchange=$('filter').onchange=render
function openListed(){
 const key=location.hash.slice(1)
 if(!all.has(key))return false
 comparison.reset()
 $('roleFilter').value='';$('q').value=key;$('area').value='';$('filter').value='all';$('noteFilter').value=''
 render();display(all.get(key))
 return true
}
window.addEventListener('hashchange',openListed)
if(!openListed())render()
