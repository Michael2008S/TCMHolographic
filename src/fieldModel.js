import * as T from 'three'
import {decodeMeshes} from './meshChunks.js'
import {traditionalText} from './chineseScript.js'

import {fieldLayers,fieldAreas} from './fieldCatalog.js'
export {fieldLayers,fieldAreas}
export function fieldName(p,lang){
 const name=p.name.replace(/\.[lr]$/,'')
 if(lang==='en')return (name===p.name?'':p.side==='L'?'Left ':'Right ')+name
 const cn=(name===p.name?'':p.side==='L'?'左':'右')+p.zh
 return lang==='zh-Hant'?traditionalText(cn):cn
}
export function fieldSearch(items,q,layer='',area=''){
 const words=q.trim().normalize('NFKC').toLowerCase().split(/\s+/)
 return items.filter(p=>(!layer||p.type===layer)&&(!area||p.region===area)&&words.every(w=>p.search.includes(w)))
}
export function oppositeField(items,p){
 if(!p?.side)return
 const name=p.name.replace(/\.[lr]$/,p.side==='L'?'.r':'.l').replace(/^(Left|Right) /,p.side==='L'?'Right ':'Left ')
 return items.find(v=>v.type===p.type&&v.side&&v.side!==p.side&&v.name===name)
}

// Decode trusted bundled assets only. Individual parts retain their own
// indexing and names but share a vertex buffer, normals and world frame.
export function fieldModel(bytes){
 const fail=()=>{throw Error('全身模型数据不完整')}
 if(bytes.length<8)fail()
 const n=new DataView(bytes.buffer,bytes.byteOffset,4).getUint32(0,true)
 if(n<2||n>=bytes.length-4||n>600000)fail()
 const items=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(4,n+4)))
 const ids=new Set()
 let count=0,length=0
 for(const p of items){
   if(!Object.hasOwn(fieldLayers,p.type)||!Object.hasOwn(fieldAreas,p.region)||!/^\d{1,12}$/.test(p.id)||ids.has(p.id)||
      !['','R','L'].includes(p.side)||!p.name||!p.zh||!Number.isInteger(p.vertices)||p.vertices<3||
      !Number.isInteger(p.indices)||p.indices<3||p.indices%3)fail()
   ids.add(p.id)
   count+=p.vertices;length+=p.indices
 }
 if(!count||count>1e6||length>6e6)fail()
 const data=decodeMeshes(bytes.subarray(n+4),items.map(p=>[p.id,p.vertices,p.indices]))
 const geometry=new T.BufferGeometry(),points=new Float32Array(count*3),index=new Uint32Array(length)
 let vertex=0,offset=0
 const point=new T.Vector3()
 for(const p of items){
   const chunk=data[p.id]
   p.start=offset
   p.box=new T.Box3()
   p.search=[p.id,'ZA-'+p.id,p.name,...['zh-CN','zh-Hant','en'].map(lang=>fieldName(p,lang))].join(' ').toLowerCase()
   for(let i=0;i<chunk.positions.length;i+=3){
     point.fromArray(chunk.positions,i).multiplyScalar(1/32000)
     p.box.expandByPoint(point)
     point.toArray(points,3*vertex+i)
   }
   for(const i of chunk.indices){
     if(i>=p.vertices)fail()
     index[offset++]=vertex+i
   }
   vertex+=p.vertices
 }
 geometry.setAttribute('position',new T.BufferAttribute(points,3))
 geometry.setIndex(new T.BufferAttribute(index,1))
 geometry.computeVertexNormals()
 geometry.computeBoundingBox()
 return {items,geometry}
}

// Pack visible parts by material, limiting the whole model to seven draw
// calls. Face offsets in this compact index map directly back to source IDs.
export function fieldGroups(items,chosen,pin,layers,solo){
 const buckets=new Map()
 for(const part of items){
   const key=part===chosen?'focus':part===pin?'pin':part.type
   if(key===part.type&&(solo||!layers.has(key)))continue
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(part)
 }
 return buckets
}
