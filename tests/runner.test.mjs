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

import {select,plan} from './test-plan.mjs'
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
 assert.equal(select(plan('version').keys).size,3)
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
