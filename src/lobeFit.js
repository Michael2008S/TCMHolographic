// Rigid translation of an entire branch set for inspection only. All numbers
// are model millimetres. A bound is necessary but insufficient for overlap.
export const directions=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[0,1,1],[0,1,-1],[1,0,1],[1,0,-1],[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1]]
const norm=d=>Math.hypot(...d)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export function envelope(points){
 if(points.length<3||points.length%3)throw Error('缺少网格顶点')
 return directions.map(d=>{
   let low=Infinity,high=-Infinity,iMin,iMax
   for(let i=0;i<points.length;i+=3){
     const x=points[i]*d[0]+points[i+1]*d[1]+points[i+2]*d[2]
     if(x<low){low=x;iMin=i}
     if(x>high){high=x;iMax=i}
   }
   if(!Number.isFinite(low+high))throw Error('模型坐标无效')
   const point=i=>[points[i],points[i+1],points[i+2]]
   return {low,high,a:point(iMin),b:point(iMax)}
 })
}
export function compareBounds(shell,segment,shift=[0,0,0]){
 const distances=directions.map((d,i)=>{
   const bound=shell[i],p=segment[i],t=dot(d,shift)
   const upper=p.high+t-bound.high,lower=bound.low-p.low-t
   const sign=upper>=lower?1:-1
   const mm=Math.max(upper,lower,0)/norm(d)
   const start=(sign===1?p.b:p.a).map((v,k)=>v+shift[k])
   const end=start.map((v,k)=>v-sign*mm*d[k]/norm(d))
   return {axis:i,mm,sign,start,end}
 })
 const worst=rows=>rows.reduce((a,b)=>b.mm>a.mm?b:a)
 return {axis:worst(distances.slice(0,3)),worst:worst(distances),axes:distances.slice(0,3)}
}
export const flags={locate:'复查位置',source:'复查归属',unclear:'证据不足'}
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const format='guanluo/lobe-inspection/1'
export function blankFit({build,digest,lobes}){
 return {format,build,digest,offsets:Object.fromEntries(lobes.map(l=>[l.code,[0,0,0]])),flags:{}}
}
export function checkFit(value,data){
 const valid=ok=>{if(!ok)throw Error('仅接受本版同一构建的肺叶复核草案。')}
 const result=blankFit(data)
 valid(exact(value,Object.keys(result))&&value.format===format&&value.build===data.build&&value.digest===data.digest)
 valid(exact(value.offsets,Object.keys(result.offsets)))
 for(const code of Object.keys(result.offsets)){
   const p=value.offsets[code]
   valid(Array.isArray(p)&&p.length===3&&[0,1,2].every(i=>Number.isInteger(p[i]*4)&&typeof p[i]==='number'&&Math.abs(p[i])<=20))
   result.offsets[code]=p.slice()
 }
 valid(value.flags&&typeof value.flags==='object'&&!Array.isArray(value.flags))
 const ids=new Set(data.lobes.flatMap(l=>l.branches.map(r=>r.source)))
 for(const [id,flag] of Object.entries(value.flags)){
   valid(ids.has(id)&&typeof flag==='string'&&Object.hasOwn(flags,flag))
   result.flags[id]=flag
 }
 return result
}
