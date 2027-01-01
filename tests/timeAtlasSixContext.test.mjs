import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {outlineContext as context} from '../src/timeAtlasSixWindows.js'
import {startOutline,startContext,enterLesson,changeOutline,outlineHtml,lessonKey,linkFor,studyLink,targetPassage} from '../src/timeAtlasSixOutlines.js'
import {compareSeason,readRoute,readEssay,contextQuiz,questionSet,traceQuestion} from '../src/timeAtlasSixContext.js'
import {sixOutlines} from '../src/timeAtlasSeminars.js'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'

const cases={season:[5,15,40],routes:[5,12,36],formula:[5,14,34],chapters:[5,14,37],blind:[5,15,58],link:[4,15,32]}
for(const [key,totals] of Object.entries(cases)){
 test('四时脉与方论异读 · 故事回放 · '+key,()=>replayStory('context',key,'cx',totals))
}

const press=(s,...ids)=>ids.reduce(changeOutline,s)
const view=s=>outlineHtml(s,context,false,false)
const parent=startOutline(context.find('丑'))
const open=(mode,essay)=>startContext(parent,mode,essay)
const names=['太阴','少阴','厥阴','少阳','太阳','阳明']
const slots=['亥子丑','子丑寅','丑寅卯','寅卯辰','巳午未','申酉戌']
const cols='亥子丑寅卯辰巳午未申酉戌'
const day=['坤','复','临','泰','大壮','夬','乾','姤','遯','否','观','剥']

test('换季、程度、原记、月相关系独立，逐格撤回依据',()=>{
 const words='弦洪毛石',levels=['程度未记','相称','太过','不及']
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   const s=press(open(),'cxSeason'+i,'cxPulse'+j,'cxDegree'+k)
   const fit=i===4?null:i!==j?'与本季参照不同':
     ['同名，程度待查','本例与时令相应','同名，仍须辨偏离','同名，仍须辨偏离'][k]
   const result=compareSeason(s)
   assert.deepEqual([result.word,result.level,result.ref?.word,result.fit],[words[j],levels[k],words[i],fit])
   const html=view(s),moon=press(s,'cxMoon')
   if(i===4)assert.doesNotMatch(html,/id="cx(Ref|Fit)"/)
   else assert(html.includes('id="cxRef">'+words[i]+'</span>'))
   assert.deepEqual(compareSeason(moon),result)
   assert.doesNotMatch(html,/借盈亏比浮沉/)
   assert.match(view(moon),/借盈亏比浮沉/)
   assert.deepEqual(press(moon,'cxMoon'),s)
   assert.deepEqual(studyLink(s,'cxWords'),[38,{tab:2,dimension:[5,6,0,0][j]}])
   assert.deepEqual(studyLink(s,'cxMix'),[117,{tab:2}])
 }
})

test('撤掉来路不再保留段中细节、家与两义，改路不能补回',()=>{
 const refs=['脾约','胃家实','先有汗、利，后见燥烦与便难']
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let sense=0;sense<2;sense++){
   const s=press(open(1),'cxRoute'+i,'cxSense'+sense)
   assert.equal(readRoute(s).fact,refs[i])
   assert.equal(readRoute(s).sense?.[1],i===1?['邪盛','充实'][sense]:undefined)
   assert.deepEqual(studyLink(s,'cxAxis'),[97,{tab:0,motion:4}])
   const hide=press(s,'cxSource','cxRoute'+j)
   assert.deepEqual(readRoute(hide),{name:'阳明'})
   assert.doesNotMatch(view(hide),/脾约|胃家实|小便频|汗多|便难|邪盛|充实|奇恒|cxSense[01]|id="cx(House|Fact|Note|Reading)"/)
   assert.equal(press(hide,'cxSense1'),hide)
   const shown=press(hide,'cxSource')
   assert.equal(readRoute(shown).fact,refs[j])
   assert.equal(shown.sense,i===j?s.sense:0)
   for(const other of refs)if(other!==refs[j])assert(!view(shown).includes(other))
 }
})

