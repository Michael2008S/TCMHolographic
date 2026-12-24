import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,empty,validate,retestList} from '../tools/functional-cases.mjs'
import {sheet,checked,countPeople} from '../tools/field-study.mjs'

test('逐项功能表绑定构建与完整条目，拒绝跨构建、缺项、任意文字与未定义状态',()=>{
 const data=empty('3.6','1234')
 assert.equal(cases.length,332)
 for(const [v,n] of [['481',3],['49',2],['410',2],['4101',4],['411',12],['412',16],['4121',4],['413',12],['414',8],['4141',4],['415',4],['416',4],['4161',4],['417',4],['418',4],['4181',4],['419',4],['420',4],['4201',5],['4210',5],['4220',5],['4221',5],['4230',5],['4240',5],['4241',5],['4250',5],['4260',5],['4261',5],['4270',5],['4280',5],['4281',5],['4290',5],['4300',5],['4301',5],['4310',5],['4320',5],['4321',5],['4330',5],['4340',5],['4341',5],['4350',5],['4360',5]])assert.equal(cases.filter(([key])=>key.startsWith(v+'-')).length,n,v)
 for(const row of cases)assert(row.length===4&&row.every(v=>typeof v==='string'&&v.length>0),row[0])
 assert.equal(cases.filter(([key])=>key.startsWith('48-')).length,8)
 assert.equal(cases.filter(([key])=>key.startsWith('47-')).length,7)
 assert.equal(cases.filter(([key])=>key.startsWith('461-')).length,6)
 assert.equal(cases.filter(([key])=>key.startsWith('46-')).length,6)
 assert.equal(cases.filter(([key])=>key.startsWith('45-')).length,4)
 assert.equal(cases.filter(([key])=>key.startsWith('441-')).length,3)
 for(const prefix of ['421-','43-','44-'])assert.equal(cases.filter(([id])=>id.startsWith(prefix)).length,3)
 assert.equal(cases.filter(([key])=>key.startsWith('42-')).length,5)
 assert.equal(cases.filter(([key])=>key.startsWith('41-')).length,4)
 assert.equal(cases.filter(([key])=>key.startsWith('401-')).length,3)
 assert.equal(cases.filter(([key])=>key.startsWith('40-')).length,10)
 assert.equal(cases.filter(([key])=>key.startsWith('39-')).length,5)
 assert.equal(cases.filter(([key])=>key.startsWith('38-')).length,12)
 assert.equal(new Set(cases.map(([key])=>key)).size,cases.length)
 assert.equal(Object.keys(data.results).length,cases.length)
 assert.equal(validate(data,'3.6','1234'),data)
 assert.throws(()=>validate(data,'3.6','5678'))
 for(const invalid of [null,{},[],{...data,extra:'个人信息'},{...data,context:-1},{...data,results:{...data.results,'34-side':4}},{...data,results:{...data.results,'35-home':'通过'}}]){
   assert.throws(()=>validate(invalid,'3.6','1234'))
 }
 delete data.results['36-update']
 assert.throws(()=>validate(data,'3.6','1234'))
})

test('试用表只按完整任务计算独立完成，次日分开计数，未观察不进分母',()=>{
 const data=sheet('test','id')
 assert.deepEqual(countPeople(data),{observed:0,independent:0,nextKnown:0,voluntary:0,resumeKnown:0,resume:0})
 for(const p of data.people)Object.assign(p,{wrist:1,explain:1,link:1,peer:1})
 Object.assign(data.people[3],{return:1,resume:1})
 Object.assign(data.people[4],{peer:2,return:2})
 assert.deepEqual(countPeople(checked(data,'test','id')),{observed:5,independent:4,nextKnown:2,voluntary:1,resumeKnown:1,resume:1})
})
test('拒绝跨版本、缺项、虚假数值和附带自由文本的表单',()=>{
 for(const mutate of [d=>d.version='another',d=>d.build='different',d=>d.phones.ios.serial='imei',d=>d.phones.android.ms=-1,d=>d.people[0].name='a',
   d=>d.people[0].peer='yes',d=>d.people.length--,d=>delete d.phones.ios.qr]){
   const d=sheet('v','id');mutate(d)
   assert.throws(()=>checked(d,'v','id'))
 }
})

test('复测清单只导出实际登记的问题与受限条件，绑定原构建，拒绝私有字段',()=>{
 const row=empty('4.26','a123')
 const list=()=>retestList(row,'4.26','a123')
 assert.equal(list(),'')
 Object.assign(row.results,{'4260-check':1,'4260-space':2,'4260-media':3})
 assert.match(list(),/a123[\s\S]+4260-space.*不符合[\s\S]+4260-media.*条件不足/)
 assert.doesNotMatch(list(),/4260-check|4260-return/)
 assert.throws(()=>retestList(row,'4.26','a124'))
 row.name='私有字段'
 assert.throws(list)
})

test('阻断复测与缺少条件分别列出，记录原始版本、构建与条目',()=>{
 const row=empty('4.28','abcde')
 assert.equal(retestList(row,'4.28','abcde'),'')
 Object.assign(row.results,{'4280-audit':3,'4280-phone':2})
 const list=retestList(row,'4.28','abcde')
 assert.ok(list.includes('4.28 / abcde / 4280-audit'))
 assert.match(list,/阻断与修复责任/)
 assert.match(list,/缺少的设备/)
 assert.doesNotMatch(list,/4280-move/)
})
