import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {versePair} from '../src/versePairs.js'
await preview(async({p,tap,shot,wait})=>{
 const go=async q=>{
   await tap('#findAtlas')
   await p.fill('#findInput',q)
   await tap('#findOption0')
 }
 for(const i of [0,1,2,3,4,5,6]){
   await go(versePair(i,'zh-CN').title)
   assert.equal(await p.inputValue('#verseSet'),String(i))
   await tap('#close')
 }
 await go('从腕后直出次指内廉')
 assert.equal(await p.innerText('#reading h3'),'從腕後直出次指內廉')
 await go('闭藏')
 assert.equal(await p.innerText('#seasonCulture b'),'「閉藏」')
 await tap('#findAtlas')
 await p.fill('#findInput','原典对读')
 assert.equal(await p.locator('#findList [role=option]').count(),7)
 assert(await p.evaluate(()=>document.getElementById('finder').scrollWidth<=innerWidth))
 await wait(300);await shot('culture-finder')
},{viewport:{width:320,height:640}})
