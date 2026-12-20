// A direction diagram in its own plane. Positions and colors are design
// decisions. Nothing in this key is a vessel, airway or meridian mapping.
export const qiSource={type:'传统理论',label:'脏腑气机升降出入理论探微',url:'https://xblc.bucm.edu.cn/en/article/10177361/'}
export const qiNote='升降说上下，出入说内外。箭头只示意传统概念的方向，不代表真实气流、血流或经络路径。先后顺序和速度由演示设定。'
export const directions=[
 {name:'升',text:'由下向上',glyph:'↑',color:'#ffca76',mark:[-.44,.558],arrows:[[[-.44,-.015],[-.44,.406]]]},
 {name:'降',text:'由上向下',glyph:'↓',color:'#83dcff',mark:[.44,.558],arrows:[[[.44,.406],[.44,-.015]]]},
 {name:'出',text:'由内向外',glyph:'← →',color:'#ffac95',mark:[-.418,-.294],arrows:[-1,1].map(d=>[[d*.224,-.16],[d*.612,-.16]])},
 {name:'入',text:'由外向内',glyph:'→ ←',color:'#7ff6cf',mark:[.418,-.626],arrows:[-1,1].map(d=>[[d*.612,-.492],[d*.224,-.492]])}
]
export function qiStage(phase){
 const f=(phase-Math.floor(phase))*directions.length,index=Math.floor(f)
 return {...directions[index],index,progress:f-index}
}
export function qiLegend(phase){
 const current=qiStage(phase).index
 return '<section id="qiLegend"><p>'+qiNote+'</p><div class="qiDirections">'+
   directions.map(({name,text,glyph,color},i)=>'<button data-qi-index="'+i+'" aria-pressed="'+(current===i)+'" style="--qi-color:'+color+'"><span aria-hidden="true">'+glyph+'</span><b>'+name+'</b>'+text+'</button>').join('')+
   '</div><small>点任一方向可定格。点「下一步」依次切换，点「播放」连续观看。</small>'+
   '<button class="atlasLink" id="qiContrast">对照现代呼吸模型 →</button><p><a href="'+qiSource.url+'" target="_blank" rel="noreferrer">传统理论出处 · '+qiSource.label+' ↗</a></p></section>'
}
