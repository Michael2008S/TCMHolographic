import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {ranges,sourceGroups,breakdown,segments} from '../src/segments.js'
import atlas from '../data/atlas.json' with {type:'json'}
test('部件所属顶点、三角索引和分组均能追溯到唯一一段原模型',()=>{
 const raw=readFileSync('data/anatomy.bin'),packed=gunzipSync(readFileSync('data/atlas.bin'))
 let count=0
 for(const [id,g] of Object.entries(sourceGroups)){
   const data=id==='lungLobes'?readFileSync('data/za-lobes.bin'):id==='handMuscles'?readFileSync('data/hand-muscles.bin'):id==='wristExtra'?readFileSync('data/za-wrist.bin'):atlas.groups[id]?packed:raw,items=ranges(id)
   assert.equal(g.indices,items.reduce((sum,s)=>sum+s.count,0))
   assert.equal(g.vertices,items.reduce((sum,s)=>sum+s.vertices,0))
   for(const {vertex,vertices,start,count} of items){
     const idx=new Uint32Array(data.buffer,data.byteOffset+g.facesOffset+4*start,count)
     assert(idx.every(i=>i>=vertex&&i<vertex+vertices),id)
   }
   const pieces=breakdown([id],{[id]:{label:id}})
   assert.deepEqual(pieces.flatMap(p=>p.items).sort((a,b)=>a.index-b.index),items)
   if(pieces.length>1)count++
 }
 assert.equal(count,22)
 assert.equal(segments('lungs')[0].items[0].source,'sketch--1')
 assert.equal(segments('heart')[3].items[0].fma,'FMA9466')
})

import {regionalLayers,oppositePiece} from '../src/segments.js'
test('核对十二组左右拆解的来源与真实顶点，配对互逆，不对无侧别的视交叉强加侧别',()=>{
 const buf=gunzipSync(readFileSync('data/atlas.bin'))
 let count=0,total=0
 for(const id of regionalLayers){
   const group=sourceGroups[id],pieces=segments(id)
   const v=new Int16Array(buf.buffer,buf.byteOffset+group.offset,group.vertices*3)
   for(const [i,p] of pieces.entries()){
     count++
     total+=p.items.length
     const other=oppositePiece(pieces,i)
     if(p.side==='M'){assert.equal(p.label,'视交叉');assert.equal(other,-1);continue}
     assert.equal(oppositePiece(pieces,other),i)
     assert.equal(pieces[other].label.slice(1),p.label.slice(1))
     let x=0
     for(const q of p.items)for(let j=0;j<q.vertices;j++)x+=v[(q.vertex+j)*3]
     assert(x*(p.side==='R'?-1:1)>0,p.label)
   }
 }
 assert.equal(count,193)
 assert.equal(total,200)
})
