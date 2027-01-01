import test from 'node:test'
import assert from 'node:assert/strict'
import {at,read,clock,dateOf} from '../src/timeAtlasCycles.js'
import {sixColumns,takeSixTime,outlineContext} from '../src/timeAtlasSixWindows.js'
import {outlines} from '../src/timeAtlasSixOutlinesData.js'
import {startOutline,changeOutline,meaning,outlineHtml} from '../src/timeAtlasSixOutlines.js'
import {sixNames} from '../src/timeAtlasBookSixNames.js'
import {kin} from '../src/timeAtlasYiModel.js'
import {build} from 'esbuild'

test('首屏依赖不含提纲讲解，课件独立加载且只使用宿主的经脉和时序',async()=>{
 const bundle=async entry=>Object.keys((await build({entryPoints:[entry],metafile:true,bundle:true,
   write:false,format:'esm',external:['./timeAtlasSeminars.js']})).metafile.inputs)
 const entry=await bundle('src/timeAtlasSixWindows.js')
 assert.deepEqual(entry.filter(p=>p.includes('SixOutlines')),[])
 const lesson=await bundle('src/timeAtlasSixOutlines.js')
 assert.ok(lesson.includes('src/timeAtlasSixOutlinesData.js'))
 assert.deepEqual(lesson.filter(p=>!/^src\/(?:timeAtlasSix\w+|relations)\.js$/.test(p)),[])
 const {sixOutlines}=await import('../src/timeAtlasSeminars.js')
 assert.equal(sixOutlines.outlineHtml,outlineHtml)
})

const expected=[
 ['太阴','亥子丑','水与土','手太阴肺经 · 足太阴脾经','肺 · 脾','太阴湿土','巽 · 长女',6,1,'不渴'],
 ['少阴','子丑寅','水火相济','手少阴心经 · 足少阴肾经','心 · 肾','少阴君火','离 · 中女',3,2,'心烦'],
 ['厥阴','丑寅卯','交尽','手厥阴心包经 · 足厥阴肝经','心包 · 肝','厥阴风木','兑 · 少女',6,0,'前情各异'],
 ['少阳','寅卯辰','阳气初生','手少阳三焦经 · 足少阳胆经','三焦 · 胆','少阳相火','艮 · 少男',3,2,'弦细'],
 ['太阳','巳午未','日','手太阳小肠经 · 足太阳膀胱经','小肠 · 膀胱','太阳寒水','震 · 长男',3,0,'汗出'],
 ['阳明','申酉戌','两阳合明','手阳明大肠经 · 足阳明胃经','大肠 · 胃','阳明燥金','坎 · 中男',3,1,'脾约']
]
const find=b=>sixColumns.find(c=>c.branch===b)
const show=(s,masked=false)=>outlineHtml(s,outlineContext,masked,true)
const act=(s,...ids)=>ids.reduce(changeOutline,s)

test('chou-entry / switch-name / trial-grid · 全部列与六行互换，保留共同支，换行只清本题',()=>{
 assert.equal(startOutline(find('丑')).name,'太阴')
 assert.equal(startOutline(find('寅')).name,'少阴')
 for(const c of sixColumns){
  const original=startOutline(c)
  assert.equal(original.name,expected.find(([,slot])=>slot.includes(c.branch))[0])
  for(const [i,[name,slot]] of expected.entries()){
   const branch=slot.includes(c.branch)?c.branch:slot[0]
   const direct=startOutline(c,name)
   assert.deepEqual([direct.name,direct.branch],[name,branch])
   assert.deepEqual(changeOutline(original,'olName'+i),direct)
   for(let j=0;j<3;j++){
    const s=act(direct,'olHour'+j,'olClue1','olTab1','olLens4','olTab2','olExtra','olAnswer0')
    assert.deepEqual([s.branch,s.clue,s.lens,s.tab,s.extra,s.choice],[slot[j],1,4,2,true,0])
    assert.deepEqual(act(s,'olName'+i,'olTab0','olTab2'),s)
    for(const [k,[other,to]] of expected.entries()){
     if(k===i)continue
     assert.deepEqual(changeOutline(s,'olName'+k),
       {name:other,branch:to.includes(slot[j])?slot[j]:to[0],tab:2,clue:0,lens:4,extra:false,choice:null})
    }
   }
  }
 }
})

