import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {outlineContext,sixColumns,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,startGates,changeOutline,outlineHtml} from '../src/timeAtlasSixOutlines.js'
import {gateRelation,gateDestination} from '../src/timeAtlasSixGates.js'
import {at,read,clock} from '../src/timeAtlasCycles.js'
import {plan} from './test-plan.mjs'

const names=['太阴','少阴','厥阴','少阳','太阳','阳明']
const slots=['亥子丑','子丑寅','丑寅卯','寅卯辰','巳午未','申酉戌']
const open=(name,branch='丑')=>startGates(startOutline(outlineContext.find(branch),name))
const press=(s,...ids)=>ids.reduce(changeOutline,s)
const view=(s,mask=false)=>outlineHtml(s,outlineContext,mask,false)
const relation=(s,mask=false)=>gateRelation(s,outlineContext,mask)
const text=(html,tag,id)=>{
 const start=html.split('id="'+id+'"')[1]
 assert.ok(start,'missing '+id)
 return start.slice(start.indexOf('>')+1).split('</'+tag+'>')[0].replace(/<[^>]*>/g,'')
}

// Each assertion comes from the independently checked scenario. The host exits
// themselves run against the visible clock, grid and original dialog in Chrome.
test('三组已验证的操作逐项对应到原生课件，跨课按钮交给浏览器实测',()=>{
 const hosts=new Set(['gtBack','gtOutline','gtEvidence','olGrid','olFamily','gtMotion','olTime','olYi'])
 let count=0,exits=0
 for(const key of ['roles','relation','link']){
   const {steps}=JSON.parse(readFileSync(new URL('./six-gates-'+key+'.json',import.meta.url)))
   const states=new Map()
   for(const step of steps){
     const {state,event}=step.input
     const from=event&&states.get(state.$step.split('#')[0])
     const checks=Object.values(step.checks).flat()
     if(event){
       assert.ok(view(from).includes('id="'+event.target+'"'),step.id)
       if(hosts.has(event.target)){exits+=checks.length;continue}
     }
     const s=event?press(from,event.target):{...open(),clock:'02:18'}
     states.set(step.id,s)
     const html=view(s)
     for(const [op,selector,cmp,want] of checks){
       const [tag,id]=selector.split('#')
       if(op==='result')assert.equal(s[selector.slice(7)],want,step.id)
       else if(op==='html_count')assert.equal(html.split('id="'+id+'"').length-1,want,id)
       else{
         assert.match(html,new RegExp('<'+tag+' [^>]*id="'+id+'"'),step.id)
         if(op==='html_text')assert.equal(text(html,tag,id),want,step.id+' '+id)
         else assert.equal(op,'html_exists')
       }
       if(op!=='html_exists')assert.equal(cmp,'=')
       count++
     }
   }
 }
 assert.equal(count+exits,107)
 assert.equal(exits,26)
})

test('read-roles / single-word / two-openings · 只给一个开字时，撤下整张图和辅助信息',()=>{
 const initial=open()
 const wrong=press(initial,'gtAnswer1')
 assert.equal(wrong.open,false)
 assert.doesNotMatch(view(wrong),/id="gtYang"|启动收藏|收束释放/)
 const loaded=press(initial,'gtAnswer0','gtExample')
 const mask=press(loaded,'gtMask')
 assert.doesNotMatch(view(mask),/太阳|阳明|少阳|太阴|少阴|厥阴|释放|收藏|临卦|丑时|答对了|id="olHour|id="gtOutline/)
 for(const id of ['gtMode1','gtClose','gtAnswer0','gtName2','olHour0','gtFlow1','gtCheck0','gtExample'])assert.equal(press(mask,id),mask)
 assert.match(view(press(mask,'gtGuess0')),/再想一想/)
 assert.deepEqual(press(mask,'gtGuess1','gtMask'),loaded)
})

