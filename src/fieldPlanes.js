// Orthographic views in the source frame. Positive screen horizontal,
// positive screen down and the direction towards the observer, in order.
// No anatomical landmarks, inferred dimensions or other models enter here.
export const fieldAxes=[
 {x:0,y:1,down:-1,z:2,near:1,look:[0,0,1]},     // front
 {x:2,y:1,down:-1,z:0,near:-1,look:[-1,0,0]},   // subject's right
 {x:0,y:2,down:1,z:1,near:1,look:[0,1,0]}       // above
]
const colors=[[255,218,137],[94,243,217]]
export function fieldFrame(parts){
 const min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity)
 for(const part of parts){
   part.box.min.toArray().forEach((v,i)=>min[i]=Math.min(min[i],v))
   part.box.max.toArray().forEach((v,i)=>max[i]=Math.max(max[i],v))
 }
 const span=Math.max(...max.map((v,i)=>v-min[i]))
 if(!(span>0&&Number.isFinite(span)))throw Error('Invalid part bounds')
 return {center:min.map((v,i)=>(v+max[i])/2),scale:.88/span,span}
}
export function fieldProjection({center,scale},axis,point){
 const {x,y,z,down,near}=axis
 return [.5+(point[x]-center[x])*scale,.5+down*(point[y]-center[y])*scale,near*point[z]]
}

// Read the original index, never the packed index that changes with visible
// layers. The nearest triangle at each pixel wins. Keep the triangle and the
// interpolated depth for a reversible point on the actual displayed surface.
export function fieldPlane(geometry,parts,frame,axis,size=240){
 const {center,scale}=frame,{x,y,z,down,near}=axis
 const index=geometry.index.array,xyz=geometry.attributes.position.array
 const n=size*size,rgb=new Uint8ClampedArray(4*n)
 const depth=new Float64Array(n).fill(-Infinity),face=new Int32Array(n).fill(-1)
 const owner=new Uint8Array(n),vertex=new Int32Array(n).fill(-1)
 const u=i=>(.5+(xyz[i+x]-center[x])*scale)*size-.5
 const v=i=>(.5+down*(xyz[i+y]-center[y])*scale)*size-.5
 const d=i=>near*xyz[i+z]
 function write(k,dist,tri,which,shade,corner=-1){
   depth[k]=dist;face[k]=tri;owner[k]=which;vertex[k]=corner
   const color=colors[which]
   for(let j=0;j<3;j++)rgb[4*k+j]=color[j]*shade
   rgb[4*k+3]=255
 }
 for(const [which,part] of parts.entries()){
   for(let i=part.start;i<part.start+part.indices;i+=3){
     const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
     const ax=u(a),ay=v(a),bx=u(b),by=v(b),cx=u(c),cy=v(c)
     const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,det=ux*vy-uy*vx
     if(Math.abs(det)<1e-12)continue
     const ad=d(a),ud=d(b)-ad,vd=d(c)-ad
     const dx=(ud*vy-uy*vd)/det,dy=(ux*vd-ud*vx)/det
     const shade=.61+.39/Math.hypot(1,dx*size*scale,dy*size*scale)
     const left=Math.ceil(Math.min(ax,bx,cx)),right=Math.floor(Math.max(ax,bx,cx))
     const bottom=Math.floor(Math.max(ay,by,cy))
     for(let py=Math.ceil(Math.min(ay,by,cy));py<=bottom;py++){
       for(let px=left;px<=right;px++){
         const t=((px-ax)*vy-(py-ay)*vx)/det
         const s=((py-ay)*ux-(px-ax)*uy)/det
         if(t<0||s<0||s+t>1)continue
         const k=py*size+px,dist=ad+t*ud+s*vd
         if(dist>depth[k])write(k,dist,i,which,shade)
       }
     }
   }
 }
 // Subpixel branches may not cover any pixel center. Only in otherwise
 // empty cells use an actual vertex, keeping its exact XYZ for the cursor.
 for(const [which,part] of parts.entries()){
   for(let i=part.start;i<part.start+part.indices;i++){
     const a=index[i]*3,k=Math.round(v(a))*size+Math.round(u(a))
     if((face[k]===-1||vertex[k]>=0)&&d(a)>depth[k])write(k,d(a),i-i%3,which,.87,a)
   }
 }
 function pick(atX,atY,radius=.09){
   if(!Number.isFinite(atX)||!Number.isFinite(atY))return
   const px=atX*size-.5,py=atY*size-.5
   let best=-1,limit=(radius*size)**2
   for(let k=0;k<n;k++){
     if(face[k]===-1)continue
     const r=(k%size-px)**2+(Math.floor(k/size)-py)**2
     if(r<=limit){best=k;limit=r;if(!r)break}
   }
   if(best<0)return
   const point=[]
   if(vertex[best]>=0){
     const a=vertex[best]
     point.push(xyz[a],xyz[a+1],xyz[a+2])
   }else{
     point[x]=center[x]+((best%size+.5)/size-.5)/scale
     point[y]=center[y]+down*((Math.floor(best/size)+.5)/size-.5)/scale
     point[z]=near*depth[best]
   }
   return {point,part:parts[owner[best]],triangle:face[best]/3,corner:vertex[best]>=0}
 }
 return {size,rgb,pick}
}
