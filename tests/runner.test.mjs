import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summarize} from './run-log.mjs'

test('摘要保留信号中止、分组同名用例和日志位置',()=>{
 const job={name:'preview',status:null,signal:'SIGTERM',log:'logs/preview.log'}
 const summary=summarize({jobs:[job],results:['body','time'].map(group=>({group,total:2,failed:['day']}))})
 assert.equal(summary.cases,4)
 assert.deepEqual(summary.casesFailed,['body/day','time/day'])
 assert.equal(summary.failed[0].log,job.log)
 assert.equal(summary.failed[0].signal,job.signal)
})

import {groups} from './suite-groups.mjs'
import {select,plan,versionOnly} from './test-plan.mjs'
test('共享脚本保留不同分组和参数，清单拒绝注入',()=>{
 assert.deepEqual(plan('changed',['tests/sceneMedia.mjs']).keys,['core/sceneMedia','time/sceneMedia'])
 assert.deepEqual(select(['v414/fieldChat','v414']).get('v414'),select().get('v414'))
 for(const bad of ['__proto__','body/','core/../film','core/missing'])assert.throws(()=>select([bad]))
})
test('增量覆盖相关模块，共享基础设施及未知文件完整回归',()=>{
 assert.ok(plan('changed',['src/verseGuide.js']).keys.includes('v413'))
 assert.equal(plan('changed',['src/scene.js']).mode,'full')
 assert.equal(plan('changed',['tools/build.mjs']).mode,'full')
 assert.deepEqual(plan('changed',['docs/test-speed.md']).keys,[])
 for(const name of ['v4121','v413','v414','v4141','v415','v416'].filter(n=>groups[n]))assert(select(plan('version').keys).has(name))
 assert.equal(plan('changed',['package.json']).mode,'full')
 assert.equal(plan('changed',['tests/compatCatalog.mjs']).sample,true)
 assert(versionOnly('{"version":"1","packages":{"":{"version":"1"}}}','{"version":"2","packages":{"":{"version":"2"}}}'))
 assert(!versionOnly('{"version":"1"}','{"version":"2","scripts":{}}'))
 assert.equal(select(plan('core').keys).size,2)
})

import {retryPlan} from './test-plan.mjs'
test('复测拒绝过期成功、错误分组及不完整失败定位',()=>{
 const r={success:false,jobs:[{name:'preview',status:1}],results:[{group:'body',failed:['day']}]}
 assert.deepEqual(retryPlan(r).keys,['body/day'])
 assert.throws(()=>retryPlan({...r,success:true}))
 assert.throws(()=>retryPlan({...r,results:[{group:'body',failed:['../../a']}]}))
 assert.equal(retryPlan({...r,results:[]}).mode,'full')
 assert.ok(retryPlan({...r,jobs:[{name:'receivers',status:null}],results:[]}).compat)
})

import {schedule} from './preview-lanes.mjs'
test('并行分组不重不漏，性能与离线组独占主目录',async()=>{
 const seen=[],active=new Set()
 await schedule(select(),['primary','secondary'],async(group,names,dir)=>{
   assert(!active.has(dir))
   if(['film','site','workbench'].includes(group)){
     assert.equal(dir,'primary')
     assert.equal(active.size,0)
   }
   active.add(dir)
   await new Promise(done=>setImmediate(done))
   active.delete(dir)
   seen.push(...names.map(n=>group+'/'+n))
 })
 const manifest=[...select()].flatMap(([g,ns])=>ns.map(n=>g+'/'+n))
 assert.deepEqual(seen.sort(),manifest.sort())
})

import {cacheKey,cachedPage,sampleVersions} from './receiver-cache.mjs'
import {receivers} from './compatCatalog.mjs'
import {scratch} from '../tools/workspace-cleanup.mjs'
import {writeFile,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
test('接收抽样保留发布版和兼容边界，完整模式不启用抽样',()=>{
 const sample=sampleVersions(receivers,'3.6.0-preview.1')
 assert(sample.length<receivers.length)
 for(const v of ['3.6.0-preview.1','4.0.0-preview.1',receivers[0][0],receivers.at(-1)[0]])assert(sample.some(r=>r[0]===v))
 assert.equal(plan('changed',['src/shareLink.js']).sample,true)
 assert(!plan('full').sample)
})
test('历史页面缓存命中、损坏重建、锁文件变更和禁用缓存',async()=>{
 await scratch(tmpdir(),'cache-test-',async dir=>{
   let builds=0
   const version='1',html='<meta name="guanluo-version" content="1"><meta name="guanluo-build" content="1234567890">'
   const target=join(dir,'page'),key=cacheKey('a'.repeat(40),'lock')
   const options={dir,key,version,target,rebuild(){builds++;return writeFile(target,html)}}
   assert.notEqual(key,cacheKey('a'.repeat(40),'changed'))
   assert.equal(await cachedPage(options),false)
   await writeFile(target,'')
   assert.equal(await cachedPage(options),true)
   assert.equal(await readFile(target,'utf8'),html)
   await writeFile(join(dir,key),'bad')
   assert.equal(await cachedPage(options),false)
   assert.equal(await cachedPage({...options,disabled:true}),false)
   assert.equal(builds,3)
 })
})

import {verifyCases,unitNames} from './test-report.mjs'
test('清单核对拒绝缺项、重复、失败、混合构建和跳过的单测',()=>{
 const keys=['time/day','body/day']
 const rows=['time','body'].map(group=>({group,id:'id',tests:[{name:'day',code:0}]}))
 verifyCases(rows,keys)
 for(const bad of [[rows[0]],[rows[0],rows[0]],[rows[0],{...rows[1],id:'wrong'}],
   [rows[0],{...rows[1],tests:[{name:'day',code:1}]}]])assert.throws(()=>verifyCases(bad,keys))
 assert.deepEqual(unitNames('✔ 案例 (0.23ms)\nℹ tests 1'),['案例'])
 assert.throws(()=>unitNames('﹣ 跳过\nℹ tests 1'))
})

import {entryPoints} from './test-plan.mjs'
test('只有入口内的独立分发改动可定向回归，主程序其余改动仍执行全部',()=>{
 const initial="import {word} from './timeWords.js'\nsetupFinder({open:old})\nmodelPanel(dialog,chat)\nconst favorites=library(previous)\nsetupDaily({})"
 const current=initial.replace('old','new').replace('previous','next')
 assert.deepEqual(entryPoints(initial,current),['src/finder.js','src/library.js'])
 assert.deepEqual(entryPoints(initial,current+'\nother()'),['src/app.js'])
 assert.equal(plan('changed',entryPoints(initial,current+'\nother()')).mode,'full')
 assert.deepEqual(entryPoints(initial,current.replace('setupFinder','renamed')),['src/app.js'])
})
