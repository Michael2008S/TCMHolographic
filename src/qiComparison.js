import {qiSource} from './qiDirections.js'
import {breathingSource,breathingNote} from './studyMotion.js'

export const distinction='气机的“出入”和呼吸的“吸呼”没有已证实的一一对应关系。不能用膈肌的位置判断气机。'
export const traditionalQi='升、降、出、入描述传统理论中的运动趋向。图例把上下和内外分开画，切换方向只改变图例。'
export const observeBreath='切换呼气末与吸气末，以胸椎为参照看膈肌和肋骨。也可以切到心肺，比较两侧肺的变化。'
export const qiExamples={cage:{name:'胸廓与膈肌',focus:31},pulmonary:{name:'双肺与膈肌',focus:19}}
const source=({url,label})=>'<a target="_blank" rel="noreferrer" href="'+url+'">'+label+' ↗</a>'
export function qiComparison(){
 return '<section id="qiComparison"><p class="separate">'+distinction+'</p><button id="qiSkip">跳到现代解剖 ↓</button>'+
  '<article><h3>传统意象 · 读箭头</h3><p>'+traditionalQi+'</p>'+source(qiSource)+
  '<div><button id="qiTraditional">查看升降出入</button></div></article>'+
  '<article><h3 id="qiAnatomy" tabindex="-1">现代解剖 · 看结构</h3><p>'+breathingNote+'</p>'+source(breathingSource)+
  '<p>'+observeBreath+'</p><div>'+Object.entries(qiExamples).map(([key,item])=>
    '<button data-qi-study="'+key+'">'+item.name+'</button>').join('')+'</div></article></section>'
}
