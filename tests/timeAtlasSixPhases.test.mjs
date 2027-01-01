import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {at,read,dateOf,clock} from '../src/timeAtlasCycles.js'
import {outlineContext as context,sixColumns,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,startPhases,enterLesson,changeOutline,outlineHtml,lessonKey} from '../src/timeAtlasSixOutlines.js'
import {scope,peaks,phaseTracks,scaleReadings} from '../src/timeAtlasSixPhases.js'
import {plan} from './test-plan.mjs'

const rows=['太阴','少阴','厥阴','少阳','太阳','阳明']
const slots=['亥子丑','子丑寅','丑寅卯','寅卯辰','巳午未','申酉戌']
const opposite=['巳午未',null,null,null,'亥子丑','寅卯辰']
const branches=[...'亥子丑寅卯辰巳午未申酉戌']
const gua='坤 复 临 泰 大壮 夬 乾 姤 遯 否 观 剥'.split(' ')
const day=['21:00–次日03:00','23:00–次日05:00','01:00–07:00','03:00–09:00','09:00–15:00','15:00–21:00']
const year=['十月至十二月','十一月至次年正月','十二月至次年二月','正月至三月','四月至六月','七月至九月']
const moon=['晦日前后','初一至上弦','初三以后约七天半','上弦附近','望日前后','下弦附近']
const places='气海 尾闾 背堂 玄枢 夹脊 陶道 玉枕 泥丸 明堂 膻中 中脘 神阙'.split(' ')
const press=(s,...events)=>events.reduce(changeOutline,s)
const view=(s,mask=false)=>outlineHtml(s,context,mask,false)
const open=(i=0,b='丑')=>startPhases(startOutline(context.find(b),rows[i]))
const value=(html,id,tag='span')=>{
 const parts=html.split('id="'+id+'"')
 assert.equal(parts.length,2,id)
 return parts[1].slice(parts[1].indexOf('>')+1).split('</'+tag+'>')[0].replace(/<[^>]*>/g,'').trim()
}
const keys=['scope','relative','scales','link']

// Each criterion is replayed against rendered controls below. Navigation
// assertions additionally run in the real shadow root in timeAtlasCheck.
for(const [i,key] of keys.entries())test('逐步回放 · '+key,()=>{
 const story=readFileSync(new URL('../user_stories/six-phases-'+key+'.md',import.meta.url),'utf8')
 const {steps}=JSON.parse(readFileSync(new URL('./six-phases-'+key+'.json',import.meta.url)))
 const criteria=[...story.matchAll(/^\d+\. \*\*(.+?)\*\*/gm)].map(m=>m[1])
 const states=new Map(),covered=new Set()
 let count=0
 for(const step of steps){
   const {state,event}=step.input
   const source=event&&states.get(state.$step.split('#')[0])
   const id=event?.target
   const entries=Object.entries(step.checks||{})
   for(const [name,checks] of entries){covered.add(name);count+=checks.length}
   const checks=entries.flatMap(([,c])=>c)
   if(id){
     assert.ok(view(source).includes('id="'+id+'"'),id)
     const host={phOutline:'六经提纲',phEvidence:'同症异机对读',phGates:'三阴三阳开合枢',phBack:'六经提纲',
       olGrid:'六经时相对读',olTime:'时序藏象',olYi:'十二消息',phMeasure:'月候单列'}[id]
     if(host){
       const t=read(at('2026-12-31','02:18'))
       const ms=['olTime','olYi'].includes(id)?takeSixTime(t,source.branch):t.ms
       assert.deepEqual(checks,[['html_text','span#phHost','=',host],['html_text','span#phClock','=',clock(ms)]])
       assert.equal(dateOf(ms),'2026-12-31')
       continue
     }
   }
   const s=event?press(source,id):open()
   states.set(step.id,s)
   const html=view(s)
   for(const [op,selector,eq,want] of checks){
     const [tag,item]=selector.split('#')
     const found=(html.match(new RegExp('<'+tag+' [^>]*id="'+item+'"','g'))||[]).length
     if(op==='html_exists')assert.equal(found,1,selector)
     else if(op==='html_count')assert.equal(found,want,selector)
     else{
       assert.equal(op,'html_text')
       assert.equal(eq,'=')
       assert.equal(value(html,item,tag),want,selector)
     }
   }
 }
 assert.deepEqual(covered,new Set(criteria))
 assert.equal(count,[29,45,39,29][i])
})

