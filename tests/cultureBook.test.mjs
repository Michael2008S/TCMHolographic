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
