import {ranges} from '../src/segments.js'
import {readFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {systems} from '../src/structures.js'
import base from '../data/anatomy.json' with {type:'json'}
import atlas from '../data/atlas.json' with {type:'json'}

// Pack only the two review layers. Keep the original signed 16-bit model units.
export function layerData(){
 const raw=readFileSync('data/anatomy.bin'),decoded=gunzipSync(readFileSync('data/atlas.bin'))
 const result={}
 for(const [id,title] of [['bones','骨骼'],['muscles','肌肉']]){
   const keys=systems.find(([name])=>name===title)[1].split(' ')
   const chunks=[]
   for(const key of keys){
     const g=base.groups[key]||atlas.groups[key],bytes=base.groups[key]?raw:decoded
     const positions=bytes.subarray(g.offset,g.offset+6*g.vertices)
     const indices=bytes.subarray(g.facesOffset,g.facesOffset+4*g.indices)
     if(positions.length!==6*g.vertices||indices.length!==4*g.indices)throw Error('解剖数据不完整 '+key)
     chunks.push(positions,indices)
   }
   result[id]={parts:keys.map(key=>{
     const {vertices,indices}=base.groups[key]||atlas.groups[key]
     return {key,vertices,indices,ranges:ranges(key)}
   }),data:gzipSync(Buffer.concat(chunks)).toString('base64')}
 }
 return result
}
