import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {fieldModel,fieldGroups,fieldLayers,fieldAreas,fieldName,oppositeField,fieldSearch} from '../src/fieldModel.js'
import {fieldChoice} from '../src/fieldSearch.js'
import info from '../data/za-field.json' with {type:'json'}
const blob=readFileSync('data/za-field.bin'),raw=gunzipSync(blob)
const {items,geometry}=fieldModel(raw)
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')

test('全身参照逐部件核对来源、独立索引范围、坐标和简化上限',()=>{
 assert.equal(digest(blob),info.sha256)
 assert.equal(digest(readFileSync('tools/za-field.tsv')),info.table)
 assert.equal(info.parts,1304)
 assert.equal(items.length,info.parts)
 assert.equal(info.license,'CC BY-SA 4.0')
 assert.equal(info.skipped.length,4)
 assert(items.every(p=>!info.skipped.some(s=>s.id===p.id)))
 assert.equal(geometry.attributes.position.count,info.vertices)
 assert.equal(geometry.index.count,3*info.faces)
 assert.equal(geometry.attributes.normal.array.every(Number.isFinite),true)
 assert(geometry.boundingBox.max.y>.82&&geometry.boundingBox.min.y<-.85)
 assert(blob.length<2600000)
 let offset=0
 for(const p of items){
   const faces=geometry.index.array.subarray(p.start,p.start+p.indices)
   assert(p.indices<=3*p.sourceFaces&&p.error<=.113)
   assert(faces.every(i=>i>=offset&&i<offset+p.vertices),p.name)
   assert(!p.box.isEmpty()&&p.box.max.distanceTo(p.box.min)>0)
   offset+=p.vertices
 }
 assert.deepEqual(Object.fromEntries(Object.keys(fieldLayers).map(k=>[k,items.filter(p=>p.type===k).length])),
   {muscle:462,nerve:227,artery:250,vein:148,bone:217})
 assert.equal(Object.keys(fieldAreas).length,12)
 for(const key of Object.keys(fieldAreas))assert(items.some(p=>p.region===key&&p.type==='muscle'))
 assert.throws(()=>fieldModel(raw.subarray(0,raw.length-3)))
 assert.throws(()=>fieldModel(new Uint8Array(10)))
})
test('左右按来源命名互换，跨中线与无对侧的部件不镜像补全',()=>{
 let paired=0
 for(const p of items){
   const next=oppositeField(items,p)
   const cx=p.box.min.x+p.box.max.x
   assert(!p.side||cx*(p.side==='L'?1:-1)>0,p.name)
   if(!next)continue
   assert.equal(oppositeField(items,next),p)
   assert.notEqual(p.side,next.side)
   assert.equal(p.type,next.type)
   paired++
 }
 assert.equal(paired,1228)
 const lu=items.find(p=>p.id==='472420027')
 for(const q of ['左坐骨神经','左坐骨神經','left sciatic','ZA-472420027'])assert.equal(fieldSearch(items,q)[0],lu,q)
 assert.equal(fieldName(oppositeField(items,lu),'en'),'Right Sciatic nerve')
 assert(!fieldSearch(items,'左坐骨神经','bone').length)
 assert(!fieldSearch(items,'Vagus nerve').length)
})
test('七种材质最多分七组，隐藏背景时保留两项参照和原始表面',()=>{
 const visible=new Set(Object.keys(fieldLayers))
 const a=items[0],b=oppositeField(items,a)
 const layers=fieldGroups(items,a,b,visible,false)
 assert.equal(layers.size,7)
 assert.equal(new Set([...layers.values()].flat()).size,items.length)
 assert.deepEqual([...fieldGroups(items,a,b,visible,true).values()].flat(),[a,b].sort((a,b)=>a.start-b.start))
 assert.equal(fieldGroups(items,a,a,new Set(),true).size,1)
})

test('所有部件按显示全名或编号优先，左右侧前缀不影响内部方位词',()=>{
 let sided=0
 for(const p of items){
   const q=fieldName(p)
   const cases=[q,fieldName(p,'zh-Hant'),fieldName(p,'en'),p.name,p.id,'ZA-'+p.id]
   if(/^[左右]/.test(q)){
     sided++
     cases.push(q[0]+'侧'+q.slice(1),q[0]+'边的 '+q.slice(1),q[0]+'側的'+fieldName(p,'zh-Hant').slice(1))
   }
   for(const query of cases){
     const rows=fieldSearch(items,query)
     assert.equal(fieldChoice(rows,query)?.id,p.id,query)
   }
 }
 assert.equal(sided,1230)
 assert.equal(fieldChoice(fieldSearch(items,'坐骨神经'),'坐骨神经'),undefined)
 assert.equal(fieldChoice(fieldSearch(items,'ZA - 472420027'),'ZA - 472420027')?.id,'472420027')
 assert.equal(fieldSearch(items,'左侧右坐骨神经').length,0)
 assert.equal(fieldSearch(items,'ZA-47242002').length,0)
 assert.equal(fieldChoice(fieldSearch(items,'left side Sciatic nerve'),'left side Sciatic nerve').id,'472420027')
})
