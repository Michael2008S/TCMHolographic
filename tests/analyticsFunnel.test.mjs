import {test} from 'node:test'
import assert from 'node:assert/strict'
import {funnel,trafficGroup} from '../src/analyticsFunnel.js'
import {officialSites} from '../src/analyticsSites.js'
test('漏斗允许直达图谱，AI 与主动互动首次去重，安装与独立启动分开',()=>{
 const events=[]
 const flow=funnel('x',name=>!!events.push(name),()=>{throw Error('disabled')})
 flow.visit('atlas',true)
 flow.event('ai_interaction')
 flow.event('organ_explore')
 flow.event('body_interact')
 flow.event('pwa_install')
 assert.deepEqual(events,['atlas_enter','pwa_launch','ai_interaction','explore_active','organ_explore','body_interact','pwa_install'])
})
test('回访区分次日与次周窗口，均仅记一次，撤回后清除时间',()=>{
 const day=86400000,events=[],data=new Map()
 const storage=()=>({setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k),removeItem:k=>data.delete(k)})
 const open=(n,page='home')=>{
   const flow=funnel('g',name=>!!events.push(name),storage,()=>day+n)
   flow.visit(page,false)
   return flow
 }
 open(0);open(day-1)
 assert(!events.includes('return_visit'))
 open(day);open(2*day)
 assert.equal(events.filter(n=>n==='return_visit').length,1)
 open(7*day-1)
 assert(!events.includes('return_week'))
 open(7*day);open(10*day,'atlas').clear()
 assert.equal(events.filter(n=>n==='return_week').length,1)
 assert.equal(data.size,0)
 open(0);open(14*day)
 assert.equal(events.filter(n=>n==='return_visit').length,2)
 assert.equal(events.filter(n=>n==='return_week').length,1)
})
test('来源仅保留固定分类，支持官方跨站与 AI 导流，不读取查询参数',()=>{
 for(const [url,group] of [['','direct'],['https://github.com/user/private','github'],
 ['https://www.google.com.hk/search?q=private','search'],['https://www.sogou.com/web?query=private','search'],
 ['https://www.so.com/s?q=private','search'],['https://chatgpt.com/c/private','ai_referral'],
 ['https://www.perplexity.ai/search?q=private','ai_referral'],['https://chat.deepseek.com/','ai_referral'],
 ['https://weixin.qq.com/?q=private','social'],['https://www.zhihu.com/question/1','social'],
 ['https://www.bilibili.com/video/BV1','social'],['https://youtu.be/abc','social'],
 ['https://www.reddit.com/r/test','social'],['https://guanluo.vercel.app/atlas.html','internal'],
 ['https://michael2008s.github.io/TCMHolographic/index.html','internal'],['https://github.com.example.com','other']]){
   assert.equal(trafficGroup(url,officialSites),group,url)
 }
})
