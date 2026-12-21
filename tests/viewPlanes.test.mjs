import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Mesh} from 'three'
import {planeSamples,planeLayout} from '../src/viewPlanes.js'
test('按画面网格采样与实际变换生成三个等比例投影，隐藏参照和错误的侧别不会串入',()=>{
 const meshes=[new Mesh(new BoxGeometry()),new Mesh(new BoxGeometry()),new Mesh(new BoxGeometry())]
 meshes[0].scale.set(2,1,.5)
 meshes[0].position.x=4
 meshes[1].position.x=4.8
 meshes[2].visible=false
 const plate={focus:0,study:'wrist',pieces:[{label:'A'},{label:'B'},{label:'C'}],solo:-1}
 const view={focus:0,id:'wrist',side:'R',solo:false}
 const state={plate,side:'R',meshes}
 const data=planeSamples(view,state)
 assert.deepEqual(data.refs.map(r=>r.label),['B'])
 assert.equal(Math.max(...data.selected.points.map(p=>p.x)),5)
 const planes=planeLayout(data)
 const width=(i,k)=>Math.max(...planes[i].selected.map(p=>p[k]))-Math.min(...planes[i].selected.map(p=>p[k]))
 assert(Math.abs(width(0,0)-.62)<1e-5)
 assert(Math.abs(width(1,0)/width(0,0)-.25)<1e-5)
 assert.equal(width(0,0),width(2,0))
 assert.equal(width(0,1),width(1,1))
 assert(planes.every(p=>p.context.length))
 assert(planeLayout(data,2).every(p=>!p.context.length))
 for(const patch of [{side:'L'},{waiting:true},{meshes:[]},{plate:null}])assert(!planeSamples(view,{...state,...patch}))
 for(const patch of [{id:'ankle'},{focus:1},{solo:true}])assert(!planeSamples({...view,...patch},state))
 assert.deepEqual(planeLayout({selected:{points:[{x:0,y:1,z:0}]},refs:[]}),[])
})
