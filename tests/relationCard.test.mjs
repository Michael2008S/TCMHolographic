import test from 'node:test'
import assert from 'node:assert/strict'
import {Script} from 'node:vm'
import {edges,nodes} from '../src/graph.js'
import {publicPart} from '../src/publicScene.js'
import {channelLessons} from '../src/channelLessons.js'
import {pointLessons} from '../src/pointLessons.js'
import {edgeReading} from '../src/relationLanguage.js'
import {cardPath,relationCard} from '../src/relationCard.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'
const token=(root,end,side='R')=>'#scene/1/'+publicPart({kind:'network',root,end,side,mode:'2d'})

test('对读卡只接受收录的公开路径，按图谱方向给出每条原始编号与出处',()=>{
 let direct=0,joined=0
 for(const e of edges){
   if(!edgeReading(e,'en'))continue
   direct++
   for(const hash of [token(e.from,e.to),token(e.to,e.from)]){
     const path=cardPath(hash)
     assert.deepEqual(path.edges,[e])
     const html=relationCard(hash,'zh-CN',undefined,()=>null)
     const row=edgeReading(e,'en')
     assert(html.includes(row.url)&&html.includes(e.id)&&html.includes(row.a)&&html.includes(row.b))
     const target=shareTarget(hash)
     if(target.endpoints)for(const entry of target.endpoints)assert(html.includes(entry.url))
     else assert(html.includes(target.url))
   }
 }
 for(const {from,channel} of pointLessons.values()){
   const owner=[...channelLessons.values()].find(c=>c.channel===channel)
   if(!owner)continue
   joined++
   const hash=token(owner.to,from)
   const path=cardPath(hash)
   assert.equal(path.kind,'two')
   assert.equal(path.edges[0].from,channel)
   assert.equal(path.edges[1].from,from)
 }
 assert.deepEqual([direct,joined],[393,309])
 for(const hash of [token('肺','LU7')+'?personal=1',token('herb','LU'),token('asthma','cough'),token('LU7','心'),token('LU',null),token('unknown','肺'),'#scene/1/home','#scene/1/observe/noon','#scene/1/shot/point/LU7/R/500',null]){
   assert(!cardPath(hash))
   assert.throws(()=>relationCard(hash,'en'))
 }
})
test('卡片脚本固定，所有语言和资料在本机，地址只带公开站或选定 HTTPS 路径',()=>{
 const seen=new Set()
 for(const [from,to] of [['LU7','肺'],['LU','LI'],['LI','LU'],['LU','index'],['心包','三焦'],['GV24+','GV'],['肝','脾']]){
   const hash=token(from,to)
   const policy=receiverPolicy('https://school.example.org/path/atlas.html?note=私有#old','here')
   const html=relationCard(hash,'"><script>私有',policy,()=>'" onload="私有')
   assert(html.includes('https://school.example.org/path/atlas.html'+hash))
   assert(!/私有|\\x3c|note=|file:|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|<script src/i.test(html))
   assert(html.includes("default-src 'none'")&&html.includes('prefers-reduced-motion'))
   assert(html.includes('lang="en"')&&html.includes('lang="zh-Hant"'))
   assert(html.includes(nodes.get(from).name))
   const scripts=[...html.matchAll(/<script>([^]*?)<\/script>/g)]
   assert.equal(scripts.length,1)
   new Script(scripts[0][1])
   seen.add(scripts[0][1])
 }
 assert.equal(seen.size,1)
 assert.throws(()=>relationCard(token('LU','LI'),'en',{base:'javascript:私有'}))
})
