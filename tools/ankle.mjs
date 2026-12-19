import {Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import atlas from '../data/atlas.json' with {type:'json'}
import {distance} from './atlas-anchors.mjs'

// Keep distance to the distal extremity of each model's own fibula.
export function distal(){
 const bytes=gunzipSync(readFileSync('data/atlas.bin')),g=atlas.groups.legs
 let start=g.offset
 const refs={}
 for(const [id,,name,count] of g.items){
   const side={'Left fibula':'L','Right fibula':'R'}[name]
   for(let i=0;i<count;i++,start+=6){
     if(!side)continue
     const point=[0,2,4].map(k=>bytes.readInt16LE(start+k)/32000)
     if(!refs[side]||point[1]<refs[side].point[1])refs[side]={id,point}
   }
 }
 return refs
}
export function anklePair(anchors,nearest){
 const pair=['L','R'].map(side=>anchors.find(a=>a.key==='BL59_'+side))
 const refs=distal(),mirror=([x,y,z])=>[-x,y,z]
 if(pair.some(a=>!a||a.method!=='landmark'))throw Error('缺少双侧定位')
 const gap=distance(pair[0].surface,mirror(pair[1].surface))
 if(gap<=.003)return {}
 for(let step=1;step<=10;step++){
   const notes={},points=[]
   for(const [i,a] of pair.entries()){
     const bone=refs[a.side],p=a.surface
     const hit=nearest(new Vector3(...p).lerp(new Vector3(...mirror(pair[1-i].surface)),step/20))
     const q=hit.position
     if(p[0]*bone.point[0]<=0||q[1]<=bone.point[1]||distance(p,q)>.001||
        Math.abs(distance(p,bone.point)-distance(q,bone.point))>.00025)break
     points.push(q)
     notes[a.key]={text:'BL59 双侧平衡候选，腓骨远端 '+bone.id+' 距离变化 ≤ 0.25 模型毫米，待复核',
       proposed:{surfaceNode:'Body',triangle:hit.triangle,position:q,weights:hit.weights}}
   }
   if(points.length===2&&distance(points[0],mirror(points[1]))<.0029)return notes
 }
 throw Error('无法满足腓骨约束，保留原位')
}
