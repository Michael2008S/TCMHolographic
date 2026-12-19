import * as T from 'three'
import {tissue} from './transparency.js'
import {surfaceDistance} from './surfaceDistance.js'

const pulseVessels=['arteries','armFlow','legFlow']
const travels=id=>id==='airway'||pulseVessels.includes(id)
export const rhythmicStructure=id=>travels(id)||['heart','diaphragm','lungs','ribs'].includes(id)

export function bindDistance(id,geometry,heart){
 if(!travels(id)||geometry.hasAttribute('travel'))return
 const points=geometry.getAttribute('position').array
 const origin=heart.getCenter(new T.Vector3()).toArray()
 if(id==='airway'){
   let high=0
   for(let i=0;i<points.length;i+=3)if(points[i+1]>points[high+1])high=i
   origin.splice(0,3,...points.subarray(high,high+3))
 }
 const values=surfaceDistance(points,geometry.index.array,origin)
 geometry.setAttribute('travel',new T.BufferAttribute(values,1))
}

// Specular width, specular strength, rim strength and a warm fill.
// The texture stays attached to each mesh when the viewer rotates.
const finishes={
 bone:[11,.12,.2,.02],vessel:[35,.38,.29,.06],nerve:[20,.23,.28,.04],
 muscle:[24,.18,.20,.085],organ:[30,.25,.24,.08],
 heart:[42,.31,.23,.10],lungs:[14,.16,.32,.025],airway:[24,.30,.36,.02]
}
export function organSurface(id,tint,plane,box){
 return new T.ShaderMaterial({
   uniforms:{
     wave:{value:new T.Vector3(box.min.y,box.max.y,-1)},accent:{value:new T.Color()},
     window3D:{value:new T.Vector4()},section:{value:plane},tint:{value:new T.Color(tint).convertLinearToSRGB()},alpha:{value:1},
     finish:{value:new T.Vector4(...(finishes[id]||finishes[tissue[id]]))},
     pivot:{value:box.getCenter(new T.Vector3())},motion:{value:new T.Vector2(-1,-1)},range:{value:new T.Vector2(box.min.y,Math.max(.001,box.max.y-box.min.y))}
   },
   defines:{
     ...(travels(id)?{TRAVEL_BAND:1}:{}),
     ...(pulseVessels.includes(id)?{PULSE_BAND:1}:{}),
     ...(['heart','diaphragm','lungs'].includes(id)?{[id.toUpperCase()+'_MESH']:1}:{})
   },
   transparent:true,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`
     uniform vec2 motion,range;uniform vec3 pivot;
     varying vec3 N,world,localPoint;
     #ifdef TRAVEL_BAND
       attribute float travel;
       varying float pathDistance;
     #endif
     void main(){
       vec3 p=position,n=normal;
       localPoint=p;
       #ifdef TRAVEL_BAND
         pathDistance=travel;
       #endif
       #ifdef HEART_MESH
         // Taper the additional twist towards the base.
         float h=1.-smoothstep(range.x,range.x+range.y,p.y);
         float turn=max(0.,motion.y)*h*.068;
         mat2 rot=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
         p.xz=rot*(p.xz-pivot.xz)+pivot.xz;
         n.xz=rot*n.xz;
       #endif
       #ifdef DIAPHRAGM_MESH
         float cap=smoothstep(range.x+.25*range.y,range.x+range.y,p.y);
         p.y-=max(0.,motion.x)*.006*cap;
       #endif
       world=(modelMatrix*vec4(p,1.)).xyz;
       N=normalMatrix*n;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     varying vec3 N,world,localPoint;
     uniform vec4 section,finish,window3D;
     uniform vec3 tint,wave,accent;
     uniform float alpha;
     uniform vec2 motion;
     #ifdef TRAVEL_BAND
       varying float pathDistance;
     #endif
     void main(){
       float opacity=alpha;
       if(window3D.w>0.){
         float r=distance(world,window3D.xyz)/window3D.w;
         if(r>=1.)discard;
         opacity*=1.-smoothstep(.78,1.,r);
       }
       float dist=dot(section,vec4(world,1.));
       float border=1.-smoothstep(.0004,.001+fwidth(dist),abs(dist));
       if(dist>0.)discard;
       vec3 n=normalize(N);
       if(n.z<0.)n=-n;
       vec3 key=normalize(vec3(-.52,.73,.58)),fill=normalize(vec3(.8,-.2,.35));
       float wrap=clamp((dot(n,key)+.24)/1.24,0.,1.);
       float gloss=pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),finish.x);
       float rim=pow(1.-clamp(n.z,0.,1.),2.5);
       vec3 base=tint*(.32+.66*wrap+.18*max(0.,dot(n,fill)));
       vec3 shade=base+vec3(.87,.97,1.)*gloss*finish.y;
       shade+=rim*finish.z*mix(vec3(.56,.88,1.),tint,.33);
       shade+=finish.w*vec3(1.,.28,.12)*pow(1.-wrap,1.7);
       float grain=sin(dot(localPoint,vec3(398.,57.,127.)))*sin(dot(localPoint,vec3(157.,174.,-53.)));
       shade+=base*.019*grain;
       #ifdef LUNGS_MESH
         shade+=max(0.,motion.x)*vec3(.035,.115,.128);
       #endif
       #ifdef TRAVEL_BAND
         #ifdef PULSE_BAND
           if(motion.y>=0.){
             float d=abs(fract(motion.y-.25-pathDistance*.91+.5)-.5);
             float peak=1.-smoothstep(.014,.125,d);
             shade+=vec3(.57,.62,.32)*peak;
           }
         #else
           if(motion.x>=0.){
             float d=abs(pathDistance-(motion.x*.33-.024));
             float peak=1.-smoothstep(.005,.054,d);
             shade=mix(shade*.82,vec3(.24,1.,.94),.80*peak)+vec3(.43,.44,.46)*peak*peak;
           }
         #endif
       #endif
       if(length(section.xyz)>.5&&!gl_FrontFacing)shade*=.66;
       if(wave.z>=0.){
         float y=(world.y-wave.x)/max(.001,wave.y-wave.x);
         float light=1.-smoothstep(.02,.27,abs(y-(1.25-1.5*wave.z)));
         shade=mix(shade,accent,.24+.48*light)+light*.36;
       }
       gl_FragColor=vec4(mix(shade,vec3(1.,.84,.5),border),max(border,opacity));
     }`
 })
}
