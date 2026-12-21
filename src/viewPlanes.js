import {sampleSurface} from './spatial.js'
import {studyText} from './studyLanguages.js'
import {makerText as say} from './creatorLanguages.js'

// Use the transformed study meshes and their display windows. Do not mix
// the separate lobe and branch views or imply a solid volume from samples.
export function planeSamples(scene,{waiting,plate,side,meshes}){
 if(waiting||!plate||plate.study!==scene.id||plate.focus!==scene.focus||side!==scene.side||
    (plate.solo>=0)!==scene.solo||plate.family||plate.pieces.length!==meshes?.length)return
 const refs=[]
 let selected
 for(const [i,mesh] of meshes.entries()){
   if(!mesh.visible)continue
   const rest=i===plate.focus&&['cardiac','cage','pulmonary'].includes(plate.study)?[]:null
   const points=sampleSurface(mesh,{rest})
   if(!points.length||!points.every(p=>[p.x,p.y,p.z].every(Number.isFinite)))continue
   const item={index:i,label:plate.pieces[i].label,points}
   if(rest?.some((p,j)=>p.distanceToSquared(points[j])>1e-12))item.rest=rest
   if(i===plate.focus)selected=item
   else refs.push(item)
 }
 if(selected)return {selected,refs}
}
export function planeLayout({selected,refs},index){
 const reference=index==null?refs:refs.filter(row=>row.index===index)
 const axes=[['x','y',1],['z','y',1],['x','z',-1]]
 const context=reference.flatMap(r=>r.points)
 const points=selected.points,rest=selected.rest||[],both=points.concat(rest)
 const extents={}
 let size=0
 for(const axis of ['x','y','z']){
   let lo=Infinity,hi=-Infinity
   for(const p of both){lo=Math.min(lo,p[axis]);hi=Math.max(hi,p[axis])}
   extents[axis]=(lo+hi)/2
   size=Math.max(size,hi-lo)
 }
 if(!size)return []
 // One scale across all three projections. Context outside this small
 // region is deliberately omitted in each plane.
 const scale=.62/size
 return axes.map(([x,y,sign])=>{
   const project=p=>[.5+(p[x]-extents[x])*scale,.5-(p[y]-extents[y])*scale*sign]
   return {selected:points.map(project),rest:rest.map(project),context:context.map(project).filter(([u,v])=>u>0&&u<1&&v>0&&v<1)}
 })
}
function child(host,tag,label=''){
 const el=document.createElement(tag)
 el.textContent=label
 host.append(el)
 return el
}
export function addPlanes(host,view,read){
 const box=child(host,'details')
 box.className='compareRefs'
 box.id='viewPlanes'
 child(box,'summary',say('从三个方向核对模型位置','Inspect three projections'))
 const body=child(box,'section')
 function render(){
   if(!box.open)return body.replaceChildren()
   body.replaceChildren()
   const data=read(view.scene)
   if(!data){
     child(body,'p',say('原模型尚未就绪或画面已切换。请打开原画面，加载后再试。','Reopen the original view and wait for the mesh to load.'))
     child(body,'button',say('重试','Retry')).onclick=render
     return
   }
   let select
   if(data.refs.length){
     const label=child(body,'label',say('青色参照','Teal context'))
     select=child(label,'select')
     select.add(new Option(say('周围可见部件','Visible context'),''))
     for(const ref of data.refs)select.add(new Option(studyText(ref.label),ref.index))
   }
   const place=view.scene.id==='wrist'||view.scene.id==='ankle'
     ?view.scene.side==='R'?say('人体右侧','Body right'):say('人体左侧','Body left')
     :studyText(view.part.label)
   const toggle=child(body,'button',say('隐藏参照','Hide context'))
   toggle.hidden=!select
   toggle.setAttribute('aria-pressed','false')
   toggle.onclick=()=>{
     select.disabled=!select.disabled
     toggle.textContent=select.disabled?say('恢复参照','Show context'):say('隐藏参照','Hide context')
     toggle.setAttribute('aria-pressed',String(select.disabled))
     draw()
   }
   let ghost
   if(data.selected.rest){
     ghost=child(body,'button',say('叠加原形','Overlay rest shape'))
     ghost.id='planeRest'
     ghost.setAttribute('aria-pressed','false')
     ghost.onclick=()=>{
       ghost.setAttribute('aria-pressed',String(ghost.getAttribute('aria-pressed')!=='true'))
       draw()
     }
   }
   const grid=child(body,'div')
   grid.className='planeGrid'
   function draw(){
     const showRest=ghost?.getAttribute('aria-pressed')==='true'
     const selected=select?.value
     const planes=planeLayout(data,selected?Number(selected):null)
     grid.replaceChildren()
     if(!planes.length){child(grid,'p',say('有效采样不足。','Too few samples.'));return}
     const labels=[say('正面 · 上 / 左','Front · Up / Left'),say('侧面 · 上 / 前','Side · Up / Front'),say('俯视 · 后 / 左','Top · Back / Left')]
     for(const [i,plane] of planes.entries()){
       const figure=child(grid,'figure')
       const canvas=child(figure,'canvas')
       canvas.width=canvas.height=380
       canvas.setAttribute('aria-label',labels[i])
       canvas.setAttribute('role','img')
       const ctx=canvas.getContext('2d')
       if(!ctx){child(figure,'small',say('画布不可用。','Canvas unavailable.'));continue}
       ctx.fillStyle='#0c202a';ctx.fillRect(0,0,380,380)
       ctx.fillStyle='#24424b'
       for(let a=0;a<=380;a+=38){ctx.fillRect(a,0,1,380);ctx.fillRect(0,a,380,1)}
       const dots=(list,r,color)=>{
         ctx.fillStyle=color
         for(const [x,y] of list)ctx.fillRect(380*x-r,380*y-r,2*r,2*r)
       }
       if(!select?.disabled)dots(plane.context,1.6,'#6cd7cf8a')
       if(showRest){
         dots(plane.rest,2.1,'#caa9efc0')
         ctx.strokeStyle='#dac9f68c'
         ctx.beginPath()
         for(let j=0;j<plane.rest.length;j+=7){
           ctx.moveTo(...plane.rest[j].map(x=>380*x))
           ctx.lineTo(...plane.selected[j].map(x=>380*x))
         }
         ctx.stroke()
       }
       dots(plane.selected,2.5,'#ffd289db')
       child(figure,'figcaption',labels[i])
       child(figure,'small',(select?.disabled?0:plane.context.length)+say(' 个参照样点',' reference samples'))
     }
     const key=child(grid,'div')
     key.className='planeKey'
     child(key,'b',say('金色 · ','Gold · ')+studyText(data.selected.label))
     child(key,'small',data.selected.points.length+say(' 个样点',' samples'))
     child(key,'span',place)
     if(showRest)child(key,'span',say('紫色 · 原始网格。细线连接同一顶点的两个位置。','Lilac · Rest mesh. Lines join matching vertices.'))
     const context=!select?.disabled&&select?.selectedOptions[0].textContent
     child(key,'span',context?say('青色 · ','Teal · ')+context:say('单看部件','Isolated'))
     child(key,'small',say('图注依次表示上方和右方的人体方向。','Captions give body directions at the top and right.'))
   }
   if(select)select.onchange=draw
   draw()
   child(body,'p',say('三图使用相同比例，只显示局部采样。投影重叠无法证明接触或包含，采样不反映全部动画变形。配准仍待复核。','All three plots share a scale. Overlap does not establish contact or containment. Samples omit some animation effects. Registration pending review.'))
 }
 box.ontoggle=render
}
