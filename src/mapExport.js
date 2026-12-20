import {combinePaths,esc,titleOf,mapLimit,mapDrawing,routeName} from './combinedMap.js'

export function mapVector(paths){
 const model=combinePaths(paths)
 if(!model.paths.length)throw Error('先勾选要导出的路径。')
 const graph=mapDrawing(model)
 const width=Math.max(1090,graph.width+64)
 const body=[]
 let y=47
 function line(text,size=18,color='#d8e9e9',link=''){
   const chars=Array.from(text),cols=Math.floor((width-96)/size)
   for(let start=0;start<chars.length;start+=cols){
     const part=esc(chars.slice(start,start+cols).join(''))
     const row='<text x="40" y="'+y+'" font-size="'+size+'" fill="'+color+'">'+part+'</text>'
     body.push(link?'<a href="'+esc(link)+'" target="_blank" rel="noreferrer">'+row+'</a>':row)
     y+=Math.ceil(size*1.55)
   }
 }
 line('观络　/　我的关系地图',29,'#92edd9')
 line('待审科普预览　·　'+model.paths.length+' 条路径　·　'+model.count+' 个概念',18,'#f5ca85')
 line(mapLimit,16)
 if(model.split)line('方药与病证路径单独分组，不能互相推导。',16)
 body.push('<g transform="translate('+((width-graph.width)/2)+' '+(y-8)+')">'+graph.content+'</g>')
 y+=graph.height+23
 line('所选路径',22,'#92edd9')
 for(const p of model.paths)line('路径 '+(p.index+1)+'　'+routeName(p)+'　·　'+p.via.join(' / '),17)
 y+=15
 line('关系与出处',22,'#92edd9')
 for(const {edge,number,ref,paths} of model.links){
   line(number+'　'+titleOf(edge.from)+' → '+titleOf(edge.to)+'　·　'+edge.relation+'　·　'+edge.id+'　·　路径 '+paths.map(i=>i+1).join('、'),19,'#f5ca85')
   line((edge.domain==='medicine'?'现代医学资料':'中医教学资料')+(edge.context?'　·　'+edge.context:''),16)
   line('出处　'+ref.locator,16,'#a0dccf',ref.url)
   y+=15
 }
 const height=y+18
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" font-family="system-ui, sans-serif"><title>观络 · 已选关系路径</title><rect width="100%" height="100%" fill="#0d1a23"/>'+body.join('')+'</svg>'
 return {svg,width,height}
}
async function raster(input,width,height){
 // Keep mobile canvas sizes bounded. Never truncate a large map silently.
 const scale=Math.min(1.6,4096/width,8192/height,Math.sqrt(12000000/(width*height)))
 if(scale<.72)throw Error('这张地图较大，请导出 SVG 或减少所选路径。')
 const url=URL.createObjectURL(input)
 try{
   const image=new Image()
   image.src=url
   await image.decode()
   const canvas=document.createElement('canvas')
   canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
   if(!blob?.size)throw Error()
   return blob
 }catch{throw Error('当前设备不能生成 PNG，请导出 SVG。')}
 finally{URL.revokeObjectURL(url)}
}
export async function downloadCombined(paths,format,current){
 const {svg,width,height}=mapVector(paths)
 const vector=new Blob([svg],{type:'image/svg+xml;charset=utf-8'})
 const image=format==='png'?await raster(vector,width,height):vector
 if(!current())return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(image)
 a.download='观络-关系地图.'+format
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
