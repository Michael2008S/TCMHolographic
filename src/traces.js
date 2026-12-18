import * as T from 'three'
import {channels,colors} from './routes.js'
import {glow} from './materials.js'
export function createTraces(scene,tex,makeMarker){
 const traces={}
 const V=p=>new T.Vector3(...p)
 function tube(line,width,material){
   const path=new T.CatmullRomCurve3(line.map(V))
   const mesh=new T.Mesh(new T.TubeGeometry(path,Math.max(100,line.length*2),width,7,false),material)
   mesh.renderOrder=5
   return mesh
 }
 const marker=new T.SphereGeometry(.0047,12,10)
 const white=new T.MeshBasicMaterial({color:0xffefc4})
 for(const r of Object.values(channels).slice(1)){
   const color=colors[r.index]
   const mat=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false})
   const group=new T.Group(),marks=[],progress=[]
   const tracks=r.sides.map(({line,marks:anchors,branch},s)=>{
     const route=tube(line,.00235,mat)
     const faint=new T.Mesh(route.geometry,new T.MeshBasicMaterial({color,transparent:true,depthFunc:T.GreaterDepth,depthWrite:false,opacity:.21}))
     faint.renderOrder=3
     group.add(route,faint)
     if(branch)group.add(tube(branch,.00145,mat))
     const total=[0]
     for(let j=1;j<line.length;j++)total.push(total.at(-1)+V(line[j]).distanceTo(V(line[j-1])))
     const ratio=total.map(n=>n/total.at(-1))
     const beam=new T.Mesh(new T.SphereGeometry(.0068,10,8),white)
     glow(beam,tex,color,.092)
     beam.renderOrder=8;group.add(beam)
     for(const [i,a] of anchors.entries()){
       const m=new T.Mesh(marker,white)
       const side=(a.position[0]>0?'L':'R')
       m.position.copy(V(a.position));m.name=a.id+'_'+side
       m.userData={...a,code:a.id,labelZh:a.name,side,review:'prototype',surfaceNode:'Body'}
       glow(m,tex,color,.04);m.renderOrder=6
       if(!s)progress.push(ratio[a.at])
       group.add(m)
       marks.push(makeMarker(m,i,side,r.points[i]))
     }
     return value=>{
       beam.visible=value>0&&value<1
       if(!beam.visible)return
       let j=1
       while(j+1<line.length&&ratio[j]<value)j++
       beam.position.copy(V(line[j-1])).lerp(V(line[j]),(value-ratio[j-1])/(ratio[j]-ratio[j-1]||1))
     }
   })
   scene.add(group)
   const bounds=new T.Box3().setFromPoints(r.sides.flatMap(s=>[...s.line,...(s.branch||[])].map(V)))
   group.visible=false
   traces[r.id]={group,marks,mat,progress,bounds,tick(t){tracks.forEach(f=>f(t))}}
 }
 return traces
}
