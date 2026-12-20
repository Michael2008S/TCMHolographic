import * as T from 'three'
import desc from '../data/anatomy.json' with {type:'json'}
const vert='varying vec3 n,p;void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}'
export function skin(){
  return new T.ShaderMaterial({vertexShader:`
    varying vec3 n,p;
    uniform float breath;
    void main(){
      p=position;
      float ribs=smoothstep(.18,.31,p.y)*(1.-smoothstep(.40,.53,p.y))*(1.-smoothstep(.105,.185,abs(p.x)));
      p.z+=breath*ribs*.012*smoothstep(-.035,.06,p.z);
      p.x+=breath*ribs*.038*p.x;
      p.y+=breath*ribs*.003;
      n=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,transparent:true,depthWrite:true,uniforms:{section:{value:new T.Vector4(0,0,0,-1)},alpha:{value:1},full:{value:0},breath:{value:0},glass:{value:0}},
    fragmentShader:`
    varying vec3 n,p;uniform float alpha,full,glass;uniform vec4 section;
    void main(){
      if(dot(section,vec4(p,1.))>0.)discard;
      vec3 N=normalize(n);
      float f=1.-clamp(N.z,0.,1.);
      float a=max(dot(N,normalize(vec3(-.65,.86,.38))),0.);
      float b=max(dot(N,normalize(vec3(.85,.35,.1))),0.);
      float h=max(dot(N,normalize(vec3(-.35,.58,.76))),0.);
      vec3 shade=vec3(.035,.127,.177)+vec3(.08,.325,.33)*a
        +vec3(.055,.205,.27)*b+vec3(.19,.28,.26)*pow(h,14.);
      shade+=vec3(.25,.59,.58)*pow(f,2.5)+vec3(.065,.16,.18)*pow(f,.7);
      shade+=vec3(.013,.034,.041)*pow(max(0.,cos(p.y*1130.)),7.);
      float noise=fract(sin(dot(floor(gl_FragCoord.xy),vec2(19.675,42.891)))*43018.);
      shade+=(noise-.5)*.026;
      float fresnel=pow(f,1.75);
      float chest=(1.-smoothstep(.085,.19,abs(p.x)))*smoothstep(.115,.25,p.y)*(1.-smoothstep(.43,.55,p.y));
      vec3 pearl=vec3(.19,.46,.44)*pow(h,28.)+vec3(.28,.65,.56)*fresnel;
      float contour=pow(clamp(1.-abs(N.z),0.,1.),4.);
      float key=pow(max(dot(N,normalize(vec3(-.48,.28,.81))),0.),44.);
      vec3 jade=shade*.78+pearl+vec3(.024,.096,.125)*smoothstep(-.8,.7,p.y);
      jade+=vec3(.12,.21,.20)*key+vec3(.18,.29,.26)*contour;
      shade=mix(shade,jade,glass);
      gl_FragColor=vec4(shade,alpha*(1.-glass*chest*.81)*mix(smoothstep(-.215,.125,p.y+abs(p.x)*.24),1.,full));
    }`})
}
const overlay={transparent:true,depthTest:false,depthWrite:false}
export function overlayIds(mode,l){
 if(['vitals','anatomy','relations','simulation'].includes(mode)||l.extra?.length||l.overlay||l.xray)return []
 return [...(l.bones?['ribs','spine']:[]),...(l.organs?mode==='airway'?['airway']:['airway','vessels']:[]),...(l.stomach?['digestive']:[])]
}
export function anatomy(scene,parts){
  const objects={}
  for(const name of Object.keys(desc.groups)){
    // Share the atlas geometry, including its empty placeholder while the
    // reference layer is in flight. The two meshes keep separate materials.
    const geo=parts[name].geometry
    const mat=new T.ShaderMaterial({...overlay,blending:T.AdditiveBlending,vertexShader:vert,
      uniforms:{strength:{value:.2},tint:{value:new T.Color()}},
      fragmentShader:`
      varying vec3 n,p;uniform float strength;uniform vec3 tint;
      void main(){
        vec3 N=normalize(n);
        float rim=pow(max(0.,1.-abs(N.z)),1.75);
        float lit=max(0.,dot(N,normalize(vec3(-.55,.75,.45))));
        float fade=smoothstep(.204,.29,p.y)*(1.-smoothstep(.54,.61,p.y));
        gl_FragColor=vec4(tint*(.32+.65*lit+rim*.8),strength*(.45+.55*fade));
      }`})
    const mesh=new T.Mesh(geo,mat)
    mesh.name=name;mesh.renderOrder=2;scene.add(mesh);objects[name]=mesh
  }
  function set(key,visible,alpha,col){
    const m=objects[key]
    m.geometry=parts[key].geometry
    m.visible=!!visible&&!!m.geometry.index
    m.material.uniforms.strength.value=alpha;m.material.uniforms.tint.value.set(col)
  }
  return (mode,l)=>{
    const air=mode==='airway',dig=mode==='digestive',ids=overlayIds(mode,l)
    set('ribs',ids.includes('ribs'),.152,0xb4dfea)
    set('spine',ids.includes('spine'),.077,0xb4dfea)
    set('airway',ids.includes('airway'),air?.83:.36,air?0xffca7c:0xabfff2)
    set('vessels',ids.includes('vessels'),.16,0x69dfdc)
    set('digestive',ids.includes('digestive'),dig?.84:.39,dig?0xffb47e:0x89c9d7)
  }
}
export function spriteTexture(){
  const cvs=document.createElement('canvas')
  cvs.width=cvs.height=96
  const c=cvs.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
  for(const [t,a] of [[0,1],[.09,.92],[.18,.58],[.38,.19],[.7,.05],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,96,96)
  return new T.CanvasTexture(cvs)
}
export {glow} from './glow.js'
import {glow} from './glow.js'
export function flow(name,tex,body){
  const group=new T.Group(),pieces=[]
  const tint={spread:0x65e4cd,sink:0x65c7ff,reverse:0xff9166}[name]
  const paths={
    sink:[[.073,.494,.098],[.091,.439,.109],[.075,.365,.133],[.04,.292,.125],[.025,.216,.114]],
    spread:[[.028,.332,.124],[.067,.402,.135],[.105,.475,.107],[.164,.506,.103],[.227,.526,.072]],
    reverse:[[.054,.285,.1],[.067,.382,.14],[.039,.461,.107],[.016,.513,.118],[.018,.594,.157]],
    branch:[[.49,.152,.037],[.53,.093,.062],[.582,.065,.066],[.65,.024,.082]]
  }
  for(const d of [1,-1]){
    const track=new T.CatmullRomCurve3(paths[name].map(([x,y,z])=>new T.Vector3(d*x,y,z)))
    if(name==='branch'){
      // This is a teaching sketch. Project onto this mannequin instead of cutting across the palm.
      const ray=new T.Raycaster()
      const samples=track.getSpacedPoints(48).map(p=>{
        ray.set(new T.Vector3(p.x,p.y,.5),new T.Vector3(0,0,-1))
        const hit=ray.intersectObject(body,false)[0]
        if(hit)p.z=hit.point.z+.0028
        return p
      })
      const geometry=new T.TubeGeometry(new T.CatmullRomCurve3(samples),96,.00122,8,false)
      // Each ring contributes 8 quads. Leave two rings empty between successive dashes.
      geometry.setIndex(Array.from(geometry.index.array).filter((_,i)=>Math.floor(i/48)%6<4))
      const line=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x65ffeb,transparent:true,depthWrite:false}))
      line.renderOrder=6;group.add(line)
      for(const p of [samples[0],samples.at(-1)]){
        const dot=new T.Mesh(new T.SphereGeometry(.003,12,12),new T.MeshBasicMaterial({color:0xccfff6}))
        dot.position.copy(p);glow(dot,tex,0x53ffd3,.028);group.add(dot)
      }
      // Animate on the same skin-projected curve as the dashed guide.
      const branch=new T.CatmullRomCurve3(samples)
      const cursor=new T.Mesh(new T.SphereGeometry(.0058,14,12),new T.MeshBasicMaterial({color:0xddfffb,depthTest:false,transparent:true}))
      cursor.renderOrder=9;glow(cursor,tex,0x36ffdd,.067)
      cursor.visible=false;group.add(cursor)
      pieces.push(t=>{
        cursor.visible=t!=null&&t>=.5
        if(cursor.visible)branch.getPointAt(Math.min(1,(t-.5)/.35),cursor.position)
        line.material.opacity=t==null||t>=.5?1:.32
      })
      continue
    }
    const mat=new T.MeshBasicMaterial({...overlay,color:tint,opacity:.9})
    const tube=new T.Mesh(new T.TubeGeometry(track,60,.0026,8,false),mat)
    tube.renderOrder=7;group.add(tube)
    const arrow=new T.Mesh(new T.ConeGeometry(.013,.033,16),mat)
    arrow.position.copy(track.getPointAt(1));arrow.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),track.getTangentAt(1))
    arrow.renderOrder=7;group.add(arrow)
    const n=450,positions=new T.BufferAttribute(new Float32Array(3*n),3)
    const particleMat=new T.PointsMaterial({...overlay,color:tint,size:.035,map:tex,blending:T.AdditiveBlending})
    const particles=new T.Points(new T.BufferGeometry().setAttribute('position',positions),particleMat)
    particles.frustumCulled=false;particles.renderOrder=8;group.add(particles)
    const trackPoints=track.getSpacedPoints(450)
    pieces.push(t=>{
      for(let i=0;i<n;i++){
        const s=(i/n+t*(1+i%3))%1
        const p=trackPoints[Math.floor(s*450)]
        const a=Math.PI*2*(i*.618+t)
        const r=(i%21)/950*Math.sin(s*Math.PI)
        positions.setXYZ(i,p.x+r*Math.cos(a),p.y+r*Math.sin(a),p.z+r*Math.sin(a*.9))
      }
      positions.needsUpdate=true
    })
  }
  group.userData.tick=t=>pieces.forEach(f=>f(t))
  return group
}
