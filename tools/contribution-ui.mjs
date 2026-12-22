import {contribution,fields,example,impact} from './contribution.mjs'

const $=id=>document.getElementById(id)
const catalog=JSON.parse($('catalog').textContent)
const original=contribution(catalog)
const labels={en:'英语导读','zh-Hant':'繁体导读',model:'腕后分支图示提议',rights:'体表网格授权复查提议'}
const status=$('message')
const names=Object.fromEntries(catalog.groups[0].facets.map(f=>[f.key,f.label]))
const legend=values=>values.map(key=>names[key]).join('、')||'无'
$('version').textContent=original.version+' · '+original.build
$('line').textContent=original.line
$('basis').textContent=original.locator
$('citation').href=original.url
$('body').textContent=[original.asset,original.revision,original.scope,original.credit].join('\n')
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
 out.replaceChildren()
 try{
   const {groups}=read()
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
   $('totals').textContent='请保留两种导读，填写 500 字以内的纯文本。'
   $('download').disabled=$('report').disabled=true
 }
}
function edit(v){
 invalidate()
 for(const key of fields)$('text-'+key).value=v.proposed[key]
 render()
}
for(const key of fields){
 const button=document.createElement('button')
 button.dataset.sample=key;button.textContent=labels[key]+'示例'
 button.onclick=()=>edit(example(catalog,key))
 $('examples').append(button)
 const label=document.createElement('label')
 label.textContent=labels[key]
 const input=document.createElement('textarea')
 input.id='text-'+key;input.maxLength=500
 if(['en','zh-Hant'].includes(key))input.lang=key
 else input.placeholder='未改动请留空'
 input.oninput=()=>{invalidate();render()}
 label.append(input);$('editor').append(label)
}
$('reset').onclick=()=>edit(original)
$('read').onclick=()=>{invalidate();$('file').click()}
$('file').onchange=async e=>{
 const file=e.target.files[0]
 e.target.value=''
 if(!file)return
 invalidate()
 const token=serial
 try{
   if(file.size>16384)throw Error()
   const text=await file.text()
   if(token!==serial)return
   const {value,groups}=impact(text,catalog)
   pending=value
   $('pending').textContent=fields.map(k=>labels[k]+'　'+(value.proposed[k]||'未提出变动')).join('\n')
   status.textContent='已检查同版模板。需重核 '+groups.filter(g=>g.affected.length).length+' 组。确认前保留当前输入。'
   $('preview').hidden=false
 }catch{if(token===serial)invalidate('模板、版本或原始资料不符。未替换当前输入。')}
}
$('cancel').onclick=()=>invalidate('已取消。')
$('apply').onclick=()=>{if(pending)edit(pending)}
function save(label,value){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))
 link.download='guanluo-'+label+'-'+catalog.build+'.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 invalidate('已生成待审文件，未变更核对或签核记录。')
}
$('download').onclick=()=>save('contribution',read().value)
$('report').onclick=()=>save('impact',{format:'guanluo-impact/1',...read()})
edit(original)
