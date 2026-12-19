import {Box3,Raycaster,Vector3} from 'three'
import {landmark} from './bodyLinks.js'

// Both whole-organ and regional pointers must end on an indexed vertex.
export function markerAnchor(geometry,range){
 const pos=geometry.attributes.position,idx=geometry.index?.array
 if(!idx?.length)return null
 const start=range?.start||0,end=range?start+range.count:idx.length
 if(start<0||end>idx.length||start>=end)return null
 const v=new Vector3(),bounds=range?new Box3():geometry.boundingBox
 if(range)for(let i=start;i<end;i++)bounds.expandByPoint(v.fromBufferAttribute(pos,idx[i]))
 const center=bounds.getCenter(new Vector3()),anchor=new Vector3()
 let best=Infinity
 for(let i=start;i<end;i+=range?1:9){
   v.fromBufferAttribute(pos,idx[i])
   const distance=v.distanceToSquared(center)
   if(distance<best){best=distance;anchor.copy(v)}
 }
 return anchor
}

const labelWidth=72,labelHeight=38
const crosses=(a,b,gap=0)=>a[0]<b[2]+gap&&a[2]+gap>b[0]&&a[1]<b[3]+gap&&a[3]+gap>b[1]

// Plan the two labels together. The left toolbar and the motion controls
// can leave only a narrow lane on one side of the phone.
export function markerPositions(points,w,h,avoid){
 const W=labelWidth,H=labelHeight,ideal=Math.min(w*.17,118)
 const anchors=points.map(({x,y})=>[x-10,y-10,x+10,y+10])
 const blocked=[...avoid,...anchors]
 const options=points.map(({x,y},i)=>{
   const other=points[1-i]
   const preferred=other&&Math.abs(other.x-x)>12?(x<other.x?-1:1):i?-1:1
   const xs=new Set([6,w-6-W]),ys=new Set([8,h-8-H,Math.round(y-H/2)])
   for(const sign of [-1,1]){
     for(const gap of [ideal,16])xs.add(Math.round(x+sign*gap-(sign<0?W:0)))
     ys.add(Math.round(y-H/2+sign*(H+8)))
   }
   for(const [l,t,r,b] of blocked){
     xs.add(Math.ceil(r));xs.add(Math.floor(l-W))
     ys.add(Math.ceil(b));ys.add(Math.floor(t-H))
   }
   const choices=[]
   for(const left of xs){
     if(left<5||left+W>w-5)continue
     for(const top of ys){
       if(top<6||top+H>h-6)continue
       const box=[left,top,left+W,top+H]
       if(blocked.some(a=>crosses(a,box)))continue
       const dir=left>x?1:left+W<x?-1:0
       const end=dir===1?left:dir===-1?left+W:left+W/2
       const mid=dir?top+H/2:top>y?top:top+H
       const cost=Math.abs(Math.abs(end-x)-ideal)*.68+Math.abs(mid-y)
          +(dir===preferred?0:dir?18:46)
       choices.push({left,top,box,end,mid,cost,dir})
     }
   }
   return choices.sort((a,b)=>a.cost-b.cost).slice(0,24)
 })
 if(points.length<2)return options.map(list=>list[0])
 let best=Infinity,result
 for(const a of options[0])for(const b of options[1]){
   const cost=a.cost+b.cost+(a.dir===b.dir?26:0)
   if(cost>=best||crosses(a.box,b.box,5))continue
   best=cost;result=[a,b]
 }
 return result||[options[0][0],options[0].length?null:options[1][0]]
}

