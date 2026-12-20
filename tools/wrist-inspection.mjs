import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {bodyBuffers,collect,reviewTracks} from './atlas-anchors.mjs'
import {limits,surfaceIndex,scanTrack} from './precision.js'
import {wristBranch} from '../src/wristBranch.js'
import {skinDetail} from '../src/surface.js'
import {sourceGroups,ranges} from '../src/segments.js'

const mm=d=>+(d*1000).toFixed(4)
function handIndex(geometry){
 const p=geometry.attributes.position,faces=geometry.index.array,ids=[]
 // Include both hands and a wide margin around the two projected curves.
 for(let i=0;i<faces.length;i+=3)if(Math.abs(p.getX(faces[i]))>.39)ids.push(faces[i],faces[i+1],faces[i+2])
 return surfaceIndex(p.array,ids)
}
function fingertips(){
 const data=gunzipSync(readFileSync('data/atlas.bin')),g=sourceGroups.hands
 const src=new Int16Array(data.buffer,data.byteOffset+g.offset,g.vertices*3)
 return ranges('hands').filter(m=>m.name.startsWith('Distal phalanx')).map(m=>({
   name:m.name,source:m.source,
   box:new T.Box3().setFromArray(Array.from(src.subarray(3*m.vertex,3*(m.vertex+m.vertices)),n=>n/32000))
 }))
}
export function inspectWrist(){
 const b=bodyBuffers(),get=k=>Uint8Array.from(Buffer.from(b[k],'base64')).buffer
 const raw=new T.BufferGeometry()
 raw.setAttribute('position',new T.BufferAttribute(new Float32Array(get('positions')),3))
 raw.setIndex(new T.BufferAttribute(new Uint16Array(get('indices')),1))
 raw.computeVertexNormals()
 const body=new T.Mesh(raw),skin=skinDetail(raw)
 const surfaces={raw:handIndex(raw),display:handIndex(skin)}
 const anchors=collect(),tracks=reviewTracks(anchors),tips=fingertips(),problems=[]
 let left,mirror=0
 const rows=['L','R'].map(side=>{
   const track=tracks.find(t=>t.id==='LU-'+side)
   const join=new T.Vector3(...track.line[track.marks.find(m=>m.key==='LU7_'+side).at])
   const origin=new T.Vector3(...anchors.find(a=>a.key==='LU7_'+side).position)
   const {curve,samples}=wristBranch(body,side,origin)
   const path={id:'LU-wrist-'+side,route:'LU',marks:[{at:0,key:'LU7_'+side}]}
   const line=samples.map(p=>p.toArray())
   const gap=mm(join.distanceTo(samples[0]))
   if(gap>.01)problems.push(side+' 侧起点与主线分离')
   const tip=samples.at(-1)
   const best=tips.map(t=>({...t,d:mm(t.box.distanceToPoint(tip))})).sort((a,b)=>a.d-b.d)[0]
   if(best.name!=='Distal phalanx of '+(side==='L'?'left':'right')+' index finger'||best.d>12)problems.push(side+' 侧末端偏离食指参照框')
   const dense=curve.getSpacedPoints(384)
   if(dense.some(p=>side==='L'?p.x<=0:p.x>=0))problems.push(side+' 侧越过中线')
   if(side==='L')left=dense
   else mirror=Math.max(...dense.map((p,i)=>mm(new T.Vector3(-p.x,p.y,p.z).distanceTo(left[i]))))
   const scans={}
   for(const [name,index] of Object.entries(surfaces)){
     const {probes,issues}=scanTrack(path,line,index)
     const distances=dense.map(p=>index(p).mm)
     const min=Math.min(...distances),max=Math.max(...distances)
     scans[name]={probes,issues,min:+min.toFixed(3),max:+max.toFixed(3)}
     if(issues.length||min< -limits.inside||max>limits.outside||!Number.isFinite(min+max))problems.push(side+' 侧 '+name+' 体表距离或转角异常')
   }
   return {side,joinGap:gap,endReference:best.source,endToBox:best.d,samples:line,dense:dense.length,scans}
 })
 if(mirror>limits.mirror)problems.push('腕后支线左右镜像偏差过大')
 return {units:'model mm',limits,mirror,rows,problems}
}

export function wristPage(report,build){
 const table=report.rows.map(r=>['raw','display'].map(name=>{
   const s=r.scans[name]
   return '<tr><td>'+(r.side==='L'?'左':'右')+'</td><td>'+(name==='raw'?'原始体表':'显示体表')+'</td><td>'+r.joinGap+'</td><td>'+s.min+' ～ '+s.max+'</td><td>'+s.probes+' + '+r.dense+'</td><td>'+r.endReference+' · '+r.endToBox+'</td></tr>'
 }).join('')).join('')
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>腕后支线工程检查</title>
 <style>body{font:16px/1.7 system-ui;max-width:880px;margin:3em auto;color:#183637;padding-inline:16px}table{border-collapse:collapse;text-align:left}th,td{border-bottom:1px solid #cbdcd8;padding:8px}article{overflow:auto}a{color:#006a65}</style>
 <a href="first-pass.html">返回首批复核</a><h1>腕后支线工程检查</h1><p>构建 ${build} · 单位为模型毫米。工程预警 ${report.problems.length} 项，空间含义待人工复核。</p>
 <article><table><thead><tr><th>侧别</th><th>网格</th><th>接缝差</th><th>中心线到体表</th><th>常规及加密采样</th><th>食指来源号及包围框距离</th></tr></thead><tbody>${table}</tbody></table></article>
 <p>采用运行时相同的 49 个投影点与曲线。左右镜像最大差 ${report.mirror}。末端仅与十个远节指骨的包围框比较，检查是否指向同侧食指。起点借用主线显示锚点，不能凭此认定经穴或针刺位置。</p>
 <p>逐侧打开主线、分支和手骨，旋转至正面、侧面和背面，核对虚线接缝、遮挡、方向和侧别。中心线检查不包含虚线粗细、标签或相机角度。请将意见登记在 motion/wrist。</p>
 <p><a href="wrist.json">查看逐点工程数据</a> · <a href="review.html#motion/wrist">填写意见</a></p></html>`
}
