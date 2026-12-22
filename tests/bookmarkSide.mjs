import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {pathKey} from '../src/networkPaths.js'
import {publicPart} from '../src/publicScene.js'
import assert from 'node:assert/strict'

await preview(async({p,tap,shot})=>{
 const records=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),pathKey)
 const check=async saved=>assert.equal(await p.getAttribute('#netSave','aria-pressed'),String(saved))
 const pick=async id=>p.locator('#netList [data-pick="'+id+'"]').first().tap()
 const pair=async(root,end)=>{
   const hash='#scene/1/'+publicPart({kind:'network',root,end,side:'R',mode:'2d'})
   await p.evaluate(h=>location.hash=h,hash)
   await pick(root)
   await p.waitForSelector('#netSide')
   await check(false)
   await tap('#netSave')
   await check(true)
   await tap('#netSide')
   await check(false)
   await tap('#netSave')
   await check(true)
   await tap('#netClose')
 }
 await pair('LU7','LU8')
 assert.deepEqual((await records()).map(r=>r.side),['L','R'])
 await pair('LI20','LI19')
 await tap('#saved')
 const paths=p.locator('[data-saved-path]')
 assert.deepEqual((await paths.allTextContents()).map(s=>s.split('2 步')[0]),[
   '左侧迎香 ↔ 右侧口禾髎','右侧迎香 ↔ 左侧口禾髎','左侧列缺 ↔ 左侧经渠','右侧列缺 ↔ 右侧经渠'])
 await paths.first().scrollIntoViewIfNeeded()
 await shot('bookmark-both-sides')
 const download=p.waitForEvent('download')
 await tap('#backup')
 const backup=JSON.parse(await readFile(await (await download).path(),'utf8'))
 assert.deepEqual(backup.networkPaths,await records())
 await tap('#combinePaths')
 await tap('#allPaths')
 assert.match(await p.innerText('#combined'),/左侧迎香 ↔ 右侧口禾髎.*右侧迎香 ↔ 左侧口禾髎/s)
 await tap('[data-map-path="1"]')
 await pick('LI19')
 assert.match(await p.innerText('#netSide'),/左侧/)
 await check(true)
 await tap('#netSave')
 await check(false)
 await tap('#netSide')
 await check(true)
 await tap('#netClose')
 assert.equal((await records()).length,3)
 await tap('#saved')
 const restore=async data=>{
   await p.setInputFiles('#backupFile',{name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await tap('#acceptBackup');await p.locator('#summary').filter({hasText:'已恢复'}).waitFor()
   assert.deepEqual(await records(),data.networkPaths)
 }
 await restore({...backup,edition:'4.4.0-preview.1',networkPaths:[backup.networkPaths.at(-1)]})
 assert.equal(await paths.count(),1)
 await restore(backup)
 await tap('#revert');await tap('#acceptBackup');await p.locator('#summary').filter({hasText:'已恢复'}).waitFor()
 assert.equal(await paths.count(),1)
 await tap('#revert');await tap('#acceptBackup');await p.locator('#summary').filter({hasText:'已恢复'}).waitFor()
 assert.equal(await paths.count(),4)
 for(const i of [2,3]){
   await tap('[data-saved-path="'+i+'"]')
   await pick('LU8')
   await check(true)
   assert.match(await p.innerText('#netSide'),i===2?/左侧/:/右侧/)
   await tap('#netClose')
   await tap('#saved')
 }
},{viewport:{width:390,height:664}})
