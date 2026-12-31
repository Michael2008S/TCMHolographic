import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {at,read,clock} from '../src/timeAtlasCycles.js'
import {outlineContext,sixColumns,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,changeOutline,outlineHtml} from '../src/timeAtlasSixOutlines.js'
import {startEvidence,changeEvidence,readEvidence,judgeEvidence} from '../src/timeAtlasSixEvidence.js'
import {plan} from './test-plan.mjs'
import {readFileSync} from 'node:fs'

const {find}=outlineContext
const open=(name,branch='丑')=>startEvidence(startOutline(find(branch),name))
const act=(s,...ids)=>ids.reduce(changeEvidence,s)
const html=s=>outlineHtml(s,outlineContext,true,true)
const names=['太阴','少阴','厥阴','少阳','太阳','阳明']
const slots=['亥子丑','子丑寅','丑寅卯','寅卯辰','巳午未','申酉戌']
const drink=()=>act(open(),'evTopic1')
const verdict=(s,choice)=>judgeEvidence(act(s,'evAnswer'+choice)).mark
const cells=(s,n=s.name)=>readEvidence(s,n).cells

test('food-entry / example-scope / separate-hunger · 未述、无意愿、吃不下与食后条件',()=>{
 const initial=open()
 assert.deepEqual([initial.name,initial.topic,initial.branch,initial.peer],['太阴',0,'丑','厥阴'])
 assert.deepEqual(cells(initial),['未述','未述','吃不下','未述'])
 const peer=act(initial,'evPeer')
 assert.deepEqual(peer,{...initial,peer:'少阳'})
 const example=act(peer,'evRow3')
 assert.equal(readEvidence(example).source,'另段举例')
 assert.deepEqual(cells(example),['未述','不想吃','未述','未述'])
 assert.equal(verdict(example,1),'再读一遍')
 assert.equal(verdict(act(example,'evAnswer1'),2),'答对了')
 const third=act(example,'evRow2')
 assert.deepEqual([third.name,third.peer,third.choice],['厥阴','少阳',null])
 assert.deepEqual(cells(third),['有饥感','不想吃','未述','有前提'])
 assert.equal(verdict(third,0),'答对了')
 assert.match(html(third),/吐蛔/)
 assert.doesNotMatch(html(act(third,'evCol3')),/吐蛔/)
})

test('hide-hunger / reveal-one · 只余意愿时两段都不愿吃，不泄露原判语或饥感',()=>{
 const hidden=act(open('厥阴'),'evAnswer0','evCol0')
 assert.equal(hidden.choice,null)
 assert.deepEqual(cells(hidden),['已遮','不想吃','未述','有前提'])
 assert.equal(readEvidence(hidden).supported,false)
 assert.equal(readEvidence(hidden,'少阳').supported,true)
 assert.equal(verdict(hidden,2),'答对了')
 assert.equal(judgeEvidence(hidden).mark,'尚未作答')
 const one=act(hidden,'evAll','evAll','evCol1')
 assert.equal(one.cover,'1011')
 assert.deepEqual(cells(one),cells(one,'少阳'))
 assert.equal(verdict(act(one,'evNext'),1),'答对了')
 assert.doesNotMatch(html(one),/吐蛔|吃不下|答对了/)
 assert.equal(act(one,'evAll').cover,'0000')
})

test('thirst-entry / source-switch · 三种太阴段落互斥，假设不能倒填事实',()=>{
 const initial=drink()
 assert.deepEqual([initial.topic,initial.peer,initial.source],[1,'少阴',0])
 assert.equal(cells(initial)[0],'未述')
 assert.equal(cells(initial,'少阴')[0],'口渴')
 assert.equal(verdict(initial,2),'答对了')
 const other=act(initial,'evSource1','evAnswer1')
 assert.equal(cells(other)[0],'不渴')
 assert.equal(judgeEvidence(other).mark,'答对了')
 const conditional=act(other,'evSource2')
 assert.deepEqual(cells(conditional).slice(0,2),['若渴','不想饮'])
 assert.equal(conditional.choice,null)
 assert.equal(verdict(conditional,2),'答对了')
 assert.equal(verdict(act(conditional,'evNext'),1),'答对了')
 assert.equal(verdict(act(conditional,'evNext','evCol0'),2),'答对了')
 assert.doesNotMatch(html(conditional),/不渴/)
 assert.doesNotMatch(html(act(conditional,'evSource0')),/若渴|不想饮|不渴/)
})

