import {versionPanel} from './model-view.js'
const $=id=>document.getElementById(id)
const {draft,versions,geometry,comparisons,rows,ankles,tracks,build}=JSON.parse($('data').textContent)
const set=(id,text)=>{$(id).textContent=text}
const fmt=n=>n.toFixed(3)
const picker=$('task'),category=$('category')
for(const [i,id] of ['original','curves','both'].entries()){
 versions[i].geometry=geometry
 set(id,versions[i].score.overall.flags)
}
const {overall,limits}=versions[0].score
const kinds=Object.keys(overall.counts)
set('counts',kinds.map(k=>k+' '+overall.counts[k]+' 处').join('　·　'))
for(const k of kinds)category.add(new Option(k,k))
set('limits','阈值为悬空 '+limits.outside+'、穿模 '+limits.inside+'、左右镜像差 '+limits.mirror+' 模型毫米，折角 '+limits.turn+'°。编号仅供查找对应采样点。')
const paired=rows.find(r=>r.paired)
$('ankle').hidden=!paired||!ankles.length
let dispose,mode=0
function describe(){
 const item=rows[+picker.value]
 $('versionOpen').disabled=!item||!picker.length
 if($('versionOpen').disabled){set('item','这组没有待核对的条目。');return}
 const distance=item.distance?'三组镜像距离依次为 '+item.distance.map(fmt).join(' → ')+' 模型毫米。':
   '最近的轨迹编号为 '+item.ref+'，用于查找同一段。'
 set('item',item.label+'　'+item.kind+' '+fmt(item.value)+item.unit+'。'+distance+(item.remaining?'只调整曲线后仍有预警。':'只调整曲线后此项未再次触发。'))
 $('versionFocus').value=picker.value
}
function filter(){
 const id=picker.value
 picker.replaceChildren()
 for(const [i,item] of rows.entries()){
   if(category.value&&(category.value==='remaining'?!item.remaining:item.kind!==category.value))continue
   picker.add(new Option(item.kind+' · '+item.label,i))
 }
 if([...picker.options].some(o=>o.value===id))picker.value=id
 $('previous').disabled=$('next').disabled=picker.length<2
 describe()
}
for(const id of ['next','previous'])$(id).onclick=()=>{
 picker.selectedIndex=(picker.selectedIndex+picker.length+(id==='next'?1:-1))%picker.length
 describe()
}
picker.onchange=()=>{
 if(mode&&picker.value!==String(rows.indexOf(paired)))choose(0)
 describe()
}
category.onchange=()=>{
 if(mode)choose(0)
 filter()
}
function choose(index){
 mode=index
 const text=index?['只调曲线','另加双侧试调']:['原始','只调曲线']
 set('left',text[0]);set('right',text[1])
 if(index){
   category.value='remaining';filter()
   picker.value=String(rows.indexOf(paired))
 }
 $('category').disabled=picker.disabled=!!index
 $('paths').setAttribute('aria-pressed',String(!mode))
 $('ankle').setAttribute('aria-pressed',String(!!mode))
 set('mode',index?'两侧分别投回各自体表。只比较这一组试调，所有其他位置固守曲线候选。':
   tracks+' 条轨迹共调整 '+draft.samples.length+' 个未绑定穴位的采样点，全部体表标记固定。')
 $('fibula').replaceChildren()
 if(index)for(const a of ankles){
   const p=document.createElement('p')
   p.textContent=a.key+'　移动 '+fmt(a.move)+' 模型毫米。至同侧腓骨参照 '+a.source+' 的距离变化 '+fmt(a.after-a.before)+' 模型毫米。'
   $('fibula').append(p)
 }
 const targets=rows.map(r=>({point:r.point,label:r.kind+' · '+r.label}))
 if(paired)targets.push({label:'镜像 · '+paired.paired,point:versions[0].points[paired.paired].surface})
 dispose?.()
 dispose=versionPanel(versions.slice(index,index+2),{...comparisons[index],labels:text},false,targets)
 describe()
}
$('paths').onclick=()=>{category.value='';filter();choose(0)}
$('ankle').onclick=()=>choose(1)
$('export').onclick=()=>{
 const value={...draft,notes:mode?draft.notes:{}}
 const blob=new Blob([JSON.stringify(value,null,2)],{type:'application/json'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download='surface-'+build+(mode?'-ankle':'-paths')+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 set('status','已生成 '+value.samples.length+' 个轨迹采样点与 '+Object.keys(value.notes).length+' 个标记的待审草案。公开模型未改动。')
}
filter();choose(0)
