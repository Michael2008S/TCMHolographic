import {downloadCombined} from './mapExport.js'
import {combinePaths,esc,routeName,mapLimit,titleOf,mapDrawing} from './combinedMap.js'

export function openCombined({paths,dialog,back,open}){
 dialog('我的关系地图',`<section id="combined">
 <p>勾选收藏路径，共有概念会合并。勾选状态只在本次打开时有效。</p>
 <div class="links"><button id="allPaths">全部选择</button><button id="nonePaths">取消选择</button><button id="backPaths">返回收藏</button></div>
 <div class="combineList">${paths.map((p,i)=>'<label><input type="checkbox" value="'+i+'">'+esc(routeName(p))+'<small>'+p.via.length+' 步</small></label>').join('')}</div>
 <p id="combineCount" role="status"></p><div id="combineResult"></div></section>`)
 const $=id=>document.getElementById(id)
 const checks=[...$('combined').querySelectorAll('input')]
 function refresh(){
   const data=combinePaths(checks.filter(c=>c.checked).map(c=>paths[+c.value]))
   $('combineCount').textContent=data.paths.length?'已选择 '+data.paths.length+' 条路径，含 '+data.count+' 个概念，分 '+data.groups.length+' 组展示。':'请选择想一起看的路径。'
   const out=$('combineResult')
   if(!data.paths.length){out.replaceChildren();return}
   const {width,height,content}=mapDrawing(data)
   out.innerHTML=`<div class="links"><button id="scaleMap" aria-pressed="false">放大查看</button><button data-map-export="svg">导出 SVG</button><button data-map-export="png">导出 PNG</button></div>
   <small id="exportInfo" role="status">仅导出勾选的路径、关系图与资料。SVG 里的出处可点击。</small>
   <div class="mapFrame fit" tabindex="0" aria-label="可横向滚动的关系图"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="关系地图，逐条说明见下方" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg></div>
   <p>待审科普预览 · ${mapLimit}${data.split?'方药路径与病证相关路径分组显示。':''}</p>
   <h3>回到三维网络</h3>
   <div class="links">${data.paths.map((p,i)=>'<button data-map-path="'+i+'">'+(i+1)+'　'+esc(routeName(p))+' ↗</button>').join('')}</div>
   <h3>关系与出处</h3>
   ${data.links.map(({edge,number,ref,paths})=>`<details><summary>${number}　${esc(titleOf(edge.from))} → ${esc(titleOf(edge.to))}　${esc(edge.relation)} · ${esc(edge.id)}</summary>
     <p>${edge.domain==='medicine'?'现代医学资料':'中医教学资料'} · 路径 ${paths.map(i=>i+1).join('、')}${edge.context?' · '+esc(edge.context):''}</p>
     <a target="_blank" rel="noreferrer" href="${esc(ref.url)}">${esc(ref.locator)} ↗</a></details>`).join('')}`
   const exports=[...out.querySelectorAll('[data-map-export]')],info=$('exportInfo')
   for(const b of exports)b.onclick=async()=>{
     exports.forEach(el=>el.disabled=true)
     info.textContent='正在绘制地图…'
     try{
       await downloadCombined(data.paths,b.dataset.mapExport,()=>b.isConnected&&$('dialog').open)
       info.textContent='已请求下载。文件仅含所选公开资料。'
     }catch(e){info.textContent=e.message}
     finally{exports.forEach(el=>el.disabled=false)}
   }
   $('scaleMap').onclick=()=>{
     const fit=out.querySelector('.mapFrame').classList.toggle('fit')
     $('scaleMap').setAttribute('aria-pressed',String(!fit))
     $('scaleMap').textContent=fit?'放大查看':'查看全图'
   }
   for(const b of out.querySelectorAll('[data-map-path]'))b.onclick=()=>open(data.paths[+b.dataset.mapPath])
 }
 $('backPaths').onclick=back
 for(const c of checks)c.onchange=refresh
 for(const b of [$('allPaths'),$('nonePaths')])b.onclick=()=>{for(const c of checks)c.checked=b.id==='allPaths';refresh()}
 refresh()
}