test('companion / after-drink / three-yang · 收回一项只改变依赖该项的解释',()=>{
 const focus=act(drink(),'evRow1')
 assert.deepEqual(cells(focus),['口渴','未述','未述','未述','小便色白'])
 assert.equal(readEvidence(focus).supported,true)
 const less=act(focus,'evCol4')
 assert.equal(readEvidence(less).supported,false)
 assert.equal(cells(less)[0],'口渴')
 assert.doesNotMatch(html(less),/小便色白|排尿不畅|寒热胸胁|热汗脉/)
 const last=act(less,'evRow2')
 assert.deepEqual(cells(last),['口渴','未述','未述','又渴','已遮'])
 assert.equal(readEvidence(last).supported,true)
 const after=act(last,'evNext','evNext','evNext')
 assert.equal(judgeEvidence(after).claim,'这里说饮水后又渴。')
 assert.equal(verdict(after,0),'答对了')
 assert.match(html(last),/不能.*归入厥阴/)
 assert.equal(readEvidence(act(last,'evCol3')).supported,false)
 const all=act(last,'evAll')
 assert.deepEqual(['太阳','少阳','阳明'].map(n=>cells(all,n)[4]),['排尿不畅','寒热胸胁','热汗脉'])
 const amount=act(all,'evRow5','evNext','evNext')
 assert.equal(cells(amount)[2],'欲多饮')
 assert.equal(verdict(amount,2),'答对了')
 assert.doesNotMatch(html(act(amount,'evCol1')),/欲多饮|想多喝/)
})

test('pair-trial / grid-return / day-and-clock / same-hour / cancel-trial · 按支试读，原提纲和宿主不动',()=>{
 const outline=['olTab2','olExtra','olAnswer1'].reduce(changeOutline,startOutline(find('丑')))
 const before={...outline},entry=startEvidence(outline)
 const pair=act(entry,'evPeer','evRow2')
 assert.deepEqual([pair.branch,find(pair.branch).gua],['丑','临'])
 const yang=act(pair,'evTopic1','evRow5')
 const zi=act(drink(),'evRow1','olHour0')
 assert.deepEqual([yang.branch,find(yang.branch).gua,zi.branch,find(zi.branch).gua],['申','否','子','复'])
 for(const [s,from,to] of [[yang,'02:00','16:00'],[yang,'15:37','15:37'],[zi,'02:00','00:00']]){
   const host=read(at('2026-12-05',from))
   assert.equal(clock(takeSixTime(host,s.branch)),to)
   assert.equal(clock(host.ms),from)
 }
 assert.deepEqual(outline,before)
 assert.equal(act(entry,'evRow3').branch,'寅')
 assert.equal(act(yang,'evTopic0').name,'少阳')
 assert.equal(act(open('少阴'),'evTopic0').name,'太阴')
 assert.equal(act(open('少阴','寅'),'evTopic0').name,'少阳')
})

test('首屏不带练习，专题、场景与离线联动均纳入增量映射',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert.ok(!Object.keys(metafile.inputs).some(p=>p.includes('SixEvidence')))
 const {sixOutlines}=await import('../src/timeAtlasSeminars.js')
 assert.equal(sixOutlines.startEvidence,startEvidence)
 for(const p of ['src/timeAtlasSixEvidence.js','src/timeAtlasSixEvidenceData.js','src/timeAtlasSixEvidenceStyle.js','prompts/six-evidence.prompt.md','prompts/views/six-evidence__board.ui.svg','user_stories/six-evidence-food.md','tests/six-evidence-link.json','tests/six-evidence-thirst.json','.pdd/cards/six-evidence.prompt.svg','.pdd/records/prompts/six-evidence.json']){
   const {keys,unmapped}=plan('changed',[p])
   assert.deepEqual(unmapped,[],p)
   for(const key of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert.ok(keys.includes(key),p+': '+key)
 }
})

