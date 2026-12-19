import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {BufferGeometry,BufferAttribute,Vector3,OrthographicCamera,Mesh,PlaneGeometry} from 'three'
import {markerAnchor,markerPositions,exposedAnchor} from '../src/bodyMarkers.js'
import {parseBackup,replaceBackup} from '../src/library.js'
import {read} from '../src/learning.js'
import {pathKey,readPaths,cleanPaths,togglePath} from '../src/networkPaths.js'
import {nodes,edges,sources,adj,pathBetween,opposite,networkMatches} from '../src/graph.js'
import {channels} from '../src/routes.js'
import {catalog} from '../src/structures.js'
import {makeStudy} from '../src/detailAtlas.js'
import {segments} from '../src/segments.js'
import {bodyReference,pairReference,anatomyTopics,topicForKey,referenceMarkers,landmark,linkedTopicAt} from '../src/bodyLinks.js'
import {networkModel,neighborhood} from '../src/networkModel.js'

test('所有可见邻域保留原边、方向、出处和筛选结果，二跳仍采用原图谱路径策略',()=>{
 const seen=new Set()
 for(const root of nodes.keys()){
   const {options,total}=neighborhood(root)
   assert(total>0)
   const direct=new Set()
   for(let page=0;page<Math.ceil(total/5);page++){
     const {items,links,branches}=networkModel({root,page})
     assert(items.length<=16)
     assert.equal(items.length,links.length+1)
     const ids=new Set(items.map(i=>i.id))
     assert.equal(ids.size,items.length)
     assert(items.every(i=>nodes.has(i.id)&&i.xyz.length===3&&i.xyz.every(Number.isFinite)))
     assert(new Set(items.map(i=>i.xyz[2])).size>1)
     for(const {edge} of links){
       assert(ids.has(edge.from)&&ids.has(edge.to))
       assert(edges.includes(edge)&&sources[edge.source]?.url.startsWith('https://'))
       seen.add(edge)
     }
     for(const {id,edge,children} of branches){
       assert.equal(opposite(edge,root),id)
       assert(children.length<=2)
       direct.add(edge)
       for(const child of children)assert.deepEqual(pathBetween(root,child.id),[edge,child.edge])
     }
   }
   assert.equal(direct.size,total)
   assert.equal(direct.size,adj.get(root).filter(e=>pathBetween(root,opposite(e,root)).length===1).length)
   for(const type of options)assert(neighborhood(root,type).branches.every(b=>nodes.get(b.id).type===type))
 }
 assert.deepEqual([...seen].map(e=>e.id).sort(),edges.filter(e=>pathBetween(e.from,e.to).length===1).map(e=>e.id).sort())
})

test('正反向查询肺与大肠不改变原 G31 方向，相关经脉有独立出处，断路不造边',()=>{
 for(const [root,end] of [['肺','大肠'],['大肠','肺']]){
   const m=networkModel({root,end})
   assert.equal(m.total,1)
   assert.deepEqual(m.ids,[root,end])
   assert.deepEqual(m.links.map(l=>l.edge.id).sort(),['G29','G30','G31'])
   assert.deepEqual(pairReference(m.path[0].id).ids,['lungs','colon'])
   assert.equal(m.path[0].from,'肺')
 }
 for(const [root,end] of [['sleepless','herb'],['pain','jgt'],['xys','deficit'],['jgt','heartCase']]){
   const m=networkModel({root,end})
   assert(!m.links.length&&!m.path.length)
   assert.deepEqual(m.items.map(i=>i.id),[root])
 }
 assert.equal(neighborhood('肺').branches[0].edge.id,'G31')
 assert.throws(()=>networkModel({root:'__proto__'}))
 assert.throws(()=>networkModel({root:'肺',end:'肺'}))
 assert.throws(()=>networkModel({root:'肺',end:'__proto__'}))
})

