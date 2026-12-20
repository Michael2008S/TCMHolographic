import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {studies,makeStudy,studyPieces} from '../src/detailAtlas.js'
import {componentGeometry} from '../src/disassembly.js'
import {refineCarpal} from '../src/surface.js'
import {cleanVisit,describe} from '../src/visits.js'
import {sourceGroups,ranges} from '../src/segments.js'
import {reviewCatalog} from '../tools/review-catalog.mjs'

const packed=gunzipSync(readFileSync('data/atlas.bin'))
const base=readFileSync('data/anatomy.bin')
function geometry(key,data){
 const g=sourceGroups[key]
 const src=new Int16Array(data.buffer,data.byteOffset+g.offset,g.vertices*3)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(src,n=>n/32000),3))
 geo.setIndex(new T.BufferAttribute(new Uint32Array(data.buffer,data.byteOffset+g.facesOffset,g.indices),1))
 geo.computeVertexNormals()
 return geo
}
test('六个特写图层保留归档原始面数，双腕左右成对无串侧',()=>{
 const counts={heart:102802,diaphragm:68522,arms:10590,palm:7468,forearm:100788,armFlow:35808}
 for(const [key,n] of Object.entries(counts))assert.equal(sourceGroups[key].indices/3,n)
 const hands=['L','R'].map(side=>studyPieces('wrist',side))
 assert.deepEqual(hands[0].map(p=>p.label),hands[1].map(p=>p.label))
 for(const [index,parts] of hands.entries()){
   const groups=Object.fromEntries(studies.wrist.ids.map(id=>[id,geometry(id,packed)]))
   groups.handMuscles=geometry('handMuscles',readFileSync('data/hand-muscles.bin'))
   groups.wristExtra=geometry('wristExtra',readFileSync('data/za-wrist.bin'))
   assert.equal(parts.filter(p=>p.group==='腕骨').length,8)
   assert.deepEqual(parts.slice(40,54).map(p=>p.finger),['拇指','拇指','食指','食指','食指','中指','中指','中指','无名指','无名指','无名指','小指','小指','小指'])
   assert.equal(new Set(parts.filter(p=>p.id==='hands').flatMap(p=>p.items.map(i=>i.source))).size,27)
   for(const {id,items} of parts){
     assert(items.every(i=>(index?/right/i:/left/i).test(i.name)))
     const b=componentGeometry(groups[id],items).boundingBox
     assert(index?b.max.x<0:b.min.x>0)
   }
 }
})
test('腕骨与指骨平滑保留所有原始顶点，细分后索引、位移和包围盒有效',()=>{
 const source=geometry('hands',packed)
 for(const side of ['L','R'])for(const p of studyPieces('wrist',side).filter(p=>p.group==='腕骨'||p.finger)){
   assert.equal(p.items.length,1)
   const item=p.items[0]
   const mesh=componentGeometry(source,p.items),g=refineCarpal(mesh,item)
   assert.equal(g.index.count,16*item.count)
   assert(g.index.array.every(i=>i<g.attributes.position.count))
   assert.deepEqual(g.attributes.position.array.slice(0,item.vertices*3),source.attributes.position.array.slice(item.vertex*3,(item.vertex+item.vertices)*3))
   assert(mesh.boundingBox.clone().expandByScalar(.000301).containsBox(g.boundingBox))
   assert(g.attributes.normal.array.every(Number.isFinite))
 }
})
test('胸廓和心肺按独立源范围选取，所有肺部分支有唯一归属',()=>{
 for(const [key,n] of Object.entries({wrist:72,cage:45,cardiac:15,pulmonary:27})){
   const {pieces,focus}=makeStudy(key,'L')
   assert.equal(pieces.length,n)
   assert.equal(pieces[focus].label,studies[key].start)
   assert.equal(new Set(pieces.map(p=>p.label)).size,n)
   for(const id of studies[key].ids){
     const items=pieces.filter(p=>p.id===id).flatMap(p=>p.items)
     assert.equal(new Set(items.map(i=>i.source)).size,items.length)
     if(key!=='wrist'&&id!=='spine')assert.deepEqual(items.sort((a,b)=>a.index-b.index),ranges(id))
   }
 }
 const lung=studyPieces('pulmonary').filter(p=>p.parent)
 assert.equal(lung.length,15)
 assert.equal(lung.flatMap(p=>p.items).length,278)
 const g=geometry('vessels',base)
 for(const p of lung.filter(p=>p.id==='vessels')){
   const box=componentGeometry(g,p.items).boundingBox
   assert(box.min.y>.30)
   assert(p.label.startsWith('左')?box.getCenter(new T.Vector3()).x>0:box.getCenter(new T.Vector3()).x<0)
 }
 const {rows}=reviewCatalog({},'audit')
 const extra=rows.filter(r=>r.key.startsWith('parts/study-'))
 assert.equal(extra.length,7)
 assert(extra.every(r=>!r.ready&&r.details.length>0&&r.sources.length))
})
test('收藏只保存精细观察索引并校验图层、部件和侧别',()=>{
 const plate={study:'wrist',focus:1,solo:1,spread:0}
 const anatomy={selected:studies.wrist.ids,closeup:'',closeSide:'R',plate,mix:false,slice:null}
 const scene={kind:'anatomy',anatomy,camera:{eye:[0,0,3],target:[0,0,0],zoom:50},
   pose:{time:1,rate:1,breathing:true,beating:false},
   layers:{labels:true,bones:true,stomach:false,particles:false,organs:true,skin:1,opacity:.24}}
 const clean=cleanVisit({...scene,anatomy:{...anatomy,plate:{...plate,pieces:['arbitrary'],previous:{}}}})
 assert.deepEqual(clean.anatomy,anatomy)
 assert.deepEqual(describe(clean,{}),['精细观察','右月骨','单独观察'])
 for(const patch of [{study:'__proto__'},{study:'pulmonary'},{focus:72},{solo:3},{focus:1.5}]){
   assert.throws(()=>cleanVisit({...scene,anatomy:{...anatomy,plate:{...plate,...patch}}}))
 }
})

test('足踝按双侧源名称和网格坐标复核，趾骨无复制，覆盖全部足骨与足内肌',()=>{
 const sources=Object.fromEntries(studies.ankle.ids.map(id=>[id,geometry(id,packed)]))
 const seen=new Set()
 const parts=['L','R'].map(side=>studyPieces('ankle',side))
 assert.deepEqual(parts[0].map(p=>p.label),parts[1].map(p=>p.label))
 for(const [right,items] of parts.entries()){
   assert.deepEqual(studies.ankle.ids.map(id=>items.filter(p=>p.id===id).length),[26,14,2])
   assert.deepEqual([0,1,2,3,4].map(i=>items.filter(p=>p.position&&p.toe===i).length),[2,3,3,3,3])
   for(const p of items){
     assert.equal(p.items.length,1)
     const [ref]=p.items
     assert.match(ref.name,right?/right/i:/left/i)
     assert(!seen.has(ref.source))
     seen.add(ref.source)
     const box=componentGeometry(sources[p.id],p.items).boundingBox
     assert(right?box.max.x<0:box.min.x>0)
   }
 }
 for(const id of ['feet','sole'])for(const p of ranges(id))assert(seen.has(p.source))
})
