import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {splitGeometry,chunkName} from '../tools/mesh-chunks.mjs'
import {openChunks,decodeMeshes} from '../src/meshChunks.js'
import {sourceGroups} from '../src/segments.js'
import frozen from './fixtures/guide-v1/receipt.json' with {type:'json'}
import anatomy from '../data/anatomy.json' with {type:'json'}

test('each downloaded coordinate, index and bound agrees with the offline geometry',async()=>{
 const {manifest,chunks}=await splitGeometry()
 assert.deepEqual([...chunks.keys()].sort(),[...frozen.meshes].sort(),'all 14 frozen mesh filenames must reproduce on every build host')
 const requests=[]
 let fail=true
 const store=await openChunks(manifest,async ({file})=>{
  requests.push(file)
  assert.match(file,chunkName)
  if(fail&&file.startsWith('mesh-foot-')){fail=false;throw Error('timeout')}
  return gunzipSync(chunks.get(file))
 })
 assert.equal(requests.length,2)
 assert.deepEqual(requests.map(f=>f.split('-')[1]).sort(),['body','chest'])
 assert(requests.reduce((total,file)=>total+chunks.get(file).length,0)<1900000,'首屏几何不需要胸廓及内部漫游参照')
 assert.deepEqual(store.glb,readFileSync('data/lung-meridian.glb'))
 assert(!store.get('hands'))
 assert(!store.get('wristExtra'))
 assert(!store.get('lungLobes'))
 for(const id of ['heart','lungs','airway','diaphragm'])assert(store.get(id),id)
 for(const id of ['spine','digestive','vessels','ribs','arteries','kidneys'])assert.equal(store.get(id),undefined,id)
 await Promise.all([store.load(['hands','palm']),store.load(['forearm'])])
 assert.equal(requests.length,3,'同组只取一次')
 await assert.rejects(store.load(['feet']),/timeout/)
 assert(!store.get('sole'))
 await store.load(Object.keys(sourceGroups))
 assert(!requests.includes(manifest.field.file),'全身参照独立按需加载')
 assert.deepEqual(chunks.get(manifest.field.file),readFileSync('data/za-field.bin'))
 assert.equal(requests.length,chunks.size-1+1,'不含全身参照，足部重试一次')
 const original=readFileSync('data/anatomy.bin'),body=gunzipSync(readFileSync('data/atlas.bin'))
 for(const [key,group] of Object.entries(sourceGroups)){
  const buf=key==='lungLobes'?readFileSync('data/za-lobes.bin'):key==='handMuscles'?readFileSync('data/hand-muscles.bin'):key==='wristExtra'?readFileSync('data/za-wrist.bin'):anatomy.groups[key]?original:body
  const {indices,positions}=store.get(key)
  const src=new Int16Array(buf.buffer,buf.byteOffset+group.offset,group.vertices*3)
  assert.deepEqual(positions,src,key)
  assert.deepEqual(indices,new Uint32Array(buf.buffer,buf.byteOffset+group.facesOffset,group.indices),key)
  for(let k=0;k<3;k++){
   let low=Infinity,high=-Infinity
   for(let i=k;i<src.length;i+=3){low=Math.min(src[i],low);high=Math.max(src[i],high)}
   assert.equal(store.boxes[key][k],Math.fround(low/32000))
   assert.equal(store.boxes[key][k+3],Math.fround(high/32000))
  }
 }
 assert.throws(()=>decodeMeshes(new Uint8Array([128]),[['bad',1,0]]))
 assert.throws(()=>decodeMeshes(new Uint8Array([1]),[]))
})

test('parallel mesh progress uses byte totals, not file counts or elapsed time',async()=>{
 const {meshProgress}=await import('../src/meshChunks.js')
 assert.deepEqual(meshProgress([{loaded:20,bytes:20},{loaded:5,bytes:80}]),{loaded:25,total:100,percent:25})
 assert.equal(meshProgress([{loaded:1,bytes:3}]).percent,33)
 assert.equal(meshProgress([{loaded:4,bytes:4}]).percent,100)
 assert.equal(meshProgress([{loaded:4,bytes:4},{loaded:1}]).percent,null)
})

test('a same-size corrupted stream fails verification before decompression or storage',async t=>{
 const {getChunk}=await import('../src/meshChunks.js')
 for(const [key,value] of Object.entries({location:{href:'https://example.org/'},fetch:async()=>new Response(new Uint8Array([1,2,3]))})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
  Object.defineProperty(globalThis,key,{configurable:true,value})
 }
 await assert.rejects(getChunk({file:'mesh.bin',bytes:3,sha256:'00'.repeat(32)}),/校验失败/)
})

test('mesh timeout tracks idle time, not elapsed transfer time',async t=>{
 const {getChunk}=await import('../src/meshChunks.js')
 const {gzipSync}=await import('node:zlib')
 const {createHash}=await import('node:crypto')
 const raw=gzipSync('mesh')
 const spec={file:'mesh.bin',bytes:raw.length,sha256:createHash('sha256').update(raw).digest('hex')}
 t.mock.timers.enable({apis:['setTimeout']})
 let stalled=false
 const request=async(url,{signal})=>{
  let i=0
  return {ok:true,body:{getReader:()=>({
   async read(){
    t.mock.timers.tick(stalled?46000:23000)
    signal.throwIfAborted()
    if(i===2)return {done:true}
    return {value:i++?raw.subarray(5):raw.subarray(0,5)}
   }
  })}}
 }
 for(const [key,value] of Object.entries({location:{href:'https://example.org/'},fetch:request})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
  Object.defineProperty(globalThis,key,{value,configurable:true})
 }
 assert.equal(new TextDecoder().decode(await getChunk(spec)),'mesh')
 stalled=true
 await assert.rejects(getChunk(spec),{name:'AbortError'})
})
