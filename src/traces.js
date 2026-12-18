import * as T from 'three'
import {channels,colors} from './routes.js'
import {glow} from './materials.js'
export function createTraces(scene,tex,makeMarker){
 const traces={},temp=new T.Vector3()
 const V=p=>new T.Vector3(...p)
 function tube(line,width,material){
   const path=new T.CatmullRomCurve3(line.map(V))
   const mesh=new T.Mesh(new T.TubeGeometry(path,Math.max(100,line.length*2),width,7,false),material)
   mesh.renderOrder=5
   return mesh
 }
 const marker=new T.SphereGeometry(.0037,12,10)
 const white=new T.MeshBasicMaterial({color:0xffefc4})
 for(const r of Object.values(channels).slice(1)){
   const color=colors[r.index]
   const mat=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false})
   const group=new T.Group(),marks=[],progress=[]
   const lights=[],changes=[]
   const tracks=r.sides.map(({line,marks:anchors,branch},s)=>{
     const route=tube(line,.00235,mat)
     const faint=new T.Mesh(route.geometry,new T.MeshBasicMaterial({color,transparent:true,depthFunc:T.GreaterDepth,depthWrite:false,opacity:.21}))
     faint.renderOrder=3
     group.add(route,faint)
     if(branch)group.add(tube(branch,.00145,mat))
     // Follow the numbered teaching sequence, leaving a short gap when changing rows.
     // The ST and BL sequences both switch to another row and back.
     const segments=[]
     const total=[0]
     for(let j=1;j<anchors.length;j++){
       const a=anchors[j-1],b=anchors[j]
       const path=b.branch?branch:line
       const jump=!!a.branch!==!!b.branch
       const sub=jump?null:path.slice(a.at,b.at+1)
       const lengths=[0]
       if(sub)for(let k=1;k<sub.length;k++)lengths.push(lengths.at(-1)+V(sub[k]).distanceTo(V(sub[k-1])))
       segments.push({sub,lengths})
       total.push(total.at(-1)+(jump?.07:Math.max(.037,lengths.at(-1))))
     }
     const ratio=total.map(n=>n/total.at(-1))
     changes.push(segments.flatMap(({sub},i)=>sub?[]:[{
       start:ratio[i],end:ratio[i+1],label:anchors[i].id+' → '+anchors[i+1].id
     }]))
     const beam=new T.Mesh(new T.SphereGeometry(.0068,10,8),white)
     lights.push(beam)
     glow(beam,tex,color,.092)
     beam.renderOrder=8;group.add(beam)
     for(const [i,a] of anchors.entries()){
       const m=new T.Mesh(marker,white)
       const side=r.midline?'M':(a.position[0]>0?'L':'R')
       m.position.copy(V(a.position));m.name=a.id+'_'+side
       m.userData={...a,code:a.id,labelZh:a.name,side,review:'prototype',surfaceNode:'Body'}
       glow(m,tex,color,.04);m.renderOrder=6
       if(!s)progress.push(ratio[i])
       group.add(m)
       marks.push(makeMarker(m,i,side,r.points[i]))
     }
     return (value,out)=>{
       let j=1
       while(j+1<ratio.length&&ratio[j]<value)j++
       const {sub,lengths}=segments[j-1]
       if(!sub)return false
       const d=lengths.at(-1)*(value-ratio[j-1])/(ratio[j]-ratio[j-1])
       let k=1
       while(k+1<sub.length&&lengths[k]<d)k++
       out.fromArray(sub[k-1]).lerp(temp.fromArray(sub[k]),(d-lengths[k-1])/(lengths[k]-lengths[k-1]||1))
       return true
     }
   })
   scene.add(group)
   const bounds=new T.Box3().setFromPoints(r.sides.flatMap(s=>[...s.line,...(s.branch||[])].map(V)))
   group.visible=false
   traces[r.id]={group,marks,mat,progress,bounds,lights,tracks,changes,tick(t){tracks.forEach((f,i)=>{lights[i].visible=t>0&&t<1&&f(t,lights[i].position)})}}
 }
 return traces
}
