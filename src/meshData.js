// Standalone HTML and Electron keep all geometry embedded. The web bundle
// replaces this module with a regional, integrity-checked geometry provider.
import glb from '../data/lung-meridian.glb'
import bytes from '../data/atlas.bin'
import raw from '../data/anatomy.bin'
import atlas from '../data/atlas.json' with {type:'json'}
import anatomy from '../data/anatomy.json' with {type:'json'}

export async function openGeometry(){
 const decoded=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 function get(key){
  const g=anatomy.groups[key]||atlas.groups[key]
  const buffer=anatomy.groups[key]?raw.buffer:decoded
  const start=anatomy.groups[key]?raw.byteOffset:0
  return {positions:new Int16Array(buffer,start+g.offset,g.vertices*3),indices:new Uint32Array(buffer,start+g.facesOffset,g.indices)}
 }
 return {glb,get}
}