// Independent answers, in column order. 0 supports, 1 contradicts, 2 is open.
// Exhaust every column mask and all three choices, including changes of scope.
test('所有材料 × 全部遮挡组合 × 全部问题 · 撤证、理由、答案及可逆操作',()=>{
 const cases=[
   [0,'少阳',0,'2122',[1]],[0,'太阴',0,'2212',[2]],[0,'厥阴',0,'0120',[0,1]],
   [1,'太阳',0,'02220',[0,4]],[1,'阳明',0,'00220',[0,4]],[1,'少阳',0,'02220',[0,4]],
   [1,'太阴',0,'22220',[]],[1,'太阴',1,'12220',[0,4]],[1,'太阴',2,'21222',[0,1]],
   [1,'少阴',0,'02220',[0,4]],[1,'厥阴',0,'02202',[0,3]]
 ]
 let variations=0,checks=0
 for(const [topic,name,source,answers,needs] of cases){
   const entry=act(open(name),'evTopic'+topic,'evSource'+source)
   const length=answers.length
   for(let mask=0;mask<2**length;mask++){
     let s=entry
     for(let i=0;i<length;i++)if(mask&(1<<i))s=act(s,'evCol'+i)
     const hidden=i=>!!(mask&(1<<i))
     const tag=[topic,name,source,mask].join('/')
     const row=readEvidence(s)
     assert.equal(row.supported,!!needs.length&&!needs.some(hidden),tag)
     if(topic&&name==='太阴')assert.equal(row.source,['提纲','另段','比较限定'][source])
     else assert.equal(row.source,readEvidence(entry).source)
     const output=html(s)
     assert.equal((output.match(/>已遮<\/span>/g)||[]).length,(topic?6:3)*[...s.cover].filter(v=>v==='1').length)
     assert.doesNotMatch(output,/undefined|\[object Object\]|NaN|<script|手厥阴心包经|足少阳胆经|诊断结果|用药建议/)
     if(topic&&hidden(4))assert.doesNotMatch(output,/色白|排尿不畅|脉浮|枢转|下焦|洪大|热汗脉|寒热胸胁/)
     if(topic&&hidden(3))assert.doesNotMatch(output,/能饮|饮后又渴|木助润养/)
     if(!topic&&hidden(0))assert.doesNotMatch(output,/有饥感|已经感到饿/)
     if(!topic&&hidden(2))assert.doesNotMatch(output,/吃不下|脾胃能否容纳/)
     const first=s
     for(let i=0;i<length;i++){
       assert.equal(s.field,i)
       assert.equal(s.choice,null)
       assert.equal(cells(s)[i]==='已遮',hidden(i))
       const expected=hidden(i)||source===2&&i===1&&hidden(0)?2:+answers[i]
       for(let answer=0;answer<3;answer++){
         const pick=act(s,'evAnswer'+answer)
         const j=judgeEvidence(pick)
         assert.equal(j.mark,answer===expected?'答对了':'再读一遍',tag+' column '+i+' choice '+answer)
         if(hidden(i))assert.match(j.reason,/遮/)
         assert.equal(act(pick,'evCol'+i).choice,null)
         assert.equal(act(pick,'evAll').choice,null)
         assert.equal(act(pick,'evPeer').choice,answer)
         assert.equal(act(pick,'olHour1').choice,answer)
         checks++
       }
       s=act(s,'evAnswer0','evNext')
     }
     assert.deepEqual(s,first)
     variations++
   }
 }
 assert.deepEqual([variations,checks],[304,4416])
})

