// Standalone HTML and Electron keep all geometry embedded. The web bundle
// replaces this module with a regional, integrity-checked geometry provider.
import glb from '../data/lung-meridian.glb'
import bytes from '../data/atlas.bin'
import raw from '../data/anatomy.bin'
import handMuscles from '../data/hand-muscles.bin'
import lungLobes from '../data/za-lobes.bin'
import wristExtra from '../data/za-wrist.bin'
import {sourceGroups} from './segments.js'
import atlas from '../data/atlas.json' with {type:'json'}

export async function openGeometry(){
 const decoded=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const extra={wristExtra,handMuscles,lungLobes}
 function get(key){
  const g=sourceGroups[key]
  const {buffer,byteOffset:start}=atlas.groups[key]?new Uint8Array(decoded):extra[key]||raw
  return {positions:new Int16Array(buffer,start+g.offset,g.vertices*3),indices:new Uint32Array(buffer,start+g.facesOffset,g.indices)}
 }
 return {glb,get}
}
