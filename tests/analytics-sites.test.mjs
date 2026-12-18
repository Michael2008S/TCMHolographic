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
 assert(siteConfig(officialId).bases.includes(primarySite))
})
test('多站地址精确匹配并消除 URL 隐私参数',()=>{
 const {bases}=siteConfig(custom,'https://a.example, https://b.example:443/app')
 for(const x of ['https://a.example.evil','http://a.example','https://a.example/other/','https://b.example/app2/','https://b.example:8080/app/'])assert(!matchSite(new URL(x),bases))
 for(const base of bases){
   const site=matchSite(new URL(base+'atlas.html?question=secret#secret'),bases)
   assert.equal(pageFields(site.page,site.base).page_location,base+'atlas.html')
 }
})