// Chapter order and the reading question are independent of the six-hour grid.
const topics=[
 ['麻黄汤','桂枝汤'],['白虎汤','三承气'],Array(4).fill('小柴胡汤'),
 ['四逆辈','四逆汤'],['水火与微细、欲寐','子与复'],Array(3).fill('乌梅丸')
]
const chapters=['太阳','阳明','少阳','太阴','少阴','厥阴']
test('六篇十五问逐一去掉右侧解释，左栏、篇次与实际研习分段各有依据',()=>{
 let count=0
 for(const [i,readings] of topics.entries())for(const [j,topic] of readings.entries()){
   const s=press(open(2),'cxChapter'+i,'cxLens'+j)
   const row=readEssay(s),hidden=press(s,'cxArgument'),retained=readEssay(hidden)
   assert.deepEqual([row.part,row.topic,row.labels.length],[chapters[i],topic,readings.length])
   const {idea,map,detail,...kept}=row
   assert.deepEqual(retained,kept)
   const html=view(hidden)
   assert(!html.includes(idea)&&!html.includes(detail)&&!html.includes('id="cxIdea"'))
   assert(!html.includes('class="cxMap'))
   assert(html.includes(row.base))
   assert.deepEqual(press(hidden,'cxArgument'),s)
   const other=+(i===1&&j===1)
   assert.deepEqual(studyLink(s,'cxEssays'),[71,{tab:2,part:i,other}])
   const entry=sixOutlines.contextEntry(71,{tab:2,part:i,other})
   assert(entry.includes('data-six-context="'+chapters[i]+'"')&&entry.includes('data-context-part="'+i+'"'))
   assert.equal(open(2,{part:i,other}).lens,other)
   const again=press(hidden,'cxAnswer0','cxChapter'+(i+1)%6)
   assert.equal(again.lens,0)
   assert.equal(again.answer,null)
   assert(again.argument)
   count++
 }
 assert.equal(count,15)
})

test('短判语、选项与说明对应，试读保留作答，换依据不带入旧判断',()=>{
 const trials=[
   [open(),['可以定病','还要旁证'],1,/时令只是背景/,['cxSeason2','cxPulse3','cxDegree1','cxMoon']],
   [open(1),['足以定来路','还要前情'],1,/三路都用/,['cxRoute2','cxSource']],
   [open(2),['不能据此推出','可以直接推出'],0,/服用时点/,['cxLens1','cxArgument','cxChapter5']],
   [open(2,{part:4}),['不能据此推出','可以直接推出'],0,/篇次用来定位/,['cxLens1','cxChapter2']],
   [press(open(2,{part:5}),'cxLens1'),['不能据此推出','可以直接推出'],0,/升发怎样相接/,['cxArgument','cxLens2']]
 ]
 for(const [s,options,right,reason,actions] of trials){
   const [question,answers,correct,why]=contextQuiz(s)
   assert.deepEqual(answers,options)
   assert.equal(correct,right)
   assert.match(why,reason)
   const first=press(s,'cxAnswer'+(1-right))
   assert.match(view(first),/>再想一想<\/span>/)
   const hit=press(first,'cxAnswer'+right)
   const html=view(hit)
   assert(html.includes(question)&&html.includes(why))
   assert.match(html,/>答对了<\/span>/)
   assert(html.includes('id="cxAnswer'+right+'" aria-pressed="true">'+options[right]+'</button>'))
   assert.equal(press(hit,'cxName5','olHour1').answer,right)
   assert.equal(press(hit,'cxMode'+s.mode),hit)
   for(const id of actions)assert.equal(press(hit,id).answer,null)
 }
})

