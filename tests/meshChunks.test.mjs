import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {splitGeometry,chunkName} from '../tools/mesh-chunks.mjs'
import {openChunks,decodeMeshes} from '../src/meshChunks.js'
import {sourceGroups} from '../src/segments.js'
import anatomy from '../data/anatomy.json' with {type:'json'}

test('each downloaded coordinate, index and bound agrees with the offline geometry',async()=>{
 const {manifest,chunks}=await splitGeometry()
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
