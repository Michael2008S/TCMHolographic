import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {matches,mobileCache} from '../src/mobileCache.js'

test('手机缓存校验、并发容量限制与不可用存储降级',async t=>{
 const entries=new Map()
 const storage={
   put:async(key,response)=>entries.set(key,response),
   delete:async key=>entries.delete(key),
   keys:async()=>Array.from(entries.keys()),
   match:async key=>entries.get(key)?.clone()
 }
 for(const [name,value] of Object.entries({
   location:{href:'https://example.org/guide-v3/#guide'},
   caches:{open:async key=>{
     if(key.includes('blocked'))throw Error('storage disabled')
     assert.equal(key,'guanluo-mobile-mesh:https://example.org/guide-v3/')
     return storage
   }}
 })){
   const old=Object.getOwnPropertyDescriptor(globalThis,name)
   t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name])
   Object.defineProperty(globalThis,name,{configurable:true,value})
 }
 const data=new Uint8Array([1,2,3])
 const hash=createHash('sha256').update(data).digest('hex')
 assert.ok(await matches(data,hash.slice(0,16)))
 assert.ok(!await matches(data,hash.slice(0,8)))
 const cache=mobileCache('mesh',6)
 await Promise.all(['a','b','c'].map(key=>cache.write(key,data)))
 assert.deepEqual([...entries.keys()],['b','c'])
 assert.deepEqual(new Uint8Array(await cache.read('c',hash,3)),data)
 assert.equal(await cache.read('b',hash,4),undefined)
 assert.equal(await cache.read('c','0'.repeat(64),3),undefined)
 assert.equal(entries.size,0)
 const blocked=mobileCache('blocked',6)
 await blocked.write('a',data)
 assert.equal(await blocked.read('a',hash),undefined)
})
