import {Box3,CatmullRomCurve3,Triangle,Vector3} from 'three'
import {revisedLine} from './center-line.js'

// Thresholds are engineering triage settings in model millimetres and degrees.
export const limits={outside:6,inside:1,turn:75,mirror:3}
export function surfaceIndex(positions,indices){
 const faces=[]
 for(let i=0;i<indices.length;i+=3){
   const tri=new Triangle(...[0,1,2].map(j=>new Vector3().fromArray(positions,3*indices[i+j])))
   if(tri.getArea()>0)faces.push({tri,id:i/3,center:tri.getMidpoint(new Vector3()),normal:tri.getNormal(new Vector3())})
 }
 function tree(items){
   const box=new Box3()
   for(const {tri} of items)for(const p of [tri.a,tri.b,tri.c])box.expandByPoint(p)
   if(items.length<=12)return {box,items}
   const size=box.getSize(new Vector3()).toArray(),axis=size.indexOf(Math.max(...size))
   items.sort((a,b)=>a.center.getComponent(axis)-b.center.getComponent(axis))
   const half=items.length>>1
   return {box,left:tree(items.slice(0,half)),right:tree(items.slice(half))}
 }
 if(!faces.length)throw Error('体表网格为空')
 const root=tree(faces)
 return point=>{
   const temp=new Vector3(),closest=new Vector3()
   let best=Infinity,face
   function visit(n){
     if(n.items){
       for(const item of n.items){
         const d=item.tri.closestPointToPoint(point,temp).distanceToSquared(point)
         if(d<best){best=d;face=item;closest.copy(temp)}
       }
       return
     }
     let a=n.left,b=n.right
     if(a.box.distanceToPoint(point)>b.box.distanceToPoint(point))[a,b]=[b,a]
     if(a.box.distanceToPoint(point)**2<=best)visit(a)
     if(b.box.distanceToPoint(point)**2<=best)visit(b)
   }
   visit(root)
   const sign=temp.subVectors(point,closest).dot(face.normal)<0?-1:1
   return {mm:sign*Math.sqrt(best)*1000,triangle:face.id,position:closest.toArray(),weights:face.tri.getBarycoord(closest,temp).toArray()}
 }
}

export function scanTrack(path,line,nearest){
 const points=line.map(p=>new Vector3(...p)),curve=new CatmullRomCurve3(points)
 const findings=new Map()
 let probes=0
 function flag(kind,i,value,point){
   const id=kind+'/'+i
   if(!findings.has(id)||value>findings.get(id).value)findings.set(id,{
     kind,track:path.id,route:path.route,at:i,key:path.marks.find(m=>m.at===i)?.key,
     value:+value.toFixed(3),position:point.toArray()})
 }
 for(const [i,p] of points.entries()){
   const q=points[i+1],prev=points[i-1]
   if(prev&&q){
     const a=p.clone().sub(prev),b=q.clone().sub(p)
     const angle=a.lengthSq()&&b.lengthSq()?a.angleTo(b)*180/Math.PI:180
     if(angle>limits.turn)flag('急弯',i,angle,p)
   }
   const steps=q?Math.max(2,Math.ceil(p.distanceTo(q)/.002)):1
   for(let j=0;j<steps;j++){
     const fraction=j/steps,at=i+Math.round(fraction)
     const pos=j?curve.getPoint((i+fraction)/(points.length-1)):p
     const {mm}=nearest(pos)
     probes++
     if(mm>limits.outside)flag('悬空',at,mm,pos)
     if(mm< -limits.inside)flag('穿模',at,-mm,pos)
   }
 }
 return {probes,issues:[...findings.values()]}
}

export function inspect(paths,anchors,notes,edits,nearest){
 const issues=[]
 let probes=0
 for(const path of paths){
   const r=scanTrack(path,revisedLine(path,anchors,notes,edits),nearest)
   probes+=r.probes
   issues.push(...r.issues)
 }
 return {mirror:mirrorPairs(anchors,notes),limits,probes,tracks:paths.length,issues}
}

// Compare homologous skin anchors, never display offsets or route array indices.
export function mirrorPairs(anchors,notes={}){
 const right=new Map(anchors.filter(a=>a.side==='R').map(a=>[a.id,a]))
 return anchors.filter(a=>a.side==='L').map(a=>{
   const b=right.get(a.id)
   if(!b)throw Error('缺少对侧 '+a.id)
   const diff=(l,r)=>[(l[0]+r[0])*1000,(l[1]-r[1])*1000,(l[2]-r[2])*1000]
   const delta=diff(notes[a.key]?.proposed?.position||a.surface,notes[b.key]?.proposed?.position||b.surface)
   const mm=Math.hypot(...delta)
   return {id:a.id,name:a.name,route:a.route,left:a.key,right:b.key,delta,mm,before:Math.hypot(...diff(a.surface,b.surface)),flag:mm>limits.mirror}
 }).sort((a,b)=>b.mm-a.mm)
}
