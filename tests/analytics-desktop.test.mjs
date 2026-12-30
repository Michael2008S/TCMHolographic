import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {stageStats} from '../desktop/stats-build.mjs'
import {officialId} from '../tools/analytics-config.mjs'
import stats from '../desktop/analytics.cjs'
test('桌面包默认不含统计，独立配置平台且不虚报 PWA 安装',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'guanluo-ga-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 assert.equal(await stageStats(dir,'darwin',''),undefined)
 assert.deepEqual(await readdir(dir),[])
 for(const [os,id,expected] of [['darwin',officialId,'macos'],['win32','G-TEST123456','windows'],['linux','G-TEST123456','linux']]){
   const cfg=await stageStats(dir,os,id)
   assert(cfg.events.includes('body_interact')&&cfg.events.includes('return_visit')&&cfg.events.includes('agent_mode_enter')&&!cfg.events.includes('pwa_install'))
   const data=stats.fields({stats:cfg,version:'2.1'},{ui_language:'en',entry_mode:'agent',extra:'ignore'})
   assert.equal(data.site_domain,'desktop')
   assert.equal(data.app_platform,expected)
   assert.equal(data.deployment_type,os==='darwin'?'official_desktop':'self_hosted_desktop')
   assert.equal(data.install_source,'unknown')
   assert.equal(data.ui_language,'en')
   assert.equal(data.entry_mode,'agent')
   assert(!('extra' in data))
   const bad=stats.fields({stats:cfg,version:'2.1'},{ui_language:'secret',entry_mode:'evil'})
   assert.equal(bad.ui_language,'zh-CN')
   assert.equal(bad.entry_mode,'classic')
 }
})
test('隔离窗口禁用本机接口、仿冒域名及非目标媒体资源',()=>{
 const id='G-TEST123456'
 const allow=url=>stats.destination(url,id)
 assert.equal(allow('https://www.googletagmanager.com/gtag/js?id='+id),'tag')
 assert.equal(allow('https://www.google-analytics.com/g/collect?tid='+id),'collect')
 assert.equal(allow('https://region1.analytics.google.com/g/collect?tid='+id),'collect')
 for(const url of ['http://127.0.0.1:4177/teach','file:///etc/hosts','https://evil.com/g/collect?tid='+id,'https://www.google-analytics.com/g/collect?tid=G-WRONG','https://www.googletagmanager.com/gtag/js?id=other'])assert(!allow(url))
})
