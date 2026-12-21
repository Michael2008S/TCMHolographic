import {studyPanel,studyTabs} from './detailPanel.js'
import {rhythmTitle} from './structures.js'
import {limbFor} from './limbs.js'
import {catalog,entries,groups,systems} from './organs.js'
import {makerText as say} from './creatorLanguages.js'
import {swatches,breakdown,segments,regionalLayers,oppositePiece} from './segments.js'

export function makePlate(keys,solo=-1,spread=100){
  return {pieces:breakdown(keys,entries),solo,spread,animate:true}
}
function sourceControls(pieces,solo,context){
 const part=pieces[solo],peer=oppositePiece(pieces,solo)
 const n=pieces.length
 const controls=!part?'':'<div class="sliceBox">'+
   '<button id="anatomyPrev">'+say('上一项','Previous')+'</button>'+
   (peer<0?'':'<button data-part="'+peer+'">'+say('对侧','Other side')+'</button>')+
   '<button id="anatomyNext">'+say('下一项','Next')+'</button>'+
   '<button id="inPlace" aria-pressed="'+!!context+'">'+(context?say('单独看','Isolate'):say('看原位参照','Show context'))+'</button></div>'
 return controls+'<p class="note">'+(part?part.english+' · '+(solo+1)+' / '+n+'<br>':'')+
   say('只列已收录部件。左右按人体自身，原位参照按同组网格显示。分组和位置待复核。','Selected structures only. Left and right follow the body. Context shows the same group. Placement and labels pending review.')+'</p>'
}
function platePanel({pieces,solo,spread,context}){
  const part=pieces[solo]
  const index=pieces.map(({label},n)=>`<button class="tissue" type="button" data-part="${n}" aria-pressed="${n===solo}"><i style="background:${swatches[n%swatches.length]}"></i>${label}</button>`).join('')
  return `<section class="platePanel">
    <div class="heroRow"><h3>${part?.label||(pieces.length>1?'结构拆解':pieces[0].label)}</h3><button id="plateBtn" class="atlasLink">返回原位</button></div>
    ${part?`<section class="sliceBox"><button id="allParts">显示全部</button><span>${part.items.length} 个来源部件</span></section>`:
    pieces.length>1?`<section class="sliceBox"><label>分离<input id="partSpread" type="range" min="0" max="100" value="${spread}"><output>${spread}%</output></label><button data-spread="0">合拢</button><button data-spread="100">展开</button><span>点模型可单独观察</span></section>`:''}
    ${pieces[0].base?sourceControls(pieces,solo,context):''}
    <div class="tissues">${index}</div>
    <p class="note">各组保持原比例和朝向，分开后的位置仅为展示。颜色用于区分部件。${pieces.some(s=>s.id==='heart')?'心腔网格表示腔内空间。':''}${pieces.some(s=>s.id==='lungs')?'肺部为估算外形。':''}</p>
    ${part?`<details class="partIds"><summary>查看部件编号</summary>${part.items.map(item=>`<p>${item.source} · ${item.fma}<br>${item.name}</p>`).join('')}</details>`:''}
   </section>`
}
export const selected=i=>systems[i][1].split(' ')
export function anatomyPanel(l) {
 const keys=l.selected,id=keys.length===1?keys[0]:null
 const system=systems.find(([_,list])=>list===keys.join(' '))
 const available=keys.filter(k=>regionalLayers.includes(k))
 const subdivisions=!id&&available.length?'<div class="sliceBox"><b>'+say('分组拆解','Inspect group')+'</b>'+available.map(k=>'<button data-inspect-layer="'+k+'">'+entries[k].label+'</button>').join('')+'</div>':''
 const title=id?entries[id].label:system?system[0]+' · 分层观察':rhythmTitle(keys)||'组合观察'
 if(l.plate?.study)return studyPanel(l)
 if(l.plate)return {title,html:platePanel(l.plate)}
 const pills=systems.map(([name,list],i)=>'<button data-sys="'+i+'" aria-pressed="'+(system?.[0]===name)+'">'+name+'</button>').join('')
 const rows=catalog.map(([key,name,color])=>'<button class="tissue" data-organ="'+key+'" aria-pressed="'+keys.includes(key)+'"><i style="background:'+color+'"></i>'+name+'</button>').join('')
 return {title,html:studyTabs()+'<div class="atlasTabs">'+pills+'</div><div class="heroRow"><h3>'+title+'</h3><button id="mix" aria-pressed="'+l.mix+'">'+(l.mix?'多选已开':'多选叠加')+'</button></div>'+
 (limbFor(keys)?'<button id="changeSide" class="atlasLink related">人体'+(l.closeSide==='R'?'右':'左')+'侧特写　⇄　切换侧别</button>':'')+
 `<section class="sliceBox"><button id="sliceBtn" aria-pressed="${!!l.slice}">${l.slice?'退出剖面':'局部剖面'}</button>
 <button id="plateBtn" aria-pressed="false">${id&&!segments(id).length?'单独观察':'结构拆解'}</button>
 ${keys.some(k=>['arteries','airway'].includes(k))?'<button id="enterTube">内部漫游</button>':''}
 ${l.slice?`<select id="sliceAxis" aria-label="剖面方向">${[['z','冠状 · 前后'],['x','矢状 · 左右'],['y','横断 · 上下']].map(([k,name])=>`<option value="${k}" ${k===l.slice.axis?'selected':''}>${name}</option>`).join('')}</select>
 <label>切入<input id="sliceDepth" type="range" min="0" max="98" value="${l.slice.depth}"><output>${l.slice.depth}%</output></label>
 <small>金色标出模型切缘。仅显示已有表面，空白处不代表真实空腔。</small>`:'<small>沿三个方向切开当前图层</small>'}</section>`+
 subdivisions+'<p class="note">'+(keys.some(k=>['armFlow','legFlow','arteries','veins'].includes(k))?'仅选取部分血管段，各段独立显示。':'')+(keys.includes('lungs')?'肺外形为估算轮廓。':'')+(keys.includes('nerves')?'仅含视神经、视交叉等局部结构。':'')+(l.mix?'点选下方结构可增减图层。':'点选模型内的结构或下方名称可单独查看。')+'跨模型配准待复核。</p>'+
 '<label class="fadeLabel">体表透明度<input id="opacity" type="range" min="0" max="100" value="'+Math.round(100-100*l.opacity)+'"><span>'+Math.round(100-100*l.opacity)+'%</span></label>'+
 '<div class="tissues">'+rows+'</div>'}
}
export function anatomyInfo(l){
 return '<p>BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. 从两个 4.0 数据集选择部件，简化、分段配准至本课体表。图层仅含选定部件。</p><a target="_blank" rel="noreferrer" href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html">BodyParts3D 数据集</a>　<a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">许可</a>'+l.selected.map(k=>'<article><h3>'+entries[k].label+'</h3>'+(k==='lungs'?'<p>顺应两侧支气管树外形绘制的估算轮廓，未使用实测的肺表面或分叶。</p>':'<details><summary>'+groups[k].items.length+' 个部件 · 查看来源编号</summary>'+groups[k].items.map(([id,fma,en])=>'<p>'+id+' · '+fma+'<br>'+en+'</p>').join('')+'</details>')+'</article>').join('')
}
