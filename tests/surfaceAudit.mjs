import {chromium} from './chrome.mjs'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {attachDraft} from '../tools/center-draft.mjs'
import {collect} from '../tools/atlas-anchors.mjs'
import {pointTasks} from '../tools/atlas-tasks.mjs'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 await mkdir('.work/next',{recursive:true})
 const p=await browser.newPage({viewport:{width:1150,height:860},offline:true})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(new URL('../release/review/surface.html',import.meta.url).href)
 assert.equal(await p.locator('#task option').count(),63)
 assert.match(await p.innerText('#item'),/BL59.*3.223.*2.612/)
 for(const [key,n] of [['急弯',44],['镜像',1],['穿模',2],['悬空',16],['remaining',1]]){
   await p.selectOption('#category',key)
   assert.equal(await p.locator('#task option').count(),n)
 }
 for(const mode of ['paths','ankle']){
   await p.click('#'+mode)
   if(mode==='paths')await p.click('#next')
   else assert.match(await p.innerText('#fibula'),/FJ3260[\s\S]*FJ3366/)
   await p.click('#versionOpen')
   await p.waitForSelector('#versions[open]')
   const screen=()=>p.locator('#versionCanvas').screenshot()
   const detail=await screen()
   await p.screenshot({path:'.work/next/surface-'+mode+'.png'})
   await p.click('#versionReset')
   assert(!detail.equals(await screen()))
   await p.click('#versionClose')
   const download=p.waitForEvent('download')
   await p.click('#export')
   const draft=JSON.parse(await readFile(await (await download).path(),'utf8'))
   const anchors=collect(),work={anchors,tasks:pointTasks(anchors)}
   attachDraft(work,draft)
   assert.equal(draft.samples.length,104)
   assert.deepEqual(Object.keys(draft.notes),mode==='ankle'?['BL59_L','BL59_R']:[])
 }
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 await p.setViewportSize({width:320,height:568})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await p.click('#versionOpen')
 assert(await p.evaluate(()=>{const d=document.querySelector('#versions');return d.scrollWidth<=d.clientWidth+1}))
 assert.deepEqual(errors,[])
 console.log('离线体表双视图与两套待审草案已验证')
}finally{await browser.close()}
