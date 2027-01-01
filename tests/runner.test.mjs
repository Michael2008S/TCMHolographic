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
test('身体标记、五行播放和气机图按交互场景检查',()=>{
 assert.deepEqual(plan('changed',['src/ringScene.js','src/bodyRings.css']).keys,['v35/observation','v35/ringEdit','v35/observationPrivacy'])
 assert.deepEqual(plan('changed',['src/theory.js','src/symbols.js']).keys,['body/theory','v38/qiDirections'])
})
test('联读目录覆盖课堂与教师双向入口',()=>{
 const p=plan('changed',['src/timeAtlasLibraryData.json'])
 assert.deepEqual(p.keys,['time/clockComparison','time/linkedBooks','roadmap/teacherReading'])
 assert.deepEqual(p.unmapped,[])
})
test('共享脚本保留不同分组和参数，清单拒绝注入',()=>{
 assert.deepEqual(plan('changed',['tests/sceneMedia.mjs']).keys,['core/sceneMedia','time/sceneMedia'])
 assert.deepEqual(select(['v414/fieldChat','v414']).get('v414'),select().get('v414'))
 for(const bad of ['__proto__','body/','core/../film','core/missing'])assert.throws(()=>select([bad]))
})
test('增量命中具体模块和共享入口，保留所有当前改动',()=>{
 assert.ok(plan('changed',['src/verseGuide.js']).keys.includes('v413'))
 assert(plan('changed',['src/scene.js']).keys.includes('core/spatial'))
 assert(plan('changed',['tools/build.mjs']).keys.includes('site/pwa'))
 assert.deepEqual(plan('changed',['docs/test-speed.md']).keys,[])
 for(const name of ['v4121','v413','v414','v4141','v415','v416'].filter(n=>groups[n]))assert(select(plan('version').keys).has(name))
 assert.equal(plan('changed',['package.json']).mode,'changed')
 assert.equal(plan('changed',['tests/compatCatalog.mjs']).sample,true)
 assert(versionOnly('{"version":"1","packages":{"":{"version":"1"}}}','{"version":"2","packages":{"":{"version":"2"}}}'))
 assert(!versionOnly('{"version":"1"}','{"version":"2","scripts":{}}'))
 assert.equal(select(plan('core').keys).size,2)
})

