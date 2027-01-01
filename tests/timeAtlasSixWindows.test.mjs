import test from 'node:test'
import assert from 'node:assert/strict'
import {at,clock,dateOf,read,branches} from '../src/timeAtlasCycles.js'
import {sixNames} from '../src/timeAtlasBookSixNames.js'
import {sixColumns,compareSix,takeSixTime,sixColumnLabel} from '../src/timeAtlasSixWindows.js'
import {lessons} from '../src/timeAtlasYiFigures.js'
import {build} from 'esbuild'

// Independent expected order, using 亥 as the left edge to avoid wrapping 太阴.
const expected=[
 ['亥','太阴','手少阳三焦经','坤','22:00'],
 ['子','太阴、少阴','足少阳胆经','复','00:00'],
 ['丑','太阴、少阴、厥阴','足厥阴肝经','临','02:00'],
 ['寅','少阴、厥阴、少阳','手太阴肺经','泰','04:00'],
 ['卯','厥阴、少阳','手阳明大肠经','大壮','06:00'],
 ['辰','少阳','足阳明胃经','夬','08:00'],
 ['巳','太阳','足太阴脾经','乾','10:00'],
 ['午','太阳','手少阴心经','姤','12:00'],
 ['未','太阳','手太阳小肠经','遯','14:00'],
 ['申','阳明','足太阳膀胱经','否','16:00'],
 ['酉','阳明','足少阴肾经','观','18:00'],
 ['戌','阳明','手厥阴心包经','剥','20:00']
]

test('六经研习课件只引入时段表，不把时钟、经脉和对读界面打入延迟加载的课件',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasBookSixNames.js'],metafile:true,write:false,bundle:true,format:'esm'})
 const paths=Object.keys(metafile.inputs)
 assert.deepEqual(paths.filter(p=>/\/(?:timeAtlas(?:Cycles|SixWindows)|hours|routes)\.js$/.test(p)),[])
})
test('read-chou / hide-route / reveal-route · 18 格、三阴交叠和两处同名均可独立核对',()=>{
 assert.equal(sixColumns.length,12)
 assert.equal(sixColumns.flatMap(c=>c.names).length,18)
 assert.deepEqual(sixColumns.filter(c=>c.match).map(c=>c.branch+c.match),['丑厥阴','未太阳'])
 assert.deepEqual(sixColumns.filter(c=>c.names.every(n=>n.endsWith('阴'))&&c.names.length===3).map(c=>c.branch),['丑'])
 for(const [i,[br,names,route,gua]] of expected.entries()){
   const c=sixColumns[i]
   assert.deepEqual([c.branch,c.names.join('、'),c.hour.name,c.gua],[br,names,route,gua])
   assert.ok(sixColumnLabel(c,false).includes(route))
   assert.doesNotMatch(sixColumnLabel(c,true),/同名|配经|[手足].+经/)
   assert.ok(sixColumnLabel(c,true).includes(names))
 }
})

test('pin-chou · 144 对参照有方向，不把同条数当成同组成',()=>{
 for(const [a,from] of expected)for(const [b,to] of expected){
   const l=from.split('、'),r=to.split('、')
   const diff=compareSix(a,b)
   assert.deepEqual(diff.shared,l.filter(n=>r.includes(n)))
   assert.deepEqual(diff.enter,r.filter(n=>!l.includes(n)))
   assert.deepEqual(diff.leave,l.filter(n=>!r.includes(n)))
 }
})

test('study-origin · 六类沿用原题边界，换段后入口不串行',()=>{
 const slots=['巳午未','申酉戌','寅卯辰','亥子丑','子丑寅','丑寅卯']
 for(const [termNo,row] of slots.entries())for(const outside of [0,1]){
   const v=sixNames.render({...sixNames.initial,tab:3,termNo,outside},{})
   assert.ok(v.plot.includes(row[0]+'至'+row[2]))
   assert.ok(v.controls.includes('data-six-open="'+row[0]+'"'))
   assert.equal(sixColumns.filter(c=>c.names.includes(v.title.slice(0,2))).map(c=>c.branch).join(''),row)
 }
})

test('zi-to-yi / shen-to-time / same-minute · 逐分钟、日期边界和同支留分',()=>{
 for(const date of ['1984-01-01','2026-09-25','2083-12-31']){
   for(let minute=0;minute<1440;minute++){
     const t=read(at(date,'00:00')+minute*60000)
     const pos=Math.floor((minute+60)/120)%12
     const br=branches[pos]
     assert.equal(takeSixTime(t,br),t.ms)
     if(minute%60!==0)continue
     for(const [branch,,route,gua,center] of expected){
       const ms=takeSixTime(t,branch)
       assert.equal(dateOf(ms),date)
       assert.equal(clock(ms),branch===br?clock(t.ms):center)
       const day=read(ms)
       assert.equal(day.hour.name,route)
       assert.equal(lessons[2].figure({scale:0,step:0},day).fighead,'十二消息 · '+branch+'时 · '+gua)
     }
   }
 }
 const t=read(at('2026-09-25','15:37'))
 for(const invalid of ['','寅卯','<script>',null,1,undefined])assert.equal(takeSixTime(t,invalid),t.ms)
})
