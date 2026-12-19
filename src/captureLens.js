import * as T from 'three'
import {inkPass} from './inkPass.js'

// Export from a second camera into an isolated WebGL buffer. No page capture,
// UI text, DOM labels, active camera transforms or persistent drawing buffers.
export function captureLens(renderer,scene,camera,center,width,height,useInk=false,view=null,linear=false){
 const wash=useInk?inkPass(renderer,linear):null
 const lens=camera.clone()
 if(lens.isOrthographicCamera){
   const half=(lens.top-lens.bottom)*.5
   lens.top=half;lens.bottom=-half
   lens.right=half*width/height;lens.left=-lens.right
   lens.updateProjectionMatrix()
 }
 const aim=center.clone(),offset=camera.position.clone().sub(aim),up=new T.Vector3(0,1,0)
 const target=new T.WebGLRenderTarget(width,height,{depthBuffer:true,samples:width>800?2:0})
 const pixels=new Uint8Array(width*height*4)
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 const image=new ImageData(new Uint8ClampedArray(pixels.buffer),width,height)
 let disposed=false
 function frame(angle=0){
   if(disposed||renderer.getContext().isContextLost())throw Error('三维画面不可用，请恢复后再试。')
   lens.position.copy(offset).applyAxisAngle(up,angle).add(aim)
   lens.lookAt(aim)
   lens.updateMatrixWorld()
   const old=renderer.getRenderTarget()
   try{
     renderer.setRenderTarget(target)
     const eye=view?view(angle):lens
     if(wash)wash.draw(()=>renderer.render(scene,eye))
     else renderer.render(scene,eye)
     renderer.readRenderTargetPixels(target,0,0,width,height,pixels)
   }finally{renderer.setRenderTarget(old)}
   // WebGL stores premultiplied alpha. The 2D canvas expects straight RGBA.
   let count=0
   const rgba=image.data
   for(let i=3;i<rgba.length;i+=4){
     const a=rgba[i]
     if(!a)continue
     count++
     if(a===255)continue
     const k=255/a
     rgba[i-3]*=k;rgba[i-2]*=k;rgba[i-1]*=k
   }
   if(count<80)throw Error('画面内没有可见模型，请复位视角后重试。')
   ctx.putImageData(image,0,0)
   return canvas
 }
 return {frame,useInk,dispose(){disposed=true;wash?.dispose();target.dispose();canvas.width=canvas.height=1}}
}
