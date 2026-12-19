import * as T from 'three'

// Search actual indexed triangles, using per-component boxes only for pruning.
const cache=new WeakMap()
export function nearbyParts(group,point,limit=3){
 if(!cache.has(group)){
   const parts=[]
   for(const mesh of group.children){
     const {index,attributes:{position}}=mesh.geometry
     const v=new T.Vector3()
     for(const item of mesh.userData.ranges){
       const box=new T.Box3()
       for(let i=item.start;i<item.start+item.count;i++)box.expandByPoint(v.fromBufferAttribute(position,index.getX(i)))
       parts.push({box,mesh,item})
     }
   }
   cache.set(group,parts)
 }
 const queue=cache.get(group).map(p=>({...p,d:p.box.distanceToPoint(point)})).sort((a,b)=>a.d-b.d)
 const result=[],tri=new T.Triangle(),target=new T.Vector3()
 for(const {mesh,item,d} of queue){
   if(result.length>=limit&&result.at(-1).distance<=d)break
   const {index,attributes:{position}}=mesh.geometry
   let distance=Infinity,face
   const closest=new T.Vector3()
   for(let j=item.start;j<item.start+item.count;j+=3){
     tri.a.fromBufferAttribute(position,index.getX(j))
     tri.b.fromBufferAttribute(position,index.getX(j+1))
     tri.c.fromBufferAttribute(position,index.getX(j+2))
     if(!tri.getArea())continue
     const gap=tri.closestPointToPoint(point,target).distanceTo(point)
     if(gap<distance){distance=gap;face=j/3;closest.copy(target)}
   }
   if(face===undefined)continue
   result.push({mesh,item,distance,closest,face})
   result.sort((a,b)=>a.distance-b.distance)
   if(result.length>limit)result.pop()
 }
 return result
}

export function landmarks(scene,load,render){
 const el=id=>document.getElementById(id)
 let active,revision=0
 function clear(){
   if(!active)return
   scene.remove(active)
   active.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})
   active=null
   render()
 }
 function highlight(p,{mesh,item,closest,face}){
   clear()
   const geo=new T.BufferGeometry()
   const {index,attributes:{position}}=mesh.geometry
   geo.setAttribute('position',position.clone())
   geo.setIndex(new T.BufferAttribute(index.array.slice(item.start,item.start+item.count),1))
   geo.computeVertexNormals()
   const part=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x58f2e4,side:T.DoubleSide,transparent:true,depthTest:false,opacity:.82}))
   const guide=new T.Line(new T.BufferGeometry().setFromPoints([p,closest]),new T.LineBasicMaterial({color:0xffffff,transparent:true,depthTest:false}))
   const marker=new T.Mesh(new T.SphereGeometry(.002,12,10),new T.MeshBasicMaterial({color:0xffed88,transparent:true,depthTest:false}))
   marker.position.copy(closest)
   active=new T.Group()
   active.add(part,guide,marker)
   active.children.forEach((m,i)=>m.renderOrder=7+i)
   scene.add(active)
   el('lmInfo').textContent=[item.name,item.source,item.fma,mesh.name+' · 面 '+face].filter(Boolean).join(' · ')
   render()
 }
 return (anchor,p)=>{
   const token=++revision
   clear()
   el('lm').hidden=!anchor
   el('lmList').replaceChildren()
   el('lmInfo').textContent=anchor?.method==='proxy'?'口内缺模，禁用邻近定位。':''
   el('lmFind').disabled=anchor?.method==='proxy'
   el('lmFind').onclick=async()=>{
     el('lmInfo').textContent='正在检索…'
     el('lmFind').disabled=true
     try{
       const groups=await Promise.all(['bones','muscles'].map(load))
       if(token!==revision)return
       const hits=groups.flatMap((g,i)=>nearbyParts(g,p).map(hit=>({...hit,kind:i?'肌肉':'骨骼'})))
       el('lmList').replaceChildren(...hits.map((h,i)=>new Option(h.kind+' · '+h.item.name+' · '+(h.distance*1000).toFixed(2)+' 模型毫米',i)))
       if(!hits.length){el('lmInfo').textContent='当前图层缺少可用部件';return}
       el('lmList').onchange=()=>highlight(p,hits[el('lmList').value])
       el('lmList').onchange()
     }catch{if(token===revision)el('lmInfo').textContent='无法读取解剖部件，请检查离线资源。'}
     finally{if(token===revision)el('lmFind').disabled=false}
   }
 }
}