test('选取集合不同，全图和当前时辰保持不动',()=>{
 assert.deepEqual(scope,{cells:18,size:12,yin:5,yang:9,both:'寅卯',pairs:['子丑','丑寅','丑'],common:'丑'})
 assert.deepEqual(peaks(false),['丑','寅'])
 assert.deepEqual(peaks(true),['丑'])
 assert.deepEqual(sixColumns.map(c=>c.names.length),[1,2,3,3,2,1,1,1,1,1,1,1])
 for(const [j,b] of branches.entries()){
   const members=rows.filter((_,i)=>slots[i].includes(b))
   const s=press(open(),'phCol'+j)
   assert.equal(s.branch,b)
   assert.equal(s.name,members[0])
   const reduced=press(s,'phRange1')
   assert.deepEqual({...reduced,ends:false},s)
   const html=view(reduced)
   assert.equal(value(html,'phMembers'),members.join('、'))
   assert.equal(value(html,'phGua'),gua[j])
   for(const [i,name] of rows.entries()){
     const inColumn=members.includes(name)
     assert.equal(html.includes('id="phClue'+i+'"'),inColumn)
     const next=press(reduced,'phClue'+i)
     if(!inColumn){assert.equal(next,reduced);continue}
     assert.equal(value(view(next),'phReveal'),name)
     assert.equal(next.branch,b)
     assert.equal(press(next,'phMode1','phMode0').clue,null)
     const changed=press(next,'phCol'+((j+1)%12))
     assert.equal(changed.clue,null)
     assert.doesNotMatch(view(changed),/id="phReveal"/)
     for(const key of ['ol','gt','ev']){
       const lesson=enterLesson(key,next,context)
       assert.deepEqual([lessonKey(lesson),lesson.name,lesson.branch],[key,name,b])
       if(key==='ev'&&i===0)assert.deepEqual([lesson.topic,lesson.source],[1,1])
       if(key==='ol'&&i===2)assert.equal(lesson.clue,3)
     }
   }
 }
})

test('十八个试读位置逐一撤证，缺推演的三行绝不补画，日晡只指一处',()=>{
 for(const [i,name] of rows.entries())for(const [j,b] of [...slots[i]].entries()){
   const s=press(open(i,b),'phMode1')
   assert.equal(s.name,name)
   for(let mask=0;mask<8;mask++){
     let next=s
     for(const [k,id] of ['phDirect','phRelative','phCase'].entries())if(mask&(1<<k))next=press(next,id)
     const html=view(next),shown=i===5&&!(mask&4)
     const direct=mask&1?null:slots[i]
     const relative=mask&2?null:opposite[i]
     assert.deepEqual(phaseTracks(next),{slot:direct,opposite:relative,available:i===5,showCase:shown})
     const chart=html.split('<div class="phChart"')[1]?.split('class="phTrack')[0]||''
     const marks=[0,1,2].map(k=>(chart.match(new RegExp('<i class="phInk'+k+'"','g'))||[]).length)
     assert.deepEqual(marks,[direct?3:0,opposite[i]&&relative?3:0,shown?1:0])
     assert.equal(html.includes('id="phSlot"'),!!direct)
     assert.equal(html.includes('id="phOpposite"'),!(mask&2))
     if(!(mask&2))assert.equal(value(html,'phOpposite'),relative||'未列推演')
     assert.equal(html.includes('id="phCase"'),i===5)
     assert.equal(html.includes('id="phMark"'),shown)
     if(!shown){
       assert.doesNotMatch(html,/日晡|潮热|热势|腑实语境|还缺条件|申时参照|尚未作答/)
       assert.equal(press(next,'phAnswer1'),next)
     }else{
       assert.equal(value(html,'phAnswer0','button'),'足够')
       assert.equal(value(html,'phAnswer1','button'),'还缺条件')
       assert.equal(value(view(press(next,'phAnswer0')),'phMark'),'再想一想')
       const right=press(next,'phAnswer1')
       assert.equal(value(view(right),'phMark'),'答对了')
       assert.equal(press(right,'phCase','phCase').answer,null)
       assert.equal(press(right,'phDirect','phRelative').answer,1)
       for(const id of ['phName1','phMode2','olHour'+((j+1)%3)])assert.equal(press(right,id).answer,null,id)
     }
     assert.equal(next.branch,b)
     assert.doesNotMatch(html,/当治时|用药时刻|一定加重/)
   }
 }
})