// Ground truth for the two passes. Do not take expected names, destinations
// or ordering from the code that builds the practice deck.
const order=[[0],[1,0],[1,0,2],[1,2,3],[2,3],[3],[4],[4],[4],[5],[5],[5]]
const taskKeys=[['ev','ol','ev','ol','ol','ol'],['gt','mk','gt','mk','ph','ph']]
const tasks=[
 [/另段才补出不渴/,/微、细与睡意/,/有饥感/,/口、咽、目/,/脉浮与头项/,/胃、家、实/],
 [/开启收藏/,/初起发热和脉沉/,/收束收藏/,/风掉眩/,/另推亥子丑/,/日晡另段/]
]
const reveal=(s,n)=>press(s,'cxGuess'+n,'cxShow')
test('十二列三十六题，首答、提示、末答、揭晓与回查逐题复核',()=>{
 let count=0
 for(const [column,rows] of order.entries()){
   const branch=cols[column],answers=rows.concat(rows)
   let s=press(open(3),'cxCol'+column)
   assert.deepEqual(questionSet(branch).map(q=>q.name),answers.map(n=>names[n]))
   for(const [i,right] of answers.entries()){
     const pass=+(i>=rows.length),expected=taskKeys[pass][right]
     assert.equal(s.at,i)
     assert.equal(s.first,null)
     assert.equal(s.guess,null)
     assert.equal(s.hint,false)
     assert.equal(s.round.length,i)
     const before=view(s)
     assert.match(before,tasks[pass][right])
     assert.doesNotMatch(before,/id="(cx(Name|Gua|Record|Result|Hint|Help|Trace|Show|Next|Score|Keys|Outline|Again)|ol(Grid|Yi|Time))"|已答|末答|看过提示|未用提示/)
     assert.equal((before.match(/id="cxGuess\d" aria-pressed="false"/g)||[]).length,6)
     assert.equal(traceQuestion(s),undefined)
     assert.equal(linkFor(s,'cxTrace'),undefined)
     assert.equal(enterLesson('ol',s,context,undefined,'cxTrace'),s)
     for(const id of ['cxShow','cxHint','cxNext','cxAgain','cxName4','cxAnswer0','olHour1'])assert.equal(press(s,id),s)
     for(let first=0;first<6;first++){
       const chosen=press(s,'cxGuess'+first)
       const hint=press(chosen,'cxHint')
       assert.equal(chosen.hint,false)
       assert.equal(hint.hint,true)
       assert.doesNotMatch(view(hint),/id="cx(Result|Trace|Record)"/)
       for(const last of [first,right,(right+1)%6]){
         const result=reveal(hint,last)
         assert.equal(result.round.length,i+1)
         assert.deepEqual(result.round.at(-1),{first,guess:last,hint:true})
         assert(view(result).includes('id="cxResult">'+names[right]+'</span>'))
         assert(view(result).includes('首答'+names[first]+' · 末答'+names[last]+' · 看过提示'))
         assert.equal(press(result,'cxShow','cxGuess3','cxHint'),result)
       }
     }
     const shown=reveal(s,right)
     assert.deepEqual(shown.round.at(-1),{first:right,guess:right,hint:false})
     assert.equal(linkFor(shown,'cxTrace'),expected)
     assert(targetPassage(shown,expected,'cxTrace'))
     const dest=enterLesson(expected,shown,context,undefined,'cxTrace')
     assert.deepEqual([lessonKey(dest),dest.name,dest.branch],[expected,names[right],branch])
     if(expected==='ev')assert.deepEqual([dest.topic,dest.source],right===0?[1,1]:[0,0])
     if(expected==='ol')assert.equal(dest.clue,right===5?1:0)
     if(expected==='mk')assert.deepEqual([dest.mode,dest.sample],[right===1?1:2,0])
     if(expected==='ph')assert.equal(dest.mode,1)
     if(expected==='gt')assert.equal(dest.mode,0)
     assert.equal(shown.name,'太阴')
     assert.equal(shown.branch,'丑')
     assert.deepEqual(press(shown,'cxMode0'),open())
     if(i===answers.length-1){
       const total=answers.length
       assert(view(shown).includes('首答 '+total+'/'+total+' · 末答 '+total+'/'+total))
       assert.equal(press(shown,'cxNext'),shown)
       assert.deepEqual(press(shown,'cxAgain'),press(open(3),'cxCol'+column))
     }else{
       assert.equal(press(shown,'cxAgain'),shown)
       assert.doesNotMatch(view(shown),/id="cxScore"/)
     }
     s=press(shown,'cxNext')
     count++
   }
 }
 assert.equal(count,36)
})

test('改答不改首答得分，换列清空本轮，返回普通页恢复原试读',()=>{
 let s=press(open(2),'cxChapter3','cxLens1','cxName2','olHour2')
 const practice=press(s,'cxMode3','cxCol9','cxGuess0','cxHint','cxGuess5','cxShow')
 const last=reveal(press(practice,'cxNext'),5)
 assert(view(last).includes('首答 1/2 · 末答 2/2'))
 assert.equal(practice.round.length,1)
 assert.deepEqual(press(last,'cxCol9'),last)
 const another=press(last,'cxCol3')
 assert.deepEqual(another.round,[])
 assert.equal(another.first,null)
 assert(!view(another).includes('末答'))
 assert.deepEqual(press(another,'cxMode2'),{...s,column:'卯'})
})

