import test from 'node:test'
import assert from 'node:assert/strict'
import {sheet,checked,reviewNeeds,tasks,conflict,countPeople} from '../tools/field-study.mjs'
import {pairStats,journeyStats,journeyText,fieldPhase} from '../tools/field-journey.mjs'
import {openStudy,reviewFile,reviewRows} from '../tools/field-review.mjs'
import {legacyStudy} from './legacyStudy.mjs'
test('首日求助零次与空白分开，侧别和七日回访按实际观察任务计数',()=>{
 const d=sheet('v','h'),[a,b,c,e,f]=d.people
 assert(journeyText(d,tasks).join('').includes('首日求助 未观察'))
 Object.assign(a,{helps:0,side:1,pair:1,peer:1,verse:1,barrier:2,return:1,original:1,recall:2,week:1,reopen:1,restore:1})
 Object.assign(b,{helps:3,side:2,pair:2,peer:2,barrier:2,return:2,original:2,recall:1,week:2,reopen:2})
 Object.assign(c,{side:4,barrier:3,return:3,week:3})
 Object.assign(e,{recall:1,resume:1,original:1,week:2,restore:1})
 Object.assign(f,{week:1})
 assert.equal(checked(d,'v','h'),d)
 assert.equal(countPeople(d).resumeKnown,0)
 assert.deepEqual(journeyStats(d),{helps:[3,2],wrong:[2,3],unresolved:1,paired:2,verse:[1,1],peer:[1,2],original:[1,2],recall:[1,2],
   week:[2,5],reopen:[1,2],restore:[1,1],pending:[4],blockers:[[2,2],[3,1]]})
 assert.match(journeyText(d,tasks).join(''),/找入口 2 人.*转动模型 1 人/)
 assert.deepEqual(['helps','resume','restore','motion'].map(fieldPhase),['first','next','week','feedback'])
 for(const key of ['original','recall','resume','reopen','restore']){
   c[key]=1
   assert.match(conflict(d),/试用 3/)
   assert.throws(()=>checked(d,'v','h'))
   c[key]=0
 }
})
test('旧档可以续记，旧档没有填写的设备与回访不可自动通过',async()=>{
 for(const v of [1,2,3]){
   const d=legacyStudy('v','h',v)
   d.people[0].explain=2
   if(v===3)d.people[0].course=d.people[1].course=3
   const migrated=checked(d,'v','h')
   assert.equal(migrated.people[0].explain,2)
   assert.equal(migrated.people[0].course,v===3?3:0)
   assert.equal(migrated.people[0].helps,null)
   assert.equal(migrated.phones.ios.readyMs,null)
   assert(reviewNeeds(migrated).unknown.some(s=>s.includes('实扫整组')))
   if(v===3){
     const rows=reviewRows(reviewNeeds(migrated))
     const file=await reviewFile(d,rows,'v','h')
     assert.deepEqual((await openStudy(file,'v','h')).study,migrated)
   }
   d.phones.ios.groupQr=1
   assert.throws(()=>checked(d,'v','h'))
 }
})
test('拒收新增字段的越界值和额外身份，新增项目遇阻时不自动认定设备通过',()=>{
 for(const patch of [{helps:-1},{helps:1000},{helps:1.2},{helps:'0'},{side:5},{verse:-1},{week:4},{person:'NAME'}]){
   const d=sheet('v','h');Object.assign(d.people[0],patch)
   assert.throws(()=>checked(d,'v','h'))
 }
 for(const patch of [{wristMs:0},{readyMs:600001},{groupQr:5},{video:null},{archive:3.5},{url:'private'}]){
   const d=sheet('v','h');Object.assign(d.phones.ios,patch)
   assert.throws(()=>checked(d,'v','h'))
 }
 const d=sheet('v','h')
 Object.assign(d.phones.ios,{groupQr:2,sheet:3})
 assert.deepEqual(reviewNeeds(d).issues,['iPhone 实扫整组并核对顺序'])
 assert(reviewNeeds(d).unknown.includes('iPhone 离线打开图文页'))
})

test('对读仅统计首日已存书签且回访者，不把未观察当作失败',()=>{
 const d=sheet('v','h'),[a,b,c,e]=d.people
 Object.assign(a,{findPair:1,drawing:2,bookmark:1,readPeer:1,return:1,continuePair:1,week:2,restorePair:3})
 Object.assign(b,{findPair:3,drawing:1,bookmark:2,return:2,continuePair:3})
 Object.assign(c,{return:1,continuePair:1,restorePair:1})
 Object.assign(e,{bookmark:1,return:1,week:2,restorePair:1})
 assert.deepEqual(pairStats(d),{find:[1,2],drawing:[1,2],peer:[1,1],bookmark:[2,3],next:[1,2],week:[1,2],pending:[3]})
 assert.equal(checked(d,'v','h'),d)
 c.week=3
 assert.throws(()=>checked(d,'v','h'))
 c.week=0;c.return=3
 assert.throws(()=>checked(d,'v','h'))
})
test('第四版匿名表保留旧值，追加对读字段均未观察，兼容含复查文件',async()=>{
 const d=legacyStudy('v','h',4)
 d.people[0].helps=0
 d.people[0].pair=1
 d.people[0].course=d.people[1].course=2
 d.phones.ios.paste=1
 const migrated=checked(d,'v','h')
 assert.equal(migrated.people[0].pair,1)
 assert.equal(migrated.people[0].helps,0)
 assert.equal(migrated.people[0].findPair,0)
 assert.equal(migrated.phones.ios.paste,1)
 assert.equal(migrated.phones.ios.pairLink,0)
 const rows=reviewRows(reviewNeeds(migrated))
 const file=await reviewFile(d,rows,'v','h')
 assert.deepEqual((await openStudy(file,'v','h')).study,migrated)
})

test('第五版匿名表不会自动填入新实机与回访结果',()=>{
 const old=legacyStudy('v','h',5)
 old.people[1].bookmark=2
 old.phones.ios.pairSheet=1
 const data=checked(old,'v','h')
 assert.equal(data.format,'guanluo-study/6')
 assert.equal(data.people[1].bookmark,2)
 assert.equal(data.phones.ios.pairSheet,1)
 assert.equal(data.people[1].sameNext,0)
 assert.equal(data.phones.ios.pageCode,0)
 data.phones.android.coldPair=2
 assert(reviewNeeds(data).issues.some(s=>s.includes('离线重启')))
 Object.assign(data.people[1],{return:3,sameNext:1})
 assert.throws(()=>checked(data,'v','h'))
})