test('日月年八种显隐 × 两份位置 × 遮挡 × 十八个位置，含跨日跨年',()=>{
 for(const [i,slot] of slots.entries())for(const b of slot){
   const s=press(open(i,b),'phMode2')
   const j=branches.indexOf(b),channel=sixColumns[j].hour.name
   for(const masked of [true,false])for(const map of [0,1])for(let mask=0;mask<8;mask++){
     let next=press(s,'phMap'+map)
     for(const [k,id] of ['phDay','phMoon','phYear'].entries())if(mask&(1<<k))next=press(next,id)
     const html=view(next,masked),visible=!(mask&1)
     const place=visible?(map?places[j]:masked?null:channel):null
     const expected={daily:visible?day[i]:null,lunar:mask&2?null:moon[i],annual:mask&4?null:year[i],place}
     assert.deepEqual(scaleReadings(next,context,masked),expected)
     for(const [key,v] of Object.entries(expected)){
       const id='ph'+key[0].toUpperCase()+key.slice(1)
       if(v)assert.equal(value(html,id),v)
       else assert(!html.includes('id="'+id+'"'))
     }
     assert.equal(html.includes(channel),place===channel)
     assert.equal(html.includes(places[j]),place===places[j])
     assert.equal(html.includes(day[i]),visible)
     assert.equal(html.includes(moon[i]),!(mask&2))
     assert.equal(html.includes(year[i]),!(mask&4))
     assert.equal(html.includes('id="phMeasure"'),visible&&!masked)
     if(!visible){
       assert.doesNotMatch(html,/id="(?:phBranch|phGua|phMap\d|olGrid|olTime|olYi|olHour\d)"|时辰换算|日中/)
       for(const id of ['olHour0','olHour1','phMap0','phMap1'])assert.equal(press(next,id),next)
     }
     if(mask&2)assert.doesNotMatch(html,/class="phMoons"|上弦|下弦|晦日|望日/)
     if(mask&4)assert.doesNotMatch(html,/月序对照|月序引申|夏季|次年/)
     assert.equal(next.branch,b)
     assert.match(html,new RegExp('直接所列 <b>'+slot+'</b>'))
   }
 }
})

test('全列进出时同名同支可复查，非法和跨读法事件无效',()=>{
 for(const [i,name] of rows.entries())for(const b of slots[i]){
   const s=open(i,b)
   for(const [j,slot] of slots.entries()){
     const next=press(s,'phName'+j)
     assert.equal(next.branch,slot.includes(b)?b:slot[0])
     for(const digit of [0,1,2])assert.equal(press(next,'olHour'+digit).branch,slot[digit])
   }
   for(const [j,col] of branches.entries()){
     const next=press(s,'phCol'+j)
     assert.equal(next.branch,col)
     assert.equal(next.name,slots[i].includes(col)?name:rows[slots.findIndex(t=>t.includes(col))])
   }
   for(let mode=0;mode<3;mode++){
     const m=press(s,'phMode'+mode)
     for(const id of [null,'constructor','phName6','phCase0','phCol12','phCol01','phClue-1','phRange2','phDay1','phMap2','phMode3','phAnswer2','evCol4','gtMask','olHour3','olExtra','toString','<script>']){
       assert.equal(press(m,id),m)
     }
     if(mode!==0)for(const id of ['phCol0','phClue2','phRange1'])assert.equal(press(m,id),m)
     if(mode!==1)for(const id of ['phCase','phDirect','phAnswer1','phRelative'])assert.equal(press(m,id),m)
     if(mode!==2)for(const id of ['phMap1','phDay','phYear','phMoon'])assert.equal(press(m,id),m)
   }
   const unknown=startOutline(context.find(b),'<script>')
   assert.equal(unknown.name,context.find(b).names[0])
 }
})

test('课件独立加载，显隐不从本地研读记录读取文本，增量映射覆盖每份材料',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert(!Object.keys(metafile.inputs).some(p=>p.includes('SixPhases')))
 const {sixOutlines}=await import('../src/timeAtlasSeminars.js')
 assert.equal(sixOutlines.startPhases,startPhases)
 for(const [i,b] of slots.entries())for(const branch of b)for(let mode=0;mode<3;mode++){
   const s=press(open(i,branch),'phMode'+mode)
   const privateData={title:'仅限本地的样例标题',author:'仅限本地的样例署名',excerpt:'仅限本地的样例段落'}
   const loaded=outlineHtml({...s,extra:privateData},{...context,reading:privateData},false,false)
   assert.equal(loaded,view(s))
   assert.doesNotMatch(loaded,/仅限本地|ISBN|file:\/\/|\/Users\/|<script|<img|data-study|data-source|data-share|data-book/)
 }
 for(const path of ['src/timeAtlasSixPhases.js','src/timeAtlasSixPhasesStyle.js','src/timeAtlasSixPhasesView.js',
  'prompts/six-phases.prompt.md','prompts/views/six-phases__board.ui.svg','.pdd/cards/six-phases.prompt.svg',
  '.pdd/records/prompts/six-phases.json',...keys.flatMap(k=>['user_stories/six-phases-'+k+'.md','tests/six-phases-'+k+'.json'])]){
   const result=plan('changed',[path])
   assert.deepEqual(result.unmapped,[],path)
   for(const key of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(result.keys.includes(key),path+' · '+key)
 }
})
