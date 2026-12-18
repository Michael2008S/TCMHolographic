import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {passages,passageCurve,passageItems,passageWall} from '../src/passages.js'
import {componentGeometry} from '../src/disassembly.js'
import atlas from '../data/atlas.json' with {type:'json'}
import {sourceGroups} from '../src/segments.js'
const packed=gunzipSync(readFileSync('data/atlas.bin'))
for(const d of Object.values(passages))test(d.title+' 内部镜头横切有对应网格，方向连续',()=>{
 const raw=atlas.groups[d.group]?packed:readFileSync('data/anatomy.bin')
 const {offset,facesOffset,vertices,indices}=sourceGroups[d.group]
 const g=new T.BufferGeometry()
 const xyz=new Int16Array(raw.buffer,raw.byteOffset+offset,vertices*3)
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(xyz,n=>n/32000),3))
 g.setIndex(new T.BufferAttribute(new Uint32Array(raw.buffer,raw.byteOffset+facesOffset,indices),1))
 g.computeVertexNormals()
 const parts=passageItems(d)
 assert(parts.every(p=>p.fma.startsWith('FMA')))
 const curve=passageCurve(d),surface=componentGeometry(g,parts)
 const {geometry,frames,coverage}=passageWall(curve,surface,d.group==='arteries')
 console.log(d.title,(coverage*100).toFixed(1)+'%')
 assert(coverage>.90)
 assert(geometry.attributes.position.array.every(Number.isFinite))
 assert(frames.normals.slice(1).every((v,i)=>v.dot(frames.normals[i])>.93))
 for(let i=0;i<100;i++)assert(surface.boundingBox.containsPoint(curve.getPointAt(i/100)))
})
