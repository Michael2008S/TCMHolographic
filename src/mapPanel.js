import {detailPanel} from './detailProgress.js'
import {series,seriesKeys,topicBook} from './topicBook.js'
import {pins} from './trail.js'
import {forYou} from './daily.js'
import {progressOf,totals,tours} from './atlasProgress.js'
import {regions} from './explore.js'
import {channels,codes} from './routes.js'

const labels={areas:'身体区域',routes:'经脉',points:'穴位',tours:'漫游'}
export function mapPanel(value,hasLatest,known=progressOf(value)){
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
 const {daily,next,reason}=forYou(new Date(),pins(),known)
 const seriesPanel=Object.entries(series).map(([kind,name])=>{
   const keys=seriesKeys(kind)
   const n=keys.filter(k=>known.topics.has(k)).length
   const rows=keys.map(k=>link('topic:'+k,topicBook.get(k).label,known.topics.has(k))).join('')
   return `<section class="seriesGroup">
     <button aria-expanded="false" data-series="${kind}" aria-controls="group-${kind}">${name} <span>${n} / ${keys.length}</span> ＋</button>
     <progress aria-label="${name}" max="${keys.length}" value="${n}"></progress>
     <div class="atlasTours" id="group-${kind}" hidden>${rows}</div></section>`
 }).join('')
 return `<section id="atlasProgress" aria-label="我的探索进度">
   <div class="atlasHeading"><h3>我的探索进度</h3>${hasLatest?'<button id="atlasResume">接着看 →</button>':'<small>仅存本机</small>'}</div>
   <div class="atlasMeters">${Object.keys(labels).map(meter).join('')}</div>
   ${detailPanel(known)}
   <section class="mySky" id="mySky" aria-label="三维个人探索地图">
     <div class="skyTitle"><b>身体足迹</b><label>标出 <select id="skyScope"><option value="all">全部</option><option value="seen">已探索</option><option value="unseen">待探索</option></select></label></div>
     <div class="skyStage"><canvas id="mySkyCanvas" tabindex="0" aria-label="拖动或方向键旋转，选中圆点再打开"></canvas>
       <small id="skyHint">拖动旋转 · 点击圆点<br>金色已看　青色待看</small>
       <div><button id="skyZoom" aria-label="切换选中部位特写">近</button><button id="skyBack" aria-label="转到背面">背</button><button id="skyFront" aria-label="回到正面">正</button></div>
     </div>
     <div class="skyControls"><select id="skyItem" aria-label="选择地图标记"></select><button id="skyOpen">打开 ↗</button></div>
     <small id="skyStatus" role="status"></small>
   </section>
   <section class="dailyForMe"><h3>今日科普 · ${daily.stamp}</h3><small>${reason}</small>
    <button data-suggest="${daily.key}">${daily.title} ↗</button>
    ${next?`<button data-suggest="${next.key}">换一个 · ${next.title} ↗</button>`:''}
   </section>
   <h3>专题进度 <small id="topicTotal">${known.topics.size} / ${totals.topics}</small></h3>
   <div id="topicProgress">${seriesPanel}</div>
   <div class="atlasAreas">${areaButtons}</div>
   <details id="atlasRoutes"><summary>经脉与穴位 <small>同一编号左右合计一次</small></summary>${routeButtons}</details>
   <details id="atlasTours"><summary>漫游目录 <small>进入即算看过</small></summary>
     <div class="atlasTours">${[...tours].map(([key,name])=>link(key,name,known.tours.has(key))).join('')}</div></details>
   <p>进度来自手动保存和自愿开启的足迹。同一专题的讲解和直接观看合计一次，只计已看的站点。兴趣只用于挑选本机科普，不推断健康状况。</p>
   <div class="atlasManage"><button id="pickInterest">选择兴趣 ↓</button><button id="atlasBackup">导入与导出 ↗</button></div>
 </section>`
}
