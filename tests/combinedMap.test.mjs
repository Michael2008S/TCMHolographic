import test from 'node:test'
import assert from 'node:assert/strict'
import {pathBetween} from '../src/graph.js'
import {cleanPaths,routeName,samePath,togglePath,readPaths} from '../src/networkPaths.js'
import {mapVector} from '../src/mapExport.js'
import {combinePaths,mapDrawing} from '../src/combinedMap.js'
const path=(from,to,side='L')=>({from,to,side,via:pathBetween(from,to).map(e=>e.id)})
test('组合地图按关系编号去重，保留出处与箭头方向，断开的路径不编造新边',()=>{
 const data=combinePaths([path('大肠','肺'),path('LU7','大肠','R'),path('HT1','心')])
 assert.equal(data.groups.length,2)
 assert.equal(data.links.length,5)
 const link=data.links.find(l=>l.edge.id==='G31')
 assert.deepEqual(link.paths,[0,1])
 assert.deepEqual([link.edge.from,link.edge.to],['肺','大肠'])
 assert.match(link.ref.url,/^https:/)
 assert.equal(data.paths[1].side,'R')
 const drawing=mapDrawing(data)
 assert(!/NaN|undefined|Infinity/.test(drawing.content))
 assert.equal(drawing.content.match(/marker-end=/g).length,5)
 assert.match(drawing.content,/列缺/)
})
test('矢量地图仅输出所选的本地目录资料，出处由关系号重建',()=>{
 const {svg,width,height}=mapVector([{...path('肺','大肠'),note:'私有内容',url:'file:test',query:'未选条目'}])
 assert(!/未选条目|私有内容|file:test|<script|foreignObject|localStorage/.test(svg))
 assert.match(svg,/G31/)
 assert.match(svg,/https:\/\/jxjyxb.bucm.edu.cn/)
 assert.match(svg,/待审科普预览/)
 assert(width>=1000&&height>500)
 assert.throws(()=>mapVector([]))
})
test('方药与病证不能通过合并中间概念而连成一条路径',()=>{
 const data=combinePaths([path('herb','肺'),path('cough','肺')])
 assert.equal(data.split,true)
 assert.equal(data.groups.length,2)
 for(const group of data.groups)assert(!group.cols.flat().includes('cough')||!group.cols.flat().includes('herb'))
 assert.throws(()=>combinePaths([{...path('肺','大肠'),via:['G30']}]))
 assert.throws(()=>combinePaths([path('herb','cough')]))
 assert.throws(()=>combinePaths([path('肺','大肠'),path('肺','大肠')]))
})

test('左右收藏可分别取消和重开，共用原始边，地图列出两个方向的端点位置',()=>{
 const db=new Map()
 const store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}
 for(const [a,b] of [['LU7','LU8'],['LI19','LI20'],['LI20','LI19'],['LU','肺'],['wrist','index'],['LU','thumb']]){
   const rows=[path(a,b,'R'),path(a,b,'L')]
   assert.deepEqual(cleanPaths(rows),rows)
   assert.throws(()=>cleanPaths([rows[0],rows[0]]))
   assert.equal(combinePaths(rows).links.length,rows[0].via.length)
   assert(!samePath(rows[0],a,b,'L'))
   togglePath(store,a,b,'L');togglePath(store,a,b,'R')
   assert.deepEqual(readPaths(store),rows)
   togglePath(store,a,b,'R')
   assert.deepEqual(readPaths(store),rows.slice(1))
   togglePath(store,a,b,'L')
   assert.deepEqual(readPaths(store),[])
 }
 for(const [a,b] of [['GV1','GV2'],['GV24+','GV'],['肺','大肠'],['心','脾']]){
   const old=path(a,b,'R')
   assert(samePath(old,a,b,'L'))
   assert.throws(()=>cleanPaths([old,path(a,b,'L')]))
   assert.deepEqual(cleanPaths([old]),[old])
   assert.doesNotMatch(routeName(old),/左侧|右侧/)
 }
 const svg=mapVector([path('LI19','LI20','L'),path('LI19','LI20','R')]).svg
 assert.match(svg,/左侧口禾髎 ↔ 右侧迎香/)
 assert.match(svg,/右侧口禾髎 ↔ 左侧迎香/)
})
