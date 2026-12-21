import {Vector3,Matrix4} from 'three'
import {oppositeField} from './fieldModel.js'

export const localPairs={
 wrist:['Median nerve','Lunate bone'],
 hip:['Sciatic nerve','Piriformis muscle']
}
export function localPair(items,region,side){
 if(!Object.hasOwn(localPairs,region)||!['L','R'].includes(side))return
 const [current,pin]=localPairs[region].map(name=>items.find(p=>p.side===side&&p.name===name+'.'+side.toLowerCase()))
 if(current&&pin)return {current,pin}
}
export function localKind(current,pin){
 if(!pin||!current.side||current.side!==pin.side)return
 const suffix='.'+current.side.toLowerCase()
 return Object.keys(localPairs).find(k=>localPairs[k].every(name=>[current.name,pin.name].includes(name+suffix)))
}
// Include the whole local reference and the adjacent length of nerve.
// A close view never changes vertices, clips the model or labels a landmark.
export function localWindow(current,pin){
 const kind=localKind(current,pin)
 if(!kind)return
 const ref=current.type==='nerve'?pin:current
 const span=ref.box.getSize(new Vector3()).length()*(kind==='wrist'?3.2:1.42)
 return {point:ref.box.getCenter(new Vector3()).toArray(),span}
}
export function flipPair(items,current,pin){
 const next=oppositeField(items,current)
 if(!next)return
 const ref=pin===current?next:pin?.side?oppositeField(items,pin):pin
 if(pin&&!ref)return
 return {current:next,pin:ref}
}

// Rasterize each *source* mesh separately in the orthographic camera's
// actual viewport. Test pixel centers, without bounding-box approximation,
// vertex splats or sampling anything hidden beyond the frame.
function depths({index,attributes},part,matrix,w,h){
 const ids=index.array,xyz=attributes.position.array
 const a=new Vector3(),b=new Vector3(),c=new Vector3()
 const z=new Float64Array(w*h).fill(Infinity),face=new Int32Array(w*h).fill(-1)
 const project=(v,i)=>{
   v.fromArray(xyz,3*ids[i]).applyMatrix4(matrix)
   v.x=(v.x+1)*w/2-.5
   v.y=(1-v.y)*h/2-.5
 }
 for(let i=part.start;i<part.start+part.indices;i+=3){
   project(a,i);project(b,i+1);project(c,i+2)
   const left=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),right=Math.min(w-1,Math.floor(Math.max(a.x,b.x,c.x)))
   const top=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),bottom=Math.min(h-1,Math.floor(Math.max(a.y,b.y,c.y)))
   if(left>right||top>bottom)continue
   b.sub(a);c.sub(a)
   const det=b.x*c.y-c.x*b.y
   if(Math.abs(det)<1e-12)continue
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
     const t=((x-a.x)*c.y-(y-a.y)*c.x)/det
     const s=((y-a.y)*b.x-(x-a.x)*b.y)/det
     if(t<0||s<0||s+t>1)continue
     const k=y*w+x,d=a.z+t*b.z+s*c.z
     if(d>=-1&&d<=1&&d<z[k]){z[k]=d;face[k]=i/3}
   }
 }
 return {face,z}
}

export function pairProjection(geometry,current,pin,{matrix,aspect},resolution=352){
 const w=Math.max(1,Math.round(resolution*Math.min(1,aspect)))
 const h=Math.max(1,Math.round(resolution*Math.min(1,1/aspect)))
 const parts=pin&&pin!==current?[current,pin]:[current]
 const plots=parts.map(p=>depths(geometry,p,matrix,w,h))
 const rgb=new Uint8ClampedArray(4*w*h),hits=[0,0],near=[0,0,0],common=[]
 let sx=0,sy=0
 const colors=[[255,194,83],[68,217,192],[255,255,255]]
 const order=k=>{
   const d=plots[0].z[k]-plots[1].z[k]
   return Math.abs(d)<1e-7?2:d<0?0:1
 }
 for(let k=0;k<w*h;k++){
   const first=plots[0].face[k]>=0,second=plots.length===2&&plots[1].face[k]>=0
   if(!first&&!second)continue
   if(first)hits[0]++
   if(second)hits[1]++
   if(first&&second){
     common.push(k);near[order(k)]++
     sx+=k%w+.5;sy+=Math.floor(k/w)+.5
   }
   rgb.set(colors[first&&second?2:first?0:1],4*k)
   rgb[k*4+3]=255
 }
 const inverse=new Matrix4().copy(matrix).invert()
 // Pick a real shared ray near the requested point, never the mean of
 // two unrelated surfaces. The two points can differ substantially in Z.
 function pick(x=sx/(w*common.length),y=sy/(h*common.length)){
   if(!common.length||!Number.isFinite(x)||!Number.isFinite(y))return
   let best,dist=Infinity
   for(const k of common){
     const delta=(k%w+.5-x*w)**2+(Math.floor(k/w)+.5-y*h)**2
     if(delta<dist){best=k;dist=delta}
   }
   const u=(best%w+.5)/w,v=(Math.floor(best/w)+.5)/h
   return {u,v,near:order(best),points:plots.map(({face,z},i)=>({
     part:parts[i],face:face[best]-parts[i].start/3+1,
     point:new Vector3(2*u-1,1-2*v,z[best]).applyMatrix4(inverse).toArray()
   }))}
 }
 return {w,h,rgb,hits,near,overlap:common.length,pick}
}

export function viewDirection(direction,say){
 const axes=[
   [say('人体右侧','subject’s right'),say('人体左侧','subject’s left')],
   [say('下方','below'),say('上方','above')],
   [say('背面','back'),say('正面','front')]
 ]
 const order=[0,1,2].sort((a,b)=>Math.abs(direction[b])-Math.abs(direction[a]))
 return order.filter(i=>Math.abs(direction[i])>.18).map(i=>axes[i][Number(direction[i]>0)]).join(' / ')
}
