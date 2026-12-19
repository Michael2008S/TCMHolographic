import * as T from 'three'

// Work on the composited, premultiplied RGBA figure. Keeping the transparent
// background lets the same pass serve the paper, seasons and the clock.
// The viewer, picker, spatial queries and exported geometry share one camera.
const vertexShader=`
 varying vec2 uvPage;
 void main(){
   gl_Position=vec4(position.xy,0.,1.);
   uvPage=position.xy*.5+.5;
 }`
const fragmentShader=`
 uniform sampler2D image;
 uniform vec2 texel;
 varying vec2 uvPage;

 float grain(vec2 xy){
   vec3 u=fract(vec3(xy.xyx)*.1031);
   u+=dot(u,u.yzx+33.33);
   return fract((u.x+u.y)*u.z);
 }
 float lightness(vec3 color){return dot(color,vec3(.25,.62,.13));}
 vec2 readEdge(vec2 xy){
   vec4 c=texture2D(image,xy);
   return vec2(c.a,lightness(c.rgb));
 }
 void main(){
   vec4 s=texture2D(image,uvPage);
   vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
   vec2 left=readEdge(uvPage-dx),right=readEdge(uvPage+dx);
   vec2 down=readEdge(uvPage-dy),up=readEdge(uvPage+dy);
   vec2 delta=abs(left-right)+abs(down-up);
   float contour=smoothstep(.04,.82,delta.x);
   if(s.a<.003&&contour<.001){gl_FragColor=vec4(0.);return;}
   vec3 c=clamp(s.rgb/max(.04,s.a),0.,1.);
   #ifdef LINEAR_INPUT
     c=sqrt(c);
   #endif
   float y=lightness(c);
   float paper=grain(gl_FragCoord.xy);
   float dry=grain(floor(gl_FragCoord.xy*vec2(.34,.91)));
   float noise=(paper-.5)*.033+(dry-.5)*.021;
   float tone=smoothstep(-.04,.92,y+noise);
   // Two soft pigment washes with granulation in the midtones.
   float shade=.63*tone+.19*smoothstep(.12,.31,tone)+.18*smoothstep(.58,.75,tone);
   vec3 soot=vec3(.083,.145,.151);
   vec3 pale=vec3(.956,.916,.806);
   vec3 wash=mix(soot,pale,.08+.88*shade);
   // Preserve contrasts needed to tell paths, veins, arteries and soft
   // tissues apart. Keep the gold main path distinct from the jade branch.
   float warm=smoothstep(.06,.40,c.r-c.b);
   float green=smoothstep(.07,.38,c.g-max(c.r,c.b));
   float blue=smoothstep(.04,.37,c.b-c.g);
   float jade=smoothstep(.1,.45,min(c.g,c.b)-c.r);
   float gold=smoothstep(.12,.33,c.g-c.b)*smoothstep(.58,.95,c.r);
   wash=mix(wash,mix(vec3(.19,.29,.29),vec3(.85,.86,.76),shade),jade*.64);
   wash=mix(wash,mix(vec3(.05,.17,.26),vec3(.28,.49,.68),tone),blue);
   wash=mix(wash,mix(vec3(.09,.22,.14),vec3(.34,.60,.28),tone),green);
   wash=mix(wash,mix(vec3(.31,.11,.09),vec3(.93,.58,.39),tone),warm);
   wash=mix(wash,vec3(.86,.522,.067),gold);
   float stroke=max(contour,smoothstep(.12,.79,delta.y)*.72);
   wash=mix(wash,soot,stroke*(.63+.32*dry)*(1.-.58*warm));
   float alpha=max(s.a,contour*.68);
   gl_FragColor=vec4(clamp(wash+noise*.43,0.,1.)*alpha,alpha);
 }`

// Modal renderers are independent and the appearance is fixed while open.
export function modalInk(renderer,linearInput=false){
 return document.documentElement.dataset.art==='ink'?inkPass(renderer,linearInput):null
}

export function inkPass(renderer,linearInput=false){
 let buffer,quad
 const camera=new T.Camera()
 const size=new T.Vector2()
 function create(){
   // One triangle avoids sampling across the diagonal of a two-face plane.
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
   buffer=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false})
   const uniforms={image:{value:buffer.texture},texel:{value:new T.Vector2()}}
   quad=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
     defines:linearInput?{LINEAR_INPUT:1}:{},depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false}))
   quad.frustumCulled=false
 }
 function draw(paint){
   const dest=renderer.getRenderTarget()
   if(dest)size.set(dest.width,dest.height)
   else renderer.getDrawingBufferSize(size)
   if(!size.x||!size.y)return
   if(!buffer)create()
   buffer.setSize(size.x,size.y)
   quad.material.uniforms.texel.value.set(1/size.x,1/size.y)
   try{
     renderer.setRenderTarget(buffer)
     paint()
   }finally{renderer.setRenderTarget(dest)}
   renderer.render(quad,camera)
 }
 function dispose(){
   if(!buffer)return
   buffer.dispose();quad.material.dispose();quad.geometry.dispose()
   buffer=quad=null
 }
 return {draw,dispose}
}
