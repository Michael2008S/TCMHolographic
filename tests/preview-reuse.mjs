import assert from 'node:assert/strict'
import {stat,unlink} from 'node:fs/promises'
import {preview} from './preview.mjs'

const url=new URL('../dist/index.html',import.meta.url).href
let browser,firstPage,firstContext
const seen=[]
await preview(async({p,phone,viewport})=>{
 const current=p.context().browser()
 if(browser)assert.strictEqual(current,browser)
 else browser=current
 if(firstPage){
   assert(firstPage.isClosed())
   assert.notStrictEqual(p,firstPage)
 }
 if(firstContext)assert.notStrictEqual(p.context(),firstContext)
 assert.deepEqual(p.viewportSize(),viewport)
 firstPage??=p
 firstContext??=p.context()
 assert.equal(await p.evaluate(()=>localStorage.getItem('preview-reuse')),null)
 await p.evaluate(()=>localStorage.setItem('preview-reuse','this-context-only'))
 seen.push({phone,viewport})
},[
 {phone:true,viewport:{width:320,height:568},url,offline:true},
 {phone:false,viewport:{width:1366,height:768},url,offline:true}
])
assert.deepEqual(seen,[
 {phone:true,viewport:{width:320,height:568}},
 {phone:false,viewport:{width:1366,height:768}}
])
assert.equal(firstPage.isClosed(),true)
assert.equal(browser.isConnected(),false)

let failedBrowser,failedPage,failedRuns=0
const failureShot='.work/next/failed-preview-reuse.png'
await unlink(failureShot).catch(()=>{})
await assert.rejects(
 preview(async({p,viewport})=>{
   failedRuns++
   failedBrowser=p.context().browser()
   failedPage=p
   assert.deepEqual(p.viewportSize(),viewport)
   await p.evaluate(()=>localStorage.setItem('preview-reuse','before-failure'))
   throw new Error('preview reuse sentinel')
 },[
   {phone:true,viewport:{width:320,height:568},url,offline:true},
   {phone:false,viewport:{width:1366,height:768},url,offline:true}
 ]),
 /preview reuse sentinel/
)
assert.equal(failedRuns,1)
assert.equal(failedPage.isClosed(),true)
assert.equal(failedBrowser.isConnected(),false)
await assert.rejects(preview(async()=>{},[]),/at least one option/)
assert((await stat(failureShot)).size>0)
await unlink(failureShot)
console.log('preview reuse lifecycle, isolation and error propagation passed')