test('人体与图谱双向匹配，保留经穴实际侧别，拒绝无独立模型的概念',()=>{
 const keys=new Set(catalog.map(row=>row[0]))
 let mapped=0,points=0,routes=0,organs=0,regions=0
 for(const {id,type} of nodes.values()){
   const ref=bodyReference(id,'R')
   if(!ref)continue
   mapped++
   if(ref.kind==='route'){
     const route=channels[ref.code]
     assert.equal(ref.side,route.midline?'M':'R')
     assert.equal(bodyReference(id,'bad').side,route.midline?'M':'L')
     if(ref.index==null){routes++;assert.equal(route.id,id)}
     else{points++;assert.equal(route.points[ref.index].id,id)}
   }else{
     assert(ref.ids.every(key=>keys.has(key)))
     if(type==='脏腑'){organs++;assert.deepEqual(anatomyTopics({selected:ref.ids}),[id])}
     else{regions++;assert.equal(type,'体表区域')}
   }
 }
 assert.deepEqual({mapped,points,routes,organs,regions},{mapped:390,points:362,routes:14,organs:10,regions:4})
 for(const id of ['心包','三焦','unknown','__proto__','sleepless','xys','heartCase','herb'])assert.equal(bodyReference(id),null)
 for(const [key,topic] of [['wrist','wrist'],['cage','chest'],['cardiac','心'],['pulmonary','肺']]){
   assert.deepEqual(anatomyTopics({plate:makeStudy(key,'R'),selected:[]}),[topic])
 }
 const pieces=segments('digestive')
 assert.deepEqual(anatomyTopics({selected:['digestive'],plate:{pieces,solo:0}}),[])
 assert.deepEqual(anatomyTopics({selected:['digestive'],plate:{pieces,solo:1}}),['胃'])
 assert.deepEqual(anatomyTopics({selected:['lungs','airway','vessels']}),['肺'])
 assert.equal(topicForKey('brain'),null)
 assert.equal(topicForKey('__proto__'),null)
 assert.equal(edges.filter(e=>pairReference(e.id)).length,15)
 for(const e of edges){
   const ref=pairReference(e.id)
   if(ref)assert.deepEqual(ref.ids.map(topicForKey),[e.from,e.to])
 }
})

