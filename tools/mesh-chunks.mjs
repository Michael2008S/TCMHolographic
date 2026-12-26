import {readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {gzipAsset} from './web-compression.mjs'
import {catalog} from '../src/structures.js'
import {sourceGroups} from '../src/segments.js'
import base from '../data/anatomy.json' with {type:'json'}

export const chunkName=/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/
const regions={
 // Only meshes visible on the landing view. A rib cage is much larger
 // than the two aortic references, so let those load independently.
 chest:'heart lungs diaphragm airway',
 cage:'ribs',
 core:'arteries kidneys',
 reference:'spine vessels digestive',
 abdomen:'liver pancreas small colon gall bladder spleen',
 hand:'hands palm forearm arms armFlow handMuscles',
 wrist:'wristExtra',
 lobes:'lungLobes',
 foot:'feet sole calf legs legFlow',
 face:'skull jaw eyes iris ocular orbital',
 head:'brain nerves',
 torso:'torso pelvis upper lower veins'
}
function pack(buffer,cursor,values,step){
 for(let i=0;i<values.length;i++){
  const d=values[i]-(i<step?0:values[i-step])
  let n=((d<<1)^(d>>31))>>>0
  while(n>=128){buffer[cursor++]=(n&127)|128;n>>>=7}
  buffer[cursor++]=n
 }
 return cursor
}

export async function splitGeometry(){
 const raw=await readFile('data/anatomy.bin'),expanded=gunzipSync(await readFile('data/atlas.bin'))
 const supplements={lungLobes:await readFile('data/za-lobes.bin'),handMuscles:await readFile('data/hand-muscles.bin'),wristExtra:await readFile('data/za-wrist.bin')}
 const chunks=new Map(),boxes={}
 function chunk(key,bytes,packed=false){
  const blob=packed?bytes:gzipAsset(bytes)
  const sha256=createHash('sha256').update(blob).digest('hex')
  const file='mesh-'+key+'-'+sha256.slice(0,16)+'.bin'
  chunks.set(file,blob)
  return {file,sha256,bytes:blob.byteLength}
 }
 const model=chunk('body',await readFile('data/lung-meridian.glb'))
 const groups=Object.entries(regions).map(([region,keys])=>{
  const ids=keys.split(' ')
  const capacity=ids.reduce((n,id)=>n+sourceGroups[id].vertices*9+sourceGroups[id].indices*5,0)
  const output=Buffer.alloc(capacity)
  let cursor=0
  const records=ids.map(id=>{
   if(boxes[id])throw Error('重复区域 '+id)
   const g=sourceGroups[id],data=base.groups[id]?raw:supplements[id]||expanded
   const points=new Int16Array(data.buffer,data.byteOffset+g.offset,g.vertices*3)
   const index=new Uint32Array(data.buffer,data.byteOffset+g.facesOffset,g.indices)
   const box=[32767,32767,32767,-32768,-32768,-32768]
   for(let i=0;i<points.length;i++){
    const k=i%3
    box[k]=Math.min(box[k],points[i])
    box[k+3]=Math.max(box[k+3],points[i])
   }
   boxes[id]=box.map(n=>Math.fround(n/32000))
   cursor=pack(output,cursor,points,3)
   cursor=pack(output,cursor,index,1)
   return [id,g.vertices,g.indices]
  })
  return {...chunk(region,output.subarray(0,cursor)),records}
 })
 for(const [id] of catalog)if(!boxes[id])throw Error('缺少区域 '+id)
 const field=chunk('field',await readFile('data/za-field.bin'),true)
 return {manifest:{model,regions:groups,boxes,field},chunks}
}
export async function writeChunks(dir,chunks){
 await mkdir(dir,{recursive:true})
 for(const [file,blob] of chunks)await writeFile(dir+file,blob)
 // Remove only stale generated mesh files. Never clear a user's static folder.
 for(const file of await readdir(dir))if(chunkName.test(file)&&!chunks.has(file))await unlink(dir+file)
}
export function webGeometry(manifest){
 return {name:'regional-geometry',setup(plugin){
  const source={resolveDir:process.cwd()+'/src',loader:'js'}
  plugin.onLoad({filter:/[\\/]fieldBytes\.js$/},()=>({...source,
    contents:"import {getChunk} from './meshChunks.js';export const fieldBytes=()=>getChunk("+JSON.stringify(manifest.field)+")"}))
  plugin.onLoad({filter:/[\\/]bodyModel\.js$/},()=>({...source,
    contents:"import {getChunk} from './meshChunks.js'; let body; export const bodyBytes=()=>body??=getChunk("+JSON.stringify(manifest.model)+")"}))
  plugin.onLoad({filter:/[\\/]meshData\.js$/},()=>({...source,
    contents:"import {openChunks} from './meshChunks.js';import {bodyBytes} from './bodyModel.js'; export const openGeometry=()=>openChunks("+JSON.stringify(manifest)+",undefined,bodyBytes())"}))
 }}
}
