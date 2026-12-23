import {contribution,fields,example,impact,revision,adoption,handoff} from './contribution.mjs'

const $=id=>document.getElementById(id)
const catalog=JSON.parse($('catalog').textContent)
let original=contribution(catalog),round
const labels={en:'英语导读','zh-Hant':'繁体导读',script:'简体导读',gloss:'词义与语境',source:'出处复查说明',model:'图示提议',rights:'体表网格授权复查提议'}
const status=$('message')
const names=Object.fromEntries(catalog.groups[0].facets.map(f=>[f.key,f.label]))
const legend=values=>values.map(key=>names[key]).join('、')||'无'
$('version').textContent=original.version+' · '+original.build
function select(group){
 original=contribution(catalog,group)
 $('subject').value=group
 $('line').textContent=original.line
$('basis').textContent=original.locator
$('citation').href=original.url
$('body').textContent=[original.asset,original.revision,original.scope,original.credit].join('\n')
 round=null
 $('reason').value=$('history').textContent=''
}
let serial=0,pending
function invalidate(message=''){
 serial++
 pending=null;$('preview').hidden=true
 $('pending').textContent=''
 status.textContent=message
}
function read(){
 const proposed=Object.fromEntries(fields.map(k=>[k,$('text-'+k).value]))
 return impact(JSON.stringify({...original,proposed}),catalog)
}
function render(){
 const out=$('results')
 $('adopt').hidden=true
 $('return').disabled=$('resubmit').disabled=true
 $('changes').textContent=''
 out.replaceChildren()
 try{
   const {groups,value}=read()
   const base=round?.before||original
   const changed=fields.filter(k=>base.proposed[k]!==value.proposed[k])
   $('changes').textContent=(round?'相对退回稿':'相对原稿')+'\n'+
     (changed.map(k=>labels[k]+'　'+(base.proposed[k]||'空')+' → '+(value.proposed[k]||'空')).join('\n')||'暂无差异')
   const exact=round?.after&&fields.every(k=>round.after.proposed[k]===value.proposed[k])
   $('return').disabled=!$('reason').value.trim()||!!round&&(!exact||!!round.previous)
   $('resubmit').disabled=!round||!!round.after||!changed.length
   if(exact)previewChoice()
   const affected=groups.filter(g=>g.affected.length).length
   const n=groups.reduce((v,g)=>v+g.affected.length,0)
   $('totals').textContent='需重核 '+affected+' 组 · '+n+' 项。材料未变 '+(groups.length-affected)+' 组。'
   for(const group of groups.sort((a,b)=>Number(!!b.affected.length)-Number(!!a.affected.length))){
     const li=document.createElement('li')
     li.dataset.group=group.id
     const label=document.createElement('b')
     label.textContent=group.id+' · '+group.title
     const change=document.createElement('strong')
     change.textContent=group.affected.length?'重核　'+legend(group.affected):'材料相符'
     if(group.affected.length)li.className='changed'
     const same=document.createElement('small')
     same.textContent='未变　'+legend(group.same)
     li.append(label,change,same)
     out.append(li)
   }
   $('download').disabled=$('report').disabled=false
 }catch{
   $('totals').textContent='请保留三种导读和词义，填写 500 字以内的纯文本。'
   $('download').disabled=$('report').disabled=true
 }
}
function edit(v,record){
 invalidate()
 select(v.group)
 if(record){
   round=record
   $('history').textContent=[record.previous,record].filter(Boolean).map((r,i)=>
     '第 '+(i+1)+' 轮 · '+(r.after?'已重提':'已退回')+' · '+r.reason+'\n'+
     (r.after?fields.filter(k=>r.before.proposed[k]!==r.after.proposed[k]).map(k=>labels[k]+'　'+r.before.proposed[k]+' → '+r.after.proposed[k]).join('\n'):'')).join('\n')
 }
 for(const key of fields)$('text-'+key).value=v.proposed[key]
 render()
}
for(const key of fields){
 const button=document.createElement('button')
 button.dataset.sample=key;button.textContent=labels[key]+'示例'
 button.onclick=()=>{
   const v=example(catalog,key,original.group)
   if(!round)return edit(v)
   invalidate()
   $('text-'+key).value=v.proposed[key]
   render()
 }
 $('examples').append(button)
 const label=document.createElement('label')
 label.textContent=labels[key]
 const input=document.createElement('textarea')
 input.id='text-'+key;input.maxLength=500
 if(['en','zh-Hant','gloss','script'].includes(key))input.lang=['gloss','script'].includes(key)?'zh-CN':key
 else input.placeholder='未改动请留空'
 input.oninput=()=>{invalidate();render()}
 label.append(input);$('editor').append(label)
}
$('subject').onchange=e=>edit(contribution(catalog,e.target.value))
$('reason').oninput=()=>{invalidate();render()}
$('blank').onclick=()=>save('template',original)
$('reset').onclick=()=>edit(original)
$('read').onclick=()=>{invalidate();$('file').click()}
$('file').onchange=async e=>{
 const file=e.target.files[0]
 e.target.value=''
 if(!file)return
 invalidate()
 const token=serial
 try{
   if(file.size>81920)throw Error()
   const text=await file.text()
   if(token!==serial)return
   const {value,record}=revision(text,catalog)
   if(round&&value.group===original.group){
     const origin=record?.previous||record
     const active=round.previous||round
     const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
     if(!origin||!same(origin.before,active.before)||origin.reason!==active.reason||
       active.after&&!same(active,origin)||round.previous&&(!record.previous||round.reason!==record.reason||round.after&&!same(round,record)))throw Error()
   }
   const {groups}=impact(JSON.stringify(value),catalog)
   pending={value,record}
   $('pending').textContent=value.group+' · '+value.line+'\n'+(record?(record.after?'已重提':'退回')+' · '+record.reason+'\n':'')+fields.map(k=>labels[k]+'　'+(value.proposed[k]||'未提出变动')).join('\n')
   status.textContent='已检查同版模板。需重核 '+groups.filter(g=>g.affected.length).length+' 组。确认前保留当前输入。'
   $('preview').hidden=false
 }catch{if(token===serial)invalidate('模板、版本或原始资料不符。未替换当前输入。')}
}
$('cancel').onclick=()=>invalidate('已取消。')
$('apply').onclick=()=>{if(pending)edit(pending.value,pending.record)}
function save(label,value){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))
 link.download='guanluo-'+label+'-'+catalog.build+'.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 invalidate('已生成待审文件，未变更核对或签核记录。')
}
function previewChoice(){
 $('adopt').hidden=false
 const parent=$('options')
 parent.replaceChildren()
 const text=JSON.stringify(round)
 function update(){
   const selected=Array.from(parent.querySelectorAll('input:checked'),el=>el.value)
   const plan=selected.length?adoption(text,catalog,selected):null
   $('handoff').disabled=$('candidate').disabled=!plan
   $('handoff').onclick=()=>{if(plan)save('maintainer',handoff(plan,catalog))}
   $('recheck').textContent=plan?plan.recheck.map(g=>g.title+' · '+legend(g.affected)).join('\n'):'请选择改动'
   $('candidate').onclick=()=>{if(plan)save('adoption-preview',plan)}
 }
 for(const key of fields){
   if(round.after.proposed[key]===original.proposed[key])continue
   const label=document.createElement('label'),box=document.createElement('input')
   box.type='checkbox';box.value=key;box.onchange=update
   label.append(box,labels[key]+'　'+(original.proposed[key]||'空')+' → '+(round.after.proposed[key]||'空'))
   parent.append(label)
 }
 update()
}
function issue(after){
 try{
   const before=after?round.before:read().value
   const reason=after?round.reason:$('reason').value
   const previous=after?round.previous:round
   const raw=previous?{format:'guanluo-revision/2',previous,before,reason,after}:{format:'guanluo-revision/1',before,reason,after}
   const {record}=revision(JSON.stringify(raw),catalog)
   edit(record.after||record.before,record)
   save(after?'resubmission':'return',record)
 }catch{invalidate('请填写有效的单行理由，重提时应有实际修改。')}
}
$('return').onclick=()=>issue(null)
$('resubmit').onclick=()=>issue(read().value)
$('download').onclick=()=>save('contribution',read().value)
$('report').onclick=()=>save('impact',{format:'guanluo-impact/1',...read()})
edit(original)
