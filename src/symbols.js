import * as T from 'three'
import {organs} from './relations.js'
import {directions,qiStage} from './qiDirections.js'
import {cycle} from './theory.js'

const v=(...args)=>new T.Vector3(...args)
const $=id=>document.getElementById(id)
const base={transparent:true,depthWrite:false,depthTest:false}
function label(text,color){
 const canvas=document.createElement('canvas')
 canvas.width=240;canvas.height=120
 const c=canvas.getContext('2d')
 c.beginPath();c.roundRect(8,10,224,100,50)
 c.fillStyle='#071d2a';c.fill();c.lineWidth=4;c.strokeStyle=color;c.stroke()
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
 c.font='600 61px system-ui, sans-serif'
 c.fillText(text,120,62)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.Sprite(new T.SpriteMaterial({...base,map}))
}

function tapes(){
 const group=new T.Group()
 // Deliberately float beyond the body. These two strands are symbolic.
 const points=[[.23,-.78,.12],[.30,-.54,-.08],[.24,-.21,.08],[.23,.08,.17],[.37,.27,.11],[.64,.02,.06],[.56,.2,-.09],[.33,.48,-.1],[.18,.58,.14],[.115,.78,.01]]
 for(const side of [-1,1])for(let j=0;j<2;j++){
   const reverse=!!j,color=j?0xff705f:0xffd985
   const curve=new T.CatmullRomCurve3(points.map(([x,y,z],n)=>v(side*(x+(j?-.036:.036)*Math.sin(n*2+1)),y,(reverse?-1:1)*z)))
   const g=new T.TubeGeometry(curve,174,j?.0045:.0033,6,false)
   const mesh=new T.Mesh(g,new T.ShaderMaterial({...base,side:T.DoubleSide,
     uniforms:{color:{value:new T.Color(color).convertLinearToSRGB()},dir:{value:j?-1:1},phase:{value:0},ink:{value:1}},
     vertexShader:`varying float u;varying vec3 N;
       void main(){u=uv.x;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform float dir,phase,ink;uniform vec3 color;varying float u;varying vec3 N;
       void main(){
         float a=fract(u*3.-dir*phase*8.);
         float pulse=pow(max(0.,1.-abs(a-.5)*2.),4.);
         float edge=smoothstep(0.,.08,u)*(1.-smoothstep(.89,1.,u));
         float glint=.32*pow(abs(normalize(N).z),5.);
         gl_FragColor=vec4(color*(.86+glint)+pulse*.51,ink*edge*(.31+glint+pulse*.49));
       }`}))
   mesh.renderOrder=11;group.add(mesh)
 }
 return group
}
function bodyLights(geometry){
 const m=new T.ShaderMaterial({...base,uniforms:{phase:{value:0},ink:{value:1}},
   vertexShader:`varying vec3 p,n;
     void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec3 p,n;uniform float phase,ink;
    void main(){
      float a=p.y*6.-phase*25.132741;
      float flow=sin(a)*.42+cos(p.x*8.+a)*.21;
      float band=p.x*3.+flow+sin(a*.5)*.77;
      float w=smoothstep(-.34,.34,band);
      vec3 col=mix(vec3(.17,.59,.95),vec3(1.,.61,.24),w);
      float s=.32+.68*abs(normalize(n).z);
      float fil=pow(.5+.5*cos(19.*band+7.*p.y),8.);
      float edge=1.-smoothstep(.015,.12,abs(band));
      float rim=pow(1.-abs(normalize(n).z),2.);
      gl_FragColor=vec4(col*(s*.75+fil*.29+rim*.91)+edge*.39,(.48+edge*.24+rim*.25)*ink);
    }`})
 const mesh=new T.Mesh(geometry,m)
 mesh.renderOrder=9
 return mesh
}
function wheel(bounds,tex){
 const group=new T.Group(),ring=new T.Group()
 group.add(ring)
 ring.position.set(0,.265,.11)
 const nodes=organs.slice(0,5).map(([name,element,,,,key,,color],i)=>{
   const a=i*2*Math.PI/5
   const badge=label(name+element,color)
   badge.position.set(.33*Math.sin(a),.32*Math.cos(a),0)
   badge.renderOrder=19;ring.add(badge)
   const dot=new T.Sprite(new T.SpriteMaterial({...base,color,map:tex,blending:T.AdditiveBlending}))
   dot.renderOrder=17;dot.position.copy(bounds(key).getCenter(v()));group.add(dot)
   const curve=new T.BufferGeometry().setFromPoints([v(),v()])
   const chord=new T.Line(curve,new T.LineBasicMaterial({...base,color}))
   chord.renderOrder=14;ring.add(chord)
   const fine=new T.Line(curve.clone(),new T.LineDashedMaterial({...base,color,dashSize:.009,gapSize:.007}))
   fine.renderOrder=13;group.add(fine)
   return {badge,dot,chord,fine}
 })
 const spark=new T.Sprite(new T.SpriteMaterial({...base,map:tex,color:0xffce7a,blending:T.AdditiveBlending}))
 spark.scale.setScalar(.1);spark.renderOrder=18;ring.add(spark)
 function connect(line,a,b){
   const attr=line.geometry.attributes.position
   attr.setXYZ(0,a.x,a.y,a.z);attr.setXYZ(1,b.x,b.y,b.z)
   attr.needsUpdate=true;line.frustumCulled=false
 }
 function draw({kind,index,next,step},camera,px,ink){
   ring.quaternion.copy(camera.quaternion)
   const r=T.MathUtils.clamp(px*21,.075,.16)
   spark.position.lerpVectors(nodes[index].badge.position,nodes[next].badge.position,step)
   spark.material.opacity=ink
   for(const [i,{badge,dot,chord,fine}] of nodes.entries()){
     const on=i===index||i===next,u=i===index?1-step:i===next?step:0
     const k=r*(1+.22*u)
     badge.scale.set(k*2,k,1);badge.material.opacity=ink*(on?1:.88)
     dot.scale.setScalar(.11+.19*u);dot.material.opacity=ink*(on?.44+.56*u:.08)
     const dest=nodes[(i+1+kind)%5].badge.position
     connect(chord,badge.position,dest);chord.material.opacity=ink*(i===index?1:.48)
     fine.visible=on
     if(on){
       const pos=badge.position.clone().applyQuaternion(camera.quaternion).add(ring.position)
       connect(fine,pos,dot.position);fine.computeLineDistances();fine.material.opacity=ink*(.47+.43*u)
     }
   }
 }
 return {group,draw}
}
// Keep the key upright while a reader turns the anatomy. Only the moving
// pearls indicate reading order. The arrowheads work without animation.
function directionChart(tex){
 const group=new T.Group(),up=v(0,1,0)
 const entries=directions.map(({name,mark,color,arrows})=>{
   const badges=arrows.map((_,i)=>{
     const m=label(name,color)
     m.position.set(i?-mark[0]:mark[0],mark[1],0)
     m.renderOrder=18;group.add(m)
     return m
   })
   const material=new T.MeshBasicMaterial({...base,color})
   const paths=arrows.map(([from,to])=>{
     const start=v(...from,0),end=v(...to,0)
     const delta=end.clone().sub(start),length=delta.length(),dir=delta.normalize()
     const mount=new T.Group()
     mount.position.copy(start)
     mount.quaternion.setFromUnitVectors(up,dir)
     const shaft=new T.Mesh(new T.CylinderGeometry(.007,.007,length-.072,10),material)
     const head=new T.Mesh(new T.ConeGeometry(.041,.077,20),material)
     shaft.position.y=(length-.072)/2;head.position.y=length-.038
     shaft.renderOrder=head.renderOrder=12
     const glow=new T.Sprite(new T.SpriteMaterial({...base,map:tex,color}))
     glow.scale.setScalar(.15);glow.renderOrder=16
     const pearl=new T.Mesh(new T.SphereGeometry(.019,12,8),new T.MeshBasicMaterial({...base,color:0xfff8d9}))
     pearl.renderOrder=17
     mount.add(shaft,head,glow,pearl);group.add(mount)
     return {shaft,head,length,glow,pearl}
   })
   return {badges,material,paths}
 })
 function draw(stage,camera,px,ink){
   group.quaternion.copy(camera.quaternion)
   const r=T.MathUtils.clamp(px*23,.081,.147)
   for(const [i,{badges,material,paths}] of entries.entries()){
     const active=stage.index===i
     material.opacity=(active?1:.59)*ink
     for(const badge of badges){
       const k=r*(active?1.2:1)
       badge.scale.set(k*2,k,1)
       badge.material.opacity=(active?1:.94)*ink
     }
     for(const {shaft,head,length,glow,pearl} of paths){
       shaft.scale.x=shaft.scale.z=active?1.76:1
       head.scale.x=head.scale.z=active?1.23:1
       glow.visible=pearl.visible=active
       if(active){
         glow.material.opacity=pearl.material.opacity=ink
         glow.position.y=pearl.position.y=.018+(length-.095)*stage.progress
       }
     }
   }
 }
 return {group,draw}
}
export function symbols(scene,geometry,bounds,tex){
 let root,light,ribbon,chart,arrows,previous=0,dirty=true
 const bar=$('symbolBar'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 let state
 function build(){
   root=new T.Group();light=bodyLights(geometry);ribbon=tapes();chart=wheel(bounds,tex)
   root.add(light,ribbon,chart.group);scene.add(root)
 }
 function pause(){
   state.moving=false;previous=0;dirty=true
   $('symbolPlay').textContent='播放'
 }
 motion.addEventListener('change',()=>{if(motion.matches&&state)pause()})
 document.addEventListener('visibilitychange',()=>{previous=0})
 $('symbolPlay').onclick=()=>{
   if(state.moving)return pause()
   state.moving=true;previous=0;dirty=true
   $('symbolPlay').textContent='暂停'
 }
 $('symbolStep').onclick=()=>{
   pause()
   const count=state.symbol==='qi'?directions.length:state.symbol==='combined'?10:5
   state.phase=((Math.floor(state.phase*count+1e-6)+1)%count)/count
 }
 function set(xray){
   state=xray?.symbol&&xray.symbol!=='off'?xray:null
   bar.hidden=!state
   document.body.classList.toggle('illustrating',!!state)
   if(!root&&state)build()
   if(root)root.visible=!!state
   if(!arrows&&state?.symbol==='qi'){
     arrows=directionChart(tex)
     root.add(arrows.group)
   }
   if(arrows)arrows.group.visible=state?.symbol==='qi'
   if(state){
     previous=0;dirty=true
     $('symbolPlay').textContent=state.moving?'暂停':'播放'
   }
 }
 function tick(now,camera,height,changed,hold){
   if(!state)return false
   const active=state.moving&&!document.hidden&&!hold
   if(!active)previous=0
   if(!changed&&!dirty&&(!active||now-previous<33))return false
   if(active){
     if(previous)state.phase=(state.phase+Math.min(.12,(now-previous)/1000)/(state.symbol==='combined'?32:16))%1
     previous=now
   }
   dirty=false
   const effect=cycle(state.symbol,state.phase),ink=state.ink??1
   light.visible=effect.yin;ribbon.visible=effect.qi;chart.group.visible=effect.ring
   for(const m of [light,...ribbon.children]){
     m.material.uniforms.phase.value=state.phase
     m.material.uniforms.ink.value=ink
   }
   if(effect.ring)chart.draw(effect,camera,(camera.top-camera.bottom)/camera.zoom/height,ink)
   const stage=arrows?.group.visible?qiStage(state.phase):null
   if(stage)arrows.draw(stage,camera,(camera.top-camera.bottom)/camera.zoom/height,ink)
   const p=effect.pair
   const text=stage?stage.name+' · '+stage.text:effect.ring?p.first+' '+p.verb+' '+p.last:effect.yin?'阴阳 · 冷暖明暗':'气血 · 金朱双带'
   if($('symbolText').textContent!==text)$('symbolText').textContent=text
   return true
 }
 return {tick,set}
}
