import {test} from 'node:test'
import assert from 'node:assert/strict'
import {funnel,trafficGroup} from '../src/analyticsFunnel.js'
test('漏斗允许直达图谱，页面首次主动互动去重，安装与独立启动分开',()=>{
 const events=[]
 const flow=funnel('x',name=>!!events.push(name),()=>{throw Error('disabled')})
 flow.visit('atlas',true)
 flow.event('ai_interaction')
 flow.event('organ_explore')
 flow.event('body_interact')
 flow.event('pwa_install')
 assert.deepEqual(events,['atlas_enter','pwa_launch','ai_interaction','organ_explore','explore_active','body_interact','pwa_install'])
})
test('第七天回访以第一次授权访问为准，两页只计一次，撤回后清除时间',()=>{
 const day=86400000,events=[],data=new Map()
 const storage=()=>({setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k),removeItem:k=>data.delete(k)})
 const open=(n,page='home')=>{
   const flow=funnel('g',name=>!!events.push(name),storage,()=>day+n)
   flow.visit(page,false)
   return flow
 }
 open(0);open(7*day-1)
 assert(!events.includes('return_week'))
 open(7*day);open(7*day+1,'atlas').clear()
 assert.equal(events.filter(n=>n==='return_week').length,1)
 assert.equal(data.size,0)
 open(0);open(8*day)
 assert.equal(events.filter(n=>n==='return_week').length,1)
})
test('来源只保留固定分类，不发送任意网址、路径和搜索词',()=>{
 for(const [url,group] of [['','direct'],['https://github.com/user/private','github'],
 ['https://www.google.com.hk/search?q=private','search'],['https://weixin.qq.com/?q=private','social'],
 ['https://michael2008s.github.io/TCMHolographic/index.html','internal'],['https://github.com.example.com','other']]){
   assert.equal(trafficGroup(url),group)
 }
})
