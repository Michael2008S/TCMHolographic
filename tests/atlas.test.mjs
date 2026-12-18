import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {channels,codes,lookup} from '../src/routes.js'
import {parseQuery} from '../src/knowledge.js'
import {relation,matchRelation} from '../src/relations.js'
test('Fourteen channels, 362 entries, 671 markers and distinct branch segments',()=>{
 const points=Object.values(channels).flatMap(r=>r.points)
 assert.equal(points.length,362)
 // Ordered code/name pairs checked against GB/T 12346—2021. Coordinates are reviewed separately.
 assert.equal(createHash('sha256').update(JSON.stringify(points.map(({id,name})=>[id,name]))).digest('hex'),
   '7b41e8e5c04f3d88a70cb53c7771dd6b6ad3c143f2815a22e789c25fb11ec237')
 for(const field of ['id','name'])assert.equal(new Set(points.map(p=>p[field])).size,362)
 assert.equal(new Set(points.flatMap(p=>p.nodes)).size,671)
 assert.deepEqual(codes.slice(12),['CV','GV'])
 assert.deepEqual([channels.CV,channels.GV].map(r=>r.points.length),[24,29])
 for(const r of [channels.CV,channels.GV])assert.equal(r.partner,null)
 for(const [id,name] of [['CV8','神阙'],['GV24','神庭'],['GV24+','印堂'],['GV28','龈交']]){
   assert.deepEqual(lookup(id),lookup(name))
 }
 assert.equal(channels.GV.sides[0].marks.at(-1).method,'proxy')
 for(const [r,start,end] of [[channels.ST,7,8],[channels.BL,41,54]]){
   for(const s of r.sides)assert.deepEqual(s.marks.filter(a=>a.branch).map(a=>a.id),Array.from({length:end-start+1},(_,i)=>r.id+(i+start)))
 }
})
test('Generating and restraining cycles and six paired relationships',()=>{
 for(const [kind,order] of ['心脾肺肾肝','脾肺肾肝心'].entries()){
   assert.equal(Array.from({length:5},(_,i)=>relation(kind,i).labels[1]).join(''),order)
 }
 for(let i=0;i<6;i++){
   const {meridians:[a,b],targets}=relation(2,i)
   assert.equal(channels[a].partner.id,b)
   assert.equal(targets.length,i===5?0:2)
 }
 assert.deepEqual(matchRelation('谁克肝'),{kind:1,index:3})
 assert.deepEqual(matchRelation('心包与谁表里'),{kind:2,index:5})
})
const model=read('data/lung-meridian.glb')
const length=model.readUInt32LE(12)
const meta=JSON.parse(model.subarray(20,20+length))
const body=meta.meshes[meta.nodes.find(n=>n.name==='Body').mesh].primitives[0]
function view(index,C,width){
 const accessor=meta.accessors[index],buf=meta.bufferViews[accessor.bufferView]
 return new C(model.buffer,model.byteOffset+28+length+(buf.byteOffset||0)+(accessor.byteOffset||0),width*accessor.count)
}
const v=view(body.attributes.POSITION,Float32Array,3),f=view(body.indices,Uint16Array,1)
test('All twelve courses are reachable in a cycle and pair symmetrically',()=>{
 assert.equal(codes.slice(0,12).join(' '),'LU LI ST SP HT SI BL KI PC TE GB LR')
 const pack=JSON.parse(read('data/paths.json'))
 assert.equal(pack.sha256,createHash('sha256').update(model).digest('hex'))
 assert.equal(pack.modelId,meta.scenes[0].extras.modelId)
 const ids=new Set()
 let r=channels.LU
 for(const id of codes.slice(0,12)){
  assert.equal(r.id,id)
  assert.equal(r.review,'pending')
  assert.equal(channels[r.partner.id].partner.id,id)
  assert.equal(channels[r.next.id].prev.id,id)
  for(const {id} of r.points)ids.add(id)
  r=channels[r.next.id]
 }
 assert.equal(r.id,'LU')
 assert.equal(ids.size,309)
 assert.equal(channels.LI.points.length,20)
 assert.equal(lookup('查看十二经脉').id,'all')
 assert.equal(parseQuery('合谷进针多深').key,'safety')
})
for(const id of codes.slice(1))test(id+' anchors, side, surface projections, routes and lookup',()=>{
 const route=channels[id]
 assert.equal(lookup(route.name).id,id)
 assert.equal(route.sides.length,route.midline?1:2)
 for(const [s,{line,marks,branch}] of route.sides.entries()){
   assert.equal(marks.length,route.points.length)
   assert.equal(marks[0].at,0)
   assert.equal(marks.at(-1).at,line.length-1)
   for(const path of [line,branch].filter(Boolean)){
     for(const [i,p] of path.entries()){
       assert.ok(p.length===3&&p.every(Number.isFinite))
       if(i)assert.ok(Math.hypot(...p.map((x,k)=>x-path[i-1][k]))<.02)
     }
   }
   for(const [i,a] of marks.entries()){
    assert.equal(a.id,route.points[i].id)
    assert.equal(a.name,route.points[i].name)
    assert.equal(lookup('右侧'+a.name).side,route.midline?'M':'R')
    assert.equal(lookup(a.name).id,id)
    assert.equal(lookup(a.id).index,i)
    assert.deepEqual((a.branch?branch:line)[a.at],a.position)
    if(i&&!!marks[i-1].branch===!!a.branch)assert.ok(marks[i-1].at<a.at)
    assert.equal(Math.sign(a.position[0]),route.midline?0:(s?-1:1)*(a.id==='LI20'?-1:1))
    assert.ok(a.weights.every(w=>w>=0&&w<=1))
    assert.ok(Math.abs(a.weights.reduce((s,x)=>s+x,0)-1)<.000002)
    for(let j=0;j<3;j++){
      const calc=a.weights.reduce((sum,w,k)=>sum+w*v[f[3*a.triangle+k]*3+j],a.overlayOffset[j])
      assert.ok(Math.abs(calc-a.position[j])<.000003,a.id+' reconstruction')
    }
   }
 }
})
test('Anatomy archive hash, group boundaries, provenance and triangulation',()=>{
 const input=read('data/atlas.bin'),b=gunzipSync(input)
 const {sha256,groups}=JSON.parse(read('data/atlas.json'))
 assert.equal(createHash('sha256').update(input).digest('hex'),sha256)
 assert.equal(Object.keys(groups).length,19)
 let offset=0
 for(const [name,g] of Object.entries(groups)){
   assert.equal(g.offset,offset)
   assert.ok(g.facesOffset>=offset+6*g.vertices)
   assert.equal(g.items.reduce((s,x)=>s+x[3],0),g.vertices)
   assert.equal(g.items.reduce((s,x)=>s+3*x[4],0),g.indices)
   const faces=new Uint32Array(b.buffer,b.byteOffset+g.facesOffset,g.indices)
   assert.ok(faces.every(x=>x<g.vertices))
   assert.ok(g.items.every(x=>name==='lungs'?x[1]==='schematic':/^FJ/.test(x[0])))
   offset=g.facesOffset+4*g.indices
 }
 assert.equal(offset,b.length)
})
