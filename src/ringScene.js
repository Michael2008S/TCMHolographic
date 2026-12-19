import * as T from 'three'
import {channels} from './routes.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import paths from '../data/paths.json' with {type:'json'}
import {areas,locate} from './ringRecords.js'

const model=paths.sha256
const vector=()=>new T.Vector3()
export const lessons=[
 ['额头','颅面骨','skull','GV','观察头面外形与颅面骨的轮廓，转到侧面再对照。'],
 ['肩颈','肩臂肌','upper','SI','从肩部向上臂观察肌群的位置，旋转至背面比较左右两侧。'],
 ['腰部','腰骶与肩髋骨','pelvis','BL','从背面观察腰骶部与两侧骨盆的相对位置。本组还包含肩带骨。'],
 ['腹部','颈胸腹肌','torso','CV','观察躯干前方的肌群，再从侧面查看腹壁轮廓。'],
 ['膝部','下肢骨','legs','ST','从正面和侧面对照膝部上下的骨骼轮廓。']
].map(([area,name,shape,id,guide])=>({area,name,shape,route:channels[id],guide}))

export async function body(host,onPick,onFail,source){
 const canvas=host.querySelector('canvas'),overlay=host.querySelector('.overlay')
 const geometry=source.geometry
 async function anatomy(key){
   return new T.Mesh(await source.geometryFor(key),new T.MeshStandardMaterial({color:0xffeac1,roughness:.8,side:T.DoubleSide}))
 }
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,10)
 camera.position.set(0,0,3)
 const scene=new T.Scene(),ray=new T.Raycaster()
 const skin=new T.ShaderMaterial({
   transparent:true,uniforms:{opacity:{value:1}},
   vertexShader:'varying vec3 n; void main(){ n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
   fragmentShader:`varying vec3 n; uniform float opacity;
   void main(){
     vec3 N=normalize(n);
     float rim=pow(1.-abs(N.z),2.1);
     float diffuse=max(0.,dot(N,normalize(vec3(-.65,.75,.55))));
     float fill=max(0.,dot(N,normalize(vec3(1.,.2,-.12))));
     vec3 tone=vec3(.019,.093,.102)+vec3(.2,.47,.39)*diffuse+vec3(.05,.195,.19)*fill+rim*vec3(.18,.53,.48);
     gl_FragColor=vec4(tone,opacity);
     #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(geometry,skin)
 const sun=new T.DirectionalLight(0xfff1dc,2.4)
 sun.position.set(-2,3,4)
 scene.add(mesh,new T.HemisphereLight(0xffffff,0x709695,1.7),sun)
 const controls=new OrbitControls(camera,canvas)
 controls.enablePan=false;controls.minZoom=.85;controls.maxZoom=4;controls.zoomToCursor=true
 controls.rotateSpeed=.7
 const tri=new T.Triangle(),idx=geometry.index,attr=geometry.attributes.position
 function face(i){
   for(const [j,v] of [tri.a,tri.b,tri.c].entries())v.fromBufferAttribute(attr,idx.getX(3*i+j))
   return tri
 }
 function anchor(hit){
   return {model,triangle:hit.faceIndex,weights:face(hit.faceIndex).getBarycoord(hit.point,vector()).toArray()}
 }
 function position(row,asAnchor=false){
   if(row.anchor){
     const {triangle,weights,model:version}=row.anchor
     if(version!==model||triangle>=idx.count/3)return null
     const t=face(triangle)
     return vector().addScaledVector(t.a,weights[0]).addScaledVector(t.b,weights[1]).addScaledVector(t.c,weights[2])
   }
   const [a,y,z]=areas[row.area],x=row.side==='中间'?0:(row.side==='右侧'?-1:1)*(a||.04)
   ray.set(new T.Vector3(x,y,2*z),new T.Vector3(0,0,-z))
   const hit=ray.intersectObject(mesh,false)[0]
   return hit&&asAnchor?anchor(hit):hit?.point
 }
 let pins=[],frame,sequence=0,teaching=null
 function draw(){
   renderer.render(scene,camera)
   const w=canvas.clientWidth,h=canvas.clientHeight
   const boxes=[]
   for(const {button,point} of pins){
     const v=point.clone().project(camera)
     const x=(v.x+1)*w/2,y=(1-v.y)*h/2
     ray.setFromCamera(v,camera)
     const first=ray.intersectObject(mesh,false)[0]
     button.hidden=x<6||y<6||x>w-6||y>h-6||!!(first&&first.distance+.003<ray.ray.origin.distanceTo(point))
     if(button.hidden)continue
     button.style.left=x+'px';button.style.top=y+'px'
     const west=x<w/2
     button.classList.toggle('west',west)
     const text=button.lastElementChild
     text.hidden=false
     const width=text.offsetWidth+24
     const bounds=west?[x-width,x+9]:[x-9,x+width]
     if(bounds[0]<1||bounds[1]>w||boxes.some(([l,r,t])=>Math.abs(t-y)<31&&l<bounds[1]&&r>bounds[0]))text.hidden=true
     else boxes.push([...bounds,y])
   }
 }
 function invalidate(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 controls.addEventListener('change',invalidate)
 new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const half=Math.max(.915,.735*h/w)
   camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right
   camera.updateProjectionMatrix();renderer.setSize(w,h,false);invalidate()
 }).observe(canvas)
 function faceView(back=false,target=vector(),zoom=1){
   controls.target.copy(target)
   camera.position.copy(target).add(new T.Vector3(0,0,back?-3:3))
   camera.zoom=zoom;camera.updateProjectionMatrix();controls.update();draw()
 }
 function focus(row,zoom=2){
   const p=position(row)
   if(!p)return false
   const n=row.anchor?face(row.anchor.triangle).getNormal(vector()):new T.Vector3(0,0,areas[row.area][2])
   controls.target.copy(zoom===1?vector():p);camera.position.copy(controls.target).addScaledVector(n,3)
   camera.zoom=zoom;camera.updateProjectionMatrix();controls.update();invalidate()
   return true
 }
 let down
 canvas.addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?e:null})
 canvas.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>6)down=null})
 canvas.addEventListener('pointercancel',()=>down=null)
 canvas.addEventListener('pointerup',e=>{
   if(!down||down.pointerId!==e.pointerId)return
   down=null
   const box=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera)
   const hit=ray.intersectObject(mesh,false)[0]
   if(hit)onPick({...locate(hit.point.toArray()),anchor:anchor(hit)})
 })
 canvas.addEventListener('webglcontextlost',onFail)
 function mark(rows){
   overlay.replaceChildren()
   pins=[]
   for(const item of rows){
     const point=position(item.row)
     if(!point)continue
     const button=document.createElement('button')
     button.className='pin '+(item.style||'')
     button.setAttribute('aria-label',item.text)
     button.append(document.createElement('i'),document.createElement('span'))
     button.lastElementChild.textContent=item.text
     button.onclick=()=>item.click(item.style==='hint'?position(item.row,true):null)
     overlay.append(button);pins.push({point,button})
   }
   invalidate()
 }
 const cache=new Map()
 async function teach(lesson,route){
   const token=++sequence
   if(teaching)scene.remove(teaching)
   teaching=null
   skin.uniforms.opacity.value=lesson&&!route?.23:1
   skin.depthWrite=!lesson||route
   invalidate()
   if(!lesson)return
   const key=route?lesson.route.id:lesson.shape
   if(!cache.has(key)){
     if(route){
       const group=new T.Group()
       const material=new T.LineBasicMaterial({color:0xffd486})
       for(const side of lesson.route.sides)for(const line of [side.line,side.branch]){
         if(line)group.add(new T.Line(new T.BufferGeometry().setFromPoints(line.map(p=>new T.Vector3(...p))),material))
       }
       cache.set(key,group)
     }else cache.set(key,anatomy(key))
   }
   let object
   try{object=await cache.get(key)}catch(error){cache.delete(key);throw error}
   if(token!==sequence)return
   teaching=object;scene.add(object)
   const back=lesson.area==='腰部'||route&&lesson.area==='肩颈'
   const y=areas[lesson.area][1]
   faceView(back,route?vector():new T.Vector3(0,y,0),route?1:lesson.area==='额头'?3.8:1.85)
 }
 faceView()
 return {mark,faceView,focus,teach,position}
}
