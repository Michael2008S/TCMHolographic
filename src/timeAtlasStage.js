import * as T from 'three'
import {hours,organs,phases} from './timeAtlasCycles.js'
import {routes} from './routes.js'
import {anchors} from './timeAtlasReadings.js'
import {organLink} from './timeAtlasOrgans.js'
import {readingSlice} from './timeAtlasStudyChannels.js'
const ids=['liver','heart','spleen','lungs','kidneys']
const vector=xyz=>new T.Vector3(...xyz)
const meridianColors=['#ffcc72','#efadfc']
const jade='#80dfcb'
const vshader=`
varying vec3 norm;
varying vec3 local;
void main(){
  norm=normalMatrix*normal;
  local=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fshader=`
varying vec3 norm; varying vec3 local;
uniform vec3 tint; uniform float opacity;
uniform float type;
void main(){
  vec3 n=normalize(norm);
  float rim=pow(1.-abs(n.z),1.56);
  float warm=max(dot(n,normalize(vec3(.74,.78,.68))),0.);
  float side=max(dot(n,normalize(vec3(-.93,.63,.0))),0.);
  float thin=smoothstep(.25,.80,abs(sin(local.y*620.)));
  float s=.24+.50*warm+.22*side+.38*rim;
  vec3 col=tint*s;
  float a=opacity;
  if(type<.5){
   col=tint*(.51+warm*.35+side*.28+rim*.53);
   a*=.17+.08*warm+.10*side+.67*rim+.06*thin;
  }else if(type>1.5){
   col=tint*(.58+.32*warm+.30*rim);
   a*=.28+.72*rim;
  }else{
   col+=tint*.085+vec3(.36,.34,.29)*pow(warm,12.);
  }
  gl_FragColor=vec4(col,a);
}`
function finish(type,c,opacity){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tint:{value:new T.Color(c).convertLinearToSRGB()},opacity:{value:opacity},type:{value:type}},vertexShader:vshader,fragmentShader:fshader})
}
function set(mesh,c,opacity){
 mesh.material.uniforms.tint.value.set(c).convertLinearToSRGB()
 mesh.material.uniforms.opacity.value=opacity
}
async function unpack(source){
 // Reuse the atlas buffers. Mesh materials and cameras belong to the time view.
 const group=['body',...ids,'ribs','spine']
 const parts={}
 for(const id of group){
  const g=id==='body'?source.geometry:await source.geometryFor(id)
  if(!g.boundingBox)g.computeBoundingBox()
  const type=id==='body'?0:['ribs','spine'].includes(id)?2:1
  const mesh=new T.Mesh(g,finish(type,jade,type===0?.83:type===2?.21:.45))
  mesh.renderOrder=type===0?3:type===2?1:2
  mesh.name=id
  parts[id]=mesh
 }
 return parts
}
function routeLayer(parent,source,solo=false){
 const samples=routes.map((r,i)=>i?r.sides.map(({line,branch,marks})=>({lines:branch?[line,branch]:[line],points:marks.map(m=>m.position)})):source.lungSides)
 const cache=new Map(),base=new T.Group()
 parent.add(base)
 const light=new T.LineBasicMaterial({color:'#8ce2cc',transparent:true,depthWrite:false,opacity:.19})
 if(!solo)for(const sides of samples.slice(0,12))for(const side of sides)for(const line of side.lines){
   const obj=new T.Line(new T.BufferGeometry().setFromPoints(line.map(vector)),light)
   obj.renderOrder=5;base.add(obj)
 }
 function make(index,slot,excerpt,side){
  const group=new T.Group(),color=meridianColors[slot]
  const gold=new T.MeshBasicMaterial({color,transparent:true,opacity:1,depthWrite:false})
  const halo=new T.MeshBasicMaterial({color,transparent:true,opacity:.20,depthWrite:false,blending:T.AdditiveBlending})
  const dot=new T.SphereGeometry(.0064,10,8)
  const pearl=new T.MeshBasicMaterial({color:slot?'#fde2ff':'#fff2bf',transparent:true,depthWrite:false})
  const parts=excerpt?[readingSlice(index,side,excerpt,samples[index][side])]:samples[index]
   for(const side of parts){
   for(const [i,line] of side.lines.entries()){
    const curve=new T.CatmullRomCurve3(line.map(vector))
    for(const [r,mat,order] of [[.009,halo,6],[i?.0025:.0036,gold,7]]){
     const obj=new T.Mesh(new T.TubeGeometry(curve,Math.max(100,line.length),r,6,false),mat)
     obj.renderOrder=order;group.add(obj)
    }
   }
   if(!solo)for(const p of side.points){
     const obj=new T.Mesh(dot,pearl)
     obj.position.fromArray(p);obj.renderOrder=8;group.add(obj)
   }
  }
  parent.add(group);return group
 }
 const beacon=new T.Mesh(new T.SphereGeometry(.014,18,14),new T.MeshBasicMaterial({color:'#88fff6',depthTest:false,transparent:true}))
 beacon.renderOrder=9;beacon.visible=false;parent.add(beacon)
 // The second verified landmark is independent of the route. It never draws a segment.
 const second=beacon.clone()
 second.material=beacon.material.clone()
 second.material.color.set('#ffd684')
 parent.add(second)
 return (ids,mark,excerpt)=>{
   base.visible=!solo&&!excerpt&&ids.some(i=>i<12)
   for(const c of cache.values())c.visible=false
   ids.forEach((id,i)=>{
     // A collateral's point never borrows the main route.
     if(excerpt==='point')return
     const key=id+'-'+i+(excerpt?'/'+mark.side+'/'+excerpt.join('-'):'')
     if(!cache.has(key))cache.set(key,make(id,i,excerpt,mark?.side))
     cache.get(key).visible=true
   })
   const pos=mark&&samples[ids[0]]?.[mark.side]?.points[mark.index]
   beacon.visible=!!pos
   const peer=excerpt==='point'&&mark?.peer
   const other=pos&&peer&&samples[ids[0]]?.[peer.side]?.points[peer.index]
   second.visible=!!other
   if(other)second.position.fromArray(other)
   if(pos)beacon.position.fromArray(pos)
   return [pos,other]
 }
}
// Supply only the atlas primitives used by the lazy lesson. The seminar
// bundle has no Three.js, path table or body asset of its own.
export function spatialTools(source){
 return {source,routes,routeLayer,vector,finish,Renderer:T.WebGLRenderer,Scene:T.Scene,Group:T.Group,
   Camera:T.OrthographicCamera,Mesh:T.Mesh,Ray:T.Raycaster,regions:[[organLink(2).sense[2],.025],anchors.咽喉,anchors.眼部]}
}
function fail($,msg){
 $('status').hidden=false;$('status').textContent=msg
 for(const id of ['turn','spin','fit','center'])$(id).disabled=true
}
export async function stage($,source,onSelect){
 const canvas=$('canvas'),host=$('view'),tags=$('tags'),leaders=$('leaders')
 const parts=await unpack(source)
 let renderer
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 }catch{
  fail($,'当前浏览器没有可用的 WebGL 2，仍可使用时序表和文字对照。');return
 }
 const root=new T.Group(),scene=new T.Scene()
 scene.add(root);root.add(...Object.values(parts))
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,12)
 camera.position.z=3
 const showRoutes=routeLayer(root,source)
 const pickable=ids.map(id=>parts[id])
 const ray=new T.Raycaster()
 const rise=.042
 let index=0,state,anchor,otherAnchor,zoom=1,width=0,height=0,unit,frame=0,prev=0,spinning=false,drag=null
 const centerOf=id=>parts[id].geometry.boundingBox.getCenter(new T.Vector3())
 const mesh=new T.Mesh(parts.body.geometry,new T.MeshBasicMaterial({color:'#8decd8',transparent:true,opacity:.036,wireframe:true,depthWrite:false}))
 mesh.renderOrder=4;root.add(mesh)
 const paired=new Map()
 async function showPartner(s){
   for(const p of paired.values())p.visible=false
   const extra=s.overlay?.lights.find(([mesh])=>!parts[mesh])
   if(!extra&&(s.mode||s.feature!=='pair'))return
   const id=extra?extra[0]:s.link.mesh
   if(!paired.has(id)){
     try{
       const geometry=await source.geometryFor(id)
       if(state!==s)return
       if(!geometry.boundingBox)geometry.computeBoundingBox()
       const partner=new T.Mesh(geometry,finish(1,meridianColors[1],.85))
       partner.renderOrder=4;root.add(partner);paired.set(id,partner)
     }catch{
       if(state===s)$(extra?'legend':'routeText').textContent+=' 补充模型暂不可用。'
       return
     }
   }
   set(paired.get(id),extra?extra[1]:meridianColors[1],.85)
   paired.get(id).visible=true;draw()
 }
 function projected(p){
  const a=root.localToWorld(p.isVector3?p.clone():vector(p)).project(camera)
  return [(1+a.x)*width/2,(1-a.y)*height/2]
 }
 function routePoint(id,right){
   const options=id===0?source.lungSides.map(s=>s.lines[0]):routes[id].sides.map(s=>s.line)
   let win,minimum=Infinity
   for(const line of options)for(const p of line){
    const [x,y]=projected(p)
    const weight=Math.abs(x/width-(right?.75:.25))*.76+Math.abs(y/height-.61)
    if(weight<minimum){minimum=weight;win=p}
   }
   return win
 }
 function label(n,xyz,side,py,caption,title,c){
  const [x,y]=projected(xyz)
  const left=side===0,H=height*py,pad=Math.max(12,width*.046)
  if(x<4||x>width-4||y<5||y>height-12)return
  const align=left?'left':'right'
  const w=width<500?12:15
  const X=left?pad:width-pad
  const end=X+(left?1:-1)*Math.min(Math.max(title.length,caption.length)*w,width*.37)
  const bend=x+(end-x)*.63
  const tag=document.createElement('div')
  tag.className=title.length<7?'wide':''
  tag.style.cssText=align+':'+pad+'px;top:'+(H-(width<500?37:44))+'px;color:'+c+';text-align:'+align
  const sub=document.createElement('span');sub.className='minor';sub.textContent=caption
  tag.append(sub,title);tags.append(tag)
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('fill','none');path.setAttribute('stroke',c);path.setAttribute('stroke-opacity','.7')
  path.setAttribute('d','M'+X+' '+H+' H'+end+' L'+bend+' '+H+' L'+x+' '+y)
  const ring=document.createElementNS(path.namespaceURI,'circle')
  ring.setAttribute('cx',x);ring.setAttribute('cy',y);ring.setAttribute('r','3.6');ring.setAttribute('stroke',c);ring.setAttribute('fill','#112d2b')
  leaders.append(path,ring)
 }
 function annotations(){
  tags.replaceChildren();leaders.replaceChildren()
  if(!state||state.mode===3)return
  const {channels,o,tint,choice,feature,link}=state
  const {mode,mentions}=state
  if(state.overlay){
    state.overlay.lights.forEach(([id,col,name],i)=>{
      const mesh=parts[id]||paired.get(id)
      if(!mesh?.visible)return
      const center=mesh.geometry.boundingBox.getCenter(new T.Vector3())
      if(id==='kidneys'||id==='lungs')center.x=-.068
      label(i,center,i,i?.60:.34,'位置参照',name,col)
    })
    channels.forEach((id,i)=>{
      if(state.overlay.excerpt||anchor&&zoom>1.15)return
      const r=routes[id]
      const caption=channels.length===1?(state.mode===7?'经线 · '+r.id:hours[id].label+'配属'):(i?'紫线':'金线')+' · '+r.id
      label(i,routePoint(id,!i),i?0:1,i?.67:.45,caption,r.name,meridianColors[i])
    })
    if(anchor){
      const mark=state.overlay.mark
      if(otherAnchor){
        // Keep the upper landmark's guide above the lower one, even after a turn.
        const [x,y]=projected(anchor),[u,v]=projected(otherAnchor),b=mark.peer
        // Each label uses the half opposite its own point so it cannot cover it on narrow screens.
        label(1,anchor,+(x<width/2),y<v?.39:.69,mark.label,mark.id+' '+mark.name,'#90ffed')
        label(0,otherAnchor,+(u<width/2),y<v?.69:.39,b.label,b.id+' '+b.name,'#ffd684')
      }else label(1,anchor,0,anchor[1]<0?.68:.38,mark.label,mark.id+' '+mark.name,'#90ffed')
    }
    if(state.overlay.spot){
      const [point,color,name,caption='形体取象']=state.overlay.spot
      label(0,point,1,point[1]<0?.66:.32,caption,name,color)
    }
    return
  }
  if(mode===4){
   if(state.pin?.point)label(0,state.pin.point,0,.42,state.pin.source,state.pin.label+'记录',jade)
   return
  }
  if(mode===1){
    const {env}=state
    if(env===2){
     label(0,[.033,.686,.142],0,.34,'光照输入','眼部','#ffdf90')
     label(1,[0,.727,.01],1,.22,'节律关联','脑部参照',jade)
    }else if(env>=0){
     const c=env===0?'#ffbf8c':'#9ddcff'
     label(0,[-.29,.30,.04],0,.34,'皮肤血管',env===0?'可舒张':'可收缩',c)
     label(1,[.33,.22,.04],1,.6,'一般机制',env===0?'汗液蒸发':'减少散热',c)
    }
    return
  }
  if(mode===2){
    mentions.forEach((t,i)=>{
      if(!t.anchor)return
      const [origin,size]=t.anchor,[x,y]=projected(origin),col=i?jade:'#ffcf86'
      const py=i?.33:(y<height*.42?.37:.68)
      if(t.place!=='体表'){
       const halo=document.createElementNS('http://www.w3.org/2000/svg','circle')
       for(const [k,v] of Object.entries({cx:x,cy:y,r:Math.max(11,size*unit),fill:col,'fill-opacity':.13,stroke:col,'stroke-dasharray':'4 3'}))halo.setAttribute(k,v)
       leaders.append(halo)
      }
      label(i,origin,i,py,t.loc+'选读',t.place,col)
    })
    return
  }
  const center=centerOf(ids[o])
  if(o===3||o===4)center.x=-.068
  label(0,center,0,zoom>1.25?.30:.345,choice,organs[o]+' · '+phases[o],tint)
  if(feature==='pair'){
    const partner=paired.get(link.mesh)
    if(partner?.visible)label(1,partner.geometry.boundingBox.getCenter(new T.Vector3()),1,.28,'表里 · 腑',link.pair+'参照',meridianColors[1])
  }else{
    const tissue=feature==='tissue',[name,region,point]=link[feature]
    label(1,point,tissue?0:1,tissue?.72:.18,(tissue?'在体':'在窍')+' · '+name,region+'示意',jade)
  }
  channels.forEach((id,i)=>{
    const point=routePoint(id,!i)
    label(i+2,point,i?0:1,zoom>1.3?.78:.685,channels.length===1?hours[id].label+'配属':(feature==='pair'?'表里经 · ':'同名经 · ')+hours[id].id,hours[id].name,meridianColors[i])
  })
 }
 function draw(){
  if(!width||!height)return
  $('turn').textContent=Math.cos(root.rotation.y)>.01?'背面':'正面'
  root.updateMatrixWorld()
  const target=anchor||(state?.mode===7&&state.overlay?.spot?.[0])
  if(target){
    // Keep a selected extremity in frame when the body turns in close-up.
    // A close-up of two landmarks stays centred on their midpoint as the body rotates.
    const focus=vector(target)
    if(otherAnchor)focus.lerp(vector(otherAnchor),.5)
    focus.applyQuaternion(root.quaternion)
    const t=Math.min(1,(zoom-1)/.94),x=focus.x*t,y=focus.y*t-rise*height/unit
    camera.left=x-width/(2*unit);camera.right=x+width/(2*unit)
    camera.top=y+height/(2*unit);camera.bottom=y-height/(2*unit)
    camera.updateProjectionMatrix()
  }
  renderer.render(scene,camera)
  annotations()
 }
 function fit(){
  width=host.clientWidth;height=host.clientHeight
  // A text-only board hides the stage before drawing. Retire the previous
  // coordinates even when there is no canvas to resize.
  if(!width||!height){tags.replaceChildren();leaders.replaceChildren();return}
  $('stage').style.setProperty('--orbit',height*.89+'px')
  const ratio=Math.min(devicePixelRatio||1,2)
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
  if(renderer.domElement.width!==Math.floor(width*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(height*renderer.getPixelRatio()))renderer.setSize(width,height,false)
  unit=Math.min(width*.886/1.314,height*.805/1.63)*zoom
  if(state?.mode===7&&anchor&&!otherAnchor){
    // Leave room for the lowest ring and the toolbar at full-body scale.
    // Keep that scale when selecting a different single landmark.
    const clearance=$('spin').parentElement.offsetTop-height*(.5-rise)-13
    if(clearance>0)unit=Math.min(unit,clearance/.83*zoom)
  }
  if(otherAnchor){
    const span=vector(anchor).distanceTo(vector(otherAnchor))
    if(span>0)unit=Math.min(unit,Math.min(width*.74,height*.51)/span)
  }
  const detail=state?.mode===2?state.mentions[index]:null
  const y0=-rise*height/unit+Math.min(1,(zoom-1)/.94)*(detail?.anchor?.[0][1]??.34)
  camera.left=-width/(2*unit);camera.right=-camera.left
  camera.top=y0+height/(2*unit);camera.bottom=y0-height/(2*unit)
  camera.updateProjectionMatrix()
  $('fit').textContent=zoom>1.15?'看全身':otherAnchor?'看两点':anchor?'看选穴':state?.mode===7&&state.overlay?.spot?'看'+state.overlay.spot[2]:detail?.place?'看'+detail.place:'看胸腹'
  draw()
 }
 function tick(t){
  if(!spinning||document.hidden){frame=0;prev=0;return}
  if(prev&&t-prev<33){frame=requestAnimationFrame(tick);return}
  if(prev)root.rotation.y+=Math.min(t-prev,70)*.00043
  prev=t;draw();frame=requestAnimationFrame(tick)
 }
 function spin(v){
  spinning=v;$('spin').setAttribute('aria-pressed',v)
  $('spin').textContent=v?'暂停':'旋转'
  if(v&&!frame)frame=requestAnimationFrame(tick)
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&spinning)spin(true)})
 $('spin').onclick=()=>spin(!spinning)
 $('turn').onclick=()=>{spin(false);root.rotation.y=Math.cos(root.rotation.y)>.01?Math.PI:0;root.rotation.x=0;draw()}
 $('center').onclick=()=>{spin(false);root.rotation.set(0,0,0);zoom=1;fit()}
 $('fit').onclick=()=>{zoom=zoom>1.15?1:2.12;fit()}
 function zoomBy(f){zoom=Math.min(2.7,Math.max(1,zoom*f));fit()}
 host.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0015))},{passive:false})
 host.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','+','=','-'].includes(e.key))return
   e.preventDefault();spin(false)
   if(e.key.startsWith('Arrow')){root.rotation.y+=e.key==='ArrowLeft'?-.18:.18;draw()}
   else zoomBy(e.key==='-'?.8:1.25)
 })
 host.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   spin(false);host.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:root.rotation.y,b:root.rotation.x}
 })
 host.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   root.rotation.y=drag.a+(e.clientX-drag.x)*.011
   root.rotation.x=T.MathUtils.clamp(drag.b+(e.clientY-drag.y)*.005,-.39,.39);draw()
 })
 host.addEventListener('pointercancel',()=>drag=null)
 host.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const hit=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5;drag=null
  if(!hit||state?.mode)return
  const box=host.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-box.left)/width-1,y:1-2*(e.clientY-box.top)/height},camera)
  const pick=ray.intersectObjects(pickable,false)[0]
  if(pick)onSelect(ids.indexOf(pick.object.name))
 })
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();spin(false);tags.replaceChildren();leaders.replaceChildren();fail($,'三维显示已中断，可刷新页面重新加载。')})
 new ResizeObserver(fit).observe(host)
 fit()
 $('status').hidden=true
 const show=data=>{
   if(data.mode!==2||!data.mentions[index]?.place)index=0
   if(data.overlay?.spot&&data.overlay.spot[0]!==state?.overlay?.spot?.[0])zoom=1
   if(!!data.overlay?.mark!==!!state?.overlay?.mark)zoom=1
   state=data
   const surface=state.mode===2&&state.mentions.some(t=>t.place==='体表')
   const skin=['#ffb376','#84bcff'][state.env]
   set(parts.body,skin||(surface?'#87f5c6':'#72dac8'),skin||surface?1.22:.86)
   const {tint,o,channels}=state
   for(const [id,p] of Object.entries(parts)){
     if(id==='body'||id==='spine'||id==='ribs')continue
     if(state.overlay){
       const light=state.overlay.lights.find(([mesh])=>mesh===id)
       p.visible=!!light
       if(light){set(p,light[1],.94);p.renderOrder=4}
       continue
     }
     p.visible=state.mode===0||state.mode===3
     const active=state.lit?state.lit.includes(ids.indexOf(id)):id===ids[o]
     set(p,active?(state.lit?jade:tint):'#71cabf',active?.94:.43)
     p.renderOrder=active?4:2
   }
   const points=showRoutes(channels,state.overlay?.mark,state.overlay?.excerpt)
   anchor=points[0]
   otherAnchor=points[1]
   showPartner(state);fit()
 }
 show.locate=n=>{index=n;spin(false);zoom=2.12;fit()}
 show.stop=()=>spin(false)
 return show
}
