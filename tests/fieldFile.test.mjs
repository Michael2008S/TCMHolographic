import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {fieldModel,oppositeField} from '../src/fieldModel.js'
import {fieldFileLimit,writeFieldView,readFieldView,fittedViewZoom} from '../src/fieldFile.js'
const {items}=fieldModel(gunzipSync(readFileSync('data/za-field.bin')))
const view={current:items[0],pin:null,visible:new Set(['artery','vein']),solo:false,all:false,alpha:14,back:true,
 camera:{target:[0.4,.512,0],direction:[.6,0,-.8],zoom:12.051,aspect:1.34}}
test('每个来源编号都能带另一侧、图层及镜头完整回读',()=>{
 for(const p of items){
   const expected={...view,current:p,pin:oppositeField(items,p)}
   const text=writeFieldView(items,{...expected,query:'private search',title:'private author'})
   assert(!text.includes('private'))
   assert(text.length<fieldFileLimit)
   assert.deepEqual(readFieldView(items,text),expected)
 }
 assert.equal(readFieldView(items,writeFieldView(items,{...view,pin:view.current})).pin,view.current)
 assert.equal(items.filter(p=>p.side&&!oppositeField(items,p)).length,4)
})
test('拒绝越界视图、未知部件、跨网格、隐含字段和过大文件',()=>{
 const data=JSON.parse(writeFieldView(items,view))
 for(const patch of [
   {pin:''},{focus:1},{focus:'0'},{pin:'__proto__'},{mesh:'old'},{format:'guanluo-field/2'},{note:'test'},
   {alpha:3},{alpha:100.5},{layers:['nerve','nerve']},{layers:['toString']},{layers:[['muscle']]},
   {solo:true,all:true},{back:'false'},{aspect:0},{target:[2,0,0]},{direction:[1,1,0]},
   {direction:[0,0]},{target:['0',0,0]},{zoom:231},{zoom:.4},{zoom:null},{target:undefined}
 ])assert.throws(()=>readFieldView(items,JSON.stringify({...data,...patch})),JSON.stringify(patch))
 for(const s of ['','{}','null','[]','[',null,' '.repeat(fieldFileLimit)+JSON.stringify(data)])assert.throws(()=>readFieldView(items,s))
 assert.equal(fittedViewZoom(10,2,1),5)
 assert.equal(fittedViewZoom(10,1,2),10)
 assert.equal(fittedViewZoom(1,4,1),.65)
})
