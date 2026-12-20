import {qiNote} from './qiDirections.js'
import {relation} from './relations.js'

export const symbols={
 off:'隐藏意象',duality:'阴阳 · 明暗交替',vitality:'气血 · 双带交织',qi:'气机 · 升降出入',generate:'五行 · 相生',restrain:'五行 · 相克',combined:'阴阳气血五行 · 联动'
}
export const symbolicPreset={skin:.38,muscle:0,bone:.04,vessel:0,nerve:0,organ:.58,meridian:'none'}
export function cycle(style,t){
 const k=((t%1)+1)%1
 const kind=style==='restrain'||style==='combined'&&k>=.5?1:0
 const f=(style==='combined'?10:5)*k
 const index=Math.floor(f+1e-8)%5
 const pair=relation(kind,index)
 return {index,kind,next:(index+1+kind)%5,pair,step:(f+1e-8)%1,
   yin:style==='duality'||style==='combined',
   qi:style==='vitality'||style==='combined',
   ring:['generate','restrain','combined'].includes(style)}
}
export function configureSymbol(state,style,reduced){
 if(!Object.hasOwn(symbols,style))return
 state.symbol=style;state.phase=0;state.moving=!reduced
}
export function theoryMenu(state){
 const id=state.symbol||'off'
 const choices=Object.entries(symbols).map(([key,label])=>`<option value="${key}" ${key===id?'selected':''}>${label}</option>`).join('')
 return `<section class="tradition">
 <label>中医意象<select id="symbolLayer">${choices}</select></label>
 ${id!=='off'?`<label>意象浓度<input id="symbolPower" type="range" min="10" max="100" value="${Math.round((state.ink??1)*100)}"><output>${Math.round((state.ink??1)*100)}%</output></label>
 <small>${id==='qi'?qiNote:'冷暖明暗象征阴阳，金、朱光带象征气血。五色圆标按五行关系点亮。颜色、方向和节律均为艺术设计，不能反映生理状态。'}</small>
 <button id="symbolFit">全身构图</button> <button id="symbolAbout">图例与出处</button>`:''}</section>`
}
export const readingKey=`<p>这是传统理论的视觉解读，图形节奏、光照和方向由创作者编排。没有使用个人数据。</p>
 <h3>阴阳与气血</h3><p>冷暖两种光在体表交替，借对比和消长表现阴阳。金色和朱色两组光带从四肢向身旁延伸，用交织表现气血。光带悬在人体周围，与解剖血管和体表经线分开。</p>
 <h3>五行联动</h3><p>轮换点亮肝木、心火、脾土、肺金、肾水。依次连线对应相生，间隔一位连线对应相克，联动模式依次演示两轮。人体上的光点按模型包围盒中心投影，只为辅助观察。</p>`