test('十八个试读位置均可到前五课，换行保留交集，按地支取卦',()=>{
 const destinations={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk'}
 for(const [i,name] of names.entries())for(const [j,branch] of [...slots[i]].entries()){
   const s=press(open(),'cxName'+i,'olHour'+j)
   assert.deepEqual([s.name,s.branch],[name,branch])
   assert(view(s).includes('id="cxGua">'+day[cols.indexOf(branch)]+'</span>'))
   for(const [n,row] of slots.entries()){
     const next=press(s,'cxName'+n)
     assert.equal(next.name,names[n])
     assert.equal(next.branch,row.includes(branch)?branch:row[0])
   }
   for(const [button,key] of Object.entries(destinations)){
     assert.equal(linkFor(s,'cx'+button),key)
     const dest=enterLesson(key,s,context)
     assert.deepEqual([lessonKey(dest),dest.name,dest.branch],[key,name,branch])
     assert(view(dest).includes('id="'+key+'Context"'))
     assert.equal(linkFor(dest,key+'Context'),'cx')
     const back=enterLesson('cx',dest,context,undefined,key+'Context')
     assert.deepEqual([back.name,back.branch,back.mode],[name,branch,key==='ph'?3:0])
   }
 }
})

test('无效操作、隐藏控件和超范围入口不改变状态',()=>{
 const bad=[undefined,null,NaN,{},-1,1.1,'1','map','__proto__','constructor',14]
 for(const mode of bad)assert.deepEqual(open(mode,{part:mode,other:1}),open())
 const ids=[...bad,'cxCol12','cxCol01','cxGuess0 ','cxLens2x','olHour01','cxTrace','cxAgain','cxShow','cxHint','cxNext','cxMoon','cxSource','cxArgument']
 for(const field of ['cxMode','cxSeason','cxPulse','cxDegree','cxRoute','cxSense','cxChapter','cxLens','cxCol','cxGuess','cxAnswer','cxName','olHour']){
   for(let i=0;i<13;i++)ids.push(field+i)
 }
 for(const s of [open(),open(1),open(2),press(open(1),'cxRoute1','cxSource'),open(3),reveal(open(3),2)]){
   const html=view(s)
   for(const id of ids)if(!html.includes('id="'+id+'"'))assert.equal(press(s,id),s,String(id))
   for(const id of ['cxWords','cxMix','cxEssays','cxAxis']){
     if(!html.includes('id="'+id+'"'))assert.equal(studyLink(s,id),undefined)
   }
 }
 assert.equal(sixOutlines.contextEntry(38,{tab:0}),'')
 assert.equal(sixOutlines.contextEntry(117,{tab:1}),'')
 assert.equal(sixOutlines.contextEntry(71,{tab:1}),'')
 assert.equal(sixOutlines.contextEntry(97,{tab:1}),'')
})

test('新内容随课件载入，原始资料不进入图文、标签或讲评，覆盖增量路径',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert(!Object.keys(metafile.inputs).some(f=>f.includes('SixContext')))
 const secret={name:'内部材料甲',title:'内部材料乙',author:'内部材料丙',excerpt:'内部材料丁'}
 const samples=[open(),open(1),press(open(0),'cxMoon'),open(3),reveal(open(3),0)]
 for(const [part,questions] of topics.entries())for(let i=0;i<questions.length;i++)samples.push(press(open(2,{part}),'cxLens'+i))
 for(const s of samples){
   const html=view(s)
   assert.equal(outlineHtml({...s,extra:secret},{...context,reading:secret},true,false),html)
   assert.doesNotMatch(html,/内部材料|ISBN|file:\/\/|\/Users\/|<script|<img|data-study|data-source|data-share|data-book/)
   assert.match(html,/不能据此诊断、选方或决定服药时间/)
   const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
   assert.equal(ids.length,new Set(ids).size)
 }
 for(const path of ['','Data','View','Style'].map(s=>'src/timeAtlasSixContext'+s+'.js').concat(
   'prompts/six-context.prompt.md','prompts/views/six-context__board.ui.svg','.pdd/cards/six-context.prompt.svg',
   '.pdd/records/prompts/six-context.json',...Object.keys(cases).flatMap(k=>['user_stories/six-context-'+k+'.md','tests/six-context-'+k+'.json']))){
   const result=plan('changed',[path])
   assert.deepEqual(result.unmapped,[],path)
   for(const group of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(result.keys.includes(group),path+' / '+group)
 }
 assert(plan('changed',['tests/six-story-replay.mjs']).keys.includes('time/clockComparison'))
})
