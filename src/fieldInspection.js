import {fieldAxes,fieldFrame,fieldPlane,fieldProjection} from './fieldPlanes.js'

export function inspectionMenu(say){
 return '<details id="fieldCheck"><summary>'+say('从三个方向核对位置','Match a point across three views')+'</summary>'+
   '<p>'+say('点一处金色或青色结构，三个十字标出同一个网格位置。','Pick a gold or teal surface. All three crosses mark the same point on the mesh.')+'</p>'+
   '<div id="fieldPlanes">'+[
     say('正面','Front'),say('从右看','From right'),say('从上看','From above')
   ].map(t=>'<button type="button"><canvas aria-hidden="true"></canvas>'+t+'</button>').join('')+'</div>'+
   '<p id="fieldMatch" role="status"></p>'+
   '<div class="fieldNav"><button type="button" id="fieldAim" disabled>'+say('在人体上定位','Center in 3D')+'</button>'+
   '<button type="button" id="fieldClear" disabled>'+say('清除十字','Clear marks')+'</button></div>'+
   '<p>'+say('三图同尺度，只画选中和固定的部件。重叠处取近面，细小分支可取网格顶点。十字穿透遮挡，不是穴位，临时标记不写入视图文件。','Same scale for the selected and pinned parts. A tap picks the near surface or a vertex on a fine branch. Marks show through other parts. They are temporary, indicate no acupoint and are omitted from view files.')+'</p></details>'
}

export function fieldInspection(root,model,say,name,view,aim,onMark){
 const find=id=>root.querySelector('#'+id)
 const details=find('fieldCheck'),label=find('fieldMatch')
 const buttons=[...details.querySelectorAll('#fieldPlanes button')]
 const center=find('fieldAim'),reset=find('fieldClear')
 let parts=[],frame,plots=[],marked,plane
 function paint(){
   for(const [i,plot] of plots.entries()){
     const {size,rgb}=plot
     const canvas=buttons[i].querySelector('canvas')
     if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size
     const g=canvas.getContext('2d')
     g.putImageData(new ImageData(rgb,size,size),0,0)
     if(!marked)continue
     const [x,y]=fieldProjection(frame,fieldAxes[i],marked.point).map(t=>t*size)
     g.beginPath()
     g.arc(x,y,10,0,2*Math.PI)
     g.moveTo(x-19,y);g.lineTo(x+19,y);g.moveTo(x,y-19);g.lineTo(x,y+19)
     g.strokeStyle='#03131c';g.lineWidth=8;g.stroke()
     g.strokeStyle='#fff';g.lineWidth=3;g.stroke()
   }
 }
 function clear(){
   marked=null
   onMark()
   view.mark(null)
   label.textContent=''
   center.disabled=reset.disabled=true
   paint()
 }
 function rebuild(){
   plots=[]
   if(details.open&&parts.length){
     frame=fieldFrame(parts)
     plots=fieldAxes.map(axis=>fieldPlane(model.geometry,parts,frame,axis))
   }
   clear()
 }
 for(const [i,b] of buttons.entries()){
   b.onclick=e=>{
     if(!plots.length)return
     const canvas=b.querySelector('canvas'),r=canvas.getBoundingClientRect()
     const hit=e.target===canvas&&e.detail>0?
       plots[i].pick((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height):
       plots[i].pick(.5,.5,1)
     if(!hit){
       clear()
       label.textContent=say('这里是空白，请点彩色轮廓。','Empty area. Pick a colored surface.')
       return
     }
     marked=hit;plane=fieldAxes[i]
     onMark()
     const n=hit.triangle-hit.part.start/3+1
     label.textContent=name(hit.part)+' · ZA-'+hit.part.id+' · '+say('简化网格面 ','Simplified face ')+n+
       (hit.corner?say(' 的顶点',' · vertex'):'')
     center.disabled=reset.disabled=false
     view.mark(hit.point)
     paint()
   }
 }
 center.onclick=()=>{if(marked)aim(marked.point,plane.look,frame.span)}
 reset.onclick=clear
 details.ontoggle=rebuild
 return {
   selection(focus,pin){
     const ref=focus===pin?null:pin
     if(parts[0]===focus&&(parts[1]||null)===(ref||null))return
     parts=ref?[focus,ref]:[focus]
     rebuild()
   },
   read:()=>details.open&&marked,
   clear
 }
}
