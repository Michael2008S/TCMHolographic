import pack from '../data/paths.json' with {type:'json'}
import {book} from './knowledge.js'
export const routes=pack.routes
export const codes=routes.map(r=>r.id)
export const channels=Object.fromEntries(routes.map((r,i)=>{
 const points=i===0?book.model.points:r.sides[0].marks.map(({id,name})=>({id,name,nodes:[id+'_L',id+'_R']}))
 return [r.id,{...r,points,index:i,next:routes[(i+1)%12],partner:routes[i^1],prev:routes[(i+11)%12]}]
}))
export const colors=['#ffc569','#70e5de','#ff9778','#f8d978','#ff7777','#b8a1ff','#6fb8ff','#82dfae','#ef92d8','#68d9ff','#c2e47a','#f9af6f']
export function lookup(q){
 const term=q.normalize('NFKC').toUpperCase().replace(/[ _-]/g,'')
 if(/十二经[脉络]?|全部经脉|全身经络/.test(term))return {id:'all'}
 const side=term.includes('右')?'R':'L'
 for(const r of Object.values(channels).slice(1)){
   const index=r.points.findIndex(p=>term.includes(p.name)||new RegExp('(^|[^A-Z])'+p.id+'(?![0-9])').test(term))
   if(index>=0)return {id:r.id,index,side}
 }
 for(const r of Object.values(channels).slice(1)){
   if(term===r.id||term.includes(r.name.slice(3))||term===r.name.slice(0,-1))return {id:r.id,side}
 }
}
export function menu(active){
 return '<div class="routeGrid">'+routes.map(({id,name},i)=>'<button data-channel="'+id+'" aria-pressed="'+(id===active)+'"><b style="color:'+colors[i]+'">'+id+'</b>'+name+'</button>').join('')+'</div>'
}
export function routeInfo(r){
 return '<h3>'+r.name+'</h3><p>'+r.summary+'</p><p>体表穴位按编号选录。交接提示按传统理论列出，深部与未建模的分支仅用文字说明。</p><p>空间标注为人工选取的教学示意，经模型表面投影，尚待专业复核。</p>'
}
export const references=[
 ['广西中医药大学 · 经络腧穴学实验指导',book.sources.GX.url],
 ['广西中医药大学 · 针灸学教学大纲','https://www.gxtcmu.edu.cn/zjtn/jysjs/zjtncfjfx/jxyhygl1/zjx/72xsgsyzydwzyzxyjhxl/jxdg10/content_26031'],
 ['北京中医药大学 · 循行走向与衔接','https://jxjyxb.bucm.edu.cn/BZYAttachs/courseware/zhenjiuxue/a1/a1_4.htm']
]
export const sourceLinks=references.map(([name,url])=>'<article><a target="_blank" rel="noreferrer" href="'+url+'">'+name+' ↗</a></article>').join('')
