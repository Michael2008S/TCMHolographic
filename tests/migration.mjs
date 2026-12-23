import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {worksKey,draftKey} from '../src/workArchive.js'
import {viewDeckKey,newDeck} from '../src/viewDeck.js'
import {candidates} from '../tools/field-candidates.mjs'
import {courseKey,coursePlace} from '../src/coursePlaces.js'
import {verseKey} from '../src/versePlaces.js'
import {pairIds} from '../src/verseCatalog.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {choice} from '../src/journal.js'
import {archiveKeys} from '../src/observationArchive.js'
import samples from '../data/addon-samples.json' with {type:'json'}

await preview(async({p,tap,shot})=>{
 const data=k=>p.evaluate(k=>localStorage.getItem(k),k)
 const set=(k,value)=>p.evaluate(([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v),[k,value])
 const read=async k=>JSON.parse(await data(k))
 const download=async(id='#moveSave')=>{
   const d=p.waitForEvent('download')
   await tap(id)
   return JSON.parse(await readFile(await (await d).path(),'utf8'))
 }
 const upload=async(value,ok=true)=>{
   await p.setInputFiles('#moveFile',{name:'分类.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))})
   if(ok)await p.waitForSelector('#moveApply')
   else await p.waitForFunction(()=>document.querySelector('#moveMessage').textContent.length>0)
 }
 const move=async()=>{await tap('#saved');await tap('#moveData')}
 const saved=coursePlace(bridgeLesson('R'),3,true)
 const book={pair:pairIds[0],gloss:'pairing',plain:false,side:'R',sources:1}
 const calls=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))calls.push(r.url())})
 await move()
 assert.equal(await p.locator('[data-move]').count(),5)
 for(const width of [320,780,360]){
   await p.setViewportSize({width,height:730})
   assert(await p.locator('#dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   assert(await p.locator('#moveKinds').evaluate(group=>{
     const area=group.getBoundingClientRect(),title=group.nextElementSibling.getBoundingClientRect()
     return area.bottom<=title.top&&[...group.children].every(el=>{
       const r=el.getBoundingClientRect()
       return r.bottom<=area.bottom+1&&r.right<=area.right+1&&r.height>=44&&el.scrollWidth<=el.clientWidth+1
     })
   }),'分类按钮必须完整显示且不遮挡下方控件 '+width)
 }
 const clean=await download()
 assert(!('verses' in clean||'coursePlaces' in clean))
 await tap('#moveNext')
 const empty=await download()
 assert.deepEqual(empty.verses,[])
 const places={...empty,verses:[book],coursePlaces:[saved]}
 await upload({...places,positions:[book,saved]})
 assert.equal(await p.locator('#movePositions input:checked').count(),2)
 await tap('#movePositions label:first-of-type')
 assert.equal(await p.locator('#movePositions input:checked').count(),1)
 await tap('#moveCancel')
 assert.equal((await download()).positions.length,0)
 await set(choice,'yes')
 await upload(places)
 await tap('#moveCancel')
 assert.equal(await data(courseKey),null)
 await upload(places)
 await set(verseKey,JSON.stringify([book]))
 await tap('#moveApply')
 await p.locator('#moveMessage').filter({hasText:/已变/}).waitFor()
 assert.equal(await data(courseKey),null)
 await upload(places)
 await tap('#moveApply')
 await p.waitForSelector('#moveRead')
 assert.match(await p.innerText('#moveReceipt summary'),/已导入 1 类/)
 assert.equal(await data(choice),'yes')
 assert.deepEqual(await read(courseKey),[saved])
 for(const width of [320,780,360]){
   await p.setViewportSize({width,height:730})
   assert(await p.locator('#moveGuide').evaluate(host=>{
     const bounds=id=>host.querySelector(id).getBoundingClientRect()
     const upper=Math.max(bounds('#moveRead').bottom,bounds('#moveVerse').bottom)
     const lower=Math.min(bounds('#moveBack').top,bounds('#moveNext').top)
     return lower-upper>=12&&['#moveRead','#moveVerse','#moveBack','#moveNext'].every(id=>bounds(id).height>=44)
   }),'继续阅读和切换分类之间须留出触控间距 '+width)
 }
 await shot('migration-places')
 await tap('#moveRead')
 assert.equal(await p.inputValue('#courseSelect'),'3')
 assert.match(await p.innerText('.lessonTop small'),/右腕/)
 assert.match(await p.innerText('#courseRefs'),/G31/)
 await tap('#courseExit')
 await tap('#revert')
 await tap('#acceptBackup')
 await p.locator('#summary').filter({hasText:'已恢复'}).waitFor()
 assert.equal(await data(choice),'yes')
 assert.equal(await data(courseKey),null)
 await tap('#moveData')
 await upload({...clean,coursePlaces:[saved],verses:[]})
 await tap('#moveApply')
 await p.locator('#moveMessage').filter({hasText:/已导入/}).waitFor()
 assert.equal(await data(courseKey),null)
 assert.deepEqual(await read(verseKey),[book])
 await tap('#moveBack')
 await tap('#revert');await tap('#acceptBackup')
 await p.locator('#summary').filter({hasText:'已恢复'}).waitFor()
 const redo=await read('guanluo.library.v1.undo')
 assert(!('coursePlaces' in redo||'verses' in redo))
 await set(courseKey,JSON.stringify([saved]))
 await tap('#revert');await tap('#acceptBackup')
 await p.locator('#summary').filter({hasText:'已恢复'}).waitFor()
 assert.deepEqual(await read(courseKey),[saved])
 await tap('#moveData')
 await tap('[data-move=places]')
 await tap('#moveVerse')
 assert.equal(await p.getAttribute('[data-gloss="5"]','aria-pressed'),'true')
 await tap('[data-gloss="6"]')
 await tap('#verseMark')
 await p.waitForSelector('#verseStatus[aria-busy]',{state:'detached'})
 assert.equal((await read(verseKey))[0].gloss,'middle')
 assert.equal(await p.inputValue('#verseSet'),'0')
 assert.equal(await p.getAttribute('[data-hand=R]','aria-pressed'),'true')
 await tap('#close')
 await move()
 await tap('[data-move=works]')
 const story=samples.find(s=>s.kind==='story')
 const full={format:'guanluo-library/2',rows:Array.from({length:96},(_,i)=>({name:'示例 '+i,item:story})),
   draft:story,decks:candidates.motion.slice(0,24).map(c=>newDeck(c.hash))}
 await upload(full);await tap('#moveCancel')
 assert.equal(await data(worksKey),null)
 await upload(full);await tap('#moveApply')
 await p.waitForSelector('#moveUndo')
 assert.deepEqual(await download(),full)
 assert.equal((await read(viewDeckKey)).length,24)
 await upload({...full,draft:{...story,title:'另一稿'}},false)
 assert(await p.isHidden('#moveApply'))
 assert.deepEqual(await read(draftKey),story)
 await tap('#moveUndo')
 await p.locator('#moveMessage').filter({hasText:/已撤回/}).waitFor()
 assert.equal(await data(draftKey),null)
 await set(draftKey,JSON.stringify({...story,title:'本机'}))
 await upload({...full,rows:[],decks:[]})
 assert.match(await p.innerText('#moveMessage'),/本机草稿保留/)
 await tap('#moveCancel')
 assert.equal((await read(draftKey)).title,'本机')
 await tap('[data-move=private]')
 assert(await p.isHidden('#moveLoad')&&await p.isHidden('#moveSave'))
 await tap('#movePrivate')
 await p.locator('#observation #privacy').waitFor()
 assert(!await p.locator('#observation #includeNotes').isChecked())
 await p.locator('#observation #done').click()
 for(const key of archiveKeys)assert.equal(await data(key),null)
 await tap('[data-move=field]')
 await tap('#moveSave')
 await p.waitForSelector('#fieldSaveView')
 await tap('#fieldDepth summary')
 await tap('#nearHip')
 const view=await download('#fieldSaveView')
 await tap('#close')
 await move()
 await tap('[data-move=field]')
 await upload({...view,mesh:'0'.repeat(64)},false)
 assert.match(await p.innerText('#moveMessage'),/网格版本不符/)
 assert(await p.isHidden('#moveApply'))
 await upload(view)
 assert.match(await p.innerText('#moveMessage'),/坐骨神经/)
 await tap('#moveApply')
 await p.waitForSelector('#fieldSaveView')
 assert.match(await p.innerText('#fieldName'),/坐骨神经/)
 assert.match(await p.innerText('#fieldStatus'),/已按文件恢复/)
 assert.deepEqual(calls,[])
},{viewport:{width:360,height:730}})
