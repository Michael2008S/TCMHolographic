import {Color,Float32BufferAttribute,Vector3} from 'three'

const radius=.035
export function rankFindings(report,anchors,notes={}){
 const {limits,issues,mirror}=report
 const thresholds={'穿模':limits.inside,'悬空':limits.outside,'急弯':limits.turn,'镜像':limits.mirror}
 const items=[...issues]
 for(const pair of mirror.filter(m=>m.flag)){
   for(const key of [pair.left,pair.right]){
     const a=anchors.find(p=>p.key===key)
     items.push({kind:'镜像',key,route:a.route,value:pair.mm,position:notes[key]?.proposed?.position||a.surface})
   }
 }
 const weighted=items.map(f=>({...f,weight:Math.min(3,f.value/thresholds[f.kind])}))
 return weighted.map(f=>{
   const p=new Vector3(...f.position)
   let score=0
   for(const other of weighted){
     const dist=p.distanceTo(new Vector3(...other.position))
     score+=other.weight*Math.max(0,1-dist/radius)
   }
   return {...f,score}
 }).sort((a,b)=>b.score-a.score)
}

// Add warnings within 35 model mm. Use fixed colour stops to compare filtered views.
export function paintHeat(body,items){
 const geo=body.geometry,mat=body.material
 if(items){
   const positions=geo.attributes.position,values=new Float32Array(positions.count)
   const v=new Vector3()
   for(const f of items){
     const p=new Vector3(...f.position)
     // Hand and face meshes can be coarse. Keep the nearest vertex visible.
     let best=Infinity,closest=0
     for(let i=0;i<positions.count;i++){
       const d=v.fromBufferAttribute(positions,i).distanceTo(p)
       if(d<best){best=d;closest=i}
       if(d<radius)values[i]+=f.weight*(1-d/radius)
     }
     values[closest]+=f.weight*Math.min(1,best/radius)
   }
   const cool=new Color(0x265967),yellow=new Color(0xffcf54),hot=new Color(0xff3524)
   const colors=new Float32Array(positions.count*3),c=new Color()
   values.forEach((n,i)=>{
     if(n<=1)c.copy(cool).lerp(yellow,n)
     else c.copy(yellow).lerp(hot,Math.min(1,(n-1)/2))
     c.toArray(colors,3*i)
   })
   geo.setAttribute('color',new Float32BufferAttribute(colors,3))
 }else geo.deleteAttribute('color')
 mat.vertexColors=!!items
 mat.color.set(items?0xffffff:0xd6c7ad)
 mat.needsUpdate=true
}
