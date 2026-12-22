import {compareBounds,blankFit,checkFit,flags,directions} from './lobeFit.js'
import {lobeCanvas} from './lobeCanvas.js'

const $=id=>document.getElementById(id)
const data=JSON.parse($('data').textContent)
const text=(id,value)=>{$(id).textContent=value}
const mm=value=>value===0?'0':value.toFixed(2)
const filter=$('filter'),list=$('branch'),lobe=$('lobe')
let draft=blankFit(data),current,pending,version=0
const count=(rows,key)=>rows.filter(b=>b[key].mm>0).length
const all=[]
for(const item of data.lobes){
 for(const b of item.branches){
   b.raw=compareBounds(item.shell.bounds,b.bounds)
   all.push(b.raw)
 }
 lobe.add(new Option(item.label+' · '+item.branches.length+' 段',item.code))
}
text('summary',all.length+' 段分支中，三轴包围盒外有 '+count(all,'axis')+' 段。另查十个斜向后共 '+count(all,'worst')+' 段超出投影区间。几何筛查仅用于寻找复核线索。')
$('flag').add(new Option('未标记',''))
for(const [value,title] of Object.entries(flags))$('flag').add(new Option(title,value))

function invalidate(){
 version++
 pending=null
 $('cancel').hidden=$('apply').hidden=true
 text('result','');text('plan','')
}
const sliders=[...'XYZ'].map((label,i)=>{
 const row=document.createElement('label')
 row.className='offset'
 const control=document.createElement('input'),out=document.createElement('output')
 control.type='range';control.min=-20;control.max=20;control.step=.25;control.value=0
 control.id='shift'+label;control.setAttribute('aria-label',label+' 轴平移')
 out.htmlFor=control.id
 control.oninput=()=>{
   invalidate()
   draft.offsets[current.code][i]=control.valueAsNumber
   draw()
 }
 row.append(label,control,out)
 $('sliders').append(row)
 return {control,out}
})
const stage=lobeCanvas($('fitCanvas'),$('canvasIssue'),id=>{
 if(![...list.options].some(o=>o.value===id)){
   filter.value='all'
   options()
 }
 list.value=id
 draw()
})
function draw(){
 const shift=draft.offsets[current.code]
 sliders.forEach(({control,out},i)=>{
   control.value=shift[i]
   out.textContent=shift[i].toFixed(2)
 })
 const original=[],changed=[]
 for(const row of current.branches){
   row.changed=compareBounds(current.shell.bounds,row.bounds,shift)
   changed.push(row.changed);original.push(row.raw)
 }
 const b=current.branches.find(r=>r.source===list.value)
 $('measurement').hidden=!b
 $('zoom').disabled=!stage||!b
 text('outside',count(original,'axis')+' → '+count(changed,'axis'))
 text('allOutside',count(original,'worst')+' → '+count(changed,'worst'))
 text('record',Object.keys(draft.flags).length+' 段已标记 · '+Object.values(draft.offsets).filter(o=>o.some(Boolean)).length+' 叶有位移')
 text('index',b?list.selectedIndex+1+' / '+list.length:'当前筛选没有结果')
 if(b){
   text('selected',b.source+' · '+b.branch)
   $('flag').value=draft.flags[b.source]||''
   const body=$('rows')
   body.replaceChildren()
   for(const [i,label] of ['X 左右','Y 上下','Z 前后','十三向最大'].entries()){
     const tr=body.insertRow()
     tr.insertCell().textContent=label
     for(const info of [b.raw,b.changed]){
       const d=i===3?info.worst:info.axes[i]
       const cell=tr.insertCell()
       cell.textContent=mm(d.mm)
       if(d.mm)cell.className='gold'
     }
   }
   const witness=b.changed.worst
   text('vector',witness.mm?'超出方向 ['+directions[witness.axis].map(n=>n*witness.sign).join(', ')+']。红点为极值顶点。':'这 13 个投影区间都未见超出，仍需核对原网格。')
 }
 const keys=['context','box','surface','ghost']
 stage?.show(current,shift,b,Object.fromEntries(keys.map(k=>[k,$(k).checked])))
}
function options(){
 const prior=list.value
 current=data.lobes.find(l=>l.code===lobe.value)
 text('name',current.label)
 text('source',current.code+' · 外形 '+current.shell.source+' · 分支 BodyParts3D')
 const rows=current.branches.filter(b=>{
   if(filter.value==='axis')return !!b.raw.axis.mm
   if(filter.value==='diagonal')return !b.raw.axis.mm&&!!b.raw.worst.mm
   if(filter.value==='marked')return !!draft.flags[b.source]
   return true
 }).sort((a,b)=>b.raw.axis.mm-a.raw.axis.mm||b.raw.worst.mm-a.raw.worst.mm)
 list.replaceChildren()
 for(const row of rows)list.add(new Option(row.source+' · '+row.branch+' · '+mm(row.raw.axis.mm),row.source))
 if(rows.some(b=>b.source===prior))list.value=prior
 list.disabled=!rows.length
 $('prev').disabled=$('next').disabled=rows.length<2
 draw()
}
$('flag').onchange=()=>{
 invalidate()
 const flag=$('flag').value
 if(flag)draft.flags[list.value]=flag
 else delete draft.flags[list.value]
 if(filter.value==='marked')options()
 else draw()
}
for(const id of ['surface','box','context','ghost'])$(id).onchange=draw
for(const b of document.querySelectorAll('[data-axis]'))b.onclick=()=>stage?.side(b.dataset.axis)
$('zoom').onclick=()=>stage?.zoom()
for(const id of ['next','prev'])$(id).onclick=()=>{
 list.selectedIndex=(list.selectedIndex+(id==='next'?1:-1)+list.length)%list.length
 draw()
}
filter.onchange=lobe.onchange=options
list.onchange=draw
$('reset').onclick=()=>{
 invalidate();draft.offsets[current.code]=[0,0,0];draw()
}
$('export').onclick=()=>{
 const content=JSON.stringify(checkFit(draft,data),null,2)
 const link=document.createElement('a')
 link.download='guanluo-lobe-review-'+data.build+'.json'
 link.href=URL.createObjectURL(new Blob([content],{type:'application/json'}))
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 text('result','已生成复核草案，未改变审核状态。')
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 const file=$('file').files[0]
 $('file').value=''
 if(!file)return
 invalidate()
 const token=version
 try{
   if(file.size>32768)throw Error()
   const value=JSON.parse(await file.text())
   if(token!==version)return
   pending=checkFit(value,data)
   text('result','本次导入包含 '+Object.keys(pending.flags).length+' 个待办。确认后将覆盖本页所有试调和标记。')
   text('plan',data.lobes.map(l=>l.label+' ['+pending.offsets[l.code].join(', ')+']').join('　'))
   $('cancel').hidden=$('apply').hidden=false
 }catch{if(token===version)text('result','格式、范围或构建不符。原草案保留。')}
}
$('cancel').onclick=invalidate
$('apply').onclick=()=>{
 if(!pending)return
 draft=pending
 invalidate();options()
 text('result','已载入本页，未修改原模型。')
}
const branchId=/^#branch\/(FJ\d+)$/.exec(location.hash)?.[1]
const owner=branchId&&data.lobes.find(l=>l.branches.some(b=>b.source===branchId))
if(owner){lobe.value=owner.code;filter.value='all'}
options()
if(owner){list.value=branchId;draw()}
