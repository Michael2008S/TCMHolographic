import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {studyPieces} from '../src/detailAtlas.js'
import {sourceGroups} from '../src/segments.js'
import {openChunks} from '../src/meshChunks.js'
import {splitGeometry} from '../tools/mesh-chunks.mjs'
import {meshKeys,extractModels,isolateRanges} from '../tools/edition-models.mjs'
import {prepareEdition} from '../tools/edition-release.mjs'
import {readerHtml} from '../tools/edition-html.mjs'
import {zaPart,zaLicense} from '../src/zaParts.js'

test('独立模型与网页版逐顶点逐面相符，无相邻模型数据或未授权部件',async()=>{
 const {manifest,chunks}=await splitGeometry()
 const store=await openChunks(manifest,async({file})=>gunzipSync(chunks.get(file)))
 const extract=extractModels(),keys=meshKeys()
 assert.equal(keys.length,315)
 for(const key of keys){
   const [,id,side='L']=key.split('/')
   const [study,focus]=id.split('.')
   const part=studyPieces(study,side)[focus]
   await store.load([part.id])
   const source=store.get(part.id)
   const {entry,row}=await extract(key)
   assert.equal(entry.sources.some(s=>s.url===zaLicense),zaPart(part),key)
   assert(row.roles.includes('spatial')&&row.roles.includes('rights'))
   const positions=Buffer.from(entry.model.positions,'base64')
   const indices=Buffer.from(entry.model.indices,'base64')
   let cursor=0,j=0
   for(const item of part.items){
     const expected=source.positions.subarray(3*item.vertex,3*(item.vertex+item.vertices))
     const values=new Int16Array(positions.buffer,positions.byteOffset+6*cursor,expected.length)
     assert.deepEqual(values,expected,key)
     for(let i=0;i<item.count;i++){
       const local=indices.readUInt32LE(j)-cursor
       if(local<0||local>=item.vertices||local+item.vertex!==source.indices[item.start+i])assert.fail(key+' 越界或三角面索引有变化')
       j+=4
     }
     cursor+=item.vertices
   }
   assert.equal(positions.length,cursor*6)
   assert.equal(indices.length,j)
 }
})
test('侧别、部件、清单和范围必须一致，模型缺失或引用邻接部件时拒绝生成',async()=>{
 const raw=readFileSync('data/za-wrist.bin')
 const g=sourceGroups.wristExtra
 const [item]=studyPieces('wrist','L')[54].items
 for(const change of [{vertex:item.vertex+1},{start:item.start+3},{vertices:item.vertices+1},{source:'x'},{index:-1}]){
   assert.throws(()=>isolateRanges(raw,g,[{...item,...change}]))
 }
 assert.throws(()=>isolateRanges(raw,g,[item,item]))
 raw.writeUInt32LE(item.vertex+item.vertices,g.facesOffset+4*item.start)
 assert.throws(()=>isolateRanges(raw,g,[item]),/范围外/)
 const extract=extractModels()
 for(const id of ['mesh/wrist.54','mesh/cage.1/R','mesh/wrist.54/X','mesh/wrist.77/L','mesh/wrist.__proto__/R'])await assert.rejects(extract(id))
})
test('按侧选集只嵌入选定部件，授权、来源、专业签核与三维程序按需装入',async()=>{
 const report=await reviewSnapshot()
 const pick=async key=>prepareEdition(report,[key],'test')
 const right=await pick('mesh/wrist.54/R'),left=await pick('mesh/wrist.54/L')
 assert.notEqual(right.plan.edition,left.plan.edition)
 const deps=right.plan.subjects.map(s=>s.key)
 assert(deps.includes('parts/study-wrist-R')&&deps.includes('parts/registration'))
 assert(!deps.includes('parts/study-wrist-L'))
 const preview=readerHtml(right.entries,right.assets,'test',right.plan.edition,true)
 assert(preview.includes(right.entries[0].model.positions))
 assert(!preview.includes(left.entries[0].model.positions))
 assert(preview.includes('CC BY-SA')&&preview.includes('Three.js'))
 const simple=await pick('qi')
 assert(!simple.assets.license.includes('Three.js'))
 assert(!simple.assets.script.includes('WebGLRenderer'))
 const lobes=await pick('lobes'),valves=await pick('valves')
 assert.equal(lobes.entries.length,5)
 assert.equal(valves.entries.length,4)
 assert(lobes.plan.subjects.some(s=>s.key==='parts/lobe-fit'))
 assert(valves.plan.subjects.some(s=>s.key==='motion/valves'))
 assert(valves.entries.every(e=>e.sources.some(s=>s.locator.includes('CC BY 4.0'))))
})
