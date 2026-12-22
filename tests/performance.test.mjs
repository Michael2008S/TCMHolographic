import test from 'node:test'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {scratch} from '../tools/workspace-cleanup.mjs'
import {reserve} from './resources.mjs'
import {setTimeout as wait} from 'node:timers/promises'
test('共享队列按顺序放行且可释放',()=>scratch(tmpdir(),'queue-',async dir=>{
 const release=await reserve(dir)
 await wait(5)
 let entered=false
 const second=reserve(dir).then(end=>{entered=true;return end})
 await wait(80)
 assert(!entered)
 await release()
 await (await second)()
}))

import {shared} from './resources.mjs'
import {isAbsolute} from 'node:path'
test('共享资源定位在仓库的公共元数据目录',()=>{
 assert(isAbsolute(shared()))
 assert(shared().endsWith('guanluo-tests'))
})

import {concurrentSuccess} from './resources.mjs'
import {writeFile} from 'node:fs/promises'
test('只合并时间重叠、指纹一致且成功的定向请求',()=>scratch(tmpdir(),'receipt-',async cwd=>{
 const file=join(cwd,'receipt')
 await writeFile(file,JSON.stringify({cwd,key:'a',start:1,end:3}))
 await writeFile(join(cwd,'results.json'),JSON.stringify({success:true,mode:'core',signature:'a'}))
 assert.equal(await concurrentSuccess(file,2,'a'),cwd)
 assert.equal(await concurrentSuccess(file,4,'a'),undefined)
 assert.equal(await concurrentSuccess(file,2,'b'),undefined)
}))

import {durations} from './metrics.mjs'
test('分组统计包括全部用例实际时间',()=>{
 assert.deepEqual(durations([{group:'core',tests:[{ms:2},{ms:3}]}]),{core:5})
})

import {pressure} from './metrics.mjs'
test('仅在高负载且空闲内存偏低时收缩并发',()=>{
 assert(pressure(20,8,100))
 assert(!pressure(20,8,2**30))
 assert(!pressure(1,8,100))
})

import {schedule} from './preview-lanes.mjs'
test('双队列优先长分组，站点最后独占',async()=>{
 const order=[]
 await schedule([['a',[]],['site',[]],['b',[]]],['A','B'],async g=>order.push(g),{a:1,b:5,site:10})
 assert.deepEqual(order,['b','a','site'])
})

import {lanePools} from './browser-pool.mjs'
test('不同队列隔离，四组后回收，连续动画禁用复用',async()=>{
 let closed=0
 const pool=lanePools(async()=>({close(){closed++}}))
 const acquire=()=>pool.get('A','body')
 const a=await acquire()
 assert.notEqual(a,await pool.get('B','core'))
 for(let i=0;i<3;i++)assert.equal(a,await acquire())
 assert.notEqual(a,await acquire())
 assert.equal(await pool.get('A','film'),null)
 await pool.close()
 assert.equal(closed,3)
})

import {pipeline} from './receiver-cache.mjs'
test('离线页面按序进入，异常时关闭在用和预备页面',async()=>{
 let closed=0
 const seen=[]
 await assert.rejects(pipeline([1,2,3],()=>({close(){closed++}}),async(_,n)=>{
   seen.push(n)
   if(n===2)throw Error('检查中断')
 }))
 assert.deepEqual(seen,[1,2])
 assert.equal(closed,3)
})

import {plan} from './test-plan.mjs'
test('安装图标与发布脚本覆盖安装、更新和两类站点，核心构建保留增量冒烟检查',()=>{
 for(const f of ['desktop/pwa/icon-192.png','desktop/pwa/icon-512.png','vercel.json','tools/pwa.mjs']){
   assert.deepEqual(plan('changed',[f]).keys,['site/pwa','site/pwa-update','site/site','site/mobile-site'])
 }
 for(const name of ['meshData','learning','valveCycle'])assert(plan('changed',['src/'+name+'.js']).keys.length>1)
 assert(plan('changed',['tools/build.mjs']).keys.includes('site/pwa'))
})

import {evidence} from './artifacts.mjs'
import {readFile} from 'node:fs/promises'
test('重复截图可独立编辑，异步写盘错误不得漏报',()=>scratch(tmpdir(),'shots-',async dir=>{
 const a=join(dir,'a'),b=join(dir,'b'),q=evidence(),bytes=Buffer.from('test')
 assert.equal(await q.submit(a,bytes),bytes)
 await q.submit(b,bytes)
 await q.finish()
 await writeFile(a,'changed')
 assert.deepEqual(await readFile(b),bytes)
 await q.submit(dir,bytes)
 await assert.rejects(q.finish())
}))

import {shardKeys,verifyShards} from './shards.mjs'
import {select} from './test-plan.mjs'
test('分片核对拒绝漏组、重复或混合提交',()=>{
 const rows=['1/2','2/2'].map(spec=>({success:true,mode:'shard',revision:'abc',results:shardKeys(spec).map(group=>({
   group,id:'a',failed:[],total:select([group]).get(group).length
 }))}))
 assert.equal(verifyShards(rows).groups,select().size)
 assert.throws(()=>verifyShards(rows.slice(1)))
 assert.throws(()=>verifyShards([...rows,rows[0]]))
 assert.throws(()=>verifyShards([rows[0],{...rows[1],revision:'bad'}]))
 assert.throws(()=>shardKeys('3/2'))
})

test('同时申请的任务不会并发进入',()=>scratch(tmpdir(),'burst-',async dir=>{
 let active=0,peak=0
 await Promise.all(Array.from({length:4},async()=>{
   const end=await reserve(dir)
   peak=Math.max(peak,++active)
   await wait(50)
   active--
   await end()
 }))
 assert.equal(peak,1)
}))

import {checkpoint,monitorLegacy} from './resources.mjs'
import {mkdir} from 'node:fs/promises'
test('后启动的旧任务让新队列在用例边界暂停，退出后放行并标记重叠',()=>scratch(tmpdir(),'legacy-',async dir=>{
 await mkdir(join(dir,'.work'))
 let busy=true,entered=false
 const monitor=monitorLegacy(dir,async()=>busy)
 await monitor.poll()
 const next=checkpoint(dir).then(()=>{entered=true})
 await wait(50)
 assert(!entered)
 busy=false
 await monitor.poll()
 await next
 const [record]=await monitor.stop()
 assert(record.end>=record.start)
}))