test('hour-return / zi-day · 18 个时相从全天进入，跨支同日、同支留分，试读保留原时刻',()=>{
 const date='2026-09-25'
 for(let h=0;h<24;h++){
  const original=String(h).padStart(2,'0')+':37'
  const t=read(at(date,original)),entry=find(t.hour.label[0])
  for(const [name,slot] of expected)for(let j=0;j<3;j++){
   const s=changeOutline(startOutline(entry,name),'olHour'+j)
   assert.equal(clock(t.ms),original)
   const ms=takeSixTime(t,s.branch)
   assert.equal(dateOf(ms),date)
   const hour='子丑寅卯辰巳午未申酉戌亥'.indexOf(slot[j])*2
   assert.equal(clock(ms),(h+1)%24===hour||h===hour?original:String(hour).padStart(2,'0')+':00')
  }
 }
})

test('two-meanings / family-bridge · 36 种读法、24 条线索，遮住经脉时无文字或读屏残留',()=>{
 for(const [name,slot,root,routes,organs,qi,rank,n] of expected){
  const entry=startOutline(find(slot[0]),name)
  const d=outlines[name]
  assert.equal(d.clues.length,n)
  for(const [i,[label,content]] of d.clues.entries()){
   const html=show(changeOutline(entry,'olClue'+i))
   assert.ok(html.includes(label)&&html.includes(content))
   assert.ok(!html.includes(d.extra))
  }
  for(const [lens,value] of [root,routes,organs,qi,rank,name+'病'].entries()){
   assert.equal(meaning(name,lens,false,outlineContext)[0],value)
   const s=act(entry,'olTab1','olLens'+lens)
   const html=show(s)
   assert.ok(html.includes('<span id="olValue">'+value+'</span>'))
   assert.ok(html.includes('id="olFamily"'))
   assert.doesNotMatch(show(s,true),/[手足](?:太阴|少阴|厥阴|少阳|太阳|阳明).{1,2}经|◆/)
   if(lens===1)assert.match(show(s,true),/已遮住/)
  }
 }
})

test('evidence-layers / correct-reading · 撤下补充，逐题更改答案，反馈与理由独立',()=>{
 for(const [name,,,,,,,n,correct,extra] of expected){
  const d=outlines[name]
  const s=act(startOutline(find('丑'),name),'olClue'+(n-1),'olTab2')
  assert.equal(s.choice,null)
  assert.match(show(s),/id="olMark">尚未作答</)
  // A question can mention a term (such as 不渴) without revealing the extra passage.
  assert.ok(!show(s).includes(d.extra))
  assert.doesNotMatch(show(s),/id="olAdded"/)
  const more=changeOutline(s,'olExtra')
  const content=show(more)
  assert.equal(content.match(/<p id="olAdded">/g).length,1)
  for(const line of [d.summary,d.regroup,d.inference,d.extra])assert.ok(content.includes(line),name+' '+line)
  assert.ok(d.extra.includes(extra))
  assert.deepEqual(changeOutline(more,'olExtra'),s)
  let current=more
  for(const i of [(correct+1)%3,(correct+2)%3,correct]){
   current=changeOutline(current,'olAnswer'+i)
   const html=show(current)
   assert.ok(html.includes('<span id="olMark">'+(i===correct?'答对了':'再辨一层')+'</span>'))
   assert.ok(html.includes('<p id="olReason">'+d.quiz[2]+'</p>'))
   assert.deepEqual(act(current,'olTab0','olTab2'),current)
  }
  assert.ok(!show(changeOutline(current,'olExtra')).includes(d.extra))
 }
})

test('back-origin · 课内四页保留经名，非法入口、跨页动作与越界序号不改作答',()=>{
 for(const [termNo,name] of ['太阳','阳明','少阳','太阴','少阴','厥阴'].entries()){
  for(const tab of [0,1,2,3]){
   const s={...sixNames.initial,termNo,tab,use:1}
   const c={yi:{kin},channels:Object.fromEntries(kin.flatMap(k=>k.slice(3).map(id=>[id,{index:0}]))),network:{main:['示意']}}
   const {controls}=sixNames.render(s,c)
   assert.ok(controls.includes('data-six-outline="'+name+'"'))
   assert.equal((controls.match(/data-six-outline/g)||[]).length,1)
  }
 }
 const initial=startOutline(find('丑'),'少阴')
 for(const bad of ['constructor','__proto__','<img>','少阴病','',null,0])assert.equal(startOutline(find('丑'),bad).name,'太阴')
 for(const id of ['olLens2','olAnswer0','olExtra','olHour3','olTab3','olName6','olClue3','olTab02','olName-1','<script>'])
  assert.equal(changeOutline(initial,id),initial)
})
