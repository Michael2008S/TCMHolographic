import test from 'node:test'
import assert from 'node:assert/strict'
import {anchorOf,pathAnchor,sideAt,sideForNetwork} from '../src/graphSide.js'
import {channels,routeSide} from '../src/routes.js'
import {togglePath,readPaths} from '../src/networkPaths.js'

test('用穴位侧别传递网络，正中不带左右，迎香到经脉起点按路线换侧',()=>{
 for(const r of Object.values(channels))for(const [point,p] of r.points.entries()){
   for(const side of r.midline?['M']:['R','L']){
     const a=pathAnchor({id:r.id,point,side})
     assert.equal(a.id,p.id)
     assert.equal(anchorOf(r.id,p.id),p.id)
     assert.equal(sideAt(a,p.id),side)
     const origin=routeSide(r,side,point)
     assert.equal(sideAt(a,r.id),origin)
     assert.equal(sideAt(pathAnchor({id:r.id,point:null,side:origin}),p.id),side)
     assert.equal(sideForNetwork(a,r.id,p.id),side==='R'?'R':'L')
   }
 }
 assert.equal(sideAt({id:'LI20',side:'R'},'LI19'),'L')
 assert.equal(sideAt({id:'LI19',side:'L'},'LI20'),'R')
 assert.equal(sideAt({id:'LU7',side:'R'},'GV24+'),'M')
})
test('保存和重开只保留路径与公开侧别',()=>{
 const db=new Map()
 const store={setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k)??null}
 togglePath(store,'LU7','肺',sideForNetwork({id:'LU7',side:'R'},'LU7','肺'))
 assert.deepEqual(readPaths(store),[{from:'LU7',to:'肺',side:'R',via:['G78','G29']}])
})
