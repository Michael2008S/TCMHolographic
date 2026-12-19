import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import * as T from 'three'
import {refineSurface} from '../src/surface.js'
import {nodes,edges,adj,sources,graphQuery,graphTopics,findNodes,pathBetween} from '../src/graph.js'
import {graphView,graphMap,graphPanel} from '../src/graphPanel.js'
import {parseQuery,course} from '../src/knowledge.js'
import {channels} from '../src/routes.js'
import {lessons,citations,phase,stage} from '../src/cases.js'
import {createSimulation} from '../src/simulation.js'
import {topics} from '../tools/semantic.mjs'
const atlas=JSON.parse(read('data/atlas.json')),anatomy=JSON.parse(read('data/anatomy.json'))
const groups={...atlas.groups,...anatomy.groups}
test('Body detail preserves original vertices and splits each triangle into four',()=>{
 const src=new T.SphereGeometry(.07,12,9)
 const detail=refineSurface(src)
 assert.equal(detail.index.count,4*src.index.count)
 const p=detail.attributes.position.array
 assert.deepEqual(p.slice(0,src.attributes.position.array.length),src.attributes.position.array)
 assert.ok(p.every(Number.isFinite))
 for(let j=0;j<src.index.count;j+=3){
   const [a,b]=[0,1].map(k=>new T.Vector3().fromBufferAttribute(src.attributes.position,src.index.array[j+k]))
   const m=new T.Vector3().fromBufferAttribute(detail.attributes.position,detail.index.array[4*j+1])
   assert.ok(m.distanceTo(a.lerp(b,.5))<=.001001)
 }
})
test('Detailed skeleton, vessels, eye and muscle meshes have distinct manifest entries',()=>{
 assert.equal(Object.keys(groups).length,40)
 assert.equal(groups.hands.items.length,54)
 assert.equal(groups.feet.items.length,52)
 for(const id of ['forearm','palm','calf','sole','arteries','veins','armFlow','legFlow','ocular','iris','eyes','orbital','skull','jaw'])
   assert.ok(groups[id].items.length)
 const ids=new Set(Object.values(groups).flatMap(g=>g.items.map(x=>x[0])).filter(id=>id.startsWith('FJ')))
 assert.equal(ids.size,959)
 for(const id of ['FJ2041','FJ2044'])assert(!ids.has(id),'未复核的空间离群部件不应参与绘制')
 for(const suffix of [74,75,76,77,79,80,81])assert(ids.has('FJ29'+suffix),'同属 FMA8620 的其余分支应保留')
})
test('All cases have a normal comparison, three stages, sources and valid 3D targets',()=>{
 const scene=new T.Scene(),step=createSimulation(scene,new T.Texture())
 for(const [id,l] of Object.entries(lessons)){
   assert.equal(l.steps.length,3)
   assert.ok(l.sources.every(k=>citations[k][1].startsWith('https://')))
   assert.ok(l.channels.every(k=>channels[k]))
   assert.ok(l.targets.every(k=>groups[k]))
   assert.equal(stage(id,.9,true),l.normal)
   for(const t of [0,.35,.5,.7,1]){
     assert.equal(stage(id,t,false),l.steps[phase(t)])
     step('simulation',{caseId:id,normal:false},t)
     let count=0
     scene.traverseVisible(m=>{if(m.isMesh){count++;assert.ok(m.position.toArray().every(Number.isFinite))}})
     assert.ok(count>0)
   }
 }
 step('graph',{},0)
 assert.equal(scene.children[0].visible,false)
})
test('Knowledge graph integrity, source coverage and view pagination',()=>{
 assert.equal(nodes.size,439)
 assert.equal(edges.length,472)
 assert.equal(new Set(edges.map(e=>e.id)).size,edges.length)
 for(const e of edges){
   assert.ok(sources[e.source].url.startsWith('https://')&&sources[e.source].locator)
   assert.equal(e.review,'pending')
   for(const id of [e.from,e.to])assert.ok(adj.get(id).includes(e))
 }
 for(const [id,n] of nodes){
   const rendered=[]
   for(let page=0;page<graphView({id}).pages;page++){
     rendered.push(...graphView({id,page}).list)
     assert.doesNotMatch(graphMap({id,page})+graphPanel({id,page}),/undefined|NaN/)
   }
   assert.ok(rendered.length)
   assert.deepEqual(rendered,adj.get(id))
   if(!n.action)continue
   const [kind,key,i]=n.action
   if(kind==='case')assert.ok(lessons[key])
   if(kind==='point')assert.equal(channels[key].points[i].id,id)
   if(kind==='channel')assert.ok(channels[key])
   if(kind==='go')assert.ok(course.cards[key])
 }
})
test('Search, code disambiguation and directional evidence paths',()=>{
 assert.deepEqual(graphQuery('失眠和太溪有什么联系'),{id:'sleepless',end:'KI3'})
 assert.deepEqual(graphQuery('心肾不交的知识图谱'),{id:'heartCase'})
 assert.equal(findNodes('GV24+')[0].name,'印堂')
 assert.equal(findNodes('GV24')[0].name,'神庭')
 assert.deepEqual(pathBetween('sleepless','KI3').map(e=>e.relation),['可见','涉及','属','归属'])
 assert.deepEqual(pathBetween('jgt','LU11').map(e=>e.relation),['组成含','归经','归属'])
 assert.deepEqual(pathBetween('sleepless','xys'),[])
 assert.deepEqual(pathBetween('herb','cough'),[])
 for(const id of Object.keys(graphTopics)){
   assert.ok(nodes.has(id))
   assert.deepEqual(topics['node_'+id],graphTopics[id])
 }
})
test('Graph dispatch cannot supersede distribution or personal safety boundaries',()=>{
 for(const q of ['我失眠怎么办','我心悸吃什么药','合谷进针多深','心肾不交怎么调理','桔梗汤用量图谱']){
   assert.equal(parseQuery(q).key,'safety')
   assert.equal(graphQuery(q),undefined)
 }
 assert.equal(parseQuery('桔梗只到肺吗？').key,'distribution')
 assert.equal(graphQuery('桔梗只到肺吗？'),undefined)
})
