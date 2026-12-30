import test from 'node:test'
import assert from 'node:assert/strict'
import {siteConfig,officialId} from '../tools/analytics-config.mjs'
import {matchSite,primarySite} from '../src/analyticsSites.js'
import {pageFields} from '../src/analytics.js'
const custom='G-TEST123456'
test('第三方默认无脚本，官方 ID 不能通过环境变量转发给其他网站',()=>{
 assert.equal(siteConfig('',primarySite),null)
 assert.throws(()=>siteConfig(custom))
 assert.throws(()=>siteConfig(custom,primarySite))
 for(const item of ['https://other.example','https://*.example','http://example.org','https://a:b@example.org','https://a.example/site?q=1']){
   assert.throws(()=>siteConfig(officialId,item))
 }
 const {bases}=siteConfig(officialId)
 assert.equal(bases.length,5)
 for(const [url,page] of [[primarySite,'home'],['https://guanluo-340ytzin.edgeone.dev/atlas.html','atlas'],['https://guanluo.vercel.app/','home']]){
   assert.equal(matchSite(new URL(url),bases).page,page)
 }
 for(const url of ['https://other.edgeone.dev/','https://guanluo.vercel.app.evil.org/','https://guanluo.vercel.app/project/','https://michael2008s.github.io/'])assert(!matchSite(new URL(url),bases))
})
test('观络自定义域名及 www 仅允许本域的三个入口，按跳转后的实际主机记录',()=>{
 const {bases}=siteConfig(officialId)
 for(const host of ['guanluo.dpdns.org','www.guanluo.dpdns.org']){
   const base='https://'+host+'/'
   assert.throws(()=>siteConfig(custom,base))
   for(const path of ['','index.html','atlas.html']){
     const site=matchSite(new URL(base+path+'?private=1#private'),bases)
     assert.equal(site.hostname,host)
     assert.equal(site.page,path==='atlas.html'?'atlas':'home')
     assert.equal(pageFields(site.page,site.base).page_location,base+(path==='atlas.html'?path:''))
   }
 }
 for(const url of ['https://other.dpdns.org/','https://sub.guanluo.dpdns.org/','https://www.guanluo.dpdns.org.evil.org/','http://guanluo.dpdns.org/','https://www.guanluo.dpdns.org/other/'])assert(!matchSite(new URL(url),bases))
})
test('多站地址精确匹配并消除 URL 隐私参数',()=>{
 const {bases}=siteConfig(custom,'https://a.example, https://b.example:443/app')
 for(const x of ['https://a.example.evil','http://a.example','https://a.example/other/','https://b.example/app2/','https://b.example:8080/app/'])assert(!matchSite(new URL(x),bases))
 for(const base of bases){
   const site=matchSite(new URL(base+'atlas.html?question=secret#secret'),bases)
   assert.equal(pageFields(site.page,site.base).page_location,base+'atlas.html')
 }
})

import {webDimensions,uiLanguage,entryMode} from '../src/analyticsDimensions.js'
test('九个事件维度均来自固定值，PWA 启动和可观测安装分开',()=>{
 const config={id:custom,version:'2.1.0',deployment:'self_hosted',bases:siteConfig(officialId).bases}
 const site=matchSite(new URL(primarySite+'atlas.html'))
 const mem=new Map()
 const win={
   location:new URL(primarySite+'atlas.html'),
   document:{referrer:'https://guanluo.vercel.app/?private',documentElement:{lang:'zh-CN'},body:{classList:{contains:()=>false}}},
   navigator:{standalone:true},
   localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)}
 }
 const fields=name=>webDimensions(win,site,config,name)
 assert.deepEqual(fields('page_view'),{
   site_domain:'michael2008s.github.io',app_platform:'pwa',app_version:'2.1.0',
   install_source:'unknown',deployment_type:'self_hosted',traffic_group:'internal',
   display_mode:'standalone',ui_language:'zh-CN',entry_mode:'classic'
 })
 win.navigator.standalone=false
 assert.equal(fields('body_interact').install_source,'not_applicable')
 assert.equal(fields('pwa_install').install_source,'browser')
 assert.equal(fields('ai_interaction').install_source,'browser')
 assert.equal(uiLanguage({documentElement:{lang:'en'}}),'en')
 assert.equal(uiLanguage({documentElement:{lang:'zh-Hant'}}),'zh-Hant')
 assert.equal(uiLanguage({documentElement:{lang:'ja'}}),'other')
 assert.equal(entryMode(win,'home'),'home')
 assert.equal(entryMode({location:new URL(primarySite+'atlas.html?agent=1&secret=x'),document:{body:{classList:{contains:()=>false}}}},'atlas'),'classic')
 assert.equal(entryMode({location:new URL(primarySite+'atlas.html?agent=1#scene/1'),document:{body:{classList:{contains:()=>false}}}},'atlas'),'classic')
 assert.equal(entryMode({document:{body:{classList:{contains:c=>c==='agentFirst'}}}},'atlas'),'agent')
 assert.equal(entryMode({document:{body:{classList:{contains:c=>c==='easyView'}}}},'atlas'),'easy')
})
