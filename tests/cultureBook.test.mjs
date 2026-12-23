import test from 'node:test'
import assert from 'node:assert/strict'
import {cultureBook} from '../src/cultureBook.js'
import {wristHash} from '../src/wristLink.js'
import {stopCode} from '../src/courseStop.js'
import {wristGlosses} from '../src/wristGuide.js'
import {motionLesson} from '../src/motionLesson.js'
const qr=()=> 'data:image/png;base64,AA=='
test('六幅腕后与二尖瓣双向离线读本仅由本机目录重建，静态保留正文',()=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   for(const side of ['L','R'])for(const reverse of [true,false])for(let step=0;step<6;step++){
     const code=wristHash({side,reverse,step}),html=cultureBook(code,lang,qr)
     assert(html.includes(code))
     assert(html.includes('<article><h2>'+(step+1)+' · '))
     assert.equal(html.match(/<article>/g).length,6)
     for(const g of wristGlosses(lang))assert(html.includes(g.note))
   }
   for(const [from,to] of [[0,2],[3,2],[2,3],[2,0],[1,2],[2,1]]){
     const code=stopCode('cardiac',from,to)
     if(!code)continue
     const html=cultureBook(code,lang,qr),steps=motionLesson('cardiac',lang).steps
     assert(html.includes(code)&&html.includes(steps[from].hash))
     assert(html.indexOf(steps[from].text)<html.indexOf(steps[to].text))
     assert.equal(html.match(/<article>/g).length,2)
     assert.doesNotMatch(html,/localStorage|fetch\(|<iframe|<script src|undefined/)
   }
 }
 for(const code of ['PRIVATE',stopCode('cage',0,1),stopCode('cardiac',0),wristHash({side:'R',reverse:true,step:0})+'?key'])assert.throws(()=>cultureBook(code,'en',qr))
})

import {readPublicInput} from '../src/deckLink.js'
import {passageCode} from '../src/culturePosition.js'
import {pairIds} from '../src/verseCatalog.js'
import {keysForPair} from '../src/versePlaces.js'
import {seasonPlace} from '../src/seasonPlaces.js'
test('三类阅读位置只交接已知词位、篇章和读序，拒绝追加字段',()=>{
 const entries=pairIds.flatMap((pair,i)=>keysForPair(i).map(gloss=>({pair,gloss,plain:false,sources:3,mode:'source',...(!i?{side:'R'}:{})})))
 for(const at of [0,1])entries.push(seasonPlace(1,'shape',at,1,6),seasonPlace(3,'opening',at))
 for(const p of entries){
   const code=passageCode(p)
   assert.deepEqual(readPublicInput(code).place,p)
   assert.equal(readPublicInput(code+'/private'),null)
   assert.throws(()=>passageCode({...p,secret:1}))
 }
 assert.equal(readPublicInput(passageCode(entries[0]).replace('/thumb/','/lu-thumb/')),null)
})
test('每幅导出编号可独立返回该幅，另保留原读本起点',()=>{
 for(const side of ['L','R'])for(const reverse of [true,false])for(let step=0;step<6;step++){
   const code=wristHash({side,reverse,step}),html=cultureBook(code,'en',qr)
   const pages=[...html.matchAll(/<samp [^>]+>([^<]+)<\/samp>/g)]
   assert.equal(pages.length,6)
   pages.forEach(([,value],n)=>assert.equal(value,wristHash({side,reverse,step:(step+n)%6})))
 }
 const html=cultureBook(stopCode('cardiac',3,2),'en',qr)
 assert(html.includes(stopCode('cardiac',2,3)))
})
test('从节气进入四季再定位，保留原入口并区分直接在节气页定位',()=>{
 for(let i=0;i<24;i++){
   const season=Math.floor(i/6)
   const p=seasonPlace(season,'opening',1,2,null,i)
   const code=passageCode(p)
   assert.deepEqual(readPublicInput(code).place,p)
   assert.notEqual(code,passageCode(seasonPlace(season,'opening',1,2,i)))
   assert.equal(readPublicInput(code.replace('/t'+i+'/', '/t0'+i+'/')),null)
   assert.throws(()=>passageCode({...p,via:(i+6)%24}))
   assert.throws(()=>passageCode({...p,term:i}))
 }
})
