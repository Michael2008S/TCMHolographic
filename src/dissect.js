import {catalog,entries,groups,systems} from './organs.js'
export const selected=i=>systems[i][1].split(' ')
export function anatomyPanel(l) {
 const keys=l.selected,id=keys.length===1?keys[0]:null
 const system=systems.find(([_,list])=>list===keys.join(' '))
 const title=id?entries[id].label:system?system[0]+' · 分层观察':'组合观察'
 const pills=systems.map(([name,list],i)=>'<button data-sys="'+i+'" aria-pressed="'+(system?.[0]===name)+'">'+name+'</button>').join('')
 const rows=catalog.map(([key,name,color])=>'<button class="tissue" data-organ="'+key+'" aria-pressed="'+keys.includes(key)+'"><i style="background:'+color+'"></i>'+name+'</button>').join('')
 return {title,html:'<div class="atlasTabs">'+pills+'</div><div class="heroRow"><h3>'+title+'</h3><button id="mix" aria-pressed="'+l.mix+'">'+(l.mix?'多选已开':'多选叠加')+'</button></div>'+
 (keys.every(k=>['hands','palm','feet','sole'].includes(k))?'<button id="changeSide" class="atlasLink related">人体'+(l.closeSide==='R'?'右':'左')+'侧特写　⇄　切换侧别</button>':'')+
 '<p class="note">'+(keys.some(k=>['armFlow','legFlow','arteries','veins'].includes(k))?'仅选取部分血管段，各段独立显示。':'')+(keys.includes('lungs')?'肺外形为估算轮廓。':'')+(keys.includes('nerves')?'仅含视神经、视交叉等局部结构。':'')+(l.mix?'点选下方结构可增减图层。':'点选模型内的结构或下方名称可单独查看。')+'跨模型配准待复核。</p>'+
 '<label class="fadeLabel">体表透明度<input id="opacity" type="range" min="0" max="100" value="'+Math.round(100-100*l.opacity)+'"><span>'+Math.round(100-100*l.opacity)+'%</span></label>'+
 '<div class="tissues">'+rows+'</div>'}
}
export function anatomyInfo(l){
 return '<p>BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. 从两个 4.0 数据集选择部件，简化、分段配准至本课体表。图层仅含选定部件。</p><a target="_blank" rel="noreferrer" href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html">BodyParts3D 数据集</a>　<a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">许可</a>'+l.selected.map(k=>'<article><h3>'+entries[k].label+'</h3>'+(k==='lungs'?'<p>顺应两侧支气管树外形绘制的估算轮廓，未使用实测的肺表面或分叶。</p>':'<details><summary>'+groups[k].items.length+' 个部件 · 查看来源编号</summary>'+groups[k].items.map(([id,fma,en])=>'<p>'+id+' · '+fma+'<br>'+en+'</p>').join('')+'</details>')+'</article>').join('')
}
