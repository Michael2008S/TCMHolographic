import {layerData} from './precision-layers.mjs'
import {build} from 'esbuild'
import {dashboard} from './atlas-dashboard.mjs'
import {states} from './atlas-records.mjs'
import {bodyBuffers,reviewTracks} from './atlas-anchors.mjs'
import {book,course} from '../src/knowledge.js'
import {sources} from '../src/graph.js'

export async function workbench(report){
 const js=await build({entryPoints:['tools/lung-client.js'],bundle:true,minify:true,write:false,platform:'browser'})
 const data={...report,layers:report.precision?layerData():undefined,tracks:reviewTracks(report.anchors),states,geometry:bodyBuffers(),relations:book.relations.map(e=>({...e,from:book.concepts[e.from][1],to:book.concepts[e.to][1]})),cards:course.cards,sources:{...book.sources,STD:sources.STD}}
 const panel=`<style>
 dialog{max-width:min(94vw,960px);width:94vw;max-height:92dvh;box-sizing:border-box;border:none;border-radius:16px;background:#f5f4ee;color:#173e39}
 dialog::backdrop{background:#052421aa}
 #layout{display:grid;grid-template-columns:1.2fr 1fr;gap:16px}
 #stage{height:clamp(220px,47vh,490px);background:#123436;border-radius:12px;overflow:hidden}
 #stage canvas{width:100%;height:100%;display:block}
 button,textarea{padding:8px;border-radius:8px;border:1px solid #ccc;font:inherit}
 button{background:#12645b;color:white;cursor:pointer;margin:3px}button:disabled{opacity:.45}
 textarea,form input{width:100%;box-sizing:border-box}a{color:#116a66}
 @media(max-width:680px){#layout{display:block}#stage{height:32dvh}}
 </style>
 <p>展开任务进入复核。记录和候选位置仅在本页暂存，关闭前分别导出。重新生成报告后更新统计。</p>
 <article id="precision" ${report.precision?'':'hidden'}>
 <h2>空间精度检查</h2><div id="detailButtons"><button data-detail="口腔">口腔分层</button><button data-detail="耳廓">耳廓</button><button data-detail="手指">手指</button><button data-detail="足趾">足趾</button><button data-detail="踝部">踝部</button></div><strong id="scanStats"></strong><p id="scanHelp"></p>
 <select id="findings" aria-label="空间预警"></select><button id="locate">定位预警</button><button id="scan">重新检查</button>
 <h3>整模版本对比</h3>
 <p id="versionCaption"></p><p id="versionSummary"></p>
 <button id="versionOpen">并排查看两个版本</button>
 <details><summary>查看资源和几何变化</summary><pre style="white-space:pre-wrap" id="versionInfo"></pre></details>
 <p>生成页面时的快照。编辑后请导出草案并重新生成报告。</p>
 <dialog id="versions"><button id="versionClose" style="float:right">关闭</button>
 <h2>整模对照</h2>
 <select id="versionFocus" aria-label="变化位置"></select><button id="versionReset">全身复位</button>
 <div style="display:flex;justify-content:space-around"><b>${report.comparison?.external?'基线':'原始'}</b><b>${report.comparison?.candidate?'候选预估':'当前快照'}</b></div>
 <canvas id="versionCanvas" style="display:block;width:100%;height:min(58vh,580px);touch-action:none"></canvas>
 <p>拖动同步旋转，滚轮或双指缩放。橙色和青色大点标出对应变化位置。粉色点表示可比内部部件的最大位移顶点。</p></dialog>
 <h3>空间检查评分</h3>
 <strong id="grade"></strong><p id="changes"></p>
 <details><summary>逐经评分与预警变化</summary>
 <div style="overflow:auto"><table style="width:100%;text-align:center"><thead><tr><th>经脉</th><th>原始</th><th>当前</th><th>候选</th><th>预警数（含镜像）</th></tr></thead><tbody id="routeScores"></tbody></table></div>
 <p id="regressions"></p>
 <p>100 分减去每千个固定采样点与镜像对的加权预警数，最低 0 分。每处按超限倍数计，最高 3 分。仅用于同模型的工程对比，不代表医学准确率。候选为全部方案加入后的预估。</p></details>
 <h3>耳周、肩胸与口唇专项</h3>
 <p>每段分为 32 份复测。表中为最深内移和最大外移的有符号范围（模型毫米），仅供空间核对。</p>
 <div id="regions"></div>
 <div id="autoPanel"><h3>自动修正候选</h3>
 <p id="autoSummary"></p><select id="autoList" aria-label="候选轨迹"></select>
 <button id="seeAuto">预览这条轨迹</button><button id="saveAuto">导出全部候选草案</button>
 <details><summary>保留人工复核的位置</summary><ul id="skipped"></ul></details></div>
 <h3>优先复核区域</h3>
 <p>以预警点为中心，在 35 模型毫米内按距离累加超限倍数，单项上限 3 分。镜像差标出双侧。仅用于安排复核顺序。</p>
 <select id="heatKind" aria-label="热力图类型"><option value="">全部预警</option><option>悬空</option><option>穿模</option><option>急弯</option><option>镜像</option></select>
 <select id="heatRank" aria-label="优先检查位置"></select>
 <button id="heatBody">全身热力图</button><button id="heatOpen">聚焦选中区域</button>
 <h3>左右镜像对照</h3><p id="mirrorStats"></p>
 <select id="pairs" aria-label="双侧偏差排序"></select>
 <button id="leftPoint">查看左侧</button><button id="rightPoint">查看右侧</button>
 <p id="components"></p>
 </article><button id="draft">导出修改草案</button><button id="records">导出意见 JSON</button><button id="notes">导出位置 JSON</button>
 <span id="count" role="status"></span>
 <dialog id="editor"><button id="close" style="float:right">关闭</button><h2 id="heading"></h2>
 <div id="layout"><div><div id="stage"></div>
 <div ${report.precision?'':'hidden'}>
 <label><input type="checkbox" id="heatToggle">体表热力图</label>
 <span style="display:inline-block;width:80px;height:12px;background:linear-gradient(90deg,#265967,#ffcf54 33%,#ff3524)"></span> 0 → 1 → 3+ 分
 <details id="refLibrary"><summary>三维解剖标志库</summary>
 <select id="refList" aria-label="标志列表"></select>
 <select id="refLayer" aria-label="标志图层"><option value="body">体表</option><option value="bones">骨骼</option><option value="muscles">肌肉</option></select>
 <button id="refPick">模型取点</button><br>
 <input id="refName" maxlength="72" placeholder="标志名称">
 <select id="refKind" aria-label="标志类型"><option>表面</option><option>骨性</option><option>肌肉</option><option>肌腱参照</option></select>
 <input id="refBasis" maxlength="400" placeholder="来源及待复核说明">
 <button id="refSave">保存标志</button><button id="refRemove">移除所选</button>
 <button id="refExport">导出标志库</button><label>合并导入<input type="file" accept=".json" id="refImport"></label>
 <p id="refStatus" role="status"></p>
 <div id="assoc" hidden><b>与当前穴位关联</b>
 <p>先选有依据的骨性标志，或选两个人工肌腱参照点。模型无独立肌腱网格。修改或删除标志后须重新关联。</p>
 <select id="refEnd" aria-label="肌腱终点"></select><button id="associate">建立关联</button>
 <select id="assocList" aria-label="关联列表"></select><button id="assocRemove">移除关联</button>
 <p id="assocInfo" role="status"></p></div></details>
 <div id="lm" hidden><button id="lmFind">查找邻近骨骼和肌肉</button>
 <select id="lmList" aria-label="邻近结构"></select>
 <p id="lmInfo"></p><small>仅显示现有网格中距离最近的部件。连线为模型几何对照，不能用于人体定位或操作。</small></div>
 <br><label>体表<input type="range" id="skin" value="100"></label>
 <label>骨骼<input type="range" id="bones" value="0"></label>
 <label>肌肉<input type="range" id="muscles" value="0"></label>
 <button id="skinOnly">恢复体表</button><p id="layerStatus">图层仅作空间对照，配准待复核。</p></div>
 <div id="pathTools" hidden><select id="track" aria-label="轨迹"></select><select id="sample" aria-label="未绑定穴位的采样点"></select><div id="smoothPanel">
 <label>半径<select id="radius"><option>3</option><option>6</option><option>12</option></select> 点</label>
 <label>力度<select id="strength"><option value=".5">50%</option><option value=".25">25%</option><option value=".8">80%</option></select></label>
 <button id="previewSmooth">预览平滑</button><button id="applySmooth" disabled>加入草案</button><button id="cancelSmooth" disabled>取消预览</button><button id="revertSmooth" disabled>撤回本批</button>
 <p id="smoothSummary" role="status"></p></div>
 <p>仅调整未绑定穴位的采样点。请导出修改草案保留路径。</p></div><label>对照 <select id="compare"><option value="both">叠加 · 金色原线与青色修订</option><option value="old">仅原始</option><option value="new">仅修订</option></select></label><br><button id="reset">全景</button><button id="play">播放示意</button><button id="pick">标记候选</button><button id="undo">撤销候选</button>
 <div id="mirrorControls" hidden><label><input type="checkbox" id="mirror">显示对侧镜像（紫色）</label><span id="mirrorValue"></span></div><p id="branchStatus" hidden role="status"></p><p id="delta"></p><p>橙色为原体表点，青色为候选。拖动旋转、滚轮缩放。标记时在同侧体表点击或拖动。仅供模型复核。</p></div>
 <div><p id="criteria"></p><div id="refs"></div>
 <form id="form">
 <label>复核人代号<input name="reviewer" required maxlength="48"></label>
 <label>日期<input type="date" name="date" required></label>
 <label>状态<select name="status">${states.map(s=>'<option>'+s+'</option>').join('')}</select></label>
 <label>依据与条款<textarea name="basis" rows="2"></textarea></label>
 <label>复核意见<textarea name="opinion" required rows="3" maxlength="800"></textarea></label>
 <button>追加意见</button><span id="result" role="status"></span>
 </form></div></div></dialog>
 <script id="payload" type="application/json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`
 return dashboard({...report,label:report.scope==='center'?'专业复核中心':'肺经课',panel}).replace('</html>',()=>'<script>'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script></html>')
}
