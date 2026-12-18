// Compare decoded pixels, independently of PNG compression/chunks.
export async function comparePixels(page,a,b){
 return page.evaluate(async ([x,y])=>{
   async function rgba(data){
     const image=await createImageBitmap(await (await fetch('data:image/png;base64,'+data)).blob())
     const canvas=new OffscreenCanvas(image.width,image.height),c=canvas.getContext('2d')
     c.drawImage(image,0,0)
     return c.getImageData(0,0,image.width,image.height)
   }
   const left=await rgba(x),right=await rgba(y)
   if(left.width!==right.width||left.height!==right.height)throw new Error('取样范围不一致')
   let changed=0,peak=0,top=left.height,bottom=0,min=left.width,max=0
   for(let i=0;i<left.data.length;i+=4){
     const delta=Math.max(...[0,1,2].map(k=>Math.abs(left.data[i+k]-right.data[i+k])))
     if(delta){
       const col=(i/4)%left.width,row=Math.floor(i/4/left.width)
       peak=Math.max(peak,delta);changed++
       top=Math.min(top,row);bottom=Math.max(bottom,row)
       min=Math.min(min,col);max=Math.max(max,col)
     }
   }
   return {changed,peak,top,bottom,min,max}
 },[a.toString('base64'),b.toString('base64')])
}
