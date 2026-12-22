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
