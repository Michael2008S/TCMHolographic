// Rebuild the separate CC BY-SA 4.0 reference model from the four original
// Z-Anatomy geometry files. This tool never runs in the viewer or on import.
import {fieldNames} from './field-names.mjs'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const folder=resolve(process.argv[2]||'.work/za-field')
const lib=join(folder,'node_modules/meshoptimizer')
const read=p=>readFileSync(p,'utf8')
assert.equal(JSON.parse(read(join(lib,'package.json'))).version,'1.1.1')
const {MeshoptSimplifier:S,MeshoptEncoder:E}=await import(pathToFileURL(join(lib,'index.js')))
await Promise.all([S.ready,E.ready])
const sha=b=>createHash('sha256').update(b).digest('hex')
const files={
 MuscularSystem100:'4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279',
 NervousSystem100:'3ea1aad64956cad27348a27b8fb50494b7cc307c6bc77bee0810ec2a67dff2b1',
 SkeletalSystem100:'294a649765cd060a62a4095da52b9c8ef2d97769aa447e196448aa5f7d596dea',
 CardioVascular41:'ed7d049117cc944a8c47a416b16ade642cbd1392bbcce3c677450d3234dbf680'
}
const entries=read('tools/za-field.tsv').trim().split('\n').map(s=>s.split('\t'))
const table=new Map(entries.map(([type,region,zh,name])=>[name,{type,region,zh}]))
assert.equal(table.size,entries.length)
const used=new Set(),filesUsed=[],out=[],items=[],skipped=[]
function pack(values,step){
 const bytes=Buffer.alloc(values.length*5)
 let offset=0
 for(let i=0;i<values.length;i++){
   const v=values[i]-(i>=step?values[i-step]:0)
   let n=((v<<1)^(v>>31))>>>0
   while(n>=128){bytes[offset++]=(n&127)|128;n>>>=7}
   bytes[offset++]=n
 }
 out.push(bytes.subarray(0,offset))
}
function build(key){
 const bytes=readFileSync(join(folder,key+'.fbx'))
 assert.equal(sha(bytes),files[key],key)
 const scene=new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 scene.updateMatrixWorld(true)
 const size=items.length
 scene.traverse(mesh=>{
   if(!mesh.isMesh)return
   const name=mesh.userData.originalName,base=name.replace(/\.[lr]$/,'')
   const line=table.get(base),id=String(mesh.ID)
   const side=name.endsWith('.l')||name.startsWith('Left ')?'L':name.endsWith('.r')||name.startsWith('Right ')?'R':''
   if(!line&&!['Vagus nerve (X)','Right coronary artery','Left coronary artery'].includes(base))return
   const geo=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
   geo.computeBoundingBox()
   const positions=(geo.index?geo.toNonIndexed():geo).attributes.position.array
   assert(positions.length>0&&positions.length%9===0&&positions.every(Number.isFinite),name)
   const box=geo.boundingBox,sourceFaces=positions.length/9
   const mid=(box.max.x+box.min.x)/2
   if(!line){
     let mean=0
     for(let i=0;i<positions.length;i+=3)mean+=positions[i]
     skipped.push({name,id,sourceFaces,boxCenterX:mid,triangleMeanX:mean*3/positions.length})
     return
   }
   const {type,region,zh}=line
   assert.equal(({bone:'SkeletalSystem100',muscle:'MuscularSystem100',nerve:'NervousSystem100',artery:'CardioVascular41',vein:'CardioVascular41'})[type],key)
   assert(!side||(side==='R'?-mid:mid)>0,name)
   used.add(base)
   // All pieces keep the same orientation, world-space origin and scale.
   // Quantize once on a common grid, weld equal vertices in each part and
   // simplify by collapse to existing vertices. Avoid smoothing between parts.
   const quantized=positions.map((v,i)=>Math.round((v-(i%3===1?87:0))*320))
   assert(quantized.every(v=>v>=-32768&&v<=32767),name)
   const original=S.generatePositionRemap(quantized,3)
   // Remove unused copies too. Otherwise the simplifier identifies them
   // as coincident seams and often cannot collapse a single edge.
   const [welded,unique]=S.compactMesh(original)
   const compact=new Float32Array(unique*3)
   for(let i=0;i<welded.length;i++)if(welded[i]!==0xffffffff)compact.set(quantized.subarray(i*3,i*3+3),3*welded[i])
   const detail=type==='nerve'||type==='artery'||type==='vein'
   const goal=3*Math.max(detail?72:120,Math.round(sourceFaces*(detail?.175:.12)))
   const [triangles,error]=S.simplify(original,compact,3,Math.min(goal,original.length),detail?16:36,['ErrorAbsolute'])
   const clean=[]
   for(let i=0;i<triangles.length;i+=3){
     const a=triangles[i],b=triangles[i+1],c=triangles[i+2]
     if(a!==b&&b!==c&&a!==c)clean.push(a,b,c)
   }
   const index=Uint32Array.from(clean)
   const [remapped,count]=E.reorderMesh(index,true,true)
   assert(count>2&&index.length&&index.every(i=>i<count),name)
   const points=new Int16Array(count*3)
   for(let i=0;i<remapped.length;i++)if(remapped[i]!==0xffffffff)points.set(compact.subarray(i*3,i*3+3),3*remapped[i])
   pack(points,3)
   pack(index,1)
   items.push({id,name,zh,region,side,type,vertices:count,indices:index.length,sourceFaces,error:+(error/320).toFixed(5)})
 })
 console.log(key,items.length-size)
 filesUsed.push({key,sha256:files[key],count:items.length-size})
}
for(const key of Object.keys(files))build(key)
assert.equal(used.size,table.size)
assert.equal(new Set(items.map(p=>p.id)).size,items.length)
assert.equal(new Set(items.map(p=>p.name)).size,items.length)
const index=Buffer.from(JSON.stringify(items)),head=Buffer.alloc(4)
head.writeUInt32LE(index.length)
const bytes=gzipSync(Buffer.concat([head,index,...out]),{level:9})
const info={license:'CC BY-SA 4.0',credit:'Z-Anatomy · Lluís Vinent Juanico',
 source:'https://github.com/LluisV/Z-Anatomy/tree/PC-Version/Resources/Models/FBX',
 files:filesUsed,sha256:sha(bytes),table:sha(readFileSync('tools/za-field.tsv')),skipped,
 size:bytes.length,parts:items.length,vertices:items.reduce((a,b)=>a+b.vertices,0),faces:items.reduce((a,b)=>a+b.indices/3,0)}
writeFileSync('data/za-field-names.json',fieldNames(items))
writeFileSync('data/za-field.bin',bytes)
writeFileSync('data/za-field.json',JSON.stringify(info,null,2)+'\n')
console.log(info.size,info.parts,info.vertices,info.faces)
