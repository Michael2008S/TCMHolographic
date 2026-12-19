import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
import {course,book,points,parseQuery,resolve,validateData} from '../src/knowledge.js'
import {classify} from '../tools/intent.mjs'
const cases=[
 ['肺经怎么走','main'],['中府到少商的路线','main'],['中焦和中府有什么区别？','inner'],
 ['肺经支脉走向哪里','branch'],['怎么理解宣发','spread'],['什么是肃降？','sink'],
 ['肺经会倒流吗','reverse'],['肺气上逆怎么画','reverse'],['为什么会咳嗽','cough'],
 ['普通感冒','cold'],['哮喘会咳嗽吗','asthma'],['反流引起咳嗽吗','reflux'],
 ['请显示桔梗归经','herb'],['桔梗汤的组成','formula'],['桔梗只到肺吗？','distribution'],
 ['桔梗的靶点有哪些','distribution'],['桔梗怎么吃','safety'],['我咳嗽应该用什么药？','safety'],
 ['列缺进针多深','safety'],['辨证开方','safety'],['人参归经','unknown'],['足三里穴位','unknown'],
 ['右侧列缺在哪里','main',6,'R'],['ＬＵ１１','main',10,'L'],['中药','unknown'],['<img onerror=x>','unknown']
]
for(const [q,k,i,s] of cases)test(q,()=>{
  const r=parseQuery(q)
  assert.equal(r.key,k);assert.equal(r.point,i);assert.equal(r.side,s)
  const card=resolve(k)
  assert.equal(card.key,k)
  if(['safety','unknown','distribution'].includes(k))assert.equal(card.action,'clear')
})
test('No pending lesson is eligible for release',()=>{
  for(const [key,c] of Object.entries(course.cards)){
    const draft=resolve(key)
    assert.equal(draft.key,key)
    assert.ok(draft.edges.every(edge=>book.sources[edge.source].url.startsWith('https://')))
    assert.equal(resolve(key,'release').action,'clear')
    assert.equal(resolve(key,'release').edges.length,0)
  }
  assert.deepEqual(resolve('herb').nodeIds,book.model.pathNodes)
  assert.deepEqual(resolve('herb').edges.map(e=>e.id),['R15'])
  assert.equal(resolve('constructor').key,'unknown')
  assert.equal(resolve('herb').sources[0],'JG')
  assert.deepEqual(resolve('cough').edges.map(e=>e.id),['R08','R09'])
  assert.ok(resolve('distribution').nodeIds.length===0)
})
test('Model, links, sides, barycentric coordinates and both animation tracks',()=>{
  const b=read('data/lung-meridian.glb'),end=20+b.readUInt32LE(12),g=JSON.parse(b.subarray(20,end))
  const obj=n=>g.nodes.find(x=>x.name===n)
  const model={id:g.scenes[0].extras.modelId,nodes:g.nodes.map(n=>n.name),paths:book.model.pathNodes.map(p=>obj(p).extras.points)}
  validateData(book,model)
  assert.throws(()=>validateData(book,{...model,id:'changed'}))
  assert.throws(()=>validateData({...book,sources:{}},model))
  const arr=i=>{
    const a=g.accessors[i],v=g.bufferViews[a.bufferView]
    const Type=a.componentType===5126?Float32Array:Uint16Array
    return new Type(b.buffer,b.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
  }
  const shape=g.meshes[obj('Body').mesh].primitives[0],xyz=arr(shape.attributes.POSITION),faces=arr(shape.indices)
  const anim=g.animations.find(a=>a.name===book.model.animation)
  assert.equal(points.length,11)
  for(const [j,s] of ['L','R'].entries()){
    const channel=anim.channels.find(c=>g.nodes[c.target.node].name==='LU_flow_'+s)
    const track=arr(anim.samplers[channel.sampler].output)
    let last=-1
    for(const point of points){
      const n=obj(point.nodes[j]),meta=n.extras
      assert.equal(meta.side,s);assert.equal(meta.code,point.id);assert.equal(meta.labelZh,point.name)
      const projection=meta.overlayOffset.map((offset,k)=>meta.weights.reduce((sum,w,r)=>sum+w*xyz[faces[meta.triangle*3+r]*3+k],offset))
      assert.ok(projection.every((v,k)=>Math.abs(v-n.translation[k])<1e-6))
      const idx=track.findIndex((_,i)=>i%3===0&&projection.every((v,k)=>Math.abs(v-track[i+k])<1e-6))
      assert.ok(idx>last);last=idx
    }
  }
})
test('All geometry indices and binary offsets are valid',()=>{
  const manifest=JSON.parse(read('data/anatomy.json')),b=read('data/anatomy.bin')
  assert.equal(createHash('sha256').update(b).digest('hex'),manifest.sha256)
  let total=0
  for(const g of Object.values(manifest.groups)){
    const indices=new Uint32Array(b.buffer,b.byteOffset+g.facesOffset,g.indices)
    assert.equal(g.items.reduce((s,i)=>s+i[3],0),g.vertices)
    assert.equal(g.items.reduce((s,i)=>s+i[4]*3,0),indices.length)
    assert.ok(indices.every(i=>i<g.vertices))
    total+=g.items.length
  }
  assert.equal(total,362) // Excludes the two displaced FMA8620 sources. See graph.test.mjs.
})
test('Local model can only select a lesson, can never introduce narrative text or bypass dose handling',async()=>{
  let calls=0
  const fake=content=>async(url,init)=>{
    calls++
    if(url.endsWith('/tags'))return Response.json({models:[{name:'local',size:2e9,details:{format:'gguf'}}]})
    assert.equal(url,'http://127.0.0.1:11434/api/chat')
    assert.ok(JSON.parse(init.body).format.properties.key.enum.includes('sink'))
    return {ok:true,json:async()=>({message:{content}})}
  }
  assert.equal((await classify('咳嗽吃什么药','local',fake('{"key":"herb"}'))).key,'safety')
  assert.equal(calls,0)
  assert.equal((await classify('向下向内运动','local',fake('{"key":"sink"}'))).key,'sink')
  assert.equal((await classify('其他','local',fake('{"key":"sink","html":"bad"}'))).key,'unknown')
  assert.equal((await classify('其他','local',fake('{"key":"unlisted"}'))).key,'unknown')
  assert.equal((await classify('其他','local',async()=>{throw Error('offline')})).key,'unknown')
})

test('课程分类也必须先核对 Ollama 中的模型是否已下载在本机',async()=>{
 for(const source of [{remote_model:'example'},{remote_host:'remote'},{model:'test-cloud'},{size:32}]){
   const calls=[]
   const result=await classify('向下向内运动','local',async (url,init)=>{
     calls.push(url)
     assert.equal(init.body,undefined)
     return Response.json({models:[{name:'local:latest',size:2e9,details:{format:'gguf'},...source}]})
   })
   assert.equal(result.key,'unknown')
   assert.deepEqual(calls,['http://127.0.0.1:11434/api/tags'])
 }
})

test('课程分类必须由既有资料支持，拒绝合法编号指向不相关主题',async()=>{
 const seen=[]
 function fake(url,init){
   if(url.endsWith('/tags'))return Response.json({models:[{name:'test',size:9e8,details:{format:'gguf'}}]})
   seen.push(JSON.parse(init.body).format.properties.key.enum)
   return Response.json({message:{content:'{"key":"main"}'}})
 }
 assert.equal((await classify('向下向内运动','test',fake)).key,'unknown')
 assert.equal((await classify('向上向外运动','test',fake)).key,'unknown')
 assert.equal((await classify('演奏一首钢琴曲','test',fake)).key,'unknown')
 assert.deepEqual(seen,[['sink','unknown','safety'],['spread','unknown','safety']])
})
