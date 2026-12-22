import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import samples from '../data/addon-samples.json' with {type:'json'}
const draft={...samples.find(p=>p.kind==='story'),title:'已恢复的作者手稿'}
const data={format:'guanluo-library/2',rows:[],draft,decks:[]}
await preview(async({p,tap,shot})=>{
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.creator.v1')))
 const restore=async()=>{
   p.once('dialog',d=>d.accept())
   await p.setInputFiles('#workShelf input[type=file]',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForSelector('#workShelf button:has-text("撤回本次导入")')
 }
 await tap('#openCreator');await tap('#workShelf summary')
 await restore()
 assert.equal(await p.inputValue('#workTitle'),draft.title)
 await tap('#workSave')
 assert.deepEqual(await read(),draft)
 const b=await p.context().newPage()
 await b.goto(p.url())
 await b.waitForSelector('#loading',{state:'hidden'})
 await b.click('#openCreator')
 await b.click('#workSave')
 assert.deepEqual(await read(),draft)
 await b.click('#workLoad')
 await p.fill('#workTitle','窗口甲')
 await tap('#workSave')
 await p.waitForFunction(()=>document.querySelector('#workStatus').textContent.includes('已保存'))
 await b.fill('#workTitle','窗口乙')
 for(const id of ['workSave','workDiscard']){
   await b.click('#'+id)
   await b.waitForSelector('#creatorPage[aria-busy]',{state:'detached'})
   await b.waitForSelector('#workConflict:not([hidden])')
   assert.equal((await read()).title,'窗口甲')
   assert.equal(await b.inputValue('#workTitle'),'窗口乙')
 }
 b.once('dialog',d=>d.accept('另存乙'))
 await b.click('#workConflict [data-edit=copy]')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.works.v1'))[0].item.title),'窗口乙')
 await b.click('#workConflict [data-edit=load]')
 assert.equal(await b.inputValue('#workTitle'),'窗口甲')
 await tap('#workShelf button:has-text("撤回本次导入")')
 await p.locator('#workShelf [role=status]').filter({hasText:'已有改动'}).waitFor()
 p.once('dialog',d=>d.dismiss());await tap('#workDiscard')
 assert.equal((await read()).title,'窗口甲')
 p.once('dialog',d=>d.accept());await tap('#workDiscard')
 await p.waitForFunction(()=>!localStorage.getItem('guanluo.creator.v1'))
 await p.fill('#workTitle','未保存的编辑')
 await restore()
 assert.equal(await p.inputValue('#workTitle'),'未保存的编辑')
 await tap('#workSave')
 await p.waitForSelector('#workConflict:not([hidden])')
 assert.deepEqual(await read(),draft)
 await shot('draft-conflict')
 await tap('#workConflict [data-edit=load]')
 assert.equal(await p.inputValue('#workTitle'),draft.title)
 // A click can return while the tab is still waiting for the storage lock.
 // Keep it occupied from the second window so this is deterministic.
 await b.evaluate(()=>new Promise(ready=>{
   navigator.locks.request('guanluo.creator.v1',()=>new Promise(release=>{
     window.releaseTestDraft=release
     ready()
   }))
 }))
 await tap('#workShelf button:has-text("撤回本次导入")')
 assert.equal((await read()).title,draft.title)
 await b.evaluate(()=>window.releaseTestDraft())
 await p.locator('#workShelf [role=status]').filter({hasText:'已撤回导入'}).waitFor()
 await b.close()
 assert.equal(await read(),null)
 await tap('#workUndo')
 assert.equal(await p.inputValue('#workTitle'),'未保存的编辑')
})
