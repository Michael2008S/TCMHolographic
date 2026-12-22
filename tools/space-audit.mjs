import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {Triangle,Vector3} from 'three'
import {build} from 'esbuild'
import {loadField,viewList,compactFace,hash} from './space-camera.mjs'
import rays from '../data/space-rays.json' with {type:'json'}
import manifest from '../data/za-field.json' with {type:'json'}
import anatomy from '../data/anatomy.json' with {type:'json'}
import lung from '../data/za-lobes.json' with {type:'json'}
import membership from '../data/pulmonary.json' with {type:'json'}
import pkg from '../package.json' with {type:'json'}
import {lobeInputs} from './lobe-alignment.mjs'
import {compareBounds,directions} from '../src/lobeFit.js'

const xyz=values=>new Vector3(...values)
const close=(a,b)=>a.length===b.length&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<1e-9)
// Run lengths keep the actual 352px samples intact without storing 16 canvases.
function mask({rgb}){
 const runs=[]
 for(let i=0;i<rgb.length;i+=4){
   const colour=!rgb[i+3]?0:rgb[i+1]===255?3:rgb[i]===255?1:2
   if(runs.length&&runs.at(-1)%4===colour)runs[runs.length-1]+=4
   else runs.push(4+colour)
 }
 return runs
}
export function rayRows(source=rays){
 assert.equal(source.format,'guanluo-raw-ray/1')
 assert.equal(source.field,manifest.sha256)
 const model=loadField(),views=viewList(model)
 assert.equal(source.rows.length,views.length)
 const files=new Map(manifest.files.map(f=>[f.key,f.sha256]))
 return views.map((v,i)=>{
   const {side,kind,label,point,span,direction,plot,sample,ray}=v,row=source.rows[i]
   assert.deepEqual([row.side,row.kind,row.label,row.ids],[side,kind,label,v.parts.map(p=>p.id)])
   assert(close(row.direction,direction))
   if(sample)assert.deepEqual(row.uv,[sample.u,sample.v])
   else assert.equal(row.uv,null)
   const pieces=v.parts.map((p,j)=>{
     const info=source.pieces[p.id]
     assert.equal(p.side,side);assert.equal(info.name,p.name)
     assert.equal(info.sourceFaces,p.sourceFaces)
     assert(files.has(info.file)&&source.files[info.file]===files.get(info.file))
     const raw=row.source[j],part={id:'ZA-'+p.id,faces:p.indices/3,...info,zh:p.zh}
     if(!sample){assert.equal(raw,null);return part}
     const current=compactFace(model,sample.points[j])
     if(!raw)return {...part,current}
     assert(Number.isInteger(raw.face)&&raw.face>0&&raw.face<=p.sourceFaces)
     const tri=new Triangle(...raw.vertices.map(xyz)),hit=ray.intersectTriangle(tri.a,tri.b,tri.c,false,new Vector3())
     assert(hit&&close(hit.toArray(),raw.point),'原始三角面与观察线不符 '+p.id)
     const delta=xyz(raw.point).distanceTo(xyz(current.point))*1000
     return {...part,raw,current,delta}
   })
   let rawNear=null
   if(pieces.every(p=>p.raw)){
     const [a,b]=pieces.map(p=>ray.origin.distanceTo(xyz(p.raw.point)))
     rawNear=Math.abs(a-b)<1e-7?2:Number(a>b)
   }
   const title=(side==='L'?'左':'右')+(kind==='wrist'?'腕部':'腰髋')+' · '+label
   const reason=!sample?'该角度未采到共同投影，保留此视角，不作前后判断。':
     rawNear===null?'原始面未同时命中，需复查简化误差。':
     rawNear!==sample.near?'两版的前后判别不同，保留差异并复核网格。':
     '仅这条视线的前后判别一致。待核各来源位置，不推断组织接触。'
   return {key:kind+'-'+side+'-'+i%4,title,side,kind,point,span,direction,pieces,reason,
     hits:plot.hits,overlap:plot.overlap,mask:mask(plot),uv:row.uv,near:sample?.near??null,rawNear}
 })
}
// BodyParts3D files retain OBJ face order. The lobe shell is welded and
// reindexed, so only the registered shell's local face number is meaningful.
function witness(mesh,point){
 const b=Buffer.from(mesh.xyz,'base64'),f=Buffer.from(mesh.faces,'base64')
 const pos=new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)
 const index=new Uint16Array(f.buffer,f.byteOffset,f.byteLength/2)
 for(let i=0;i<index.length;i++){
   const j=3*index[i]
   if(point.every((x,k)=>pos[j+k]===32*x)){
     const start=i-i%3
     const ids=Array.from(index.slice(start,start+3))
     return {point,face:start/3+1,vertex:index[i]+1,vertices:ids.map(n=>Array.from(pos.slice(3*n,3*n+3),x=>x/32))}
   }
 }
 throw Error('未找到极值点所在面 '+mesh.source)
}
const read=path=>readFileSync(new URL('../'+path,import.meta.url))
export function lungRows(){
 assert.equal(hash(read('data/anatomy.bin')),anatomy.sha256)
 assert.equal(hash(read('data/za-lobes.bin')),lung.sha256)
 const result=[]
 for(const {label,code,shell,branches} of lobeInputs()){
   for(const b of branches){
     const {axis,worst}=compareBounds(shell.bounds,b.bounds)
     if(!worst.mm)continue
     const key=b.source
     assert(membership[code].includes(key))
     const d=directions[worst.axis].map(x=>x*worst.sign)
     const bound=shell.bounds[worst.axis]
     const reason=(axis.mm?'三轴范围已超出。':'三轴范围内，斜向投影超出。')+
       (b.branch.includes('静脉')?'请核对静脉段归属和对应叶的分界。':b.branch.includes('动脉')?'请核对动脉分支起点及肺门附近的配准。':'请核对气道分段与原始归属表。')+
       '外形存在开放边缘，保留原位待核。'
     result.push({key,kind:'lung',title:label+' · '+key+' · '+b.branch,label,code,shell:shell.source,
       axis:axis.mm,worst:worst.mm,vector:d,reason,
       branchFace:witness(b,worst.start),shellFace:witness(shell,worst.sign>0?bound.b:bound.a)})
   }
 }
 return result.sort((a,b)=>Number(b.code==='FMA7370')-Number(a.code==='FMA7370')||
   Number(!!b.axis)-Number(!!a.axis)||b.worst-a.worst||a.key.localeCompare(b.key))
}
export function spaceData(build,digest){
 const rows=[...lungRows(),...rayRows()]
 const versions={field:manifest.sha256,anatomy:anatomy.sha256,lobe:lung.sha256,
   raw:rays.files,registration:hash(read('tools/za-register.py')),body:hash(read('tools/anatomy.py')),
   converter:hash(read('tools/za-field.mjs')),rays:hash(read('data/space-rays.json'))}
 const stamp=hash(JSON.stringify({versions,rows}))
 return {version:pkg.version,build,digest,stamp,versions,rows,held:manifest.skipped.map(({id,name})=>'ZA-'+id+' · '+name)}
}
export async function spacePage(id,digest){
 const data=spaceData(id,digest)
 const js=await build({entryPoints:['tools/space-view.mjs'],bundle:true,write:false,minify:true,target:'es2021',legalComments:'none'})
 return read('tools/space.html').toString('utf8').replace('@DATA@',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
   .replace('@JS@',()=>js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
}
