import {bonePairs,localBones,fitBone,boneImages} from './boneFit.js'
import {fieldAxes,fieldProjection} from './fieldPlanes.js'
import {zaUrl,zaLicense} from './zaParts.js'

const boneLink='https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-7.html'
export function boneMenu(say){
 return `<details id="boneCheck"><summary>${say('对照两套模型 · 手足骨','Match hand and foot bones')}</summary>
 <div class="boneControls">
  <div class="boneSelect"><select id="boneGroup" aria-label="${say('哪一侧手足','Hand or foot and side')}">
   <option value="hands/L">${say('左手','Left hand')}</option><option value="hands/R">${say('右手','Right hand')}</option>
   <option value="feet/L">${say('左足','Left foot')}</option><option value="feet/R">${say('右足','Right foot')}</option>
  </select><select id="boneItem" aria-label="${say('同名骨','Matched bone')}"></select></div>
  <div class="fieldNav boneLayers">${[['合看','Both'],['全身','Body'],['课程','Atlas']].map(([zh,en],i)=>'<button data-fit-layer="'+i+'">'+say(zh,en)+'</button>').join('')}</div>
  <p id="boneError" role="status"></p>
  <button id="boneRetry" hidden>${say('重新载入课程网格','Retry atlas mesh')}</button>
  <p id="boneScore" aria-live="polite"></p>
  <button id="boneShow" disabled>${say('回到全身图看这块骨','Locate on the body')}</button>
  <p>${say('同名骨在两套模型里有何不同？切换方向，观察边缘和两个中心标记。','How does the same bone differ? Switch views to compare outlines and center marks.')}</p>
  <details id="boneHow"><summary>${say('如何对齐，怎样读偏差','Alignment and differences')}</summary>
   <p>${say('用同侧其他骨的外接盒中心估算旋转、平移和统一比例，再看选中的骨。圆圈与方框代表原中心的位置。浅色只表示投影重合。','Other bone centers on the same side determine rotation, translation and a uniform scale. A ring and a square mark the original box centers. Pale areas show overlap in projection only.')}</p>
   <label><input type="checkbox" id="boneInclude"> ${say('让这块骨也参与拟合','Also fit the selected bone')}</label>
   <p>${say('中心差按课程组中心外接盒的对角线折算。仅在这张对照图中变换。模型来源和姿势不同，位置待复核。不能据此定位经脉、穴位或判断组织接触。','The center gap is a percentage of the diagonal of the box enclosing the atlas centers. The transform affects this diagram alone. Sources and poses differ. Alignment awaits review. It cannot locate a channel or point, or establish tissue contact.')}</p>
   <p id="boneMeta"></p>
   <p><a target="_blank" rel="noreferrer" href="${zaUrl}">Z-Anatomy</a> · Lluís Vinent Juanico · <a target="_blank" rel="noreferrer" href="${zaLicense}">CC BY-SA 4.0</a><br><a target="_blank" rel="noreferrer" href="${boneLink}">BodyParts3D</a> © The Database Center for Life Science · <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a><br>${say('已简化、局部配准、投影着色。','Simplified, locally aligned and colored projections.')}</p>
  </details>
 </div>
 </details>`
}
function paint(canvas,data,fit,axis,mode){
 const ctx=canvas.getContext('2d'),{size,field,course}=data
 const pixels=ctx.createImageData(size,size)
 for(let i=0;i<pixels.data.length;i+=4){
   const a=mode===2?0:field[i]/255,b=mode===1?0:course[i]/255
   if(!a&&!b)continue
   const color=a&&b?[231,241,237]:a?[254,193,87]:[60,223,210]
   const light=a&&b?(a+b)/2:a+b
   for(let j=0;j<3;j++)pixels.data[i+j]=color[j]*light
   pixels.data[i+3]=255
 }
 ctx.putImageData(pixels,0,0)
 const xy=p=>fieldProjection(fit.frame,fieldAxes[axis],p.toArray()).map(x=>x*size)
 const [x,y]=xy(fit.at),[u,v]=xy(fit.goal.center)
 const stroke=color=>{
   ctx.strokeStyle='#05151e';ctx.lineWidth=7;ctx.stroke()
   ctx.strokeStyle=color;ctx.lineWidth=3.5;ctx.stroke()
 }
 if(mode===0){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);stroke('#f0f9ff')
 }
 if(mode!==1){ctx.beginPath();ctx.rect(u-7,v-7,14,14);stroke('#3cdfd2')}
 if(mode!==2){ctx.beginPath();ctx.arc(x,y,16,0,2*Math.PI);stroke('#fec157')}
}
export function boneCompare(root,model,say,name,geometryFor,active,locate){
 const el=id=>root.querySelector('#'+id)
 const panel=el('boneCheck'),group=el('boneGroup'),menu=el('boneItem'),include=el('boneInclude')
 const host=document.createElement('div')
 host.id='bonePreview';host.hidden=true
 host.innerHTML=`<div class="boneTop"><span id="boneTitle"></span><button id="boneClose">${say('返回','Back')}</button></div>
 <canvas width="512" height="512"></canvas>
 <div class="boneKey"><span>○ ${say('全身','Body')}</span> <span>□ ${say('课程','Atlas')}</span> <span>${say('浅色重合','Pale overlap')}</span></div>
 <div class="boneAxes">${[['正面','Front'],['右侧','Right'],['上方','Top']].map(([cn,en],i)=>'<button data-fit-axis="'+i+'">'+say(cn,en)+'</button>').join('')}</div>`
 root.querySelector('.fieldView').append(host)
 const canvas=host.querySelector('canvas')
 const text=(id,value)=>el(id).textContent=value
 const check=()=>active()&&panel.isConnected&&panel.open
 let token=0,axis=0,mode=0,rows,fit,data,selected
 const controls=(type,value)=>{
   for(const b of root.querySelectorAll('[data-fit-'+type+']')){
     const i=+b.getAttribute('data-fit-'+type)
     b.setAttribute('aria-pressed',String(i===value))
     b.disabled=!fit
     b.onclick=()=>{
       if(type==='axis'){axis=i;data=null}
       else mode=i
       draw()
     }
   }
 }
 function draw(){
   controls('axis',axis);controls('layer',mode)
   const option=menu.selectedOptions[0]?.textContent||''
   text('boneTitle',option)
   el('boneShow').disabled=!fit
   canvas.hidden=!fit
   if(!fit){text('boneScore','');text('boneMeta','');return}
   data??=boneImages(fit,axis,canvas.width)
   paint(canvas,data,fit,axis,mode)
   const pct=(100*fit.error/fit.span).toFixed(1)+'%'
   const n=fit.controls
   canvas.setAttribute('aria-label',option+' · '+host.querySelector('[aria-pressed=true]').textContent+' · '+pct)
   text('boneScore',say((fit.hold?'另 ':'共 ')+n+' 块参照，中心差占跨度 '+pct+'。',
     (fit.hold?'Fit to '+n+' other bones.':'Fit to all '+n+' bones.')+' Center gap is '+pct+' of the group span.'))
   text('boneMeta','ZA-'+fit.field.id+' · '+fit.course.source+' · '+fit.course.fma+' · '+say('比例','Scale')+' ×'+Math.cbrt(fit.matrix.determinant()).toFixed(3))
 }
 function refresh(){
   if(!rows||!check())return
   fit=fitBone(model,rows,+menu.value,!include.checked)
   data=null;draw()
 }
 async function change(target){
   const seq=++token
   const [id,side]=group.value.split('/')
   rows=fit=data=null
   menu.replaceChildren();include.checked=false;include.disabled=menu.disabled=true
   el('boneRetry').hidden=true
   text('boneError',say('正在载入课程参照…','Loading atlas reference…'))
   draw()
   try{
     const pairs=bonePairs(model.items,id,side)
     for(const [i,p] of pairs.entries())menu.add(new Option(name(p.field),String(i)))
     menu.value=String(Math.max(0,pairs.findIndex(p=>p.field===target)))
     const geo=await geometryFor(id)
     if(!check()||seq!==token)return
     rows=localBones(model,geo,id,side)
     include.disabled=menu.disabled=false
     text('boneError','')
     refresh()
   }catch{
     if(!check()||seq!==token)return
     fit=rows=null;draw()
     text('boneError',say('未能核对这组网格，原模型没有改动。','Could not check these meshes. Your model is unchanged.'))
     el('boneRetry').hidden=false
   }
 }
 panel.ontoggle=()=>{
   if(!active())return
   token++
   root.classList.toggle('matching',panel.open)
   host.hidden=!panel.open
   if(!panel.open){
     rows=fit=data=null
     menu.replaceChildren()
     el('boneShow').disabled=true
     el('boneHow').open=false
     draw()
     return
   }
   axis=mode=0
   group.value=(['leg','thigh','foot'].includes(selected.region)?'feet':'hands')+'/'+(selected.side||'L')
   change(selected)
   panel.closest('.fieldMenu').scrollTop=0
 }
 group.onchange=()=>change()
 el('boneRetry').onclick=()=>change(selected)
 menu.onchange=include.onchange=refresh
 el('boneShow').onclick=()=>{
   if(!check()||!fit)return
   const target=fit.field
   panel.open=false
   el('boneShow').disabled=true
   // Restore the real aspect ratio before framing the chosen bone.
   host.hidden=true
   root.classList.remove('matching')
   locate(target)
 }
 el('boneClose').onclick=()=>{el('boneShow').disabled=true;panel.open=false;panel.querySelector('summary').focus()}
 return part=>{selected=part}
}
