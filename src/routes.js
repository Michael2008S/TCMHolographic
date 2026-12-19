import pack from '../data/paths.json' with {type:'json'}
import {book} from './knowledge.js'
// Display-only lip contour fitted to the original Body mesh. Preserve GV26–28,
 // the raw path file and all stored face annotations, including the GV28 proxy.
export function lipContour(r){
 if(r.id!=='GV')return r
 const side=r.sides[0],marks=side.marks,at=marks.find(m=>m.id==='GV27')?.at
 const line=side.line.slice()
 const source=[[0,.634757,.150383],[0,.630226,.150447],[0,.634096,.142473]]
 if(!source.every((p,i)=>p.every((v,j)=>line[at+i-1]?.[j]===v))||
    marks.some(m=>Math.abs(at-m.at)===1)||marks.at(-1).id!=='GV28')return r
 line[at-1]=[0,.634757,.151983]
 line[at+1]=[0,.628296,.142073]
 return {...r,sides:[{...side,line}]}
}
export const routes=pack.routes.map(lipContour)
export const codes=routes.map(r=>r.id)
export const channels=Object.fromEntries(routes.map((r,i)=>{
 const points=i===0?book.model.points:r.sides[0].marks.map(({id,name})=>({id,name,nodes:r.midline?[id+'_M']:[id+'_L',id+'_R']}))
 return [r.id,{...r,points,index:i,next:r.midline?routes[i^1]:routes[(i+1)%12],partner:r.midline?null:routes[i^1],prev:r.midline?null:routes[(i+11)%12]}]
}))
// The side on a path is anatomical. LI crosses the midline at its last
// marker. A route or an unspecified index denotes its starting side.
export function routeSide(r,side,from=null,to=null){
 if(r.midline)return 'M'
 if(!['L','R'].includes(side))return
 const last=r.points.length-1
 return r.id==='LI'&&(from===last)!==(to===last)?(side==='L'?'R':'L'):side
}
export const colors=['#ffc569','#70e5de','#ff9778','#f8d978','#ff7777','#b8a1ff','#6fb8ff','#82dfae','#ef92d8','#68d9ff','#c2e47a','#f9af6f','#fed78b','#e6bcff']
export function lookup(q){
 const term=q.normalize('NFKC').toUpperCase().replace(/[ _-]/g,'').replace(/^SJ(?=\d)/,'TE').replace(/^DU(?=\d)/,'GV').replace(/^REN(?=\d)/,'CV')
 if(/十四经|任督|督任/.test(term))return {id:'central'}
 if(/十二经[脉络]?|全部经脉|全身经络/.test(term))return {id:'all'}
 const side=term.includes('右')?'R':'L'
 for(const r of Object.values(channels).slice(1)){
   const index=r.points.findIndex(p=>term.includes(p.name)||new RegExp('(^|[^A-Z])'+p.id.replace('+','\\+')+'(?![0-9+])').test(term))
   if(index>=0)return {id:r.id,index,side:r.midline?'M':side}
 }
 for(const r of Object.values(channels).slice(1)){
   if(term===r.id||term.includes(r.midline?r.name:r.name.slice(3))||(!r.midline&&term===r.name.slice(0,-1)))return {id:r.id,side}
 }
}
export function menu(active){
 return '<div class="routeGrid">'+routes.slice(0,12).map(({id,name},i)=>'<button data-channel="'+id+'" aria-pressed="'+(id===active)+'"><b style="color:'+colors[i]+'">'+id+'</b>'+name+'</button>').join('')+'</div>'
}
export function routeInfo(r){
 return '<h3>'+r.name+'</h3><p>'+r.summary+'</p><p>按国标编号展示。交接提示按传统理论列出，深部与未建模的分支仅用文字说明。</p><p>空间标注为人工选取的教学示意，经模型表面投影，尚待专业复核。</p>'
}
export const references=[
 ['GB/T 12346—2021 · 经穴名称与定位','https://www.ntcamsac.ac.cn/upload/std_info/202306192125376309.pdf'],
 ['广西中医药大学 · 经络腧穴学实验指导',book.sources.GX.url],
 ['广西中医药大学 · 针灸学教学大纲','https://www.gxtcmu.edu.cn/zjtn/jysjs/zjtncfjfx/jxyhygl1/zjx/72xsgsyzydwzyzxyjhxl/jxdg10/content_26031'],
 ['北京中医药大学 · 循行走向与衔接','https://jxjyxb.bucm.edu.cn/BZYAttachs/courseware/zhenjiuxue/a1/a1_4.htm']
]
export const sourceLinks=references.map(([name,url])=>'<article><a target="_blank" rel="noreferrer" href="'+url+'">'+name+' ↗</a></article>').join('')
