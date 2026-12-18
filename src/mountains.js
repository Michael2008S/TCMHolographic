import {mechanism} from './wheel.js';
// The diorama is generated in local Y-up coordinates. Geometry and animation are
// shared by the WebGL reader and the independent glTF export.

import * as T from 'three';
const {sin,cos,PI,pow,sqrt}=Math, tau=PI*2;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const col=v=>new T.Color(v);
const jade=0x158d83, pine=0x114f4b, rock=0x297d78, cream=0xffefce, ivory=0xfff6dc,
 gold=0xeab34e, honey=0xffda86, bronze=0x9b5828, red=0xd8411b, deep=0x86271a,
 wood=0xa85a27, darkwood=0x582d20, hair=0x201e23, skin=0xf0b68a, blue=0x2e6687;
export const duration=16;
export function createWorld(){
 const engine=mechanism(),run=engine.state;
 let seed=63063,uid=0;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rr=(a,b)=>a+rand()*(b-a);
 const root=new T.Group();root.name='Neijingtu';
 const shared=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:.035});
 shared.name='Mineral pigments';
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.99,metalness:0});stone.name='Azurite and malachite';
 const glow=new T.MeshBasicMaterial({vertexColors:true});glow.name='Light';
 const riverMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.57,metalness:.038,side:T.DoubleSide});riverMat.name='Jade River';
 const clocks=[], movers=[], anchors={}, shapes=new Map();
 function group(p,x=0,y=0,z=0,name='Layer'){
   let a=new T.Group();a.name=name+'_'+(++uid);a.position.set(x,y,z);p.add(a);return a;
 }
 function area(i,x,y,z,name,point=[0,0,0]){
    let a=group(root,x,y,z,name);a.userData.spot=i;
    if(!anchors[i])anchors[i]=[x+point[0],y+point[1],z+point[2]];
    return a;
 }
 function animate(g,f){g.userData.dynamic=true;movers.push(g);clocks.push(f);return g}
 function geo(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
 function mesh(p,geometry,c,x,y,z,mat=shared){
   let m=new T.Mesh(geometry,mat);m.position.set(x,y,z);m._tone=col(c);p.add(m);return m
 }
 function ball(p,x,y,z,w,h,d,c,s=12,mat=shared){
   let m=mesh(p,geo('b'+s,()=>new T.SphereGeometry(1,s,Math.max(4,s*.66|0))),c,x,y,z,mat);
   m.scale.set(w,h,d);return m
 }
 function box(p,x,y,z,w,h,d,c,mat=shared){
   const m=mesh(p,geo('box',()=>new T.BoxGeometry()),c,x,y,z,mat);m.scale.set(w,h,d);return m
 }
 function cyl(p,x,y,z,a,b,h,c,s=14,mat=shared){
   const k=a+'/'+b+'/'+s, g=geo(k,()=>new T.CylinderGeometry(a,b,1,s));
   let m=mesh(p,g,c,x,y,z,mat);m.scale.y=h;return m
 }
 function rod(p,A,B,r,c,r2=r,s=8,mat=shared){
   const a=vec(...A),b=vec(...B),d=b.clone().sub(a);
   const m=cyl(p,...a.addScaledVector(d,.5).toArray(),r2,r,d.length(),c,s,mat);
   m.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return m;
 }
 function circle(p,x,y,z,r,t,c,mat=shared,arc=tau,n=48){
   let g=geo(['r',r,t,arc,n].join(),()=>new T.TorusGeometry(r,t,6,n,arc));
   return mesh(p,g,c,x,y,z,mat);
 }
 function line(p,points,w,c,mat=shared,n=18,s=6){
   let g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>vec(...v))),n,w,s,false);
   return mesh(p,g,c,0,0,0,mat);
 }
 function shape(p,positions,colors,indices,mat=shared){
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(indices);g.computeVertexNormals();
   return mesh(p,g,0xffffff,0,0,0,mat)
 }
 // Openwork ornament. Sections run bottom to top; optional offsets provide
 // a bent centreline. All painted bands are vertex colours, including in glTF.
 function rings(p,rows,tint,N=24,fold=0,pleats=8){
   const pts=[],cs=[],ix=[];
   for(let j=0;j<rows.length;j++){
     const [y,w,d,x=0,z=0,ink=tint,k=fold]=rows[j];
     for(let i=0;i<N;i++){
       const a=tau*i/N,groove=cos(pleats*a+.4*sin(3*y)+.21*sin(3*a)),r=1+k*groove;
       pts.push(x+w*r*cos(a),y,z+d*r*sin(a));
       const c=col(ink).multiplyScalar(1+groove*k*1.45);cs.push(c.r,c.g,c.b);
       const v=j*N+i,u=j*N+(i+1)%N;
       if(j)ix.push(v-N,v,u-N,u-N,v,u)
     }
   }
   return shape(p,pts,cs,ix)
 }
 function brush(p,pts,ra,rb,ink,n=12,s=5,mat=shared){
   const curve=new T.CatmullRomCurve3(pts.map(a=>vec(...a))),frames=curve.computeFrenetFrames(n,false);
   const xyz=[],ind=[];
   for(let i=0;i<=n;i++){
     let r=ra+(rb-ra)*i/n,pt=curve.getPointAt(i/n);
     for(let j=0;j<s;j++){
       const a=j*tau/s,q=pt.clone().addScaledVector(frames.normals[i],cos(a)*r).addScaledVector(frames.binormals[i],sin(a)*r);
       xyz.push(q.x,q.y,q.z);
       const v=i*s+j,u=i*s+(j+1)%s;
       if(i)ind.push(v-s,u-s,v,u-s,u,v)
     }
   }
   const m=shape(p,xyz,[],ind,mat);m._tone=col(ink);return m
 }
 // Lobed ridges follow a continuous rock grain. The triangular faces share
 // normals. Dark seams and mineral colours follow the relief around each peak.
 function cliff(p,x,y,z,w,h,d,peak=false,light=0){
   const a=group(p,x,y,z,peak?'Crag':'Shelf');
   const N=peak?(w<.48?17:27):62,theta=rr(0,tau),tilt=rr(-.339,.339),pol=rr(.94,1.25);
   const cuts=peak?[[-.028,.001],[-.025,.63],[.03,.89],[.16,1],[.28,.88],[.38,.961],[.44,.781],[.57,.72],[.622,.769],[.685,.589],[.78,.552],[.812,.453],[.899,.365],[.945,.247],[.978,.172],[1,.001]]:
   [[-.77,0],[-.72,.21],[-.54,.43],[-.495,.614],[-.35,.662],[-.311,.805],[-.201,.833],[-.16,.975],[-.097,.973],[-.074,1],[-.046,.946],[-.012,.962],[.002,.91],[.011,.76],[.009,0]];
   const hue=peak?[0x203343,0x2a555b,0x345e5a,0x428574,0x92ae66,0x839e66,0x3c9584,0x218c8a,0x479f93,0x338a82,0x31848b,0x226b80,0x15507a,0x356f82,0xc7ac63,0xf2bb65]:
   [0x263b41,0x365653,0x1b5154,0x6b8063,0x315f59,0x628064,0x174648,0x347473,0x477462,0x60855f,0xa59d61,0xb4a462,0x80944c,0x79864f,0x75854e];
   let xyz=[],cs=[],ix=[],rows=[];
   const layer=Array.from({length:N},(_,k)=>rr(-.089,.082));
   for(let j=0;j<cuts.length;j++){
     const [t,r]=cuts[j],row=[];
     for(let i=0;i<N;i++){
       const a=i*tau/N,b=a+.119*sin(6*t+theta)+.064*cos(12*t+theta),u=sin(5*a+theta+.75*t)+.51*sin(a*9+theta-2*t);
       const relief=u*.159+layer[i]+.094*sin(a*6+t*12+theta)+.063*cos(a*8-t*19+theta);
       const R=r*(1+relief*(peak?.95:.53)+(peak?.108*sin(t*14+theta*4):0));
       const px=w*(cos(b)*R+tilt*t+.105*sin(7*t+theta)),pz=d*(sin(b)*R+.07*sin(t*6));
       let dr=peak?sin(PI*t)*(.061*sin(a*4+t*3+theta)+layer[i]*.46):Math.min(1,Math.abs(t)*7)*(.094*cos(a*7+theta)+layer[i]);
       if(j===0||j===cuts.length-1)dr=0;
       const py=h*(t+dr); row.push([px,py,pz]);xyz.push(px,py,pz);
       let c=col(hue[j]).lerp(col(peak?0x0e4e63:0x1f4e48),Math.max(0,-relief*2.22));
       if(peak)c.lerp(col(0x167c9a),.088+.084*cos(theta*7));
       if(j<cuts.length-2&&relief>.082)c.lerp(col(0xc3ca80),Math.min(.51,relief*.82));
       c.multiplyScalar((pol+light)*rr(.87,1.1)*(1+.99*relief));cs.push(c.r,c.g,c.b);
       const v=j*N+i,q=j*N+(i+1)%N;
       if(j)ix.push(v-N,v,q-N,q-N,v,q)
     }
     rows.push(row);
   }
   shape(a,xyz,cs,ix,stone);
   for(let i=0;i<N;i+=peak?3:2){
     const start=peak?(2+i%5):3,end=peak?14-(i%4):12;
     let list=rows.slice(start,end+1).map(row=>[row[i][0]*1.008,row[i][1],row[i][2]*1.008]);
     brush(a,list,peak?.003:.008,peak?.009:.019,i%4===0?0xd2af66:peak?0x2f675d:0x315147,13,4)
   }
   if(peak&&w>.39){
     for(let k=0;k<3;k++){
       const pt=rows[k*2+6][(k*7+5)%N];
       const scale=w*(.32-.046*k),size=h*(.111+.031*k);
       const spur=group(a,pt[0]*.783,pt[1]-size*.923,pt[2]*.761,'Spur');
       spur.scale.set(scale,size*1.47,scale*.85);spur.rotation.z=tilt*.37;
       rings(spur,[[-.63,.002,.002,0,0,0x284e52],[-.11,.881,.844,0,0,0x347760],[.12,.937,.896,0,0,0x63936b],[.53,.651,.68,.074,0,0x429187],[.84,.41,.42,.18,0,0x296978],[.97,.221,.216,.24,0,0xbda76b],[1,.002,.002,.27,0,0xe6bd74]],jade,12,.21,5);
     }
     for(let j=0;j<3;j++){
       const idx=(j*5+1)%N;
       let r=rows[5+j*2][idx],c=col(0x9d9249).lerp(col(0x668047),rand());
       for(let k=0;k<4;k++)ball(a,r[0]+rr(-.092,.092),r[1]+rr(.012,.075),r[2]+rr(-.066,.066),.048,.025,.052,c,5)
     }
   }
   return a
 }
 // Hand-shaped pines with spreading branches and russet blossoms.
 function tree(p,x,y,z,h,c=pine,form=0){
   const g=group(p,x,y,z,'Pine');g.scale.setScalar(h);
   if(p.userData.spot===10&&h>.8)animate(g,t=>g.rotation.z=.036*sin(t*PI*.5+x*1.2));
   const side=rr(-.19,.19),rich=h>.8,phase=rr(0,tau),slant=rr(-.13,.13);
   brush(g,[[0,-.108,0],[-side*.48,.16,.032],[side*.35,.415,0],[side*.24,.61,slant],[side,.91,slant]],.04,.009,0x573826,9,6);
   if(rich)for(let k=0;k<5;k++)brush(g,[[-side*.25,.146,0],[.042*cos(k*2),.037,.036*sin(k*2)],[.15*cos(k*2),-.007,.15*sin(k*2)]],.023,.004,0x694027,5,4)
   const bloom=c===0xba692b||c===0xb75125||c===0x9e3523;
   for(let j=0;j<(rich?9:5);j++){
     let u=j/(rich?8:4),a=j*2.36+phase,t=.35+.59*u;
     const d=(1-u)*.339+.057,X=side*u+d*cos(a),Y=t+rr(-.04,.037),Z=d*.82*sin(a)+slant*.64;
     brush(g,[[side*(u-.19),t-.178,slant*u],[X*.8,t-.086,Z*.83],[X,Y,Z]],.017,.006,0x5f4228,5,4);
     let tint=col(c).lerp(col(bloom?0xdd7242:0x6c8843),rr(.16,.47)),r=(form?.153:.136)*rr(.8,1.13)*(1.2-.48*u);
     let tuft=group(g,X,Y,Z,'Bough');tuft.rotation.z=rr(-.17,.17);
     const hh=form?r*1.28:r*.65;
     rings(tuft,[[-hh*.63,.002,.002,0,0,0x173f38],[-hh*.28,r*.99,r*.84,0,0,tint.clone().multiplyScalar(.59)],[0,r*1.2,r,0,0,tint],[hh*.39,r*.91,r*.75,0,0,tint.clone().lerp(col(0xaba653),.28)],[hh*.69,.002,.002,0,0,tint.clone().lerp(col(0xc0b865),.48)]],c,rich?13:9,.19,5);
     if(rich||bloom){
       for(let k=0;k<(bloom?8:4);k++){
         let a=2.41*k,jr=r*rr(.54,1.12),v=r*rr(.14,.36),cl=tint.clone().lerp(col(bloom?0xffab72:0xb5b661),rr(.03,.65));
         ball(tuft,cos(a)*jr,hh*rr(.12,.51),sin(a)*jr*.89,v,v*.86,v,cl,5)
       }
     }
   }
 }
 function grove(p,x,y,z,s=1){
    for(let j=0;j<4;j++)tree(p,x+j*.25*s,y,z+rr(-.16,.16),s*rr(.45,.89),j===1?0x718947:pine)
 }
 function gem(p,x,y,z,r,c){
   ball(p,x,y,z,r,r,r,c,24);circle(p,x,y,z,r*1.1,r*.042,honey,glow);
   ball(p,x-r*.3,y+r*.39,z+r*.81,r*.113,r*.13,r*.08,ivory,9,glow)
 }
 function terrace(p,x,y,z,w,h,d){return cliff(p,x,y,z,w,h,d,false)}
 // The broad, continuous spinal ridge seen from the back.
 const ridge=area(17,0,0,0,'Spinal_ridge',[3.48,7.33,1.12]);
 const ridgePath=[ [2.06,.26,-.4],[3.42,1.5,-.5],[4.1,3.05,-.58],[4.21,4.78,-.66],[3.64,6.38,-.66],[3.2,7.78,-.72],[2.67,9,-.8],[2.25,10.6,-.74],[2.28,12.25,-.64],[1.15,13.6,-.52] ];
 line(ridge,ridgePath,.825,0x18515a,shared,57,13);
 for(let i=0;i<ridgePath.length-1;i++){
    let [x,y,z]=ridgePath[i],p=i<2?area(16,0,0,0,'Tail',[3.13,1.8,1.15]):i>6?area(18,0,0,0,'Occiput',[2.24,11.58,1]):ridge;
    for(let j=-1;j<=1;j++){
       cliff(p,x+j*.67,y-.45,z+(j===0?-.63:.13),rr(.56,.96),rr(2.4,3.63),rr(.57,.89),true,-.10)
    }
    if(i>0)tree(p,x+.83,y+.93,z+.43,rr(.43,.83),pine)
 }
 // Nine peaks, the high terrace, and the luminous grain.
 const head=area(2,0,0,0,'Nine_peaks',[-.26,14.58,-.32]);
 terrace(head,-.78,12.38,-.23,3.53,2.09,1.83);
 const summits=[[-3.63,-.47,2.31,.59],[-2.95,-1.09,3.2,.73],[-2.24,-.66,2.6,.68],[-1.59,-1.15,3.33,.78],[-.78,-.7,3.93,.8],[.05,-1,3.09,.82],[.69,-.85,2.63,.58],[1.47,-.79,4.22,.89],[2.03,-.62,2.95,.68]];
 for(let [x,z,h,w] of summits)cliff(head,x,12.11,z,w,h,w*.92,true,.06);
 for(let [x,y,z,h] of [[-3.83,12.22,.31,1.19],[-2.29,12.2,.02,1.29],[-1.46,12.15,.2,1.82],[-.61,12.2,.1,1.17],[.41,12.12,.38,1.5],[1.5,12.1,.35,1.68]])cliff(head,x,y,z,.52,h,.62,true);
 grove(head,-3.57,12.39,.8,.58);grove(head,-1.92,12.4,.81,.74);
 const pearl=area(1,-.86,16.48,-.46,'Pearl');
 gem(pearl,0,0,0,.237,gold);
 circle(pearl,0,0,0,.39,.009,honey,glow);
 for(let i=0;i<16;i++){
   const a=i*PI/8;
   rod(pearl,[.435*cos(a),.435*sin(a),0],[(i%4?.477:.58)*cos(a),(i%4?.477:.58)*sin(a),0],.011,gold,.006,5,glow)
 }
 const aura=group(pearl,0,0,0,'Breath');
 for(let i=0;i<3;i++)circle(aura,0,0,0,.29+i*.063,.01,honey,glow);
 animate(aura,()=>aura.scale.setScalar(.92+run.breath*.38));
 const platform=group(head,.35,13.74,-.09,'Lingtai');
 cyl(platform,0,0,0,.37,.48,.23,gold,8);cyl(platform,0,.13,0,.31,.34,.07,pine,8);
 cyl(platform,0,.19,0,.21,.26,.066,honey,8);
 const sky=area(4,0,0,0,'Sun_and_moon',[-3.42,11.86,1.98]);
 gem(sky,-3.61,11.95,1.7,.41,0xca3419);gem(sky,.208,11.902,1.977,.404,ivory);
 for(let i=0;i<12;i++){
   const a=tau*i/12;
   let g=group(sky,-3.61,11.95,1.7,'Ray');g.rotation.z=a;
   brush(g,[[0,.047,.411],[.025,.121,.401],[-.006,.206,.361],[0,.287,.296]],.016,.003,0xffab4e,9)
 }
 for(let j=0;j<3;j++){
   const delta=j*.074;
   line(sky,[[-3.15,14.21,.07],[-4.24-delta,13.49,.24],[-4.78-delta,12.54,.6],[-4.87-delta,11.9,.9]],.028,j===1?honey:gold);
   line(sky,[[-4.8-delta,11.28,.92],[-4.42-delta,10.28,1.33],[-3.46,9.56-delta,1.76],[-2.42,9.49-delta,1.98],[-1.53,9.98,1.72]],.03,j===1?honey:gold)
 }
 for(const [x,y,z,daylight] of [[-3.61,11.95,1.7,true],[.208,11.902,1.977,false]]){
   const halo=group(sky,x,y,z,'Celestial');
   for(let i=0;i<20;i++){
     const a=i*tau/20;
     rod(halo,[.427*cos(a),.427*sin(a),0],[.567*cos(a),.567*sin(a),0],.014,daylight?honey:ivory,.002,4,glow)
   }
   animate(halo,()=>halo.scale.setScalar(.62+.55*(daylight?run.day:1-run.day)))
 }
 const face=area(5,0,0,0,'Supporting_heaven',[-2.81,10.41,1.08]);
 terrace(face,-1.53,9.83,.06,2.62,1.29,1.61);
 cliff(face,-1.4,9.71,-.93,.8,2.1,.68,true);grove(face,-3.9,9.86,.23,.67);
 const bridge=area(6,-1,9.78,.96,'Jade_bridge',[0,.75,.26]);
 for(let s of [-1,1]){
   const arch=Array.from({length:21},(_,j)=>{let x=(j-10)*.102;return [x,.471-.39*x*x,s*.397]});
   line(bridge,arch,.035,0x9f8158,shared,36,6);line(bridge,arch.map(([x,y,z])=>[x,y+.413,z]),.018,honey,shared,32,6);
   for(let j=0;j<12;j++){
     let x=-.954+j*.159,y=.56-.39*x*x;
     let e=x+.159,Y=.56-.39*e*e;
     for(let k=0;k<2;k++)rod(bridge,[x,y+.155+k*.118,s*.394],[e,Y+.155+(1-k)*.118,s*.394],.011,bronze,.011,5)
   }
 }
 for(let j=-6;j<=6;j++){
   let x=j*.159, y=.56-x*x*.39;
   let b=box(bridge,x,y,0,.18,.175,.82,cream);b.rotation.z=-x*.65;
   for(let s of [-1,1]){
      let z=.398*s;
      box(bridge,x,y+.145,z,.044,.34,.044,gold);
      let rail=box(bridge,x,y+.31,z,.18,.058,.07,0xb64a26);rail.rotation.z=-x*.65;
      if(j%2===0)ball(bridge,x,y+.36,z,.055,.055,.055,cream,7)
   }
 }
 const pag=area(7,.91,9.18,.83,'Twelve_tiered_tower',[0,1.3,0]);
 rings(pag,[[-.348,.814,.814,0,0,0x1d403c],[-.314,.851,.851,0,0,bronze],[-.266,.861,.861,0,0,gold],[-.242,.817,.817,0,0,0x1a544e],[-.217,.776,.776,0,0,0x225a54],[.01,.681,.681,0,0,0x2b6b62],[.023,.762,.762,0,0,bronze],[.081,.77,.77,0,0,honey],[.094,.734,.734,0,0,cream],[.154,.69,.69]],cream,8);
 for(let j=0;j<8;j++){
   const a=j*tau/8+PI/8;
   let g=group(pag,0,0,0,'Panel');g.rotation.y=a;
   box(g,0,-.105,.678,.242,.232,.028,bronze);
   box(g,0,-.105,.698,.216,.216,.024,0x29322b);
   for(let k=-1;k<=1;k++)box(g,k*.041,-.107,.716,.008,.19,.01,gold)
 }
 for(let i=0;i<12;i++){
   let y=.15+i*.191,r=.595-i*.032;
   cyl(pag,0,y+.068,0,r*.65,r*.71,.177,i===0?red:ivory,8);
   for(let j=0;j<8;j++){
     let a=j*PI/4;
     cyl(pag,r*.68*cos(a),y+.077,r*.68*sin(a),.021,.026,.17,deep,5)
   }
   if(i%2===0)for(let j=0;j<8;j++){
      let a=j*PI/4;
      let bell=group(pag,r*1.043*cos(a),y+.178,r*1.043*sin(a),'Windbell');
      rod(bell,[0,0,0],[0,-.069,0],.004,bronze);
      rings(bell,[[-.104,.021,.021,0,0,bronze],[-.095,.024,.024,0,0,honey],[-.073,.016,.016],[-.056,.002,.002]],gold,8)
   }
   const roof=group(pag,0,y,0,'Eaves');roof.scale.set(r,1,r);
   rings(roof,[[.121,.833,.833,0,0,bronze],[.138,.965,.965,0,0,0x472c24],[.151,1.04,1.04,0,0,gold],[.168,1.043,1.043,0,0,0xe4c179],[.172,.996,.996,0,0,0x326a61],[.189,.77,.77,0,0,0x326155],[.233,.48,.48,0,0,pine]],pine,8);
   for(let j=0;j<8;j++){
     let a=j*PI/4;
     brush(pag,[[r*.54*cos(a),y+.236,r*.54*sin(a)],[r*.86*cos(a),y+.185,r*.86*sin(a)],[r*1.055*cos(a),y+.196,r*1.055*sin(a)],[r*1.147*cos(a),y+.241,r*1.147*sin(a)]],.014,.005,0xd5a554,8);
     let win=group(pag,0,y+.08,0,'Window');win.rotation.y=a+PI/8;
     box(win,0,0,r*.645,r*.216,.092,.009,0x342a23);
     box(win,0,.003,r*.653,r*.026,.087,.009,bronze)
   }
 }
 cyl(pag,0,2.57,0,.013,.12,.32,gold,8);ball(pag,0,2.76,0,.07,.07,.07,honey,8,glow);
 // The breath passes along the outside of the tower, opposite the water.
 for(let i=0;i<9;i++){
    const m=ball(pag,0,0,0,.017,.071,.018,ivory,7,glow);
    m.name='BreathTrail_'+(++uid);
    animate(m,t=>{
      const u=.5+.47*sin(t*PI*.5-i*.146);
      m.position.set(.73-.384*u+.064*cos(9*u+i*.2),.04+2.56*u,.35);
      m.scale.y=.025+.089*sin(PI*u)
    })
 }
 // Mid-body: a spiral of fire and the Dipper held at the end of a cord.
 function flame(p,x,y,z,s,c,lean){
    let f=group(p,x,y,z,'Flame');f.scale.setScalar(s);
    const l=lean*.4;
    const shade=col(c).lerp(col(0x8e2915),.6);
    rings(f,[[-.142,.001,.001,-.031,0,shade],[-.062,.112,.078,-.026,.036,shade],[.045,.15,.105,.035,.044,c],[.128,.117,.09,.065,.029,c],[.204,.09,.078,.026,.033,c],[.274,.074,.05,-.032,.023,0xf87723],[.34,.049,.03,-.05,.016,c],[.426,.022,.014,.006,.017,c],[.466,.012,.009,l,.019,0xffad34],[.531,.001,.001,l+.016,.01,honey]],c,10);
    brush(f,[[-.032,-.015,.129],[.062,.082,.14],[.058,.148,.117],[-.036,.266,.081],[-.056,.35,.048],[.013,.427,.038]],.027,.003,honey,12,6);
    brush(f,[[-.022,.048,.156],[.022,.106,.149],[-.034,.183,.122],[-.071,.198,.105]],.014,.002,0xffcb55,9,4)
    return f
 }
 const heart=area(9,-.61,7.92,1.02,'Heart',[0,0,.74]);
 ball(heart,0,0,0,1.09,.948,.59,0xb53c1b,28);
 for(let i=0;i<3;i++)circle(heart,0,0,.17+i*.126,1.056-i*.067,.05,i===1?red:gold);
 animate(heart,()=>heart.scale.setScalar(1+.037*run.pulse));
 const spiral=group(heart,0,0,.18,'Spiral');
 const coil=[];
 for(let i=0;i<112;i++){
   let a=i*.196,r=.024+i*.00755;let v=[cos(a)*r,sin(a)*r,.48-r*r*.39];coil.push(v);
   if(i%2===0)ball(spiral,...v,.054,.052,.051,i%4===0?honey:gold,8,glow);
 }
 line(spiral,coil,.017,0xffdd84,glow,126,4);
 animate(spiral,t=>spiral.rotation.z=-t*tau/duration);
 for(let i=0;i<31;i++){
   const a=i*tau/31;let f=flame(heart,cos(a)*1.06,sin(a)*1,.04,rr(.64,1.34),i%2?0xe44c1b:0xf48822,.26);
   f.rotation.z=a-PI/2;
 }
 const stars=area(8,0,0,0,'Dipper',[-2.19,9.72,2.32]);
 const dipper=group(stars,-1.066,9.524,1.721,'Star_thread');
 const constel=[[-.12,.035,0],[-.63,-.005,.27],[-1.12,.224,.632],[-1.79,.195,.787],[-2.02,-.165,.702],[-2.593,-.32,.539],[-3.077,-.58,.3]];
 constel.forEach((v,j)=>{
   if(j)rod(dipper,constel[j-1],v,.021,0xffce63,.021,6);
   gem(dipper,...v,j%2?.095:.119,gold)
 });
 animate(dipper,t=>dipper.rotation.z=run.stars+.044*sin(t*PI/2));
 const woods=area(10,0,0,0,'Spirit_grove',[-2.7,6.47,.58]);
 terrace(woods,-.95,5.62,-.1,4.11,.966,1.98);
 for(let i=0;i<16;i++){
    let x=-4.24+(i%9)*.434;
    tree(woods,x,5.63,i<9?-.94:rr(-.09,.63),rr(.84,1.8)*(i<9?1.28:.92),
     [pine,0x337e50,0x728e38,0x31744d,0x3c9256,0x98a133][i%6],i%3!==0)
 }
 const field=area(12,0,0,0,'Cultivation',[-2.61,3.36,1.52]);
 terrace(field,-1.4,3.35,-.12,3.79,.847,2.015);
 for(let i=0;i<8;i++){
    let z=i*.243-.337,w=3.22*sqrt(1-pow(z/2,2));
    line(field,[[-1.41-w,3.377,z-.1],[-1.4,3.368,z+.09],[-1.42+w*.71,3.376,z]],.043,i%2?0xc28e40:0xa57538,shared,9,5)
 }
 for(let j=0;j<39;j++){
   let x=rr(-4.29,-.45),z=rr(-1.46,-.46);
   for(let k=-1;k<=1;k++)rod(field,[x,3.33,z],[x+.055*k,rr(3.46,3.61),z],.027,0xc89524,.003,4)
 }
 const lower=area(14,2.02,3.83,.95,'Lower_field',[0,0,.65]);
 rings(lower,[[-1.417,.387,.34,0,0,0x563728],[-1.385,.518,.453,0,0,0x98723e],[-1.316,.51,.475,0,0,gold],[-1.281,.491,.456,0,0,bronze],[-1.252,.461,.41,0,0,darkwood],[-1.187,.523,.496,0,0,0x8a3724],[-1.146,.777,.644,0,0,bronze],[-1.024,.978,.821,0,0,0xc47a34],[-.99,.982,.81,0,0,darkwood],[-.968,1.07,.911,0,0,gold],[-.935,1.066,.895,0,0,honey],[-.897,.971,.813,0,0,bronze]],wood,48,.022,16);
 const furnace=group(lower,0,0,0,'Furnace');furnace.rotation.x=-.08;
 ball(furnace,0,0,0,1.17,1.15,.513,0xd75619,30);
 for(let i=0;i<47;i++){
    let a=i*tau/47;
    let f=flame(furnace,cos(a)*1.021,sin(a)*1.02,-.08,rr(.57,1.39),i%3?0xf67819:red,.17);
    f.rotation.z=a-PI/2;
 }
 circle(furnace,0,0,.17,1.05,.027,gold,glow);
 for(let j=0;j<62;j++){
   let a=j*tau/62;
   rod(furnace,[.51*cos(a),.51*sin(a),.513],[cos(a),sin(a),.298],.012,honey,.006,4,glow)
 }
 gem(furnace,0,0,.47,.36,honey);
 function taiji(p,x,y,z,r){
   const g=group(p,x,y,z,'Taiji');g.scale.setScalar(r);
   cyl(g,0,0,0,1,1,.18,ivory,40).rotation.x=PI/2;
   circle(g,0,0,.08,1,.063,bronze);
   const black=0x192931;
   mesh(g,new T.CircleGeometry(.995,26,PI/2,PI),black,0,0,.097);
   for(let s of [1,-1]){
     mesh(g,new T.CircleGeometry(.5,30),s===1?black:ivory,0,s*.5,.102);
     mesh(g,new T.CircleGeometry(.146,16),s===1?ivory:black,0,s*.5,.11);
   }
   animate(g,t=>g.rotation.z=-(run.shaft*.7+t*.3)*tau/8+.16*(run.day-.5));
 }
 for(let i=0;i<4;i++)taiji(furnace,.69*cos(i*PI/2),.69*sin(i*PI/2),.562,.337);
 const basin=area(15,0,0,0,'Deep_pool',[-.35,1.32,2.5]);
 terrace(basin,0,.24,-.1,5.12,1.08,2.85);
 for(let i=0;i<4;i++){
   let m=cyl(basin,0,.168-i*.11,0,5.08-i*.148,5.09-i*.148,.126,[0x256164,0x194451,bronze,0x173a40][i],72);
   m.scale.z=.585
 }
 ball(basin,0,.29,0,5.01,.215,2.97,0x2b7978,54);
 for(let i=0;i<23;i++){
   let a=i*2.37;
   const x=cos(a)*4.64,z=sin(a)*2.45;
   if(z>0&&x> -3.12&&x<2.49)continue;
   cliff(basin,x,.25,z,rr(.3,.73),rr(.4,1.67),rr(.4,.8),true)
 }
 for(let i=0;i<18;i++){
   let r=rr(3.5,4.96),a=rr(-.13,2.7),pts=[];
   for(let k=0;k<11;k++){
     let v=a+k*.049;
     pts.push([r*cos(v),.37+.152*sin(k*.6+a*2)+.088*sin(v*8),r*.585*sin(v)])
   }
   line(basin,pts,.019+rand()*.025,i%2?cream:0x8bdfcf,shared,15,5)
 }
 // Sculpted troughs and curling crests at the foot of the composition.
 const foam=0xfff2cf, waterInk=0x326a6c;
 const swells=[],morphs=[];
 function breaker(g,x,y,z,w,h,angle,j){
    let a=group(g,x,y,z,'Tide');a.rotation.y=angle;swells.push({a,w,h,j});
    let xyz=[],cs=[],indices=[],nx=43,ny=15;
    function pt(u,v){
      const curve=.49*sin(u*6+.1+j*1.57)+.32*cos(9*u+j)+.19*sin(13*u+.6);
      const weight=pow(Math.max(.00001,sin(PI*u)),.57);
      const rise=(.691+.39*curve+.13*sin(u*16+j))*weight;
      return [w*(u-.5)-.49*h*v*v*weight,h*((rise+.174)*(1-pow(1-v,1.45))-.375)-.088*(1-weight),.34*h*cos(v*2.56)+h*(.32*pow(v,9)+.135*curve)-.61*(1-weight)-.24*(1-v)*(1-v)]
    }
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      let v=j/ny,u=i/nx;xyz.push(...pt(u,v));
      const c=col([0x18434e,0x1e505a,0x21535d,0x306263,0x33777b,0x337873,0x428c88,0x498888,0x51988d,0x418682,0x568f83,0x6ca9a1,0x8cc4b1,0xb1d7c5,0xdbebcd,foam][j]).multiplyScalar(.94+.103*sin(31*u+j*.24));
      cs.push(c.r,c.g,c.b);
      let n=j*(nx+1)+i;
      if(i&&j)indices.push(n-nx-2,n-nx-1,n,n-nx-2,n,n-1)
    }
    shape(a,xyz,cs,indices,riverMat);
    for(let k=1;k<=6;k++){
      let points=[];
      for(let i=0;i<22;i++){
        let u=.022+.955*i/21,v=k*.155+.019*sin(i*.61+j);
        let q=pt(u,v);q[2]+=.009;points.push(q)
      }
      brush(a,points,k===6?.024:.009,k===6?.016:.002,k===6?foam:0x9ccbb3,32,5)
    }
    for(let k=0;k<13;k++){
      let u=rr(.061,.975),q=pt(u,1),r=rr(.018,.063);
      q[2]+=.011;
      ball(a,...q,r*1.36,r*.66,r*.52,k%4?foam:0xc1daca,7);
      if(k%3===0){
         const [x,y,z]=q;
         brush(a,[[x,y,z],[x-.07,y+.075,z+.013],[x-.139,y+.054,z+.012],[x-.155,y+.011,z+.03],[x-.113,y-.012,z+.041]],.019,.004,foam,12);
         ball(a,x-.102,y+.134,z+.029,.018,.019,.023,foam,7)
      }
    }
    for(let i=0;i<8;i++){
      const q=pt(.19+.087*i,1),drop=ball(a,0,0,0,1,1,1,foam,7);
      drop.name='Spray_'+(++uid);
      animate(drop,t=>{
        let u=(t*.875+i*.317+j*.157)%1;
        const r=.001+(.32*run.flow+.68*run.wake)*(.022+.009*(i%3))*sin(PI*u);
        drop.position.set(q[0]-u*(.17+.052*(i%4)),q[1]+(.58+i%3*.26)*u*(1-u)-.18*u,q[2]+.13*u);
        drop.scale.set(r,r*(.8+.55*u),r)
      })
    }
    animate(a,t=>{const u=t*PI*.75+j*.947;a.position.y=y+.027*sin(u);a.position.x=x+.074*cos(u);a.scale.y=.74+.11*run.flow+.15*run.wake+.081*sin(u)})
 }
 let tideIndex=0;
 for(let [x,y,z,w,h,rot] of [
    [-4.53,.456,.868,1.91,.98,.3],[-3.89,.46,1.64,2.26,.76,.58],[-3.25,.39,2.261,2,.64,.33],[-2.04,.458,2.667,2.31,.54,.24],[-.752,.392,2.924,2.24,.56,0],[.974,.44,2.792,2.55,.57,-.11],[2.248,.468,2.57,2.28,.65,-.38],[3.52,.382,2.106,2.47,.82,-.43],[4.41,.393,1.338,2.01,.9,-.72],
    [-3.072,.231,2.87,3.26,.531,.361],[-1.163,.23,3.213,3.49,.562,.096],[.68,.21,3.271,3.216,.598,-.074],[2.63,.185,2.85,3.08,.562,-.316]
 ])breaker(basin,x,y,z,w,h,rot,tideIndex++);
 // Water is swept along curving paths with cream crests and a foam edge.
 function stream(id,name,points,width,seconds,num,depth=.15){
   let p=area(id,0,0,0,name),path=new T.CatmullRomCurve3(points.map(q=>vec(...q)));
   function at(t,k,lift=0){
     let b=path.getPointAt(t),d=path.getTangentAt(t),side=vec(-d.y,d.x,0);
     if(side.length()<.13)side.set(1,0,0);
     side.normalize();
     let r=width*(1+.128*sin(t*23)+.052*cos(t*36)+.04*sin(t*107));
     const eddy=.036*sin(t*114+k*4)+.018*cos(t*233-k*4);
     return b.addScaledVector(side,k*r+.011*sin(112*t+4*k)).add(vec(0,0,depth*(1-k*k)+lift+eddy))
   }
   let pts=[],colors=[],ix=[];
   const n=width>.25?300:172,m=19;
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
     let k=j/m*2-1,t=i/n,idx=i*(m+1)+j;
     pts.push(...at(t,k).toArray());
     const mix=.5+.25*sin(j*2.5+t*131)+.14*sin(j*.73-t*317)+.11*sin(t*366+j*.39);
     const q=col(0x205f67).lerp(col(0x70b5a9),mix).lerp(col(0xc7e0c7),pow(k,12)*.71);
     colors.push(q.r,q.g,q.b);
     if(i&&j)ix.push(idx-m-2,idx-1,idx,idx-m-2,idx,idx-m-1)
   }
   const current=group(p,0,0,0,'Flow');
   shape(current,pts,colors,ix,riverMat);
   swells.push({a:current,n,m,seconds});
   for(let k of [-1,1]){
     let q=Array.from({length:129},(_,i)=>at(i/128,k,-.044).toArray());
     line(p,q,width*.129,0x447978,shared,145,6);
     line(p,q.map(([x,y,z])=>[x,y,z+.11*width]),.017,0xb1d6c5,shared,143,5);
   }
   const count=width>.25?42:19;
   for(let j=0;j<count;j++){
      const patch=group(p,0,0,0,'Foam'),dir=j%2?1:-1;
      const k=rr(-.56,.56),offset=(j+rand())/count;
      for(let l=0;l<3;l++){
         const pts=[];
         for(let i=0;i<=10;i++){
           const f=i/10;
           pts.push([width*dir*(.41*sin(5*f)+.16*l-.26),width*(f-.5)*1.25,.008])
         }
         brush(patch,pts,l===0?.036:.014,.002,l===0?foam:0xb9ede2,14,5)
      }
      for(let i=0;i<7;i++){
         let r=rr(.012,.043);
         ball(patch,rr(-.121,.121),rr(-.171,.12),.018,r,r*.82,r*.67,foam,7);
      }
      animate(patch,t=>{
         const u=(offset+run.river/seconds)%1,drift=k+.128*sin(51*u+j);
         const d=path.getTangentAt(u);
         patch.position.copy(at(u,drift,.058+.028*sin(96*u-run.river*PI*1.5)));
         patch.rotation.z=Math.atan2(d.y,d.x)-PI/2;
         const size=Math.max(.001,Math.min(u*32,(1-u)*32,1)*(.71+.29*sin(49*u+j))*(.69+.31*sin(run.river*PI*1.75+j)));
         patch.scale.set(size,size*(1+.25*sin(76*u)),size);
      })
   }
   for(let i=0;i<num;i++){
     let k=rr(-.92,.92),offset=rand(),s=rr(.047,.179)*Math.min(width*3,1);
     let m=ball(p,0,0,0,1,1,1,i%3?0xdefbf0:0x8deedd,6,glow);
     animate(m,t=>{
       const u=(offset+run.river/seconds)%1;
       m.position.copy(at(u,k,.017));
       const d=path.getTangentAt(u);m.quaternion.setFromUnitVectors(vec(0,1,0),d);
       let size=Math.max(.001,Math.min(u*36,(1-u)*36,1));
       m.scale.set(.016*size,s*size,.012*size)
     })
   }
 }
 stream(17,'Cloud_river',[[.03,14.324,-1.043],[.43,14.11,.7],[1.35,13.82,.86],[1.9,13.15,1.01],[2.36,12.48,1.12],[2.01,10.97,1.1],[2.28,9.61,1.08],[3.43,8.07,1.13],[3.47,6.88,1.03],[4.09,5.22,1.08],[4.23,3.79,1.12],[3.91,2.41,1.36],[2.62,1.385,1.927],[2.1,1.267,2.119],[1.86,.46,2.41]],.404,8,68,.078);
 stream(6,'Upper_spring',[[-.72,14.458,-.924],[-.99,14.47,.54],[-1.16,13.81,1.004],[-.65,13.2,1.17],[-.95,12.46,1.59],[-1.26,11.63,1.32],[-1.3,10.93,.63],[-1.03,10.16,.48],[-.705,9.89,.735],[-.26,9.38,.896],[-.41,8.57,.932]],.199,4,23,.044);
 // Counterflow of golden droplets along the back.
 const lift=new T.CatmullRomCurve3([[2.24,.6,2.31],[3.67,1.81,1.92],[4.64,4.14,1.18],[3.98,6.75,1.18],[3.79,8.4,1.25],[2.67,10,1.27],[2.78,12.41,1.14],[1.57,14.24,1.08],[.49,15.27,.71],[-.86,16.48,-.46]].map(a=>vec(...a)));
 line(ridge,lift.points.map(v=>v.toArray()),.018,gold,shared,115,5);
 for(let j=0;j<19;j++){
   let b=ball(ridge,0,0,0,.049,.049,.049,honey,7,glow);
   animate(b,t=>{let u=(run.lift+j/19)%1;b.position.copy(lift.getPointAt(u));b.scale.setScalar(.001+Math.min(1,run.wake)*(.013+.051*Math.sqrt(sin(u*PI))))})
 }
 // Three pass markers in the cliffs.
 function pass(i,x,y,z){
   const g=area(i,x,y,z,'Pass');
   for(let s of [-1,1])box(g,s*.298,.06,0,.087,.51,.123,red);
   box(g,0,.29,0,.87,.077,.24,bronze);
   let top=cyl(g,0,.393,0,.196,.67,.21,0x173f3a,4);top.rotation.y=PI/4;top.scale.z=.52;
   box(g,0,.298,.13,.99,.047,.25,gold);
   for(let s of [-1,1]){
     brush(g,[[0,.454,.096],[s*.248,.353,.19],[s*.481,.355,.185],[s*.586,.462,.176]],.031,.009,gold,14);
     for(let j=0;j<3;j++)box(g,s*.299,.001+j*.116,.071,.113,.025,.034,bronze);
     const lantern=group(g,s*.267,.267,.166,'Lantern');
     rings(lantern,[[-.235,.006,.006],[-.215,.046,.046,0,0,bronze],[-.194,.046,.046,0,0,gold],[-.164,.074,.074,0,0,0xff6b26],[-.118,.083,.083,0,0,0xffac42],[-.068,.074,.074,0,0,0xe95a1a],[-.039,.046,.046,0,0,gold],[-.014,.041,.041,0,0,bronze],[0,.012,.012]],red,20,.049,10);
     for(let k=-1;k<=1;k++)rod(lantern,[0,-.221,0],[.017*k,-.313,0],.008,red,.004);
     animate(lantern,t=>lantern.rotation.z=.128*sin(PI*t*.75+i+s*.65))
   }
 }
 pass(16,3.3,1.63,1.96);pass(17,3.44,7.58,1.48);pass(18,2.13,11.64,1.43);
 for(let j=0;j<5;j++){
   const size=rr(.67,1.08),tongue=flame(ridge,3.96+.13*j,5.02+.02*j,1.32,size,red,.3);
   animate(tongue,t=>{tongue.scale.y=size*(.72+.43*run.fire+.08*sin(t*PI*2+j));tongue.rotation.z=.095*sin(PI*t+j)})
 }
 // Wheel rims, paddles, and hubs all turn about the same axle.
 function wheel(p,x,y,z,r,sign,spokes=12,water=true){
   const g=group(p,x,y,z,water?'Waterwheel':'Spindle');g.scale.setScalar(r);
   const rim=water?wood:bronze;
   for(let s of [-1,1]){
     circle(g,0,0,s*.174,.87,.071,0x66391e,shared,tau,64);
     circle(g,0,0,s*.199,.872,.053,0xbc8246,shared,tau,64);
     circle(g,0,0,s*.234,.91,.013,honey,shared,tau,64);
     circle(g,0,0,s*.221,.826,.017,0x5c361c,shared,tau,64);
     circle(g,0,0,s*.177,.742,.024,rim);
     circle(g,0,0,s*.221,.247,.023,gold);
     circle(g,0,0,s*.218,.218,.026,0x392414);
   }
   for(let i=0;i<spokes;i++){
      let a=tau*i/spokes,X=cos(a),Y=sin(a),r=group(g,0,0,0,'Spoke');
      r.rotation.z=a;
      for(let s of [-1,1]){
        box(r,.513,0,s*.135,.695,.065,.072,i%2?0x9d6335:0xb37838);
        box(r,.531,0,s*.173,.493,.019,.006,0xd7994d);
        box(r,.727,0,s*.164,.077,.112,.047,0x7c472b);
        box(r,.301,0,s*.164,.071,.082,.033,0x6e4225);
        ball(r,.872,0,s*.258,.024,.024,.016,honey,9);
        ball(r,.738,0,s*.19,.014,.014,.008,gold,8);
        for(let k of [-1,1])rod(r,[.59,0,s*.162],[.812,k*.124,s*.162],.018,0x704020,.029,6)
      }
      if(water){
        const paddle=box(r,.94,0,0,.123,.056,.488,i%2?0xb77840:0x9b6029);paddle.rotation.z=.22;
        box(r,.946,.024,0,.044,.022,.418,0xcc8c4c)
      }
      rod(r,[.888,0,-.18],[.888,0,.18],.037,bronze,.032,8);
   }
   for(let j=0;j<5;j++)cyl(g,0,0,0,[.249,.214,.155,.114,.052][j],[.249,.214,.155,.114,.052][j],.412+j*.073,[darkwood,0xc08246,0x54331c,0xb0824c,0x503621][j],24).rotation.x=PI/2;
   for(let i=0;i<spokes;i++){
     const spoke=group(g,0,0,0,'Joinery');spoke.rotation.z=i*tau/spokes;
     for(let s of [-1,1]){
       for(let j=0;j<3;j++)box(spoke,.375+j*.024,0,.18*s,.009,.079,.009,0xe1b36c);
       const arc=Array.from({length:9},(_,k)=>{const a=(k/8-.5)*tau/spokes;return [.867*cos(a),.867*sin(a),s*.252]});
       line(spoke,arc,.007,i%2?0x683f25:0x7a5028,shared,9,4);
       ball(spoke,.184,0,s*.251,.017,.017,.017,honey,7)
     }
   }
   const rate=sign*PI/(water?2:1);
   animate(g,t=>g.rotation.z=(water?run.shaft:t)*rate);return g
 }
 const wgroup=group(basin,0,0,0,'Carriage');
 // Timber sluice and abutments. The frame remains still as the axles turn.
 for(let i=0;i<9;i++){
    let y=.485+i*.089;
    box(wgroup,2.359,y,1.991,.836,.087,.647,i%3?0x905128:0xad713d);
    for(let x of [2.072,2.681])ball(wgroup,x,y,2.321,.017,.018,.013,bronze,7)
 }
 for(let s of [-1,1]){
   box(wgroup,2.387,1.27,1.99+s*.307,.95,.09,.092,wood);
   rod(wgroup,[2.11,.421,2.133+s*.19],[2.11,1.395,2.133+s*.19],.062,0x593519);
 }
 const eddy=area(16,2.246,.589,2.385,'Eddy');
 const whirl=group(eddy,0,0,0,'Whirl');
 for(let j=0;j<3;j++){
   const arc=Array.from({length:17},(_,i)=>{
     const a=i*.117+j*tau/3,r=.039+i*.018;
     return [r*cos(a),.011*sin(2*a),r*sin(a)]
   });
   brush(whirl,arc,.017,.003,0xe2ece1,17,5)
 }
 animate(whirl,()=>{whirl.rotation.y=-run.shaft*PI;whirl.scale.setScalar(.02+.98*Math.min(1.1,run.wake))});
 const wheels=[[-1.77,1.14,1.8,.775,-1],[-.22,1.25,2.09,.914,1],[1.273,1.167,1.82,.76,-1]];
 wheels.forEach(w=>wheel(wgroup,...w));
 for(let [x,y,z,r,sign] of wheels){
   for(let s of [-1,1]){
      rod(wgroup,[x+s*.388,.425,z+.26],[x,y,z+.26],.047,darkwood);
      rod(wgroup,[x+s*.32,.38,z-.21],[x,y,z-.21],.063,bronze)
   }
   const depth=.46, radius=r*.97;
   const angle=Math.asin((y-depth)/radius);
   const impacts=engine.register(-angle*12/tau);
   const cx=x-sign*Math.cos(angle)*radius;
   for(const hit of impacts){
     const ripple=group(basin,cx,depth,z+.17,'Impact');
     circle(ripple,0,0,0,1,.031,0xd9f5da,glow).rotation.x=PI/2;
     animate(ripple,()=>{
       const u=Math.min(1,hit.age/.92),q=.001+Math.min(1,hit.force)*sin(PI*u);
       ripple.position.y=depth-.15*(1-q)+.042;
       ripple.scale.set(.001+(.09+.63*u)*q,.06*q,.001+u*.38*q)
     });
     for(let k=0;k<4;k++){
       const drop=ball(basin,0,0,0,1,1,1,ivory,6,glow);drop.name='Splash_'+(++uid);
       animate(drop,()=>{
         const u=Math.min(1,hit.age/(.39+.047*k)),force=Math.min(hit.force,1.55);
         drop.position.set(cx+sign*u*(.39-k*.23),depth+.05+force*(1.08+.21*k)*u*(1-u),z+.19+u*(.27+.08*k));
         drop.scale.setScalar(.0001+.047*force*sin(PI*u))
       })
     }
   }
 }
 // Articulated figures. Limb segments are driven by joint coordinates.
 // The operators' feet rise in alternating steps in time with the wheel.
 function link(p,A,B,r,r2,color,name){
   const m=group(p,0,0,0,name);
   const sleeve=name==='Sleeve',upper=name==='Arm',leg=name==='Thigh'||name==='Shin',band=name==='Cuff';
   const c=col(color),shade=c.clone().multiplyScalar(.51),shine=c.clone().lerp(col(cream),.095);
   let rows;
   if(upper)rows=[[-.79,.006],[-.688,.051],[-.52,.093],[-.38,.109],[-.27,.106],[-.18,.116],[-.06,.107],[.23,.115],[.41,.105],[.595,.085],[.682,.035],[.69,.001]];
   if(sleeve)rows=[[-.72,.018],[-.58,.09],[-.42,.104],[-.21,.126],[-.122,.118],[.02,.128],[.25,.117],[.31,.115],[.32,.117,shade],[.338,.118,gold],[.368,.118,gold],[.38,.119,c],[.402,.116,c],[.404,.071,shade],[.377,.052,shade]];
   if(leg)rows=[[-.58,.001],[-.53,r*.93],[-.34,r],[.13,(r+r2)*.48],[.28,r2*1.14],[.42,r2],[.56,r2*.91],[.59,.001]];
   if(band)rows=[[-.4,.082],[-.22,.09],[-.129,.089,gold],[-.091,.089,gold],[.23,.085],[.27,.084,shine],[.315,.076,ivory],[.315,.05,ivory]];
   if(rows){
     rings(m,rows.map(([y,rr,cc])=>[y,rr,rr,0,0,cc||c]),c,band?18:32,band?.017:.043,7)
   }else cyl(m,0,0,0,r2,r,1,color,14);

   function fit(a,b){
     let d=b.clone().sub(a);m.position.lerpVectors(a,b,.5);m.scale.y=d.length();
     m.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize())
   }
   fit(A,B);m.userData.dynamic=true;movers.push(m);return fit
 }
 const grips=[];
 function person(id,origin,scale,role,robe,sash,angle=0){
   const p=area(id,...origin,role,[0,scale*.81,.13]);
   p.rotation.y=angle;p.scale.setScalar(scale);
   const old=role==='Sage',monk=role==='Monk',girl=role==='Weaver',farmer=role==='Farmer',
     treading=role==='Red_child'||role==='Blue_child', seated=old||girl, cowherd=role==='Cowherd';
   const waist=seated?.33:.562;
   const torso=group(p,0,waist,0,'Torso');
   const shadow=col(robe).multiplyScalar(.48),lit=col(robe).lerp(col(0xfcc079),.183);
   const trim=old?0x486268:girl?0x137369:monk?0xc57032:0x663627;
   const apron=old?0x496172:girl?0xe1b67c:robe;
   const hem=seated?-.294:farmer||treading?-.195:monk?-.439:-.323;
   const wide=seated?.343:.287;
   // Broad pleats taper into the sash. The outer robe sweeps into a
   // second skirt, with a narrow embroidered line edging the turned hem.
   rings(torso,[
      [hem-.006,.01,.01,0,.055,shadow],[hem,wide,.221,0,.044,shadow],[hem+.01,wide,.221,0,.044,gold],
      [hem+.023,wide,.222,0,.044,trim],[hem+.055,wide*.975,.212,0,.038,trim],
      [hem+.06,wide*.967,.212,0,.038,honey],[hem+.069,wide*.963,.212,0,.038,apron],
      [hem*.42,.245,.177,0,.017,apron],[.054,.18,.143,0,0,shadow],
      [.084,.181,.138,0,0,robe],[.132,.214,.149,0,0,lit],[.165,.199,.148,0,0,robe],
      [.275,.201,.152,0,0,robe],[.401,.216,.138,0,0,robe],[.457,.226,.13,0,0,lit],
      [.49,.215,.127,0,0,robe],[.543,.118,.098,0,0,robe],[.566,.068,.07,0,0,shadow]
   ],robe,50,.044,12);
   cyl(torso,0,.552,0,.074,.066,.139,skin,16);
   for(let s of [-1,1]){
     const x=s>0?1:-1;
     const pts=[[x*.08,.554,.005],[x*.121,.504,.101],[x*.091,.417,.14],[x*.013,.339,.158],[x*(s<0?-.08:-.179),s<0?.264:.157,s<0?.154:.097]];
     brush(torso,pts,.042,.028,trim,16,8);
     for(let j of [-1,1])brush(torso,pts.map(([x,y,z])=>[x+j*.018,y-.015*j*s,z+.027]),.012,.006,j<0?cream:gold,16,6)
   }
   rings(torso,[[.035,.205,.155,0,0,shadow],[.039,.21,.161,0,0,gold],[.048,.211,.161,0,0,trim],[.064,.213,.164,0,0,sash],[.102,.21,.164,0,0,sash],[.112,.214,.162,0,0,honey],[.119,.202,.159,0,0,trim]],sash,40);
   for(let s of [-1,1]){
     const tassel=[[-.022,.08,.176],[s*.023,.018,.194],[s*.07,hem*.46,.222],[s*.121,hem*.77,.227]];
     brush(torso,tassel,.023,.018,trim);brush(torso,tassel.map(([x,y,z])=>[x-.008,y,z+.018]),.007,.003,gold);
     ball(torso,s*.038,.079,.183,.04,.026,.018,trim)
   }
   ball(torso,-.003,.081,.188,.036,.036,.019,gold,13);
   ball(torso,-.003,.081,.206,.02,.02,.006,0x4b9483,12);
   // Embroidered sash, knotted pendants and wind-lifted silk.
   for(let j=0;j<18;j++){
     const a=j*tau/18;
     let stud=ball(torso,.213*cos(a),.079,.164*sin(a),.011,.011,.009,j%3?honey:jade,7);
     stud.rotation.y=-a
   }
   for(let j=0;j<12;j++){
     let a=(j+.5)*tau/12;
     let g=group(torso,cos(a)*wide*.994,hem+.034,.039+sin(a)*.223,'Embroidery');
     g.rotation.y=PI/2-a;
     for(let s of [-1,1])brush(g,[[0,0,0],[s*.014,.011,.002],[s*.027,-.002,0],[s*.039,.008,-.003]],.0038,.001,gold,6,4);
   }
   if(cowherd||monk||girl){
     for(let j=0;j<2;j++){
       const s=monk?-1:1;
       let ribbon=group(torso,0,.423-j*.056,-.106,'Silk');
       const pts=[],cs=[],ix=[];
       for(let k=0;k<=32;k++){
         const t=k/32;
         for(let l=0;l<4;l++){
           let w=(l===0?-1:l===1?-.79:l===2?.79:1)*(.053-.029*t);
           pts.push(s*(t*(girl?.64:.929)-j*t*.15),w+.106*sin(t*8+j*.53)-t*(girl?.59:monk?.45:.105)-j*t*.16,-.096*sin(t*10)-.18*t+w*cos(t*11));
           cs.push(...col(l===0||l===3?honey:j?0xd97734:0xa52a1b).toArray());
           const m=k*4+l;if(l&&k)ix.push(m-5,m-1,m,m-5,m,m-4)
         }
       }
       shape(ribbon,pts,cs,ix,riverMat);
       animate(ribbon,t=>{ribbon.rotation.z=.093*sin(t*PI*.75+j);ribbon.rotation.y=.144*cos(t*PI*.5+j)})
     }
   }
   const head=group(torso,0,.721,.021,'Head');
   const faceShadow=0xc38160,flush=0xe6a07c,forehead=0xffcca3,eye=0x2b1d1b;
   rings(head,[
      [-.181,.013,.014,0,.056,faceShadow],[-.172,.059,.089,0,.046,flush],[-.145,.094,.123,0,.035,skin],
      [-.101,.123,.142,0,.02,skin],[-.073,.142,.152,0,.016,skin],[-.034,.152,.164,0,.009,forehead],
      [-.003,.154,.16,0,.008,skin],[.022,.155,.158,0,.006,skin],[.046,.157,.169,0,.004,forehead],
      [.093,.157,.161,0,0,skin],[.145,.139,.146,0,0,skin],[.18,.095,.101,0,0,skin],[.207,.036,.044],[.213,.001,.001]
   ],skin,36);
   // Nose, philtrum, lips, eyelids, and the outer rim of the ears.
   rings(head,[[-.073,.004,.006,0,.164,faceShadow],[-.06,.022,.02,0,.172,skin],[-.049,.024,.025,0,.177,forehead],[-.031,.019,.019,0,.177,skin],[.034,.01,.009,0,.159,skin]],skin,14);
   brush(head,[[-.036,-.091,.158],[0,-.099,.167],[.036,-.091,.158]],.0048,.0042,0x923931,11);
   brush(head,[[-.016,-.104,.159],[0,-.106,.164],[.016,-.104,.159]],.004,.002,0xe7816c,9);
   const hairColor=old?0xd6cec0:0x291f1b;
   for(let s of [-1,1]){
     ball(head,s*.151,-.031,.001,.033,.051,.028,skin,13);
     ball(head,s*.164,-.025,.022,.012,.03,.008,flush,10);
     ball(head,s*.022,-.061,.172,.011,.008,.014,skin);
     const closed=old||monk;
     brush(head,[[s*.029,.002,.164],[s*.067,closed?-.008:.01,.154],[s*.105,.005,.13]],.0048,.002,eye,10);
     if(!closed){
       ball(head,s*.063,.001,.154,.011,.011,.006,eye,12);
       ball(head,s*.061,.005,.16,.003,.003,.002,ivory,7);
     }
     brush(head,[[s*.031,.033,.17],[s*.076,.052,.156],[s*.11,.049,.134],[s*.122,.035,.122]],old?.009:.0065,.001,old?ivory:hairColor,13)
   }
   if(!monk){
     const bright=old?0xfff9e2:0x654033;
     ball(head,0,.101,-.041,.17,farmer?.073:.141,.169,hairColor,24);
     ball(head,0,-.005,-.083,.156,.161,.112,hairColor,22);
     if(!farmer)for(let s of [-1,1]){
       brush(head,[[0,.164,.106],[s*.103,.138,.097],[s*.141,.087,.072],[s*.151,-.016,.048]],.041,.011,hairColor,14,9);
       for(let k=0;k<6;k++){
         brush(head,[[s*.147,.021+k*.007,.06-k*.011],[s*.113,.124+k*.009,.097-k*.014],[s*.041,.182+k*.01,.088-k*.004],[s*.022,.224,-.045]],.003,.0016,bright,10,4)
       }
     }
     if(!farmer){
       ball(head,0,.262,-.062,.087,.096,.091,hairColor,21);
       for(let i=0;i<8;i++){
         const a=i*PI/4;
         brush(head,[[0,.34,-.055],[.076*cos(a),.302,-.057+.084*sin(a)],[.078*cos(a+.42),.247,-.057+.091*sin(a+.42)]],.013,.008,i%2?hairColor:bright,9)
       }
       cyl(head,0,.232,-.06,.087,.081,.033,trim,18);
       cyl(head,0,.242,-.06,.09,.09,.011,gold,20);
       rod(head,[-.149,.241,-.051],[.172,.285,-.051],.007,gold,.013);
       ball(head,.168,.284,-.05,.021,.021,.021,honey)
     }
     if(girl){
       for(let k=0;k<3;k++){
         const x=.093+k*.024,y=.318-k*.045;
         for(let j=0;j<5;j++)ball(head,x+.021*cos(j*1.257),y+.021*sin(j*1.257),.031,.017,.019,.014,0xcb4325,8);
         ball(head,x,y,.047,.012,.012,.012,honey,8)
       }
       for(let s of [-1,1])brush(head,[[.13*s,.05,.088],[.14*s,-.065,.07],[.131*s,-.144,.083]],.01,.001,hair,12)
     }
   }else{
     for(let i=0;i<3;i++)ball(head,(i-1)*.049,.167,.097,.009,.006,.009,bronze,8);
     for(let j=0;j<18;j++){
       const a=PI*j/17;
       ball(torso,.196*cos(a),.455-.178*sin(a),.133+.045*sin(a),.019,.019,.019,darkwood,7)
     }
   }
   if(old){
     const beard=[0xfff5d8,0xe5d3b4,0xffedcd,0xcabca4];
     for(let j=-5;j<=5;j++){
       let v=j/5;
       brush(head,[[v*.095,-.111,.151-Math.abs(v)*.031],[v*.091,-.224,.175],[v*.082-.029,-.333,.239],[v*.059-.027,-.412,.271],[v*.029-.017,-.548+.11*v*v,.284]],
       .031,.0018,beard[(j+5)%4],16,8)
     }
     for(let s of [-1,1]){
       brush(head,[[s*.01,-.079,.173],[s*.065,-.087,.182],[s*.099,-.159,.175],[s*.084,-.239,.213],[s*.112,-.282,.196]],.019,.002,ivory,18,8);
       brush(head,[[s*.07,.047,.159],[s*.139,.047,.111],[s*.147,-.051,.094],[s*.143,-.125,.069]],.011,.002,ivory,18);
       ball(p,s*.211,.16,.127,.32,.151,.236,0x677888,22);
       for(let j=0;j<4;j++)brush(p,[[s*.062,.21,.307],[s*(.21+j*.022),.188-j*.021,.356],[s*.442,.22,.245]],.009,.004,j===0?honey:0x9d9d99,11);
     }
     for(let j=0;j<19;j++){
       let a=j*tau/19;
       const petal=ball(p,.445*cos(a),.054,.346*sin(a)+.062,.125,.07,.116,cream,11);petal.rotation.y=-a;
     }
     for(let i=0;i<24;i++){
       const a=tau*i/24;
       const g=group(p,.459*cos(a),.042,.063+.379*sin(a),'Lotus');g.rotation.y=PI/2-a;
       rings(g,[[-.068,.001,.001,0,0,bronze],[-.043,.052,.037,0,.034,0xc88942],[.009,.067,.044,0,.079,honey],[.063,.048,.029,0,.098,cream],[.123,.001,.001,0,.109,ivory]],gold,12);
       brush(g,[[0,-.046,.069],[0,.018,.122],[0,.087,.126],[0,.12,.109]],.005,.001,0xce8848,8)
     }
     for(let j=0;j<48;j++){
       let a=tau*j/48;
       ball(p,.568*cos(a),1.094+.568*sin(a),-.24,.009,.009,.009,honey,6)
     }
     cyl(p,0,.042,0,.458,.47,.101,bronze,32);
     circle(p,0,1.094,-.24,.531,.021,gold,shared,PI*1.83,80).rotation.z=1.52;
     circle(p,0,1.094,-.24,.496,.006,honey,glow,PI*1.87,80).rotation.z=1.52;
   }
   if(farmer){
      rings(head,[[.103,.34,.34],[.108,.341,.341,0,0,gold],[.11,.313,.313],[.184,.213,.213],[.258,.072,.072],[.276,.002,.002]],0xb68542,40);
      for(let i=0;i<16;i++){
        let a=tau*i/16;rod(head,[.069*cos(a),.26,.069*sin(a)],[.34*cos(a),.108,.34*sin(a)],.0028,0x8b5526,.005)
      }
   }
   if(girl)box(p,0,.193,-.085,.41,.36,.36,darkwood);
   animate(torso,t=>{if(treading)t=run.shaft;
      let a=t*PI/2;
      torso.position.y=waist+(treading?.032:old?.022:.016)*sin(a*(treading?2:1));
      torso.rotation.x=(farmer?.36:girl?.17:old?.085:.01)+sin(a)*(girl?.103:treading?.098:.033);
      torso.rotation.z=sin(a)*(treading?.12:farmer?.096:cowherd?.066:.011)
   });
   animate(head,t=>{if(treading)t=run.shaft;head.rotation.y=sin(PI*t*.25)*.14;head.rotation.x=.11+sin(t*PI/2+.45)*.06});
   const armPos=vec(0,0,0);
   for(let s of [-1,1]){
     let sh=vec(.188*s,.451,0),el=vec(.32*s,.21,.08),hand=vec(.41*s,.21,.26);
     const upper=link(torso,sh,el,.121,.109,robe,'Arm');
     const lower=link(torso,el,hand,.097,.123,robe,'Sleeve');
     const palm=group(torso,0,0,0,'Palm');
     ball(palm,0,0,0,.043,.048,.039,skin,12);
     for(let k=0;k<4;k++){
       let f=ball(palm,(k-1.5)*.016,monk?.037:-.004,monk?.01:.032,.010,monk?.042:.023,monk?.009:.022,skin,9);
       f.rotation.z=.09*(1.5-k)
     }
     ball(palm,-s*.039,.017,.016,.021,.019,.027,skin,9);
     if(treading)grips.push(palm);
     const seam=link(torso,el,hand,.123,.125,sash,'Cuff');
     const elbow=ball(torso,0,0,0,.102,.102,.1,robe,15);
     elbow.userData.dynamic=true;movers.push(elbow);
     animate(palm,t=>{if(treading)t=run.shaft;
       const v=sin(t*PI*.5),u=cos(t*PI*.5);
       if(old){hand.set(s*.043,-.034,.327);el.set(s*.285,.078,.172)}
       if(monk){hand.set(s*(.417+v*.039),.99+.04*u,.021);el.set(s*.397,.667+u*.038,.043)}
       if(cowherd){hand.set(s<0?-.441:.242,s<0?.61+v*.009:.29,.228);el.set(s*.372,s<0?.37:.19,.085)}
       if(girl){hand.set(s<0?-.557+.11*u:.077,.166+(s<0?.12*v:.053*u),.363);el.set(s*.334,.119,.17)}
       if(farmer){hand.set(s*.136+.009*v,.052,.496);el.set(s*.23,.166+v*.034,.231)}
       if(treading){hand.set(s*.069,.347-.041*v,.499);el.set(s*.264,.247+.04*u,.238)}
       upper(sh,el);lower(el,hand);palm.position.copy(hand);elbow.position.copy(el);
       seam(armPos.lerpVectors(el,hand,.83),hand)
     });
     if(!old){
       const hip=vec(s*.116,waist,.02),knee=vec(s*.126,.32,.12),foot=vec(s*.126,.054,.06);
       const a=link(p,hip,knee,.121,.098,blue,'Thigh'),b=link(p,knee,foot,.087,.055,blue,'Shin');
       const shoe=ball(p,0,0,0,.071,.055,.133,darkwood,8);
       animate(shoe,t=>{if(treading)t=run.shaft;
         let stride=t*PI*.5+(s===1?0:PI)+(role==="Blue_child"?PI:0),v=sin(stride),u=cos(stride);
         if(girl){knee.set(s*.117,.32,.28);foot.set(s*.122,.058,.31)}
         else if(treading||farmer){
            foot.z=.049+(treading?.131:.11)*u;
            if(treading){
              const redSide=role==='Red_child';
              const hubX=redSide?-1.77:-.22,hubY=redSide?1.14:1.25,r=(redSide?.775:.914)*.938;
              const dx=origin[0]-hubX+scale*(foot.x*cos(angle)+(foot.z+.049)*sin(angle));
              const surface=hubY+sqrt(r*r-dx*dx);
              foot.y=(surface-origin[1])/scale+.053+.17*Math.max(0,v)
            }else foot.y=.039+.079*Math.max(0,v);
            knee.z=.112+.066*u+.081*v;knee.y=(waist+foot.y)/2+.042
         }
         a(hip,knee);b(knee,foot);shoe.position.copy(foot);shoe.position.z+=.049
       })
     }
   }
   return p
 }
 person(3,[-2.62,12.37,1.115],1.16,'Sage',0xb84320,gold,-.58);
 person(5,[-2.73,9.86,1.01],1.06,'Monk',blue,0xe07523,-.18);
 cyl(stars,-.795,8.692,1.552,.34,.18,.101,gold,14);
 person(8,[-.8,8.723,1.63],.75,'Cowherd',0xf59e34,red,-.38);
 person(11,[1.05,5.67,1.06],1.093,'Weaver',0xef6940,jade,-.46);
 wheel(area(11,0,0,0,'Loom'),.37,6.15,1.49,.481,1,14,false);
 for(let s of [-1,1])rod(woods,[.36+.34*s,5.656,1.41],[.37,6.15,1.39],.043,wood);
 line(area(11,0,0,0,"Weaving_thread"),[[.39,6.17,1.56],[1.67,6.29,1.41],[2.75,7.14,1.35],[2.42,8.8,1.31],[1.5,9.2,1.03]],.023,gold);
 line(stars,[[.94,9.13,.91],[.95,8.86,1.15],[.41,8.43,1.34],[.16,8.37,1.36]],.052,0xf7c157);
 person(15,[-1.739,1.864,1.779],.795,'Red_child',red,gold,1.03);
 person(15,[-.289,2.104,2.097],.765,'Blue_child',blue,gold,-1.03);
 const lever=group(basin,0,0,0,'Lever');
 const beam=link(lever,vec(-1.263,2.568,2.018),vec(-.74,2.792,2.328),.027,.027,0x88502d,'Handle');
 // Resolve both moving hand positions before placing the shared lever.
 clocks.push(()=>{
    const pos=grips.map(o=>o.getWorldPosition(vec(0,0,0)));
    const a=pos[0].lerp(pos[1],.5),b=pos[2].lerp(pos[3],.5);
    const dir=b.clone().sub(a).normalize();beam(a.addScaledVector(dir,-.082),b.addScaledVector(dir,.082))
 });
 const ox=area(13,-2.77,3.415,.822,'Ox',[0,.676,.14]);
 const cow=group(ox,0,.66,0,'Body');
 // A single curved loft carries the shoulder, brisket and rump.
 const hide=0xeddebb,fade=0xd7b586;
 const backBone=group(cow);backBone.rotation.z=-PI/2;
 rings(backBone,[[-.972,.019,.019,-.042,0,fade],[-.843,.266,.249,0,0,hide],[-.654,.442,.315,-.049,0,hide],[-.528,.481,.338,-.048,0,hide],[-.397,.435,.319,-.012,0,cream],[-.23,.388,.314,.013,0,hide],[0,.384,.32,.017,0,cream],[.271,.365,.318,.039,0,hide],[.482,.396,.314,0,0,cream],[.657,.364,.296,-.021,0,hide],[.766,.304,.27,-.018,0,hide],[.841,.201,.179,0,0,fade],[.873,.003,.003,0,0,fade]],cream,32);
 const skull=group(cow,-.815,.066,0,'Ox_head');
 const snout=group(skull);snout.rotation.z=PI/2;snout.scale.x=-1;snout.scale.z=-1;
 rings(snout,[[-.071,.054,.12,.028,0,fade],[.022,.209,.202,.037,0,hide],[.178,.277,.221,.018,0,cream],[.253,.265,.219,.014,0,hide],[.333,.217,.198,.043,0,cream],[.44,.156,.159,.102,0,hide],[.5,.127,.174,.117,0,fade],[.59,.104,.153,.123,0,0xab7951],[.635,.037,.098,.114,0,0x583829],[.642,.001,.001,.116,0,0x583829]],cream,26);
 for(let s of [-1,1]){
    ball(skull,-.309,.071,s*.191,.052,.044,.017,fade,13);
    ball(skull,-.321,.074,s*.205,.032,.029,.013,0x332522,12);
    ball(skull,-.335,.08,s*.219,.008,.009,.004,ivory,8);
    brush(skull,[[-.376,.102,.166*s],[-.337,.122,.188*s],[-.292,.118,.211*s],[-.262,.108,.218*s]],.006,.002,bronze,10);
    ball(skull,-.592,-.095,s*.124,.021,.023,.027,darkwood,12);
    brush(skull,[[-.592,-.171,.099*s],[-.535,-.164,.16*s],[-.479,-.173,.15*s]],.006,.004,darkwood,10);
    let ear=ball(skull,-.106,.074,s*.298,.116,.049,.173,fade,14);ear.rotation.x=-.246*s;ear.rotation.y=.376*s;
    let center=ball(skull,-.155,.091,s*.346,.069,.039,.108,0xb87c50,13);center.rotation.x=-s*.246;
    brush(skull,[[-.202,.188,.115*s],[-.193,.264,.221*s],[-.126,.356,.329*s],[.006,.449,.353*s],[.024,.544,.313*s]],.079,.003,0x61422b,19,12);
    brush(skull,[[-.235,.219,.131*s],[-.234,.288,.253*s],[-.131,.372,.343*s],[.005,.454,.357*s]],.013,.003,0x956535,13,6);
    brush(skull,[[-.462,.029,0],[-.46,-.052,.172*s],[-.435,-.169,.147*s],[-.417,-.196,.091*s],[-.411,-.196,0]],.012,.013,bronze,15);
    brush(skull,[[-.438,-.066,.151*s],[-.257,-.068,.218*s],[-.094,-.062,.227*s],[.048,.052,.172*s]],.011,.009,wood,11);
    for(let j of [-1,1]){
      const leg=group(ox,.547*j,.682,s*.209,'Ox_leg');
      rings(leg,[[-.613,.036,.042,0,0,fade],[-.514,.05,.042,.007*j,0,hide],[-.401,.054,.046,j*.062,0,cream],[-.357,.073,.063,j*.078,0,fade],[-.301,.077,.071,j*.083,0,hide],[-.163,.129,.102,j*.029,0,hide],[-.041,.164,.125,0,0,cream],[.092,.14,.118,.022*j,0,hide],[.211,.078,.086,.041*j,0,hide],[.273,.003,.003,.069*j,0,cream]],hide,18);
      rings(leg,[[-.66,.073,.055,-.028,0,darkwood],[-.648,.088,.057,-.025,0,0x3f2c22],[-.599,.064,.055,-.012,0,0x6e4934],[-.574,.047,.043,-.007,0,bronze]],darkwood,12);
      animate(leg,t=>{let a=t*PI*.5+j*s*PI*.5;leg.rotation.z=sin(a)*.215;leg.position.y=.682+.067*Math.max(0,cos(a))})
    }
 }
 animate(skull,t=>skull.rotation.z=.15+.119*sin(t*PI*.5));
 animate(cow,t=>cow.position.y=.66+.026*cos(t*PI));
 let tail=group(cow,.826,.115,0,'Tail');
 line(tail,[[0,0,0],[.071,-.215,0],[.095,-.502,0]],.026,wood);
 ball(tail,.095,-.545,0,.047,.111,.053,bronze,7);
 animate(tail,t=>tail.rotation.x=sin(t*PI)*.78);
 for(let j=0;j<2;j++){
   for(let side of [-1,1])circle(cow,-.48+j*.912+.027*side,.02,0,j?.376:.439,.013,gold).rotation.y=PI/2;
   circle(cow,-.48+j*.912,.02,0,j?.374:.438,.027,0x6c3f24).rotation.y=PI/2;
   ball(cow,-.48+j*.912,0,j?.376:.439,.072,.059,.032,bronze,10);
   ball(cow,-.48+j*.912,0,j?.405:.47,.031,.029,.021,gold,10)
 }
 brush(ox,[[1.701,.085,.247],[1.461,.092,.246],[1.281,.176,.243],[1.196,.317,.244],[1.099,.326,.245]],.065,.036,0x6d401f,14,7);
 box(ox,1.451,.052,.231,.544,.062,.269,0x695239);
 for(let k=0;k<5;k++)rod(ox,[1.605,.162+.026*k,.201],[1.605,.162+.026*k,.283],.019,0xdfac5c,.019,7)
 rod(ox,[-.44,.622,.385],[1.613,.12,.244],.037,wood);
 rod(ox,[1.595,.063,.244],[1.655,.814,.23],.046,darkwood);
 rod(ox,[1.602,.761,.235],[1.982,.591,.11],.042,wood);
 person(13,[-.588,3.37,.913],.935,'Farmer',0x457493,0xb67026,-1.17);
 // Small carved scrolls locate the poems and inscription. Full text is shown in the reader.
 function scroll(id,x,y,z){
   const g=area(id,x,y,z,'Inscription');
   anchors[id]=[x,y,z+.103];
   box(g,0,0,0,.506,.65,.062,cream);
   box(g,0,0,.033,.446,.602,.013,bronze);
   box(g,0,0,.043,.422,.57,.012,ivory);
   for(let s of [-1,1]){
     rod(g,[-.35,s*.327,0],[.35,s*.327,0],.042,darkwood);
     rod(g,[-.274,s*.327,0],[.274,s*.327,0],.049,gold);
   }
   box(g,-.125,-.204,.06,.072,.064,.012,red);
   for(let j=0;j<4;j++)box(g,-.146+j*.014,-.204,.067,.0035,.043,.002,cream);
 }
 scroll(12,-3.73,5.154,1.45);
 scroll(19,-3.92,2.911,1.43);
 scroll(20,-3.351,1.054,2.37);
 line(woods,[[-1.76,6.31,-.21],[-1.21,7.08,.28],[-.53,7.31,.65]],.33,rock);
 cliff(woods,-.37,5.55,-.5,1.01,2.52,.94,true);
 cliff(woods,1.6,5.44,-1.19,1.46,4.25,1.28,true);
 cliff(field,-2.89,2.1,-.99,1.11,3.3,1.22,true);
 cliff(field,1.21,2.06,-.9,1.64,3.86,1.29,true);
 cliff(basin,-1.96,.19,-.76,2.21,3.41,1.29,true);
 cliff(basin,1.56,.18,-1,1.98,3.1,1.32,true);
 cliff(face,.12,8.06,-.82,1.76,3.729,1.49,true);
 cliff(face,-.8,10.52,-1.03,1.63,2.26,1.6,true);
 // Small secondary spurs, rock veins, and suspended jade terraces.
 for(let j=0;j<24;j++){
   let x=rr(-3.85,2.28),z=rr(-1.6,-.4);
   cliff(head,x,12.24,z,.31,rr(.69,2.89),.44,true,.06)
 }
 for(let [o,x,y,z,h,w] of [[head,.75,12.69,.72,1.65,.46],[head,-.41,12.35,1,1.68,.47],[head,-1.7,12.33,.62,1.61,.39],[face,-2.06,9.73,-.64,2.43,.77],[face,.36,9.18,-.07,3.38,.91],[woods,1.93,5.41,.168,3.52,.75],[woods,2.475,5.015,.22,3.106,.68],[field,2.914,2.38,-.03,4.42,.83],[basin,2.594,.2,.184,2.86,.61],[basin,-3.115,.28,.27,2.435,.84],[field,-3.682,2.95,-.7,1.786,.69],[ridge,3.2,4.17,.16,2.73,.52],[ridge,3.76,2.21,.23,1.77,.7]]){
   cliff(o,x,y,z,w,h,w*.785,true,.03)
 }
 for(let [o,x,y,z,len] of [[head,-3.66,12.388,.57,6],[face,-3.674,9.833,-.285,5],[woods,-4.13,5.63,.56,10],[field,-4.66,3.35,.24,4],[basin,-4.56,.423,1.584,6]]){
   for(let j=0;j<len;j++){
      let v=rr(.099,.233);
      ball(o,x+j*.172,y+.033,z+rr(-.165,.066),v,rr(.058,.129),v,j%3?0x568655:0xa57241,12)
   }
 }
 for(let i=0;i<12;i++){
   let x=i<6?2.16:4.18, y=i<6?9.29+i*.467:2.11+(i-6)*.499;
   tree(ridge,x+rr(.48,.76),y,rr(.01,.46),rr(.261,.61),i%3===0?0xba692b:pine)
 }
 // Fine foliage, flowering boughs and ochre clods break up the shelf edges.
 function spray(p,x,y,z,amount,hue){
   for(let i=0;i<amount;i++){
     let dx=x+rr(-.154,.154),dz=z+rr(-.105,.105),h=rr(.061,.186);
     for(let s of [-1,1]){
       brush(p,[[dx,y-.031,dz],[dx+s*.021,y+h*.59,dz+.012],[dx+s*.098,y+h*.714,dz+.029]],.013,.001,col(0x679150).multiplyScalar(rr(.79,1.32)),4,4)
     }
     if(i%3!==2){
       const v=rr(-.046,.046);
       rod(p,[dx,y,dz],[dx+v,y+h,dz],.006,0x49623b,.004,4);
       for(let k=0;k<5;k++)ball(p,dx+v+.02*sin(k*tau/5),y+h+.02*cos(k*tau/5),dz,.02,.019,.019,hue,6);
       ball(p,dx+v,y+h,dz+.016,.014,.014,.013,0xffcd6e,6)
     }
   }
 }
 for(let [g,x,y,z,h] of [
   [head,-3.356,12.39,1,.8],[head,-1.919,12.389,.96,.552],[head,-1.549,12.389,.821,.722],
   [face,-3.645,9.832,.827,.712],[face,-2.134,9.83,1.058,.47],[face,.094,9.804,1.17,.461],
   [woods,-3.298,5.62,.704,.592],[woods,-2.091,5.612,1.105,.736],[woods,-1.78,5.623,1.001,.96],[woods,1.706,5.604,.807,.512],
   [ridge,2.432,10.443,.739,.553],[ridge,2.92,8.966,.683,.621],[ridge,3.966,6.926,.688,.696],[field,-4.218,3.35,.09,.537]]){
   tree(g,x,y,z,h,0x9e3523);spray(g,x,y,z+.124,7,0xeb8364)
 }
 for(let [p,x,y,z] of [[woods,-.611,5.62,1.53],[woods,-1.21,5.62,1.36],[woods,-2.793,5.615,1.21],[woods,-3.099,5.621,1.105],[woods,1.293,5.621,1.322],[field,-3.782,3.35,1.078],[field,-.371,3.352,1.46],[head,-3.313,12.389,.982]]){
   spray(p,x,y,z,8,0xe8a359)
 }
 for(let i=0;i<93;i++){
   let z=rr(.72,1.686),x=rr(-3.73,-.472),r=rr(.027,.081);
   if(z<1.31&&rand()<.59)continue;
   ball(field,x,3.382,z,r*1.34,r*.683,r,col(0x976432).multiplyScalar(rr(.74,1.41)),7)
 }
 // White water is attached to the swept mesh at the bank.
 // The yin-yang furnace and the heart have moving tongues of fire.
 for(let j=0;j<13;j++){
   const a=tau*j/13,src=j%2?lower:heart;
   const f=flame(src,cos(a)*1.031,sin(a)*1.014,.115,.71,0xfb8022,.18);
   animate(f,t=>{f.rotation.z=a-PI/2+.079*sin(t*PI*1.5+j);f.scale.y=j%2?.77+.21*sin(t*PI*.5+j*.27):.61+.38*run.pulse+.087*sin(t*PI*2+j)})
 }
 // From the reverse, the three passes are joined by a second view of the gold path.
 const rearAnchors={16:[2.92,1.82,-2.51],17:[3.37,7.53,-2.58],18:[2.28,11.83,-2.47]};
 const back=area(17,0,0,0,'Reverse_path');
 const way=[[1.32,.36,-2.73],rearAnchors[16],[4.03,3.46,-2.438],[4.21,4.82,-2.46],[3.52,6.25,-2.512],rearAnchors[17],[2.97,8.99,-2.61],[2.33,10.58,-2.59],rearAnchors[18],[1.61,13.06,-2.18],[.34,14.4,-1.99],[-.84,15.6,-1.32],[-.86,16.48,-.46]];
 const path=new T.CatmullRomCurve3(way.map(p=>vec(...p)));
 for(let offset of [-.083,.083])line(back,way.map(([x,y,z],i)=>[x+sin(PI*i/12)*offset,y,z]),.018,0xf8c05b,glow,100,6);
 for(let j=0;j<23;j++){
   let m=ball(back,0,0,0,.058,.058,.058,0xffeca9,8,glow);
   animate(m,t=>{let u=(j/23+run.lift)%1;m.position.copy(path.getPointAt(u));m.scale.setScalar(.001+Math.min(1,run.wake)*(.011+.056*Math.sqrt(sin(u*PI))))})
 }
 for(let id of [16,17,18]){
   const [x,y,z]=rearAnchors[id];
   let g=area(id,x,y,z,'Reverse_pass');g.rotation.y=PI;
   gem(g,0,0,0,.144,id===17?0xff5319:honey);circle(g,0,0,0,.256,.018,gold,glow);
   for(let k=0;k<8;k++)ball(g,.311*sin(k*PI/4),.311*cos(k*PI/4),0,.026,.026,.026,cream,6,glow)
 }
 for(let [grp,x,y,z,n] of [[head,-1.86,12.36,-1.39,6],[face,-2.72,9.83,-1.12,5],[woods,-1.4,5.65,-1.68,8],[field,-3.04,3.38,-1.56,6],[basin,-3.18,.46,-1.89,10]]){
   for(let j=0;j<n;j++)tree(grp,x+.25*j,y,z+rr(-.076,.101),rr(.36,.97),j%4===0?0xb75125:j%2?0x508a46:pine)
 }
 // A short, staggered seasonal cycle. Buds follow the wetting front.
 for(let i=0;i<28;i++){
   const inField=i<14,g=inField?field:woods;
   const x=(inField?-3.82:-3.41)+(i%14)*.215;
   const y=inField?3.395:5.659,z=(inField?1.32:1.05)+.15*sin(i*2.11);
   const sprout=group(g,x,y,z,'Sprout'),h=.18+.17*(1+cos(i*17))*.5;
   brush(sprout,[[0,0,0],[.041,h*.53,.011],[0,h,0]],.013,.006,0x63884c,6);
   for(let side of [-1,1]){
     const leaf=ball(sprout,.021+side*.061,h*(side>0?.52:.36),0,.095,.029,.038,side>0?0xa7bb56:0x71a956,8);
     leaf.rotation.z=side*.63
   }
   const bloom=group(sprout,0,h,0,'Blossom');
   for(let k=0;k<5;k++)ball(bloom,.044*cos(k*tau/5),.044*sin(k*tau/5),0,.039,.039,.033,inField?0xffcc54:0xf78263,8);
   ball(bloom,0,0,.029,.038,.038,.029,ivory,8);
   const fruit=ball(sprout,0,h,.008,.01,.01,.01,0xfbad34,10);
   animate(sprout,t=>{
     const u=(run.river/16+.02*(i%14)+(inField?0:.31))%1;
     const grow=T.MathUtils.smoothstep(u,.03,.39),fade=1-T.MathUtils.smoothstep(u,.83,1);
     sprout.scale.setScalar(.04+grow*fade*Math.min(1.23,run.soil));
     sprout.rotation.z=.14*sin(run.mist*4+i*.5);
     sprout.userData.ripen=T.MathUtils.smoothstep(u,.63,.79);
     sprout.userData.opening=T.MathUtils.smoothstep(u,.32,.57)*(1-sprout.userData.ripen)
   });
   animate(fruit,t=>fruit.scale.setScalar(.001+.061*sprout.userData.ripen));
   animate(bloom,t=>bloom.scale.setScalar(.001+sprout.userData.opening));
 }
 // Merge stationary surfaces in local space, preserving pick IDs and joints.
 const time=(t,dt)=>{if(dt===undefined)engine.sample(t);else engine.advance(t,dt);for(const fn of clocks)fn(t)};
 time(0);
 const keep=new Set([root,...movers,...swells.map(s=>s.a)]);
 for(let m of movers)for(let q=m.parent;q;q=q.parent)keep.add(q);
 for(let q of root.children)keep.add(q);
 root.updateMatrixWorld(true);
 function bake(g){
   if(g.isMesh){
     const geo=g.geometry.clone(),colors=[];
     for(let i=0;i<geo.attributes.position.count;i++)colors.push(...g._tone.toArray());
     geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.geometry=geo;
     if(!g.name)g.name='Motion_'+(++uid);return;
   }
   const buffers=new Map(),inverse=g.matrixWorld.clone().invert();
   function append(m){
     if(!m.visible)return;
     if(!m.isMesh){m.children.forEach(append);return}
     const mat=m.material;if(!buffers.has(mat))buffers.set(mat,{ps:[],ns:[],cs:[],is:[]});
     const {ps,ns,cs,is}=buffers.get(mat),off=ps.length/3,geo=m.geometry;
     const {position,normal,color}=geo.attributes,M=inverse.clone().multiply(m.matrixWorld);
     const N=new T.Matrix3().getNormalMatrix(M),v=vec(),c=col(0);
     for(let i=0;i<position.count;i++){
       v.fromBufferAttribute(position,i).applyMatrix4(M);ps.push(v.x,v.y,v.z);
       v.fromBufferAttribute(normal,i).applyNormalMatrix(N);ns.push(v.x,v.y,v.z);
       if(color)c.fromBufferAttribute(color,i);else c.copy(m._tone);
       cs.push(c.r,c.g,c.b)
     }
     if(geo.index)for(let i of geo.index.array)is.push(off+i);
     else for(let j=0;j<position.count;j++)is.push(off+j)
   }
   for(let child of [...g.children]){
     if(keep.has(child))bake(child);else{append(child);g.remove(child)}
   }
   for(let [mat,{ps,ns,cs,is}] of buffers){
     const geo=new T.BufferGeometry();
     for(let [key,data] of [['position',ps],['normal',ns],['color',cs]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
     geo.setIndex(is);
     let m=new T.Mesh(geo,mat);m.name='Carving_'+(++uid);g.add(m)
   }
 }
 bake(root);
 // Travelling wave fields with cyclic morph weights.
 for(const {a,w,h,j,n,m,seconds} of swells)for(const obj of a.children){
   if(!obj.isMesh||obj.userData.dynamic)continue;
   const geo=obj.geometry,pos=geo.attributes.position;
   geo.morphTargetsRelative=true;geo.morphAttributes.position=[];
   for(let k=0;k<4;k++){
     const data=new Float32Array(pos.count*3),phase=k*PI/2;
     for(let i=0;i<pos.count;i++){
        if(n){
          const u=Math.floor(i/(m+1))/n,v=i%(m+1)/m;
          const phi=tau*u*(seconds===8?17:8)-phase+1.52*sin(v*5+u*15);
          data[3*i+2]=.078*sin(phi)*sin(v*PI)
        }else{
          const x=pos.getX(i)/w,y=pos.getY(i)/h;
          const strength=Math.max(0,Math.min(1,(y+.36)*1.32));
          const phi=x*8+phase+j*1.69-y*.89;
          data[i*3]=-.224*strength*cos(phi);
          data[i*3+1]=h*.37*strength*sin(phi);
          data[i*3+2]=.142*strength*cos(phi-.86)
        }
     }
     geo.morphAttributes.position.push(new T.BufferAttribute(data,3))
   }
   obj.updateMorphTargets();morphs.push(obj);
   clocks.push(t=>{
      let phase=(n?run.river*24:run.river*4+run.shaft*5)*tau/duration;
      for(let k=0;k<4;k++)obj.morphTargetInfluences[k]=(1+cos(phase-k*PI/2))**2/6
   })
 }
 time(0);
 const stats={triangles:0,meshes:0,animated:movers.length};
 root.traverse(o=>{if(o.isMesh){stats.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;stats.meshes++}});
 return {root,time,run,movers,morphs,anchors,rearAnchors,stats,snapshot:engine.snapshot,restore:engine.restore}
}

export function mineralGrain(root){
 const stone=new Set();
 root.traverse(o=>{if(o.material?.name==='Azurite and malachite')stone.add(o.material)});
 for(const m of stone)m.onBeforeCompile=program=>{
   program.vertexShader='varying vec3 vRock;\n'+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRock=position;');
   program.fragmentShader=`varying vec3 vRock;
     float fleck(vec2 p){
       vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
       q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);
     }
     float cloud(vec2 v){
       vec2 f=fract(v),p=floor(v);f=f*f*(3.-2.*f);
       return mix(mix(fleck(p),fleck(p+vec2(1.,0.)),f.x),mix(fleck(p+vec2(0.,1.)),fleck(p+vec2(1.)),f.x),f.y);
     }
   `+program.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 uvStone=vec2(vRock.x+.64*vRock.z,vRock.y-.36*vRock.z);
     float ridge=cloud(uvStone*vec2(4.4,2.28));
     vec2 uvVein=(uvStone+ridge*.142)*vec2(32.,6.1);
     float fold=cloud(uvVein+cloud(uvVein*.47)*1.12);
     float crags=cloud(uvVein*2.41+vec2(4.,2.2));
     float vein=1.-smoothstep(.008,.11,abs(fold-.39));
     diffuseColor.rgb*=.72+.21*crags+.28*ridge+.143*fold;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.586,.427,.158),.39*vein*smoothstep(.39,.87,crags));
     diffuseColor.rgb*=1.-.33*smoothstep(.612,.87,fold);
   `);
 };
}
