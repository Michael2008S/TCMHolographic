import {modalInk} from './inkPass.js'
import {localSurface} from './surface.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {fitMouth} from './oral-fit.js'
import {oralModel} from './oral-model.js'

// Local coordinates in model millimetres. Never used by Body raycasts.
export function openDetail(kind='口腔',source,side='L',back){
 const modal=document.createElement('dialog')
 modal.id='localAnatomy'
 modal.style.cssText='background:#11302f;color:#fbf4df;border:1px solid #61867d;border-radius:18px;width:min(94vw,740px);padding:16px;box-sizing:border-box;max-height:94vh'
 modal.innerHTML='<button style="float:right" data-close>关闭</button><h2 style="margin:0 0 8px">局部结构 · '+kind+'</h2><div data-layers></div><div data-view style="height:min(54vh,480px);margin:8px 0"></div><button data-reset>视角复位</button> 拖动旋转 · 双指或滚轮缩放<p>程序生成的局部示意，尺寸和形态待复核。不可作为定位依据。</p>'
 document.body.append(modal)
 modal.querySelector('[data-close]').onclick=()=>modal.close()
 modal.showModal()
 if(back&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   modal.animate([{opacity:0,transform:'scale(.78)'},{opacity:1,transform:'scale(1)'}],{duration:250,easing:'ease-out'})
 }
 const oral=kind==='口腔'
 const registration=oral&&source?fitMouth(source):null
 const {model,parts,span}=registration||(oral?oralModel():localSurface(source,kind,side))
 if(registration)modal.querySelector('p').textContent='口周两点拟合 · 黄点为上牙龈候选，面 '+registration.face+' · 全身坐标（模型毫米） '+registration.candidate.toArray().map(v=>(v*1000).toFixed(2)).join(' / ')+'。仅供模型复核，未替换体表代标。'
 if(!oral){
   modal.querySelector('h2').textContent='局部结构 · '+(side==='R'?'右':'左')+kind
   modal.querySelector('p').textContent='从原始人体网格截取。细分表面用于观察轮廓，边缘为裁切边界。'
   if(kind==='踝部')modal.querySelector('p').textContent+=' 肌腱和韧带为依据模型顶点生成的独立示意网格，附着点待复核。'
   const swap=document.createElement('button')
   swap.textContent='查看另一侧'
   swap.onclick=()=>{const restore=back;back=null;modal.close();modal.remove();openDetail(kind,source,side==='R'?'L':'R',restore)}
   modal.querySelector('[data-reset]').after(swap)
 }
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,2000)
 const canvas=modal.querySelector('[data-view]')
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const wash=modalInk(renderer,true)
 renderer.setClearColor(wash?0xf8f4e9:0x14282b)
 canvas.append(renderer.domElement)
 const controls=new OrbitControls(camera,renderer.domElement)
 controls.enablePan=false
 const key=new T.DirectionalLight(0xfff5ed,2.1)
 key.position.set(4,7,6)
 scene.add(model,key,new T.HemisphereLight(0xfff4ed,0xffcccf,1.7))
 function paint(){renderer.render(scene,camera)}
 function draw(){if(wash)wash.draw(paint);else paint()}
 controls.addEventListener('change',draw)
 for(const [name,group] of Object.entries(parts)){
   const b=document.createElement('button')
   b.textContent=name
   b.style.cssText='padding:5px 10px;margin:3px;border:1px solid #80c4b8;border-radius:9px;background:#235551;color:white'
   function sync(){b.setAttribute('aria-pressed',String(group.visible));b.style.opacity=group.visible?'1':'.55'}
   b.onclick=()=>{group.visible=!group.visible;sync();draw()}
   sync();modal.querySelector('[data-layers]').append(b)
 }
 function fit(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   camera.aspect=w/h;camera.updateProjectionMatrix()
   renderer.setSize(w,h)
   camera.position.set(0,0,span*1.55/Math.min(1,camera.aspect))
   controls.update();draw()
 }
 const observer=new ResizeObserver(fit)
 observer.observe(canvas)
 modal.querySelector('[data-reset]').onclick=fit
 modal.onclose=()=>{
   observer.disconnect();controls.dispose()
   model.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
   wash?.dispose();renderer.dispose();renderer.forceContextLoss();modal.remove();back?.()
 }
 fit()
}
