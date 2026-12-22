// Compare decoded pixels, independently of PNG compression/chunks.
import assert from 'node:assert/strict'
// Playwright init script. Preserve the atlas only in tests which compare
// its own pixels independently of the DOM and the background.
export function keepBuffer(){
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(kind,options){
   if(this.id==='atlas'&&kind==='webgl2')return get.call(this,kind,{...options,preserveDrawingBuffer:true})
   return get.call(this,kind,options)
 }
}

export async function comparePixels(page,a,b,area=null){
 return page.evaluate(async ([x,y,area])=>{
   async function rgba(data){
     const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
     const image=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
     const canvas=new OffscreenCanvas(image.width,image.height),c=canvas.getContext('2d')
     c.drawImage(image,0,0)
     image.close()
     const {x=0,y=0,width=canvas.width,height=canvas.height}=area||{}
     if(![x,y,width,height].every(Number.isInteger)||x<0||y<0||width<1||height<1||
        x+width>canvas.width||y+height>canvas.height)throw Error('取样区域超出视口')
     return c.getImageData(x,y,width,height)
   }
   const left=await rgba(x),right=await rgba(y)
   if(left.width!==right.width||left.height!==right.height)throw new Error('取样范围不一致')
   let changed=0,peak=0,top=left.height,bottom=0,min=left.width,max=0
   for(let i=0;i<left.data.length;i+=4){
     const delta=Math.max(...[0,1,2,3].map(k=>Math.abs(left.data[i+k]-right.data[i+k])))
     if(delta){
       const col=(i/4)%left.width,row=Math.floor(i/4/left.width)
       peak=Math.max(peak,delta);changed++
       top=Math.min(top,row);bottom=Math.max(bottom,row)
       min=Math.min(min,col);max=Math.max(max,col)
     }
   }
   return {changed,peak,top,bottom,min,max}
 },[a.toString('base64'),b.toString('base64'),area])
}

// Use the same compositor surface for both phases. Cropping directly in
// screenshot({clip}) can change rasterization at the edges of an unchanged frame.
export async function checkMotion(page,label,area,a,b,moving){
 const result=await comparePixels(page,a,b,area)
 const detail=label+' '+JSON.stringify(result)
 console.log(detail)
 if(moving)assert(result.changed>40&&result.peak>2,detail)
 else assert.equal(result.changed,0,detail)
 return result
}