// Orthographic view. Probe the other highlighted mesh only when the
// angle changes. If its surface covers the middle, try other vertices on
// the same part. A dashed leader warns when all sampled options are behind.
export function exposedAnchor(item,other,camera){
 const {mesh,range,center}=item
 const look=camera.getWorldDirection(new Vector3()),ray=new Raycaster()
 const position=new Vector3(),start=new Vector3()
 const blocked=point=>{
   start.copy(point).applyMatrix4(mesh.matrixWorld).addScaledVector(look,-4)
   ray.set(start,look);ray.far=3.9998
   return ray.intersectObject(other.mesh,false).length>0
 }
 if(!blocked(center))return {anchor:center,behind:false}
 const base=center.clone().applyMatrix4(mesh.matrixWorld)
 const away=base.clone().sub(other.center.clone().applyMatrix4(other.mesh.matrixWorld)).projectOnPlane(look).normalize()
 const horizontal=new Vector3(1,0,0).applyQuaternion(camera.quaternion)
 const vertical=new Vector3(0,1,0).applyQuaternion(camera.quaternion)
 const g=mesh.geometry,pos=g.attributes.position,idx=g.index.array
 const first=range?.start||0,count=range?.count||idx.length
 const stride=Math.ceil(count/450),sectors=new Map(),v=new Vector3()
 for(let i=first;i<first+count;i+=stride){
   v.fromBufferAttribute(pos,idx[i])
   position.copy(v).applyMatrix4(mesh.matrixWorld).sub(base)
   const x=horizontal.dot(position),y=vertical.dot(position)
   const key=Math.round(Math.atan2(y,x)*4/Math.PI)%8
   const radius=Math.hypot(x,y)-.4*look.dot(position)
   if(!sectors.has(key)||sectors.get(key).radius<radius){
     sectors.set(key,{point:v.clone(),radius,score:position.dot(away)-look.dot(position)*.5})
   }
 }
 for(const {point} of [...sectors.values()].sort((a,b)=>b.score-a.score)){
   if(!blocked(point))return {anchor:point,behind:false}
 }
 return {anchor:center,behind:true}
}

// Labels link back to traditional topics; their anchors are samples of the
// actual mesh, not free-standing organ coordinates or a physiological path.
export function bodyMarkers(host,parts){
 const labels=[],v=new Vector3()
 let selected,selectedSide,lastLook
 const look=new Vector3()
 function reset(items,side){
   for(const {tag,line} of labels){tag.remove();line.remove()}
   labels.length=0;selected=items;selectedSide=side;lastLook=null
   for(const {key,topic,name,regional,part} of items||[]){
     const mesh=parts[key],range=regional||part?landmark(topic,side):null
     if((regional||part)&&!range)continue
     const anchor=markerAnchor(mesh.geometry,range)
     if(!anchor)continue
     const tag=document.createElement('button')
     tag.className='linkedBodyLabel';tag.dataset.bodyTopic=topic
     tag.textContent=name+' ↗'
     if(range)tag.dataset.source=range.source
     tag.setAttribute('aria-label',name+' · 查看三维知识网络')
     tag.style.setProperty('--part',mesh.material.uniforms.tint.value.getStyle())
     const line=document.createElementNS('http://www.w3.org/2000/svg','path')
     line.style.stroke='var(--jade)'
     host.querySelector('#leaders').append(line)
     host.append(tag)
     labels.push({tag,anchor,center:anchor,line,mesh,range,name})
   }
 }
 return (items,camera,w,h,avoid,side)=>{
   if(items!==selected||selectedSide!==side)reset(items,side)
   if(!labels.length)return
   if(labels.length===2&&(!lastLook||lastLook.dot(camera.getWorldDirection(look))<.986)){
     lastLook=camera.getWorldDirection(new Vector3())
     for(const [i,item] of labels.entries()){
       const {anchor,behind}=exposedAnchor(item,labels[1-i],camera)
       item.anchor=anchor
       item.line.style.strokeDasharray=behind?'4 3':''
       const note=behind?' · 可能被另一结构遮挡，可旋转观察':''
       item.tag.title=item.name+note
       item.tag.setAttribute('aria-label',item.name+note+' · 查看三维知识网络')
     }
   }
   const points=[]
   for(const {tag,line,anchor,mesh} of labels){
     const point=v.copy(anchor).applyMatrix4(mesh.matrixWorld).project(camera)
     const x=(point.x+1)*w/2,y=(1-point.y)*h/2
     if(x<0||x>w||y<0||y>h||Math.abs(point.z)>1||!mesh.visible){
       tag.hidden=true;line.removeAttribute('d')
     }else points.push({tag,line,x,y})
   }
   const positions=markerPositions(points,w,h,avoid)
   for(const [i,{tag,line,x,y}] of points.entries()){
     const pos=positions[i]
     if(!pos){tag.hidden=true;line.removeAttribute('d');continue}
     const {left,top,box,end,mid}=pos
     avoid.push(box)
     tag.hidden=false
     tag.style.transform='translate('+left+'px,'+top+'px)'
     line.setAttribute('d','M'+x+' '+y+'m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M'+x+' '+y+'L'+end+' '+mid)
   }
 }
}
