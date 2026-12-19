import {gzipSync,gunzipSync} from 'node:zlib'
import {sha} from './atlas-anchors.mjs'

export function captureGroup(vertices,faces,items){
 const topology=sha(Buffer.concat([faces,Buffer.from(JSON.stringify(items))]))
 return {topology,count:vertices.length/6,data:gzipSync(vertices,{level:1}).toString('base64')}
}
export function vertexDelta(id,previous,vertices,faces,items,priorDigest,details=false){
 const topology=sha(Buffer.concat([faces,Buffer.from(JSON.stringify(items))]))
 if(!previous||previous.count!==vertices.length/6||previous.topology!==topology)
   return {id,status:'顶点或部件拓扑不兼容'}
 const old=gunzipSync(Buffer.from(previous.data,'base64'),{maxOutputLength:vertices.length})
 if(old.length!==vertices.length||sha(Buffer.concat([old,faces,Buffer.from(JSON.stringify(items))]))!==priorDigest)
   throw Error('解剖基线顶点数据与快照不匹配 '+id)
 const result={id,status:'可比',count:previous.count,moved:0,maxMm:0,parts:[]}
 if(details)result.changes=[]
 let at=0,sum=0
 for(const [source,fma,name,count] of items){
   const part={source,fma,name,moved:0,maxMm:0}
   for(let i=0;i<count;i++,at++){
     const offset=6*at
     const dx=vertices.readInt16LE(offset)-old.readInt16LE(offset)
     const dy=vertices.readInt16LE(offset+2)-old.readInt16LE(offset+2)
     const dz=vertices.readInt16LE(offset+4)-old.readInt16LE(offset+4)
     if(!dx&&!dy&&!dz)continue
     const mm=Math.hypot(dx,dy,dz)/32
     part.moved++;result.moved++;sum+=mm*mm
     if(details)result.changes.push([at,dx/32,dy/32,dz/32])
     if(mm>part.maxMm){
       const point=buf=>[0,2,4].map(j=>buf.readInt16LE(offset+j)/32000)
       Object.assign(part,{maxMm:mm,at,before:point(old),after:point(vertices)})
       result.maxMm=Math.max(result.maxMm,mm)
     }
   }
   if(part.moved)result.parts.push(part)
 }
 if(at!==previous.count)throw Error('部件顶点数不一致 '+id)
 result.rmsMm=Math.sqrt(sum/at)
 return result
}
