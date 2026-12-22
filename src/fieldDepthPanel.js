import {pairProjection,viewDirection} from './fieldDepth.js'

export const depthGuide=say=>say('小图只取这两项。白色表示投影重叠，点击可查看离所点最近的重叠处。只比较该视线上各自最近的面，不能断定接触。细小分支可能漏采。','Only the two chosen parts. White marks shared projections. Tap to inspect the nearest overlap. Only the nearest face of each part on that ray is compared. This cannot establish contact. Fine branches may be missed.')
export function depthMenu(say){
 return `<details id="fieldDepth">
 <summary>${say('腕部与腰髋 · 谁在前面？','Wrist and hip · Which is nearer?')}</summary>
 <div class="fieldNav"><button id="nearWrist">${say('腕部近看','Wrist detail')}</button>
 <button id="nearHip">${say('腰髋近看','Hip detail')}</button>
 <button id="nearSwap">${say('两项换侧','Swap sides')}</button>
 <button id="nearTurn">${say('反向看','Reverse view')}</button></div>
 <p id="depthTitle"></p>
 <p id="depthFaces" role="status"></p>
 <button id="depthPick" aria-label="${say('点白色投影，核对同一视线上的两个网格面','Pick a white projection to check two faces on one ray')}"><canvas aria-hidden="true"></canvas></button>
 <p id="depthReport"></p>
 <p>${depthGuide(say)}</p>
 </details>`
}

export function fieldDepthPanel(root,{model,say,name,view,state,near,swap,reverse,onMark}){
 const el=id=>root.querySelector('#'+id)
 const details=el('fieldDepth'),canvas=el('depthPick').querySelector('canvas')
 const context=canvas.getContext('2d'),marker=el('fieldRay'),main=el('fieldCanvas')
 const button=el('depthPick'),title=el('depthTitle'),report=el('depthReport'),label=el('depthFaces')
 let result,timer
 function draw(sample){
   const {rgb,w,h}=result
   canvas.width=w;canvas.height=h
   button.style.width=Math.min(w,210*w/h)+'px'
   context.putImageData(new ImageData(rgb,w,h),0,0)
   marker.hidden=!sample
   label.textContent=''
   result.sample=sample?{...sample,marked:true}:null
   onMark()
   if(!sample)return
   const {u,v,near,points}=sample
   marker.style.left=(main.offsetLeft+main.clientWidth*u)+'px'
   marker.style.top=(main.offsetTop+main.clientHeight*v)+'px'
   context.beginPath()
   context.arc(u*w,v*h,11,0,Math.PI*2)
   context.strokeStyle='#031c22';context.lineWidth=5;context.stroke()
   context.strokeStyle='white';context.lineWidth=2;context.stroke()
   const lines=points.map(({part,face})=>name(part)+' · ZA-'+part.id+' · '+say('简化面 ','simplified face ')+face)
   label.textContent=(near===2?say('两者在此采样精度下接近。','Indistinguishable at this precision.'):
     say('圆圈内更靠近镜头的是','Nearer at the circle · ')+name(points[near].part))+'\n'+lines.join('\n')
 }
 function update(){
   clearTimeout(timer)
   if(!details.open||!root.isConnected)return
   details.removeAttribute('aria-busy')
   const {current,pin}=state()
   const pair=pin&&pin!==current,pose=view.projection()
   el('nearSwap').disabled=el('fieldOther').disabled||!pair
   title.textContent=viewDirection(pose.direction,say)+' · '+name(current)+(pair?' / '+name(pin):'')
   button.hidden=!pair
   if(!pair){
     label.textContent=''
     report.textContent=say('请先选腕部或腰髋，也可以固定参照后另选一项。','Choose a wrist or hip view, or pin one part and select another.')
     return
   }
   result=pairProjection(model.geometry,current,pin,pose)
   button.disabled=!result.overlap
   const {hits,overlap}=result
   report.textContent=hits.includes(0)?say('当前取景未同时采到两项，请点定位或选近看。','Both parts were not sampled. Fit or try a detail view.'):
     !overlap?say('当前角度未采到重叠，可旋转再看。','No shared samples at this angle. Try rotating.'):
     say('重叠采样点 ','Shared samples ')+overlap+' · '+say('金色在前 ','Gold nearer ')+result.near[0]+' · '+say('青色在前 ','Teal nearer ')+result.near[1]+
       (result.near[2]?' · '+say('难分 ','Unresolved ')+result.near[2]:'')
   draw(result.pick())
 }
 function changed(){
   clearTimeout(timer)
   result=null
   marker.hidden=true
   onMark()
   if(details.open){
     details.setAttribute('aria-busy','true')
     timer=setTimeout(update,95)
   }
 }
 button.onclick=e=>{
   if(!result)return
   const b=canvas.getBoundingClientRect()
   draw(e.detail?result.pick((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height):result.pick())
 }
 el('nearWrist').onclick=()=>near('wrist')
 el('nearHip').onclick=()=>near('hip')
 el('nearSwap').onclick=()=>swap()
 el('nearTurn').onclick=reverse
 details.ontoggle=changed
 return {changed,read:()=>details.open&&result,dispose:()=>clearTimeout(timer)}
}
