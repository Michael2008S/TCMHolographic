import {DynamicDrawUsage,MathUtils} from 'three'

// The study geometry shares atlas attributes. Only detach the two arrays
// we change. The smooth vertical map has a positive derivative everywhere
// and leaves the low band in place. Its image lies inside the original box.
export function prepareDome(mesh){
 const g=mesh.geometry,src=g.attributes?.position,n=g.attributes?.normal
 if(!src||!n)return
 const y=g.boundingBox.min.y,height=g.boundingBox.max.y-y
 if(!(height>0))return
 const pos=src.clone().setUsage(DynamicDrawUsage)
 const norm=n.clone().setUsage(DynamicDrawUsage)
 g.setAttribute('position',pos)
 g.setAttribute('normal',norm)
 mesh.userData.restPosition=src.array
 const displacement=new Float32Array(src.count),slope=new Float32Array(src.count)
 const span=.84*height,travel=.109*height
 for(let i=0;i<src.count;i++){
   const t=MathUtils.clamp((src.getY(i)-y-.16*height)/span,0,1)
   displacement[i]=travel*t*t*(3-2*t)
   slope[i]=travel*6*t*(1-t)/span
 }
 let previous=0
 return amount=>{
   const phase=MathUtils.clamp(amount,0,1)
   if(previous===phase)return
   previous=phase
   if(!phase){
     pos.array.set(src.array)
     norm.array.set(n.array)
   }else for(let i=0;i<pos.count;i++){
     pos.setY(i,src.getY(i)-phase*displacement[i])
     // Inverse transpose of diag(1, dy'/dy, 1). Normalize before lighting.
     const a=n.getX(i),b=n.getY(i)/(1-phase*slope[i]),c=n.getZ(i)
     const l=Math.sqrt(a*a+b*b+c*c)||1
     norm.setXYZ(i,a/l,b/l,c/l)
   }
   pos.needsUpdate=norm.needsUpdate=true
 }
}
