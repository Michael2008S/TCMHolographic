import {progressOf,totals,tours} from './atlasProgress.js'
import {regions} from './explore.js'
import {channels,codes} from './routes.js'

const labels={areas:'身体区域',routes:'经脉',points:'穴位',tours:'漫游'}
export function mapPanel(value,hasLatest){
 const known=progressOf(value)
 function meter(group){
   const name=labels[group],max=totals[group],n=known[group].size
   return `<div class="meter"><span>${name}</span><b data-count="${group}">${n} / ${max}</b>
     <progress aria-label="已看${name}" max="${max}" value="${n}"></progress></div>`
 }
 function link(key,title,seen,label=''){
   return `<button data-atlas="${key}" data-seen="${seen}"><span>${title}</span><small>${seen?'✓ 已看':label||'打开 ↗'}</small></button>`
 }
 const areaButtons=regions.map(([key,name,,,,,path])=>link('area:'+key,
   `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>${name}`,known.areas.has(key),'去看')).join('')
 const routeButtons=codes.map(id=>{
   const channel=channels[id],seen=known.routes.has(id)
   const points=channel.points.filter(p=>known.points.has(p.id))
   const next=channel.points.find(p=>!known.points.has(p.id))
   return `<section class="atlasRoute"><div>${link('route:'+id,channel.name,seen)}
     <small>${points.length} / ${channel.points.length} 穴</small></div>
     <div class="atlasPoints">${points.map(p=>link('point:'+p.id,p.name+' '+p.id,true)).join('')}
     ${next?link('point:'+next.id,next.name+' '+next.id,false,'下一穴 ↗'):''}</div></section>`
 }).join('')
 return `<section id="atlasProgress" aria-label="我的探索进度">
   <div class="atlasHeading"><h3>我的探索进度</h3>${hasLatest?'<button id="atlasResume">接着看 →</button>':'<small>仅存本机</small>'}</div>
   <div class="atlasMeters">${Object.keys(labels).map(meter).join('')}</div>
   <div class="atlasAreas">${areaButtons}</div>
   <details><summary>经脉与穴位 <small>同一编号左右合计一次</small></summary>${routeButtons}</details>
   <details><summary>漫游目录 <small>进入即算看过</small></summary>
     <div class="atlasTours">${[...tours].map(([key,name])=>link(key,name,known.tours.has(key))).join('')}</div></details>
   <p>进度来自手动保存和自愿开启的足迹。兴趣只用于挑选本机科普，不推断健康状况。</p>
   <div class="atlasManage"><button id="pickInterest">选择兴趣 ↓</button><button id="atlasBackup">导入与导出 ↗</button></div>
 </section>`
}
