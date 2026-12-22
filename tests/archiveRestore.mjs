import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
await preview(async({p,tap,shot})=>{
 const download=async()=>{
   const pending=p.waitForEvent('download')
   await tap('#workShelf button:has-text("导出作品备份")')
   return JSON.parse(await readFile(await (await pending).path(),'utf8'))
 }
 const load=async(data,ok)=>{
   const pending=p.waitForEvent('dialog')
   const task=p.setInputFiles('#workShelf input[type=file]',{name:'works.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   const d=await pending
   assert.match(d.message(),/同名不同内容/)
   if(ok)await d.accept()
   else await d.dismiss()
   await task
 }
 await tap('#openCreator');await tap('#workSave');await tap('#workShelf summary')
 const {rows:[{item}]}=await download()
 const v1={format:'guanluo-library/1',rows:Array.from({length:96},(_,i)=>({name:'测试 '+i,item}))}
 await load(v1,false)
 assert.equal((await download()).rows.length,1)
 await load(v1,true)
 await p.waitForSelector('#workShelf button:has-text("撤回本次导入")')
 const full=await download()
 assert.equal(full.format,'guanluo-library/2')
 assert.equal(full.rows.length,96)
 assert.deepEqual(full.draft,item)
 await shot('archive-full')
 await tap('#workShelf button:has-text("撤回本次导入")')
 await p.locator('#workShelf [role=status]').filter({hasText:'已撤回导入'}).waitFor()
 p.once('dialog',d=>d.accept());await tap('#workDiscard')
 assert.equal((await download()).rows.length,0)
 await load(full,true)
 await p.waitForSelector('#workShelf button:has-text("撤回本次导入")')
 assert.deepEqual(await download(),full)
 await tap('#workShelf button:has-text("撤回本次导入")')
 await p.locator('#workShelf [role=status]').filter({hasText:'已撤回导入'}).waitFor()
 assert.equal((await download()).rows.length,0)
})
