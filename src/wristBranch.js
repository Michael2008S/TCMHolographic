import {CatmullRomCurve3,Vector3,Raycaster} from 'three'

// A display guide on the fixed mannequin. The first point is shared with
// the LU main line. Its far end is a teaching direction, not a new acupoint.
export function wristBranch(body,side,origin=body.parent?.getObjectByName('LU7_'+side)?.position){
 const sign=side==='L'?1:side==='R'?-1:0
 if(!sign||!origin||!(origin.x*sign>0))throw Error('腕后支线缺少同侧主线锚点')
 const controls=[origin.clone(),...[ [.53,.093,.062],[.582,.065,.066],[.65,.024,.082] ].map(([x,y,z])=>new Vector3(sign*x,y,z))]
 const ray=new Raycaster(),front=new Vector3(0,0,-1)
 const positions=new CatmullRomCurve3(controls).getSpacedPoints(48)
 const samples=positions.map((p,i)=>{
   ray.set(new Vector3(p.x,p.y,.5),front)
   const hit=ray.intersectObject(body,false)[0]
   if(!hit)throw Error('腕后支线未命中体表 '+side+' / '+i)
   if(!i)return origin.clone()
   return hit.point.clone().addScaledVector(front,-.0028)
 })
 return {samples,curve:new CatmullRomCurve3(samples)}
}
