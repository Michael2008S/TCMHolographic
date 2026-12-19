import {modelId} from './atlas-anchors.mjs'
import {states} from './atlas-records.mjs'
export function compare(tasks,base){
 if(base.version!==1||base.modelId!==modelId||!Array.isArray(base.tasks))throw Error('基线格式或模型不符')
 const old=new Map()
 for(const t of base.tasks){
   if(!t.key||typeof t.key!=='string'||old.has(t.key)||!/^[a-f0-9]{64}$/.test(t.digest))throw Error('基线任务无效')
   old.set(t.key,t)
 }
 const result={added:[],changed:[],removed:[],statusChanged:[]}
 for(const t of tasks){
   const prev=old.get(t.key)
   if(!prev)result.added.push(t.key)
   else{
     if(t.digest!==prev.digest)result.changed.push(t.key)
     if(t.status!==prev.status)result.statusChanged.push(t.key)
   }
   old.delete(t.key)
 }
 result.removed=[...old.keys()]
 return result
}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function dashboard({tasks,anchors,spacing,diff,label='十四经脉',panel=''}){
 const groups=[...new Set(tasks.map(t=>t.category))]
 const progress=list=>list.filter(t=>t.status==='通过').length
 const labels={added:'新增',changed:'内容变更',removed:'移除',statusChanged:'状态变化'}
 const options=list=>list.map(v=>'<option>'+esc(v)+'</option>').join('')
 const points=new Map(anchors.map(a=>[a.key,a]))
 const cards=tasks.map(t=>{
   const changes=diff?Object.keys(labels).filter(k=>diff[k].includes(t.key)).map(k=>labels[k]):[]
   const a=points.get(t.key)
   const warnings=spacing.pairs.filter(p=>p.keys.includes(t.key)).map(p=>p.keys.join(' ↔ ')+' · '+p.flags.join('、')+' '+p.mm.toFixed(3)+' mm')
   const fields=[t.check,t.locator,t.edge,t.method,t.links?.join(' '),...warnings,
     ...(t.history||[]).map(e=>[e.digest!==t.digest?'旧版':'',e.status,e.date,e.reviewer,e.basis,e.opinion].join(' ')),
     t.note&&'本地建议 '+JSON.stringify(t.note),a&&'三角面 '+a.triangle+' · 体表 XYZ '+a.surface.join(', '),'摘要 '+t.digest]
   return '<details data-group="'+esc(t.category)+'" data-state="'+esc(t.status)+'" data-flag="'+!!warnings.length+'" data-change="'+!!changes.length+'"><summary><b>'+esc(t.key+' · '+t.title)+'</b> '+esc([t.status,...changes,warnings.length?'空间预警':''].join(' '))+'</summary>'+fields.filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+'</details>'
 }).join('')
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>观络 · ${esc(label)}复核</title>
<style>
body{margin:auto;padding:5vw;max-width:1020px;color:#173e39;background:#f5f4ee;font:16px/1.6 system-ui;overflow-wrap:anywhere}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px}
article,details,nav{padding:12px;background:white;border-radius:10px;margin-bottom:5px}
progress{width:100%;accent-color:#18796d;display:block}
nav{position:sticky;top:0;background:#e0ede8;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
input,select{max-width:100%;font:inherit;border:1px solid #8baaa4;border-radius:5px;padding:4px}
summary{cursor:pointer}b{margin-right:1em}details[data-flag=true]{border-left:4px solid #c77a2b}p{margin:5px 0}
</style>
<header>观络　/　${esc(modelId)}　·　离线复核</header>
<h1>${esc(label)} · 已通过 ${progress(tasks)} / ${tasks.length}</h1>
<p>仅统计有编号的复核任务。工程检测和本地记录不代表专业审核或发布许可。</p>
<section>${groups.map(g=>{
 const items=tasks.filter(t=>t.category===g)
 return '<article>'+esc(g)+' · '+progress(items)+' / '+items.length+'<progress value="'+progress(items)+'" max="'+items.length+'"></progress></article>'
}).join('')}</section>
${diff?Object.entries(labels).map(([k,v])=>'<details><summary>'+v+' '+diff[k].length+'</summary>'+esc(diff[k].join('、'))+'</details>').join(''):'<p>未指定对比基线</p>'}
${panel}
<nav><input type="search" aria-label="搜索任务" placeholder="编号、名称或意见"><select aria-label="分类"><option value="">所有分类</option>${options(groups)}</select><select aria-label="状态"><option value="">所有状态</option>${options([...states,'需复审'])}</select>
<label><input type="checkbox">空间预警</label>${diff?'<label><input type="checkbox">仅变化</label>':''}<output></output></nav>
<main>${cards}</main>
<script>
const [q,group,state,flag,change]=document.querySelectorAll('nav input,nav select')
const rows=Array.from(document.querySelectorAll('main details'),el=>[el,el.textContent.toLowerCase()])
function filter(){
 let n=0
 for(const [el,text] of rows){
   const d=el.dataset
   el.hidden=!!((group.value&&d.group!==group.value)||(state.value&&d.state!==state.value)||(flag.checked&&d.flag!=='true')||(change?.checked&&d.change!=='true')||!text.includes(q.value.trim().toLowerCase()))
   if(!el.hidden)n++
 }
 document.querySelector('output').textContent=n+' 项'
}
document.querySelector('nav').oninput=filter
filter()
</script></html>`
}