test('two-pivots / first-turn / second-turn / no-invented-turn · 两处有向交接与两枢各自的作用范围',()=>{
 const expected=['阳明合 → 太阴开','枢调本组','厥阴合 → 太阳开','枢调本组','厥阴合 → 太阳开','阳明合 → 太阴开']
 for(const [i,n] of names.entries()){
   const closed=press(open(n),'gtMode1')
   assert.equal(relation(closed).pair,'先辨两个开')
   assert.equal(press(closed,'gtFlow1','gtCheck1'),closed)
   const active=press(closed,'gtAnswer0')
   assert.equal(relation(active).pair,expected[i])
   assert.equal(active.turn,[0,null,1,null,1,0][i])
   assert.equal(view(active).includes('id="gtArrow"'),active.turn!==null)
   assert.equal(relation(press(active,'gtMode0')).pair,['厥阴','太阴、厥阴','太阴','太阳、阳明','阳明','太阳'][i])
   const example=press(active,'gtMode0','gtExample')
   assert.match(view(example),/id="gtExampleText"/)
   assert.equal(press(example,'gtMode2').example,false)
   const changed=press(example,'gtName'+(i+1)%6)
   assert.doesNotMatch(view(changed),/id="gtExampleText"/)
   const replay=press(active,'gtFlow1','gtCheck0','gtCheck1','gtFlow0')
   assert.equal(replay.name,n)
   assert.equal(replay.branch,active.branch)
   assert.equal(relation(replay).pair,expected[0])
   assert.equal(press(replay,'gtMode2').check,null)
   assert.equal(press(replay,'gtMode0').turn,null)
   assert.doesNotMatch(view(press(replay,'gtClose')),/id="gtArrow"|id="gtYang"|启动收藏|收束释放|答对了|id="gtExampleText"/)
 }
})