test('十二支逐列进入，六行切换与参照轮换，跨题材不沿用遮挡',()=>{
 for(const column of sixColumns)for(const [index,name] of names.entries()){
   const entry=startEvidence(startOutline(column,name))
   const expected=slots[index].includes(column.branch)?column.branch:slots[index][0]
   assert.equal(entry.branch,expected)
   assert.equal(entry.name,name)
   assert.equal(entry.topic,[0,2,3].includes(index)?0:1)
   for(const topic of [0,1]){
     const s=act(entry,'evTopic'+topic,'evAll','evAnswer2')
     const allowed=topic?[0,1,2,3,4,5]:[0,2,3]
     const refs=new Set()
     let next=s
     for(let k=1;k<allowed.length;k++){
       assert.notEqual(next.name,next.peer)
       refs.add(next.peer)
       next=act(next,'evPeer')
     }
     assert.deepEqual(next,s)
     assert.equal(refs.size,allowed.length-1)
     for(const [k,to] of names.entries()){
       const t=act(s,'evRow'+k)
       if(!allowed.includes(k)||to===s.name)assert.equal(t,s)
       else{
         assert.equal(t.name,to)
         assert.equal(t.branch,slots[k].includes(s.branch)?s.branch:slots[k][0])
         assert.equal(t.choice,null)
         assert.equal(t.cover,s.cover)
       }
     }
     for(const id of ['evSource5','evRow6','evCol9','evAnswer3','olHour3','evTopic2','evCol01','evCol-1','olExtra','olName0','toString','<script>'])assert.equal(act(s,id),s)
     const other=act(s,'evTopic'+(1-topic))
     assert.deepEqual([other.cover,other.choice,other.source,other.field],[topic?'0000':'00000',null,0,0])
   }
 }
})

test('三个已验证场景的逐步操作和可见文字与实际课件一致',()=>{
 // Host navigation and exit focus are checked by timeAtlasCheck in Chrome.
 const exits=new Set(['evBack','evOutline','olTime','olGrid','olYi','olFamily'])
 let count=0
 for(const key of ['food','link','thirst']){
   const cases=JSON.parse(readFileSync(new URL('./six-evidence-'+key+'.json',import.meta.url)))
   const states=new Map()
   for(const step of cases.steps){
     const {state,event}=step.input
     const from=event&&states.get(state.$step.split('#')[0])
     if(event&&exits.has(event.target)){
       assert.ok(html(from).includes('id="'+event.target+'"'))
       continue
     }
     if(event)assert.ok(html(from).includes('id="'+event.target+'"'),step.id)
     const next=event?changeOutline(from,event.target):open(state.name,state.branch)
     states.set(step.id,next)
     const body=html(next)
     for(const [op,key,relation,want] of Object.values(step.checks||{}).flat()){
       if(op==='result')assert.equal(next[key.slice(7)],want,step.id)
       else{
         const [tag,id]=key.split('#')
         assert.match(body,new RegExp('<'+tag+' [^>]*id="'+id+'"'),step.id)
         if(op==='html_text'){
           const text=body.split('id="'+id+'"')[1].split('</'+tag+'>')[0].split('>').slice(1).join('>')
           assert.equal(text,want,step.id+' '+id)
         }else assert.equal(op,'html_exists')
       }
       if(op!=='html_exists')assert.equal(relation,'=')
       count++
     }
   }
 }
 assert.equal(count,77) // remaining 17 check host navigation in the browser
})

test('同有自利时比较渴感，撤去兼见后撤回共同前情，作答可回查题干',()=>{
 const pair=act(drink(),'evSource1','evRow1')
 assert.match(html(pair),/同有自利/)
 const hidden=html(act(pair,'evCol4'))
 assert.doesNotMatch(hidden,/同有自利|小便色白/)
 assert.match(hidden,/aria-labelledby="evClaim" aria-describedby="evMark evReason"/)
 assert.match(hidden,/id="evClaim"/)
})