test('公共文件和未知文件只补增量检查，须明确选 full 才能全量',async()=>{
 const pkg=JSON.parse(await readFile('package.json','utf8'))
 assert.equal(pkg.scripts['test:full'],'node tests/validate-all.mjs full')
 const p=plan('changed',['src/never-mapped.js','src/versePairs.js','tests/new-fixture.mjs'])
 assert.equal(p.mode,'changed')
 assert.deepEqual(p.unmapped,['src/never-mapped.js','tests/new-fixture.mjs'])
 assert(p.keys.includes('v413')&&p.keys.includes('core/welcome')&&p.keys.includes('core/finder'))
 assert.equal(new Set(p.keys).size,p.keys.length)
 for(const path of ['src/home.css','src/shell.html','src/journal.js','src/chineseScript.js','src/scene.js',
   'src/lobeViewer.js','tests/readingUpgrade.mjs','tests/acceptanceBundle.mjs','tools/contribution.html',
   'tools/space-view.mjs','data/space-rays.json','src/readings.js','tests/validate-all.mjs']){
   const check=plan('changed',[path])
   assert.equal(check.mode,'changed',path)
   assert.deepEqual(check.unmapped,[],path)
   assert(check.keys.length&&select(check.keys).size<select().size,path)
 }
 assert(plan('changed',['tests/readingUpgrade.mjs']).upgrade)
 assert(plan('changed',['tools/space-view.mjs']).bundle)
 const sheet=plan('changed',['tools/field-sheet.html'])
 assert(sheet.bundle&&sheet.keys.includes('v35/fieldKit'))
 assert.deepEqual(sheet.unmapped,[])
 assert.equal(plan('full').mode,'full')
 assert.equal(plan('quick').keys.length,0)
})
test('导览模块、工具、夹具与验收脚本增量映射完整且隔离付费公网脚本',()=>{
 const guidePaths=[
   'src/guideDecision.js','src/guideScript.js','src/guideTiming.js','src/voice.js','src/shortLesson.js','src/interlude.js',
   'tools/agentStep.mjs','tools/web-compression.mjs','tools/web-paths.mjs','tools/guide-page.mjs','tools/guide-release-check.mjs',
   'tests/fixtures/guide-v1/expected.json',
   'tests/guideQr.mjs','tests/guide-public.mjs','tests/guide-i18n-receiver.mjs',
   'tests/guide-g3-interactions.mjs','tests/guide-resilience.mjs','tests/guide-g5-speech.mjs','tests/guide-integration.mjs','tests/guide-flash-real.mjs'
 ]
 const allKeys=Object.entries(groups).flatMap(([g,ns])=>ns.map(n=>g+'/'+n))
 assert(!allKeys.some(k=>k.endsWith('/guide-flash-real')||k.endsWith('/guide-public')||k.endsWith('/guide-resilience')||k.endsWith('/guide-g5-speech')||k.endsWith('/guide-integration')))
 for(const path of guidePaths){
   const check=plan('changed',[path])
   assert.equal(check.mode,'changed',path)
   assert.deepEqual(check.unmapped,[],path)
   assert(check.keys.length&&select(check.keys).size<select().size,path)
   assert.equal(check.bundle,false,path)
   assert.equal(check.upgrade,false,path)
   assert.equal(check.sample,false,path)
 }
 assert.deepEqual(plan('changed',['src/shortLesson.js']).keys,['roadmap/creator'])
 assert.deepEqual(plan('changed',['src/interlude.js']).keys,['core/welcome','core/sceneContext','roadmap/roadmapAI','roadmap/creator'])
 assert.deepEqual(plan('changed',['tools/guide-page.mjs']).keys,['site/pwa','site/site','site/mobile-site'])
 assert.deepEqual(plan('changed',['tools/guide-release-check.mjs']).keys,['site/pwa','site/site','site/mobile-site'])
})
import {retryPlan} from './test-plan.mjs'
test('复测拒绝过期成功、错误分组及不完整失败定位',()=>{
 const r={success:false,jobs:[{name:'preview',status:1}],results:[{group:'body',failed:['day']}]}
 assert.deepEqual(retryPlan(r).keys,['body/day'])
 assert.throws(()=>retryPlan({...r,success:true}))
 assert.throws(()=>retryPlan({...r,results:[{group:'body',failed:['../../a']}]}))
 assert.throws(()=>retryPlan({...r,results:[]}),/未启动全量/)
 assert.throws(()=>retryPlan({...r,jobs:[{name:'theme',status:1}]}),/未启动全量/)
 assert(retryPlan({...r,jobs:[{name:'receivers',status:1}]}).sample)
 assert(retryPlan({...r,jobs:[{name:'reading-upgrade',status:1}]}).upgrade)
 assert(retryPlan({...r,jobs:[{name:'acceptance-bundle',status:1}]}).bundle)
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

import {verifyCases,unitNames,replayKeys,failureSummary,caseLimit,caseViews,studyCount,combineViews} from './test-report.mjs'
test('时相双端共用长用例时限，联读按端计时，其余时限保持不变',()=>{
 for(const [group,names] of Object.entries(groups)){
   for(const name of names){
     const key=group+'/'+name
     const minutes=key==='time/linkedBooks'?25:(key==='time/clockComparison'||name==='film')?40:8
     assert.equal(caseLimit(group,name),minutes*60000)
     assert.deepEqual(caseViews(group,name),minutes===25?['desktop','phone']:[''])
   }
 }
})
test('联读目录一端超时、缺席、重复、少课或缺少成功记录均不能通过',()=>{
 const desktop={name:'linkedBooks',view:'desktop',code:0,count:234,ms:301,log:'desk'}
 const phone={...desktop,view:'phone',ms:599,log:'phone'}
 const assemble=rows=>combineViews('time','linkedBooks',rows)
 const check=item=>verifyCases([{group:'time',id:'id',tests:[item]}],['time/linkedBooks'])
 const ok=assemble([desktop,phone])
 check(ok)
 assert.equal(ok.ms,900)
 assert.equal(ok.views.length,2)
 const marker='联读目录回查完成 phone 234'
 assert.equal(studyCount('phone','\n'+marker+'\r\n'),234)
 for(const log of ['',marker+'\n'+marker,marker.replace('phone','desktop'),marker.replace('234','233')])assert.equal(studyCount('phone',log),0)
 for(const rows of [[],[phone],[desktop,desktop],[phone,desktop]])assert.throws(()=>assemble(rows))
 assert.throws(()=>check({...ok,views:undefined}))
 for(const bad of [{count:0},{count:235},{code:1},{code:null,signal:'SIGTERM'}]){
   const item=assemble([desktop,{...phone,...bad}])
   assert.notEqual(item.code,0)
   assert.equal(item.log,'phone')
   assert.throws(()=>check({...item,code:0}))
 }
 assert.equal(assemble([{...desktop,code:1},phone]).code,1)
})
test('手动复测只接受清单内有限的用例，拒绝空输入、整组与附加参数',()=>{
 for(const [group,names] of Object.entries(groups)){
   for(const name of names)assert.deepEqual(replayKeys(group+'/'+name),[group+'/'+name])
 }
 assert.deepEqual(replayKeys(' body/theory\n time/linkedBooks   v35/observation '),['body/theory','time/linkedBooks','v35/observation'])
 for(const input of [undefined,'',' \n','body','body/theory --parallel','time/linkedBooks;id','core/../film','body/missing','core/welcome core/welcome',
   Object.entries(groups).slice(0,7).map(([g,n])=>g+'/'+n[0]).join(' ')]){
   assert.throws(()=>replayKeys(input))
 }
})
test('浏览器失败摘要只含清单名、固定类别、耗时与脚本位置',()=>{
 const item={name:'theory',ms:124,limit:1000}
 const sample='AssertionError: private-example\n    at file:///tmp/private-fixture/tests/theory.mjs:11:6\n    at unexpected'
 assert.equal(failureSummary('body',item,sample),'body/theory 断言失败 124ms L11#6')
 const last='AssertionError\n    at async file:///fixture/tests/theory.mjs:11:2 {\n  actual: [ "private-example" ]'
 assert.equal(failureSummary('body',item,last),'body/theory 断言失败 124ms L11#2')
 assert.equal(failureSummary('body',item,'Timeout 16000ms exceeded: arbitrary'),'body/theory 浏览器等待超时 124ms')
 assert.equal(failureSummary('body',{...item,signal:'SIGTERM'},sample),'body/theory 进程中止 124ms L11#6')
 assert.equal(failureSummary('body',{...item,ms:1005,signal:'SIGTERM'}),'body/theory 超时终止 1005ms')
 assert.throws(()=>failureSummary('body',{...item,name:'missing'},sample))
})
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
test('独立分发按模块选用例，主程序其余改动也只检查公共入口',()=>{
 const initial="import {word} from './timeWords.js'\nsetupFinder({open:old})\nmodelPanel(dialog,chat)\nconst favorites=library(previous)\nsetupDaily({})"
 const current=initial.replace('old','new').replace('previous','next')
 assert.deepEqual(entryPoints(initial,current),['src/finder.js','src/library.js'])
 assert.deepEqual(entryPoints(initial,current+'\nother()'),['src/app.js'])
 assert(plan('changed',entryPoints(initial,current+'\nother()')).keys.includes('core/sceneContext'))
 assert.deepEqual(entryPoints(initial,current.replace('setupFinder','renamed')),['src/app.js'])
})