test('withdraw-reading · 撤回解释时保留未答判语，重开练习后试读或换经不再折叠',()=>{
 const folded=press(open(),'gtAnswer0','gtExample','gtClose')
 assert.equal(text(view(folded),'span','gtMark'),'尚未作答')
 assert.doesNotMatch(view(folded),/释放|收藏|id="gtExampleText"|id="gtAnswer|<details/)
 const question=press(folded,'gtRetry','gtName4','olHour2')
 assert.equal((view(question).match(/id="gtAnswer\d"/g)||[]).length,3,'重开后保留全部三个选项')
 const retried=press(question,'gtAnswer1')
 assert.match(view(retried),/再想一想/)
 assert.match(view(retried),/aria-label="太阴，开，与主读同字"/)
 assert.equal(press(retried,'gtAnswer0').open,true)
 assert.equal(press(folded,'gtMode1','gtAnswer1','gtMode0').folded,false)
 assert.equal(press(folded,'gtMask','gtRetry','gtMask').folded,true)
})

test('different-rule / change-subject · 六种主读分别查手足、表里、排行、同名，时相遮挡优先',()=>{
 const rank=['太阴长女 · 太阳长男','少阴中女 · 阳明中男','厥阴少女 · 少阳少男','少阳少男 · 厥阴少女','太阳长男 · 太阴长女','阳明中男 · 少阴中女']
 const paired=[5,4,3,2,1,0]
 const channels=[
   ['手太阴肺经','足太阴脾经'],['手少阴心经','足少阴肾经'],['手厥阴心包经','足厥阴肝经'],
   ['手少阳三焦经','足少阳胆经'],['手太阳小肠经','足太阳膀胱经'],['手阳明大肠经','足阳明胃经']]
 for(const [i,name] of names.entries()){
   const entry=open(name)
   const pending=press(entry,'gtMode2')
   assert.equal(relation(pending).pair,'先选手足')
   assert.doesNotMatch(view(pending),/class="gtTwin"|手太阳小肠经/)
   const alias=press(entry,'gtMode4')
   assert.equal(relation(alias).pair,channels[i].join('、'))
   assert.doesNotMatch(view(alias),/<svg|class="gtArrowLine"/)
   for(const side of [0,1]){
     const s=press(pending,'gtLimb'+side)
     assert.equal(relation(s).pair,channels[i][side]+' ↔ '+channels[paired[i]][side])
     assert.deepEqual(gateDestination(s),{rule:1,limb:side,motion:4})
     assert.equal(gateDestination(s,true).rule,0)
     for(const other of [s,alias]){
       assert.equal(relation(other,true).pair,'配经已遮住')
       assert.doesNotMatch(view(other,true),/手(?:太|少|阳|厥)|足(?:太|少|阳|厥)|id="gtLimb|class="gtTwin"/)
     }
     const ranked=press(s,'gtMode3')
     assert.equal(relation(ranked).pair,rank[i])
     assert.equal(gateDestination(ranked).rule,0)
     assert.doesNotMatch(view(ranked),/class="gtTwin"|class="gtArrowLine"/)
     assert.equal(press(ranked,'gtMode2').limb,side)
   }
 }
})

test('shared-hour / grid-trial / local-links · 逐支切换同组、交接、表里、排行、同名，保持上下文',()=>{
 let cases=0
 for(const column of sixColumns){
   assert.equal(open(null,column.branch).name,names.find((_,i)=>slots[i].includes(column.branch)))
   for(const [i,name] of names.entries()){
     const initial=Object.freeze(open(name,column.branch))
     const branch=slots[i].includes(column.branch)?column.branch:slots[i][0]
     assert.equal(initial.branch,branch)
     for(let mode=0;mode<5;mode++){
       const s=press(initial,'gtAnswer0','gtMode'+mode)
       assert.equal(s.branch,branch)
       for(const [j,to] of names.entries()){
         const next=press(s,'gtName'+j)
         assert.equal(next.name,to)
         assert.equal(next.branch,slots[j].includes(branch)?branch:slots[j][0])
         assert.equal(next.mode,mode)
         assert.equal(initial.name,name)
         for(const [k,b] of [...slots[j]].entries()){
           const trial=press(next,'olHour'+k)
           assert.deepEqual(trial,{...next,branch:b})
           assert.deepEqual(relation(trial),relation(next))
           cases++
         }
       }
       const mask=press(s,'gtMask')
       assert.deepEqual(press(mask,'gtGuess0','gtMask'),s)
       assert.doesNotMatch(view(mask),/gtName\d|id="gtBranch"|id="gtPair"|id="gtArrow"|id="olGrid"/)
       for(const id of ['gtMode5','gtName6','gtName00','gtLimb8','gtGuess0','gtAnswer4','gtFlow2','gtCheck7','olHour3','olTab2','evTopic1','constructor','<script>'])assert.equal(press(s,id),s)
     }
   }
 }
 assert.equal(cases,6480)
})

test('carry-time / midnight · 试读只查地支，同支留分，换支使用当日时辰中心',()=>{
 const host=read(at('2026-12-31','02:18'))
 for(const [name,slot,expected] of [['太阴',1,'00:00'],['阳明',0,'16:00'],['厥阴',0,'02:18'],['厥阴',2,'06:00']]){
   const s=press(open(name),'olHour'+slot)
   assert.equal(clock(takeSixTime(host,s.branch)),expected)
   assert.equal(clock(host.ms),'02:18')
   const turn=press(s,'gtAnswer0','gtMode1','gtFlow0')
   assert.equal(gateDestination(turn).motion,3)
   assert.equal(gateDestination(press(turn,'gtFlow1')).motion,2)
   assert.equal(gateDestination(press(turn,'gtMode2')).motion,4)
 }
})

test('开合枢随课件装载，公开材料、故事与原生改动命中相同增量范围',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert.ok(!Object.keys(metafile.inputs).some(p=>p.includes('SixGates')))
 const {sixOutlines}=await import('../src/timeAtlasSeminars.js')
 assert.equal(sixOutlines.startGates,startGates)
 for(const path of ['src/timeAtlasSixGates.js','src/timeAtlasSixGatesStyle.js','src/timeAtlasSixGatesView.js',
  'prompts/six-gates.prompt.md','prompts/views/six-gates__board.ui.svg','.pdd/cards/six-gates.prompt.svg',
  '.pdd/records/prompts/six-gates.json',...['roles','relation','link'].flatMap(k=>['user_stories/six-gates-'+k+'.md','tests/six-gates-'+k+'.json'])]){
   const {keys,unmapped}=plan('changed',[path])
   assert.deepEqual(unmapped,[],path)
   for(const key of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert.ok(keys.includes(key),path+': '+key)
 }
})
