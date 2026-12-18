import * as T from 'three'
import {glow} from './glow.js'

const V=(x,y,z)=>new T.Vector3(x/1000,y/1000,z/1000)
const smooth=t=>T.MathUtils.smoothstep(t,0,1)
export function createSimulation(scene,tex){
 const root=new T.Group(),paths=[],pulses=[],up=new T.Vector3(0,1,0)
 scene.add(root)
 const material=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,depthTest:false,depthWrite:false})
 function halo(){
   const marker=new T.Mesh(new T.RingGeometry(.014,.016,40),material(0xffda7d,.95))
   marker.renderOrder=21;marker.material.side=T.DoubleSide;root.add(marker)
   return marker
 }
 function stream(id,slot,points,color,range){
   const change=halo()
   const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
   const line=new T.Mesh(new T.TubeGeometry(curve,100,.0018,6,false),material(color,.66))
   const head=new T.Mesh(new T.ConeGeometry(.008,.019,14),material(color))
   const sparks=Array.from({length:3},()=>{
     const beam=new T.Mesh(new T.SphereGeometry(.003,10,8),material(0xfff9de))
     glow(beam,tex,color,.046)
     beam.children[0].material.depthTest=false;beam.children[0].renderOrder=17
     return beam
   })
   const group=new T.Group()
   group.add(line,head,...sparks)
   for(const obj of group.children)obj.renderOrder=16
   root.add(group)
   paths.push((state,t,u,blend)=>{
     change.visible=false
     group.visible=state.caseId===id
     if(!group.visible)return
     const variant=state.enabled?.[slot]===false
     const base=range(0),target=range(t)
     const extent=T.MathUtils.lerp(base,variant?base:target,blend)
     if(state.differences?.[slot]&&Math.abs(target-base)*blend>.055){
       change.visible=true
       change.position.copy(curve.getPointAt(extent>.11?extent:0))
     }
     group.visible=extent>.11
     if(!group.visible)return
     line.geometry.setDrawRange(0,Math.round(100*extent)*36)
     head.position.copy(curve.getPointAt(extent))
     head.quaternion.setFromUnitVectors(up,curve.getTangentAt(extent))
     sparks.forEach((s,i)=>s.position.copy(curve.getPointAt(((u+i/3)%1)*extent)))
   })
 }
 function pulse(id,slot,p,color,start){
   const change=halo();change.position.copy(V(...p));change.scale.setScalar(2.6)
   const ring=new T.Mesh(new T.RingGeometry(.025,.027,72),material(color))
   ring.renderOrder=15;ring.position.copy(V(...p));ring.material.side=T.DoubleSide
   glow(ring,tex,color,.13)
   ring.children[0].material.depthTest=false
   root.add(ring)
   pulses.push((state,t,u)=>{
     change.visible=!!state.differences?.[slot]&&state.caseId===id&&t>=start
     ring.visible=id===state.caseId&&t>=start&&state.enabled?.[slot]!==false
     const r=u%1
     ring.scale.setScalar(.74+r*.97);ring.material.opacity=.9*(1-r)
     ring.children[0].material.opacity=.75*(1-r)
   })
 }
 // The extra depth separates the teaching symbols from the segmented organ meshes.
 stream('stomachCase',0,[[5,492,100],[2,381,107],[18,306,113],[64,290,115],[48,229,120],[0,218,119]],0x6ad9ff,t=>1-smooth(t/.35))
 stream('stomachCase',1,[[56,232,136],[70,277,127],[18,309,125],[6,403,124],[5,540,102]],0xff995d,t=>smooth((t-.27)/.33))
 pulse('stomachCase',2,[6,539,100],0xffc477,.66)
 stream('yangCase',0,[[-54,228,81],[-24,249,107],[27,289,103],[66,281,81]],0xffc37f,t=>1-.7*smooth(t/.31))
 stream('yangCase',0,[[57,229,80],[78,236,96],[83,264,96]],0xffca8f,t=>1-.65*smooth(t/.31))
 pulse('yangCase',2,[6,192,110],0x8bb8fe,.66)
 stream('fireCase',0,[[-45,293,131],[-93,302,130],[-126,344,127]],0x8dffab,t=>1-smooth(t/.3))
 stream('fireCase',1,[[-61,278,126],[-89,308,133],[-66,346,130],[-58,393,134]],0xff8047,t=>smooth((t-.27)/.33))
 pulse('fireCase',0,[-48,296,119],0xff8151,.05)
 for(const s of [-1,1]){
   stream('heartSpleen',0,[[80,280,105],[110,289+20*s,110],[132,288+58*s,109]],0xffca78,t=>1-.73*smooth(t/.32))
   stream('heartSpleen',1,[[22,393,122],[23+s*40,407,121],[23+s*49,446,116]],0xff917f,t=>1-.7*smooth((t-.32)/.32))
   stream('yangCase',1,[[75,282,93],[116,282+20*s,96],[135,281+56*s,96]],0xffc679,t=>1-.75*smooth((t-.3)/.32))
   stream('fireCase',2,[[s*78,467,108],[s*82,420,128],[s*74,348,118]],0x70d9ff,t=>1-smooth((t-.36)/.31))
   stream('fireCase',2,[[s*62,398,121],[s*34,455,124],[s*13,521,128]],0xff9969,t=>smooth((t-.6)/.26))
   stream('reverse',0,[[s*76,474,101],[s*87,414,118],[s*68,336,124],[s*32,268,122]],0x73dcff,t=>1-smooth(t/.35))
   stream('reverse',1,[[s*66,325,121],[s*47,394,128],[s*20,472,110],[s*14,552,102]],0xff9058,t=>smooth((t-.27)/.29))
   stream('heartCase',0,[[s*55,230,88],[s*87,284,93],[s*70,347,93],[16+s*17,392,95]],0x67c9ff,t=>1-.65*smooth(t/.34))
   stream('heartCase',1,[[18,383,109],[s*24,345,118],[s*26,286,123],[s*48,242,103]],0xff9073,t=>1-.67*smooth((t-.27)/.27))
   stream('liverCase',0,[[-48,296,104],[-88,320+32*s,119],[-131,321+65*s,101]],0x77efb8,t=>1-.78*smooth(t/.31))
   stream('liverCase',2,[[77,275,97],[107,279+25*s,99],[135,280+62*s,96]],0xffce73,t=>1-.67*smooth((t-.5)/.25))
 }
 stream('liverCase',0,[[-50,300,115],[-20,319,128],[-33,340,129],[-73,331,126],[-85,305,128],[-58,281,127],[-25,288,122]],0x83ffbe,t=>smooth(t/.25))
 stream('liverCase',1,[[-25,300,125],[8,335,132],[52,336,115],[75,294,101]],0xffb756,t=>smooth((t-.3)/.25))
 pulse('liverCase',2,[78,274,98],0xffb756,.66)
 pulse('heartSpleen',2,[18,390,95],0xff8667,.66)
 pulse('heartCase',2,[18,390,95],0xff8667,.66)
 pulse('reverse',2,[0,548,95],0xff996d,.66)
 return (mode,l,value)=>{
    root.visible=mode==='simulation'
    if(!root.visible)return
    const t=l.normal?0:value,u=value*9
    // Mix the displayed geometry between the baseline and the chosen frame.
    // This is a diagram transition, never a clinical score.
    const blend=l.blend??1
    for(const update of paths)update(l,t,u,blend)
    for(const update of pulses)update(l,t*blend,u)
 }
}
