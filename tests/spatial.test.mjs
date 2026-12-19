import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {sceneIntent,sceneReply,sceneConversation} from '../src/sceneContext.js'
import {directionVector,rankSpatial,sampleSurface,spatialQuery} from '../src/spatial.js'
import {graphQuery,pathBetween} from '../src/graph.js'
import {respond} from '../src/pocket.js'
import {prepareLesson} from '../src/teacher.js'

const view=()=>new T.OrthographicCamera(-1,1,1,-1,.01,12)
const vector=(...v)=>new T.Vector3(...v)
test('自然空间追问与口语关系查询均为整句匹配，个人医疗与多动作问题继续走原流程',()=>{
 for(const [q,dir,frame] of [
   ['它的左边是什么','左','body'],['那右边呢','右','body'],['现在屏幕右边呢','右','screen'],
   ['老师，画面中它的上方有什么结构？','上','screen'],['它前面是什么','前','body'],
   ['从我的角度看，它右侧有什么','右','screen'],['这个器官的后面有哪些结构','后','body']
 ])assert.deepEqual(sceneIntent(q),{op:'direction',direction:dir,frame})
 for(const q of ['刚刚这个器官边上有哪些结构','刚才选中的器官旁边是什么'])assert.equal(sceneIntent(q).op,'near')
 assert.equal(sceneIntent('画面中金色的是什么').op,'describe')
 for(const q of ['我胸口不舒服，它前面是什么','它右边疼要吃什么药','左侧针刺多少','先看看心脏再看左侧','不要看第一个','显示第二个处方','隐私信息它右边是什么','<script>它左边','它在第一个疗程'])assert.equal(sceneIntent(q),null,q)
 for(const q of ['肺与大肠为什么在中医里有关联','在中医里，肺和大肠有何关系','为什么肺和大肠有关','肺与大肠怎么联系起来的']){
   assert.deepEqual(graphQuery(q),{id:'肺',end:'大肠'})
   assert.deepEqual(respond(q).list.map(e=>e.id),['G31'])
   assert.deepEqual(prepareLesson(q).refs,['G31'])
 }
 assert(respond('失眠与桔梗为什么在中医里有关联').notice)
 assert.equal(pathBetween('sleepless','桔梗').length,0)
})
test('正背面、侧面与俯视镜头将屏幕方向映射到不同世界向量，人体左右始终固定',()=>{
 const camera=view()
 for(const [p,expected,word] of [[[0,0,3],[-1,0,0],'右侧'],[[0,0,-3],[1,0,0],'左侧'],[[3,0,0],[0,0,1],'前方']]){
   camera.position.set(...p);camera.lookAt(0,0,0);camera.updateMatrixWorld()
   assert(directionVector('左','screen',camera).distanceTo(vector(...expected))<1e-6)
   assert.deepEqual(directionVector('左','body',camera),vector(1,0,0))
   const reply=sceneReply(sceneIntent('屏幕左边是人体哪一侧'),{camera:{eye:p,target:[0,0,0]}})
   assert(reply.text.includes('人体'+word))
 }
 camera.position.set(0,2,2);camera.lookAt(0,0,0)
 assert(directionVector('上','screen',camera).z<-.6)
 assert(directionVector('前','screen',camera).y>.6)
})
test('方向检索过滤过远、垂直及反向的结构，按显示范围和切面裁掉网格采样点',()=>{
 const mesh=new T.Mesh(new T.BoxGeometry(.08,.08,.08),new T.ShaderMaterial({uniforms:{section:{value:new T.Vector4(0,0,1,0)}}}))
 mesh.position.set(.1,0,0)
 const camera=view()
 camera.position.z=3;camera.updateMatrixWorld()
 const result=sampleSurface(mesh,{cut:true,screen:true,camera})
 assert(result.length&&result.every(p=>p.z<=0&&p.x>.05))
 mesh.position.x=2
 assert(!sampleSurface(mesh,{screen:true,camera}).length)
 const origin=[vector(0,0,0)]
 const neighbors=[[.02,0],[0,.02],[-.03,0],[.23,0]].map(([x,y],id)=>({points:[vector(x,y,0)],id}))
 assert.deepEqual(rankSpatial(origin,neighbors,vector(1,0,0)),[{id:0}])
 assert.deepEqual(rankSpatial(origin,[],null),[])
})
test('真实胸腔源网格支持心脏前后左右，隐藏部件不充当屏幕可见对象，异步未就绪不猜位置',()=>{
 const parts={}
 for(const name of ['atlas','anatomy']){
   const b=readFileSync('data/'+name+'.bin'),data=name==='atlas'?gunzipSync(b):b
   const {groups}=JSON.parse(readFileSync('data/'+name+'.json'))
   for(const [id,g] of Object.entries(groups)){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(new Int16Array(data.buffer,data.byteOffset+g.offset,g.vertices*3),v=>v/32000),3))
     geo.setIndex(new T.BufferAttribute(new Uint32Array(data.buffer,data.byteOffset+g.facesOffset,g.indices),1))
     parts[id]=new T.Mesh(geo)
   }
 }
 const state={anatomy:{selected:['heart']}}
 const camera=view();camera.position.z=3
 const query=(q,other={})=>spatialQuery({state,camera,parts,subject:'heart',intent:sceneIntent(q),...other})
 for(const [q,label] of [['它左边是什么','左肺估算轮廓'],['它右边是什么','右肺估算轮廓'],['它前面是什么','胸骨体']]){
   const answer=query(q)
   assert.equal(answer.choices[0].label,label)
   assert(answer.choices.every(i=>i.hidden&&!Object.hasOwn(i,'points')))
 }
 assert(query('它后面是什么').choices.length>0)
 assert.deepEqual(query('屏幕左边是什么').choices,[])
 assert.equal(query('它左边是什么',{waiting:'heart'}).reason,'loading')
 assert.equal(query('它前面是什么',{parts:{ribs:parts.ribs}}).reason,'empty')
 const compare=sceneIntent('心脏和气道哪个更靠前')
 assert.equal(query('',{intent:compare}).winner,'heart')
 const named=sceneIntent('心脏左边是什么')
 const xray=sceneReply(named,{kind:'all',layers:{xray:{organ:1}}},params=>spatialQuery({...params,camera,parts}))
 assert.match(xray.text,/左肺估算轮廓/)
 assert(!xray.action)
 const missing=sceneReply(named,{kind:'all',layers:{xray:{bone:1}}})
 assert.match(missing.text,/没有显示心脏/)
 assert.deepEqual(sceneReply(compare,state).prompts,['心脏和气道一起看'])
 state.anatomy.selected.push('lungs')
 assert.equal(query('屏幕左边是什么').choices[0].label,'右肺估算轮廓')
 camera.position.z=-3;camera.lookAt(0,0,0)
 assert.equal(query('屏幕左边是什么').choices[0].label,'左肺估算轮廓')
 assert.equal(query('它左边是什么').choices[0].label,'左肺估算轮廓')
})
test('多轮候选项随场景一起回退，手动改选、切面变化和清除上下文后旧指代失效',()=>{
 let state={kind:'anatomy',anatomy:{selected:['heart']}},rev=1
 const control=sceneConversation({capture:()=>state,revision:()=>rev,restore:s=>{state=s;rev++;return true},
   act:action=>{state={kind:'anatomy',anatomy:{selected:action.ids}};rev++},
   spatial:()=>({choices:['airway','lungs'].map(id=>({id,label:id,action:{type:'parts',ids:[id]}}))})})
 const ask=q=>control.run(sceneIntent(q))
 ask('它右边是什么')
 assert.deepEqual(ask('看看第二个').action.ids,['lungs'])
 ask('回到刚才')
 assert.deepEqual(ask('看看第一个').action.ids,['airway'])
 ask('回到刚才')
 state.anatomy.slice={axis:'x',depth:30}
 assert(!ask('看看第二个').action)
 ask('它右边是什么');rev++
 assert(!ask('看看第一个').action)
 ask('它右边是什么');control.clear()
 assert(!ask('看看第一个').action)
})
