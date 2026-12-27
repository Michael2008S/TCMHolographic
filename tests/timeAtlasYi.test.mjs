import test from 'node:test'
import assert from 'node:assert/strict'
import * as yi from '../src/timeAtlasYiModel.js'
import {lessons} from '../src/timeAtlasYiFigures.js'

test('V5.7 先下后上，六个位置与三对呼应分别判断',()=>{
 assert.deepEqual(yi.forms.slice(0,2),['101010','010101'])
 for(const gua of [0,1]){
   const seq=yi.forms[gua]
   assert.deepEqual(yi.matches(seq),Array(6).fill(!gua))
   assert.deepEqual(yi.echoes(seq),[true,true,true])
   for(let layer=0;layer<4;layer++){
     const v=lessons[0].figure({gua,layer})
     assert.deepEqual(v.lights.map(l=>l[0]),['heart','kidneys'])
     assert.doesNotMatch(v.diagram+v.read+v.controls+v.refs,/undefined|NaN|file:|\/Users\//)
     if(layer===1||layer===2)assert(v.diagram.includes((gua?0:6)+' 爻当位　·　3 对相应'))
   }
 }
})

test('V5.8 两张方位图能按卦追踪或按方向锁定，形体不套五行表',()=>{
 assert.equal(yi.direction[2],'南')
 assert.equal(yi.early[2],'乾')
 assert.equal(yi.later[2],'离')
 for(const lens of [0,1,2])for(let dir=0;dir<8;dir++){
   const g=yi.grid(lens)[dir],target=yi.switchDirection(dir,lens,1,true)
   assert.equal(yi.grid(1)[target],g)
   assert.equal(yi.switchDirection(dir,lens,0,false),dir)
   const view=lessons[1].figure({lens,dir,hold:1})
   assert.doesNotMatch(view.diagram+view.read,/undefined|NaN/)
   assert.equal((view.diagram.match(/data-yi="dir"/g)||[]).length,8)
   if(lens===2){
     assert.deepEqual(view.spot[0],yi.locks[g])
     assert.equal(view.lights.length,0)
   }else assert.equal(view.lights[0][0],yi.organIDs[dir])
 }
 assert.equal(yi.physical.离,'目')
 assert.equal(yi.organs[2],'心')
})

import {hours,at,read,setHour} from '../src/timeAtlasCycles.js'

test('V5.9 逐时同支查经，正反向一致，十二步换爻与月序相互独立',()=>{
 const base=read(at('2026-09-25','04:00')),figure=lessons[2].figure
 assert.equal(yi.cycleAt(base),'泰')
 for(let i=0;i<12;i++){
   const current=yi.stamp(i),before=yi.stamp(i-1)
   assert.equal([...current].filter((v,k)=>v!==before[k]).length,1)
   assert.notEqual(current[i%6],before[i%6])
   assert.equal(yi.stamp(yi.opposite(i)),[...current].map(v=>v==='1'?'0':'1').join(''))
   const h=yi.hourAt(i),time=read(setHour(base,h))
   assert.equal(yi.indexAt(time),i)
   const v=figure({scale:0,step:9},time)
   assert.deepEqual(v.routes,[hours[h].id])
   assert(v.fighead.includes(yi.cycle[i]))
   assert(v.read.includes(hours[h].name))
   const month=figure({scale:1,step:i},base)
   assert.deepEqual(month.routes,[])
   assert(month.fighead.includes(yi.months[i]+'月'))
   assert.doesNotMatch(month.diagram+v.read,/undefined|NaN/)
 }
 for(const [clock,g] of [['22:59','坤'],['23:00','复'],['00:59','复'],['01:00','临'],['11:00','姤']]){
   assert.equal(yi.cycleAt(read(at('2026-09-25',clock))),g)
 }
})

import {organs as pairs} from '../src/relations.js'

test('V5.10 六子排行独立于观络表里，十二经均能由手、足进入',()=>{
 const ids=new Set()
 assert.deepEqual(yi.twin,[4,3,5,1,0,2])
 for(let family=0;family<6;family++)for(const limb of [0,1])for(const rule of [0,1]){
   const v=lessons[3].figure({family,limb,rule})
   const [a,b]=v.routes
   ids.add(a)
   assert.equal(a,yi.kin[family][limb+3])
   assert.equal(yi.twin[yi.twin[family]],family)
   if(rule)assert(pairs.some(r=>[r[3],r[4]].includes(a)&&[r[3],r[4]].includes(b)&&a!==b))
   else assert.equal(b,yi.kin[(family+3)%6][limb+3])
   for(const id of [a,b]){
     const name=hours.find(h=>h.id===id).name
     assert.equal(name[0],limb?'足':'手')
     assert(v.legend.includes(name))
     assert(v.read.includes(name))
   }
 }
 assert.deepEqual(ids,new Set(hours.map(h=>h.id)))
})

test('V5.11 四方、中央分别读，三组升降都显示双方',()=>{
 const figure=lessons[4].figure
 for(const unit of [0,1])for(let phase=0;phase<=4;phase++){
   const v=figure({axis:0,unit,phase})
   assert.equal(v.lights[0][0],['liver','heart','lungs','kidneys','spleen'][phase])
   assert.equal(v.lights.length,phase===4?2:1)
   assert.doesNotMatch(v.diagram+v.read+v.refs,/undefined|NaN|id="sky"/)
 }
 for(const [a,ids] of [['heart','kidneys'],['liver','lungs'],['spleen','digestive']].entries()){
   const v=figure({axis:a+1,flow:1})
   assert.deepEqual(v.lights.map(l=>l[0]),ids)
   assert.equal((v.diagram.match(/yiFlow/g)||[]).length,2)
   assert.equal(figure({axis:a+1,flow:0}).diagram,v.diagram)
 }
})

import {gua,begin,change,describe,changed} from '../src/timeAtlasYiLab.js'

test('V5.12 六十四种上下卦组合、384 次单爻变和三种可逆变化',()=>{
 const numbers=new Set(),names=new Set()
 for(const [a,low] of gua.entries())for(const [b,high] of gua.entries()){
   const seq=yi.hex(low,high),v=describe(seq)
   assert.equal(v.low,low)
   assert.equal(v.high,high)
   numbers.add(v.number)
   names.add(v.name)
   let track=change(change(begin(),'lower',a),'upper',b)
   assert.equal(track.trail.at(-1).seq,seq)
   const view=lessons[5].figure({track,playing:false})
   assert.equal((view.diagram.match(/data-yi="flip"/g)||[]).length,6)
   assert.doesNotMatch(view.controls+view.read+view.diagram+view.fighead,/undefined|NaN/)
   assert.equal(view.lights.length,yi.forms.slice(0,2).includes(seq)?2:0)
   for(let i=0;i<6;i++){
     const result=change(track,'flip',i)
     assert.equal(changed(seq,result.trail.at(-1).seq).length,1)
     assert.notEqual(seq[i],result.trail.at(-1).seq[i])
     assert.equal(change(result,'flip',i).trail.at(-1).seq,seq)
   }
   for(let op=0;op<3;op++){
     const x=change(track,'operation',op)
     assert.equal(change(x,'operation',op).trail.at(-1).seq,seq)
   }
 }
 assert.equal(names.size,64)
 assert.deepEqual([...numbers].sort((a,b)=>a-b),Array.from({length:64},(_,i)=>i+1))
 for(let i=0;i<12;i++)assert.equal(describe(yi.stamp(i)).name,yi.cycle[i])
})
test('V5.12 泰否与既未济对读，从历史分叉保持起点',()=>{
 assert.deepEqual(yi.forms.map(g=>describe(g).number),[63,64,11,12])
 assert.deepEqual(yi.forms.map(g=>describe(g).right.filter(Boolean).length),[6,0,4,2])
 const orig=change(begin(),'operation',0)
 assert.equal(orig.trail[1].seq,yi.forms[1])
 const prev={...orig,cursor:0}
 const next=change(prev,'flip',0)
 assert.equal(next.trail.length,2)
 assert.equal(describe(next.trail[1].seq).name,'蹇')
 assert.equal(orig.trail[0].seq,next.trail[0].seq)
 assert.equal(change(begin('111000'),'operation',3).trail[1].seq,'110100')
 assert.equal(change(next,'carry',yi.stamp(2)).trail[2].seq,yi.forms[2])
})
