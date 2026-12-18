import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanVisit,cleanVisits,addVisit,emptyVisits,saveLimit,recentLimit} from '../src/visits.js'
import {levels} from '../src/transparency.js'
import {storyboard} from '../src/storyboard.js'
import {labState} from '../src/variations.js'
import {channels} from '../src/routes.js'
const page={
 kind:'route',path:{id:'LU',point:0,side:'L',time:.2,speed:2,follow:false,tour:true,loop:false},
 pose:{time:8,rate:.5,breathing:true,beating:false},camera:{eye:[0,0,3],target:[0,0,0],zoom:2.5},
 layers:{labels:true,bones:true,stomach:false,particles:false,organs:true,skin:1,opacity:.24,xray:levels('综合透视'),overlay:null}
}
const plan={steps:storyboard('演示肺经'),index:1,t:.67,sound:true,extra:['hands']}
const view={...page,kind:'projection',plan}
test('足迹不采集提问、自由文本、凭据和语音，不继承自动播放与自动记录权限',()=>{
 const secret='示例隐私'
 const value=cleanVisits({version:1,track:true,recent:[],saved:[{at:45,user:secret,scene:{
    ...view,plan:{...plan,steps:plan.steps.map(s=>({...s,question:secret}))},camera:{...page.camera,key:secret},
    pose:{...page.pose,audio:secret},layers:{...page.layers,xray:{...page.layers.xray,moving:true,note:secret}}
 }}]})
 assert(!JSON.stringify(value).includes(secret))
 assert(!Object.hasOwn(value,'track'))
 assert.equal(value.saved[0].scene.layers.xray.moving,false)
 for(const id of Object.keys(channels))assert.deepEqual(cleanVisit({...view,plan:{...plan,index:0,steps:storyboard('演示'+channels[id].name)}}).plan.steps,storyboard('演示'+channels[id].name))
})
test('拒绝伪造的分镜、镜头、图层、沙盘及越界进度',()=>{
 const bad=[{kind:'route',id:'__proto__'},{kind:'point',id:'<img>'},{kind:'slice',id:'heart',axis:'foo'},{kind:'route',id:'LU',seconds:200}]
 for(const step of bad)assert.throws(()=>cleanVisit({...view,plan:{...plan,index:0,steps:[step]}}))
 for(const patch of [{kind:'text'},{camera:{...page.camera,zoom:0}},{path:{...page.path,point:999}},
   {path:{...page.path,time:NaN}},{layers:{...page.layers,xray:{...page.layers.xray,bone:'1'}}},{layers:{...page.layers,overlay:'constructor'}},
   {kind:'clock',minute:1500},{kind:'reading',reading:{key:'abc'}},{kind:'lab',lab:{...labState('reverse'),enabled:[true]}}]){
   assert.throws(()=>cleanVisit({...page,...patch}))
 }
})
test('连续探索合并同一场景，限定容量，自动记录不挤占手动位置',()=>{
 let v=emptyVisits()
 const visit=(n,manual,id='LU')=>addVisit(v,{...page,path:{...page.path,id,time:n/100}},manual,n)
 for(let n=0;n<saveLimit;n++)v=visit(n,true)
 assert.throws(()=>visit(99,true))
 const savedAgain=addVisit(v,v.saved[0].scene,true,999)
 assert.equal(savedAgain.saved.length,saveLimit)
 assert.equal(savedAgain.saved[0].at,999)
 assert.equal(v.saved[0].at,saveLimit-1)
 for(let n=0;n<50;n++)v=visit(n,false,n%2?'LI':'LU')
 v=visit(86,false,'LI')
 assert.equal(v.recent.length,recentLimit)
 assert.equal(v.saved.length,saveLimit)
 assert.equal(v.saved.at(-1).at,0)
 assert.equal(v.recent[0].scene.path.time,.86)
 assert.deepEqual(v,cleanVisits(v))
})
