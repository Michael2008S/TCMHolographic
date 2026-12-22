import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {read} from '../src/learning.js'
import {verseKey} from '../src/versePlaces.js'
import {pairIds} from '../src/verseCatalog.js'

const undo='guanluo.library.v1.undo'
const marks=[{pair:pairIds[0],plain:false,sources:1}]
const file={format:'guanluo/1',edition:'4.13',current:null,stars:[],map:[],progress:read(),verses:marks}
const upload=(p,value)=>p.setInputFiles('#backupFile',{name:'pair.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))})
for(const locks of [true,false])await preview(async({p,tap,shot})=>{
 const get=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)
 const confirm=async()=>{
   await tap('#acceptBackup')
   await p.waitForSelector('#acceptBackup',{state:'hidden'})
 }
 const stale=async()=>{
   await p.locator('#summary').filter({hasText:'重新预览'}).waitFor()
   assert(!await p.isVisible('#acceptBackup'))
   await p.evaluate(()=>window.oldClick())
 }
 await p.evaluate(({undo,verseKey,file,marks})=>{
   localStorage.setItem(verseKey,JSON.stringify(marks))
   localStorage.setItem(undo,JSON.stringify(file))
 },{undo,verseKey,file,marks})
 await tap('#saved')
 const b=await p.context().newPage()
 await b.goto(p.url())
 await b.waitForSelector('#loading',{state:'hidden'})
 b.on('dialog',d=>d.accept())
 await b.click('#saved')
 const start=async()=>{
   await tap('#revert')
   await p.evaluate(()=>{window.oldClick=document.querySelector('#acceptBackup').onclick})
 }
 await start()
 if(locks){
   await b.evaluate(()=>new Promise(ok=>navigator.locks.request('guanluo.learning.v1',()=>new Promise(done=>{
     window.free=done;ok()
   }))))
   await tap('#acceptBackup')
   assert(await p.isDisabled('#acceptBackup'))
   await tap('#cancelBackup')
   await b.evaluate(()=>window.free())
   assert.deepEqual(await get(undo),file)
   await start()
 }
 await b.click('.verseLibrary button:last-child')
 await stale()
 assert.equal(await get(verseKey),null)
 assert(!('verses' in await get(undo)))
 await shot('stale-restore-'+locks)
 await start()
 assert.match(await p.innerText('#summary'),/没有对读书签/)
 // Even with no storage event in this window, a changed source blocks commit.
 await p.evaluate(({undo,file})=>localStorage.setItem(undo,JSON.stringify(file)),{undo,file})
 await confirm()
 await stale()
 assert.equal(await get(verseKey),null)
 await start()
 await b.click('#close')
 await b.click('#home')
 await b.click('#openVerses')
 await b.selectOption('#verseSet','1')
 await b.click('#verseMark')
 await stale()
 assert.equal((await get(verseKey))[0].pair,pairIds[1])
 await b.click('#close')
 await b.click('#home')
 await b.click('#saved')
 await start()
 await b.click('#eraseStars')
 await stale()
 assert.equal(await get(verseKey),null)
 // A slow previous upload must not replace a newer preview.
 await p.evaluate(()=>{
   const text=File.prototype.text
   File.prototype.text=function(){
     File.prototype.text=text
     return new Promise(resolve=>{window.readOld=()=>resolve(text.call(this))})
   }
 })
 await upload(p,file)
 await start()
 await p.evaluate(()=>window.readOld())
 assert.match(await p.innerText('#summary'),/没有对读书签/)
 await tap('#cancelBackup')
 await upload(p,file)
 await p.waitForSelector('#acceptBackup')
 const before=await get(undo)
 await p.evaluate(key=>{
   const set=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){
     if(k===key){Storage.prototype.setItem=set;throw Error('quota')}
     set.call(this,k,v)
   }
 },verseKey)
 await confirm()
 assert.match(await p.innerText('#summary'),/未能导入/)
 assert.deepEqual(await get(undo),before)
 assert.equal(await get(verseKey),null)
 await upload(p,file)
 await confirm()
 assert.deepEqual(await get(verseKey),marks)
 await start()
 await p.reload()
 await p.waitForSelector('#loading',{state:'hidden'})
 await tap('#saved')
 assert(!await p.isVisible('#acceptBackup'))
 assert.equal(await p.locator('.verseLibrary').count(),1)
 await b.close()
},{phone:locks,viewport:locks?{width:390,height:730}:{width:1366,height:800},init:locks?undefined:()=>Object.defineProperty(navigator,'locks',{value:undefined})})