test('路径收藏仅保存已核对的节点、边号与侧别，备份导入不能夹带内容或越过图谱策略',()=>{
 const storage=new Map()
 const store={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
 const old={format:'guanluo/1',edition:'2',stars:[],current:null,map:[],progress:read(null)}
 const ok={from:'肺',to:'大肠',via:['G31'],side:'R'}
 assert.deepEqual(readPaths(store),[])
 assert.throws(()=>togglePath(store,'sleepless','herb','L'))
 assert.equal(store.getItem(pathKey),null)
 togglePath(store,'肺','大肠','R')
 assert.deepEqual(readPaths(store),[ok])
 const backup=parseBackup({...old,networkPaths:[{...ok,query:'不要记录',conversation:'未知内容',url:'file:extra'}]})
 assert.deepEqual(backup.networkPaths,[ok])
 assert(!('networkPaths' in parseBackup(old)))
 for(const row of [{...ok,to:'<script>'},{...ok,via:['G32']},{...ok,side:'M'},{...ok,to:'大肠',via:[]},
   {from:'deficit',to:'xys',side:'L',via:['G62']},{...ok,from:'肺',to:'肺'}]){
   assert.throws(()=>parseBackup({...old,networkPaths:[row]}))
 }
 assert.throws(()=>cleanPaths([ok,ok]))
 assert.throws(()=>cleanPaths(Array(25).fill(ok)))
 replaceBackup(store,backup,old)
 assert.deepEqual(readPaths(store),[ok])
 replaceBackup(store,backup,{...old,networkPaths:[]})
 assert.equal(store.getItem(pathKey),null)
 replaceBackup(store,old,backup)
 assert.deepEqual(readPaths(store),[ok])
 togglePath(store,'肺','大肠','L')
 assert.equal(store.getItem(pathKey),null)
 storage.set(pathKey,'malformed')
 assert.throws(()=>togglePath(store,'肺','大肠','L'))
 assert.equal(store.getItem(pathKey),'malformed')
})

test('胸前及双手的区域标签落在所指名的骨网格顶点，另一侧不能复用同一来源',()=>{
 const atlas=gunzipSync(readFileSync('data/atlas.bin')),anatomy=readFileSync('data/anatomy.bin')
 const groups={...JSON.parse(readFileSync('data/atlas.json')).groups,...JSON.parse(readFileSync('data/anatomy.json')).groups}
 for(const [topic,sources] of [['chest',['FJ3178','FJ3178']],['thumb',['FJ3188','FJ3198']],['index',['FJ3183','FJ3193']],['wrist',['FJ3257','FJ3361']]]){
   for(const [i,side] of ['L','R'].entries()){
     const ref=bodyReference(topic,side),links=referenceMarkers(ref)
     assert.deepEqual(anatomyTopics({selected:ref.ids,networkLabels:links}),[topic])
     const g=groups[links[0].key],range=landmark(topic,side)
     const b=topic==='chest'?anatomy:atlas
     assert.equal(range.source,sources[i])
     assert.equal(linkedTopicAt(links,links[0].key,range.start/3,side),topic)
     assert.equal(linkedTopicAt(links,links[0].key,(range.start+range.count)/3,side),null)
     const geo=new BufferGeometry()
     geo.setAttribute('position',new BufferAttribute(new Int16Array(b.buffer,b.byteOffset+g.offset,g.vertices*3),3))
     geo.setIndex(new BufferAttribute(new Uint32Array(b.buffer,b.byteOffset+g.facesOffset,g.indices),1))
     const anchor=markerAnchor(geo,range),v=new Vector3()
     assert(geo.index.array.subarray(range.start,range.start+range.count).some(j=>anchor.equals(v.fromBufferAttribute(geo.attributes.position,j))))
     if(topic!=='chest')assert.equal(Math.sign(anchor.x),i?-1:1)
   }
 }
 assert.equal(landmark('sleepless'),null)
 assert.deepEqual(anatomyTopics({selected:['hands','palm']}),['wrist','thumb','index'])
})

test('网络搜索识别常用名称，脾胃对照指向胃网格且不能由食管触发',()=>{
 for(const [name,id] of [['心脏','心'],['双肾','肾'],['脾脏','脾'],['胃部','胃'],['列缺穴','LU7'],['大肠经','LI'],['GV24+','GV24+']]){
   assert.deepEqual(networkMatches(name).map(n=>n.id),[id])
 }
 assert.equal(bodyReference('胃').solo,1)
 const label=referenceMarkers(pairReference('G28'))
 const [esophagus,stomach]=segments('digestive')
 assert.deepEqual(landmark('胃'),stomach.items[0])
 assert.equal(linkedTopicAt(label,'digestive',esophagus.items[0].start/3),null)
 assert.equal(linkedTopicAt(label,'digestive',stomach.items[0].start/3),'胃')
 assert.equal(linkedTopicAt(label,'spleen',2),'脾')
 assert.equal(linkedTopicAt(label,'heart',2),null)
})

test('局部遮挡取同一部件的可见候选点，全部遮挡时标成虚线',()=>{
 const plane=(w,h,z)=>{
   const mesh=new Mesh(new PlaneGeometry(w,h,8,8))
   mesh.position.z=z;mesh.updateMatrixWorld()
   return {mesh,center:new Vector3()}
 }
 const camera=new OrthographicCamera(-1,1,1,-1,.01,8)
 camera.position.z=3
 const target=plane(1,1,0)
 const clear=exposedAnchor(target,plane(2,2,-1),camera)
 assert(!clear.behind&&clear.anchor.equals(target.center))
 const partial=exposedAnchor(target,plane(.5,.5,1),camera)
 assert(!partial.behind&&Math.max(Math.abs(partial.anchor.x),Math.abs(partial.anchor.y))>.25)
 const hidden=exposedAnchor(target,plane(2,2,1),camera)
 assert(hidden.behind&&hidden.anchor.equals(target.center))
})

test('窄屏两组织的标签同时避开标题、工具、节律条、切换视角和标记点',()=>{
 const ui=[[0,0,138,54],[0,48,50,233],[225,7,320,120],[33,214,283,274],[44,267,272,320]]
 const overlaps=([l,t,r,b],[x,y,w,h])=>l<w&&r>x&&t<h&&b>y
 for(const [x,y,otherX,otherY] of [[164,87,161,190],[165,71,160,174],[140,168,158,93],[172,142,163,133]]){
   const points=[{x,y},{x:otherX,y:otherY}]
   const positions=markerPositions(points,320,324,ui)
   assert(positions.every(Boolean))
   assert(!overlaps(positions[0].box,positions[1].box))
   for(const {box} of positions){
     assert(!ui.some(rect=>overlaps(rect,box)))
     assert(!points.some(p=>overlaps([p.x-8,p.y-8,p.x+8,p.y+8],box)))
   }
 }
 assert.deepEqual(markerPositions([],320,568,[]),[])
})

test('任意起终点间最多五步，全程仅用有出处的原边，不把疾病类节点与方药串在一起',()=>{
 const remedy=new Set(['古方','中药材']),condition=new Set(['症状','疾病','证候','病机'])
 const catalog=new Set(edges)
 for(const root of nodes.keys())for(const end of nodes.keys()){
   if(root===end)continue
   const {ids,path,items,links}=networkModel({root,end})
   if(!path.length){
     assert.equal(items.length,1)
     assert.equal(links.length,0)
     continue
   }
   assert(path.length<=5)
   assert.equal(ids[0],root)
   assert.equal(ids.at(-1),end)
   assert.equal(ids.length,path.length+1)
   const types=ids.map(id=>nodes.get(id).type)
   assert(!(types.some(t=>remedy.has(t))&&types.some(t=>condition.has(t))))
   const rendered=new Set(items.map(i=>i.id))
   assert.equal(rendered.size,items.length)
   for(const {edge} of links){
     assert(rendered.has(edge.from)&&rendered.has(edge.to))
     assert(catalog.has(edge)&&sources[edge.source]?.url.startsWith('https://'))
   }
   for(let i=0;i<path.length;i++){
     assert(ids[i]===path[i].from||ids[i]===path[i].to)
     assert.equal(opposite(path[i],ids[i]),ids[i+1])
   }
 }
})
