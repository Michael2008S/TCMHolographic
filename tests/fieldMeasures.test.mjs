import test from 'node:test'
import assert from 'node:assert/strict'
import {readingsFile,previewReadings} from '../tools/field-measures.mjs'
const value={format:'guanluo-draws/1',version:'v',build:'h',times:[1260,4860,2300],rates:[25,null,60,59]}
test('同构建数值文件只带三项时间与四档结果，保留未测且不含设备及人工判断',()=>{
 const a=readingsFile(value,'v','h')
 assert.deepEqual(a,{ms:1260,wristMs:4860,readyMs:2300,eco:25,smooth:null,high:60,ultra:59})
 assert.match(previewReadings(a,'android'),/Android.*流畅 未测.*清空/)
 for(const v of [null,{},[],{...value,version:'x'},{...value,build:'x'},{...value,format:'unsupported'},{...value,identity:'secret'},
   {...value,times:[100,1,0]},{...value,times:[1260,1259,100]},{...value,times:[1260,null,1.2]},
   {...value,rates:[25,50,30,52]},{...value,rates:[12,23,24]},{...value,rates:[,1,2,3]},
   {...value,rates:['12',35,60,60]},{...value,rates:[null,null,null,null],times:[null,null,null]}]){
   assert.throws(()=>readingsFile(v,'v','h'))
 }
})
