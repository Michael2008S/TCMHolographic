import assert from 'node:assert/strict'
import test from 'node:test'
import {build} from 'esbuild'
import {plan} from './test-plan.mjs'
import {outlineContext as context,sixColumns} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,linkFor,studyLink,lessonKey,targetPassage,figureDestination} from '../src/timeAtlasSixOutlines.js'
import {transitionQuiz} from '../src/timeAtlasSixTransition.js'
import {transitionFeedback} from '../src/timeAtlasSixTransitionView.js'
import {lessons as yi} from '../src/timeAtlasYiFigures.js'
import {readEssay,questionSet} from '../src/timeAtlasSixContext.js'
import {begin,describe} from '../src/timeAtlasYiLab.js'
import {replayStory} from './six-story-replay.mjs'

const cases={conditions:[4,12,50],seasons:[4,13,58],records:[4,15,63],practice:[4,14,86],link:[4,15,39]}
for(const [key,totals] of Object.entries(cases)){
 test('厥阴交接与厥热辨读 · 故事回放 · '+key,()=>replayStory('transition',key,'jt',totals))
}

const initial=(branch='丑')=>startOutline(context.find(branch))
const open=(branch,gua)=>enterLesson('jt',initial(branch),context,undefined,undefined,gua)
const press=(s,...ids)=>ids.reduce((state,id)=>changeOutline(state,id),s)
const view=s=>outlineHtml(s,context,false,false)
const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)
const has=(html,id)=>html.includes('id="'+id+'"')
const field=(s,id)=>view(s).split('<span id="jt'+id+'">')[1]?.split('</span>')[0]
const send=(s,id)=>figureDestination(s,id,context)

const seasons=[
 ['丑 · 临','寅 · 泰','110000','111000','十二月 → 正月','冬末接春初，换岁'],
 ['辰 · 夬','巳 · 乾','111110','111111','三月 → 四月','春末接夏初，同岁'],
 ['未 · 遯','申 · 否','001111','000111','六月 → 七月','夏末接秋初，同岁'],
 ['戌 · 剥','亥 · 坤','000001','000000','九月 → 十月','秋末接冬初，同岁']
]
test('六十四卦中只有季末和下季首月能回查本课，当前图不替代试读支',()=>{
 for(let n=0;n<64;n++){
   const seq=n.toString(2).padStart(6,'0')
   const {controls}=yi[5].figure({track:begin(seq)})
   const end=seasons.findIndex(row=>row[2]===seq||row[3]===seq)
   const jump=controls.match(/data-transition-figure="([^"]+)"/)?.[1]
   if(end<0){
     assert.doesNotMatch(controls,/data-six-transition|data-transition-figure/,seq)
     continue
   }
   assert.equal(jump,describe(seq).name,seq)
   assert.match(controls,/data-six-transition="厥阴"/)
   const back=open('卯',jump)
   assert.deepEqual([back.mode,back.end,back.branch,back.tiger],[1,end,'卯',false])
   assert.deepEqual(send(back,seasons[end][2]===seq?'jtLab0':'jtLab1'),{section:5,seq})
 }
 assert.deepEqual(open('丑','明夷'),open())
})

function render(state,env=context){
 const html=outlineHtml(state,env,false,false)
 const fields=new Map([...html.matchAll(/<span id="(jt\w+)">([^<]*)<\/span>/g)].map(m=>[m[1],{textContent:m[2]}]))
 const live={textContent:'旧读屏'}
 transitionFeedback(id=>id==='sixAnnounce'?live:fields.get(id),state)
 const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
 assert(live.textContent)
 return {html,live:live.textContent,body:html.replace(/<style>[\s\S]*?<\/style>/g,'')+live.textContent}
}
function choiceLabels(s,stem){
 const prefix='jt'+stem
 return [...view(s).matchAll(/<button [^>]*id="(jt(?:Pick|Answer)\d+)"[^>]*>([^<]*)<\/button>/g)]
   .filter(([,id])=>id.startsWith(prefix))
   .map(([tag,id,text],i)=>{
     assert.equal(id,prefix+i)
     assert.doesNotMatch(tag,/\bdisabled\b|\bhidden\b/)
     return text
   })
}
function checkQuiz(s,expected,labels){
 const initial=structuredClone(s)
 assert.deepEqual(transitionQuiz(s).labels,labels)
 assert.deepEqual(choiceLabels(s,'Answer'),labels)
 assert.equal(transitionQuiz(s).correct,expected)
 const {body}=render(s)
 assert.doesNotMatch(body,/id="jtWhy"|答对了|再想一想/)
 for(const [i] of labels.entries()){
   const chosen=press(s,'jtAnswer'+i)
   assert.equal(field(chosen,'Mark'),i===expected?'答对了':'再想一想')
   assert(field(chosen,'Why'))
   assert.equal(press(chosen,'jtAnswer'+i),chosen)
   assert.equal(press(chosen,'jtMode'+s.mode),chosen)
   assert.equal(press(chosen,'olHour2').answer,i,'换支不改小问')
 }
 assert.equal(press(s,'jtAnswer'+labels.length),s)
 assert.deepEqual(s,initial)
}

test('两组前提、后项顺序和另段的 16 种组合，已见错接优先于缺项',()=>{
 const begin=open()
 for(let n=0;n<16;n++){
   const actions=['jtSource0','jtSource1','jtFlip','jtOther'].filter((_,i)=>n&(1<<i))
   const s=press(begin,...actions)
   const flip=n&4,hidden=n&3
   assert.equal(field(s,'Lead0'),n&1?undefined:'进食')
   assert.equal(field(s,'Lead1'),n&2?undefined:'用过下法')
   assert.equal(field(s,'Tail0'),flip?'下利不止':'吐蛔')
   assert.equal(field(s,'Tail1'),flip?'吐蛔':'下利不止')
   assert.equal(!!field(s,'Aside'),!!(n&8))
   checkQuiz(s,flip&&hidden!==3?1:hidden?2:0,['两组都合','见到错接','前提不足'])
   const {body}=render(s)
   assert.equal((body.match(/>试配</g)||[]).length,flip?2:0)
   if(n&1)assert.doesNotMatch(body,/进食/)
   if(n&2)assert.doesNotMatch(body,/用过下法/)
   if(!(n&8))assert.doesNotMatch(body,/胃中冷/)
   assert.deepEqual(press(s,'jtReset'),begin)
   for(const action of ['jtFlip','jtOther','jtSource0','jtSource1']){
     assert.equal(press(s,'jtAnswer0',action).answer,null)
     assert.deepEqual(press(s,action,action),s)
   }
 }
})

test('四个季末分别换图、收取象、增减寅列，六画、自下而上的口述和送卦一致',()=>{
 for(const [end,row] of seasons.entries()){
   const from=press(open('寅'),'jtMode1','jtEnd'+end)
   for(const range of [false,true])for(const hide of [false,true]){
     const s=press(from,...range?['jtRange']:[],...hide?['jtImage']:[])
     const {html,body}=render(s)
     assert.equal(field(s,'Gua'),'泰')
     assert.equal(field(s,'Months'),row[4])
     assert.equal(field(s,'Season'),row[5])
     assert.equal(field(s,'Counts'),'丑 3 · 辰 1 · 未 1 · 戌 1')
     assert.equal(field(s,'Extra'),range?'寅 3':undefined)
     assert.match(html,/太阴、少阴、厥阴/)
     assert.equal(html.includes('少阴、厥阴、少阳'),range)
     if(hide)assert.doesNotMatch(body,/借冬春|阴尽阳生|手足|顺接|jtIdea/)
     else assert.match(field(s,'Idea'),end?/手足的顺接/:/阴尽阳生/)
     const figures=[...html.matchAll(/<svg [^>]*role="img" aria-label="([^"]+)">([\s\S]*?)<\/svg>/g)]
     assert.equal(figures.length,2)
     for(const [i,[,label,lines]] of figures.entries()){
       assert.equal(field(s,i?'RightGua':'LeftGua'),row[i])
       const seq=row[i+2],name=row[i].at(-1)
       const strokes=[...lines.matchAll(/<path d="([^"]+)"/g)].map(m=>m[1])
       assert.equal(strokes.length,6)
       assert.deepEqual(strokes.map(d=>+d.split(' ')[1].split('H')[0]),[6,23,40,57,74,91])
       assert.equal(strokes.map(d=>d.includes(' M')?'0':'1').reverse().join(''),seq)
       assert.equal(label,name+'卦，自下而上，'+[...seq].map(b=>b==='1'?'整':'断').join('、'))
       assert.deepEqual(send(s,'jtLab'+i),{section:5,seq})
       assert.equal(describe(seq).name,name)
     }
     checkQuiz(s,+range,['丑单独最多','丑寅并列'])
     assert.equal(press(s,'jtAnswer0','jtRange').answer,null)
     assert.equal(press(s,'jtAnswer0','jtImage').answer,null)
     assert.deepEqual(press(s,'jtEnd'+(3-end),'jtEnd'+end),s)
   }
 }
})

test('三份例记逐项换序、改同次数、撤中次、去时点，不由排版补出时序',()=>{
 const labels=['同刻并见','先冷后温','先温后冷','时点不足']
 const rows=press(open(),'jtMode2')
 for(const sample of [0,1,2])for(const reverse of sample?[false,true]:[false]){
   const example=press(rows,'jtCase'+sample,...reverse?['jtReverse']:[])
   for(const level of sample===2?[false,true]:[false])for(const drop of sample===2?[false,true]:[false]){
     const dated=press(example,...level?['jtLevel']:[],...drop?['jtDrop']:[])
     for(const hide of [false,true]){
       const s=hide?press(dated,'jtWhen'):dated
       const {body}=render(s)
       if(sample===1)assert.match(body,/温不等于发热/)
       if(sample===2)assert.match(body,/温只指手足相对温暖，次数不表示轻重/)
       assert.equal(field(s,'TimeA'),hide?undefined:['同刻','初记','前段'][sample])
       assert.equal(field(s,'TimeB'),hide?undefined:['同刻','再记','后段'][sample])
       if(hide)assert.doesNotMatch(body,/初记|再记|前段|后段|→|＝|jtTime|互换|补回|同次数/)
       assert.equal(has(body,'jtReverse'),!!sample&&!hide&&!level&&!drop)
       assert.equal(has(body,'jtDrop'),sample===2&&!hide)
       assert.equal(has(body,'jtLevel'),sample===2&&!hide&&!drop)
       for(const action of ['jtReverse','jtDrop','jtLevel']){
         if(!has(body,action))assert.equal(press(s,action),s)
         else assert.deepEqual(press(s,action,action),s)
       }
       if(sample<2){
         const items=sample?['手足逆冷','手足温暖']:['上部觉热','手足觉冷']
         assert.equal(field(s,'A'),items[+reverse])
         assert.equal(field(s,'B'),items[+!reverse])
         assert.equal(field(s,'CountA'),undefined)
         assert.equal(field(s,'CountB'),undefined)
         checkQuiz(s,hide?3:sample+Number(reverse),labels)
       }else{
         const early=reverse?2:1,late=level?early:3-early
         const texts=['','冷 冷 温','冷 温 温']
         assert.equal(field(s,'A'),texts[early])
         assert.equal(field(s,'B'),drop?'冷 缺记 温':texts[late])
         assert.equal(field(s,'CountA'),'温 '+early+' 次')
         assert.equal(field(s,'CountB'),drop?undefined:'温 '+late+' 次')
         if(drop)assert.doesNotMatch(body,/jtCountB/)
         checkQuiz(s,hide||drop?3:level?2:+reverse,['温次增加','温次减少','温次相同','依据不足'])
         if(drop&&!hide)assert.match(field(press(s,'jtAnswer3'),'Why'),/少了一次记录/)
       }
       if(hide)assert.match(field(press(s,'jtAnswer3'),'Why'),/时点已撤/)
       assert.deepEqual(press(s,'jtWhen','jtWhen'),s)
       assert.equal(press(s,'jtAnswer0','jtWhen').answer,null)
       assert.equal(press(s,'jtCase'+sample),s)
       assert.deepEqual(press(s,'jtCase'+((sample+1)%3),'jtCase'+sample),press(rows,'jtCase'+sample))
     }
   }
 }
})

const courses={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx',Spatial:'sp',Timing:'tf',Sleep:'wm'}
const actual=[[0,2],[1,1],[1,0],[0,2],[2,2],[0,2]]
const pickList=['支持','相反','不足']
// Transcribed separately from the approved six-question reading table.
// A valid score alone cannot prove that the evidence matched the question.
const prompts=[
 ['按提纲，眼前是进食接吐蛔。','前提是进食。','后项为吐蛔。','撤去进食，只剩后项。'],
 ['材料把下利不止接在进食之后。','用过下法后，才接下利不止。','另一行谈进食和吐蛔。','不同的前提仍写在留下的那一行。'],
 ['在列出的范围内，丑独居首位。','丑三行，其余三个季末各一行。','另列寅，也有三行。','撤去寅，比较范围只剩四个季末。'],
 ['两处冷热同刻并见。','两条共用同一时点。','一处觉热，另一处觉冷。','缺了共同的时点，无法定为同刻。'],
 ['两次的体温相差一度。','初记手足逆冷。','再记手足温暖。','手足冷温没有给出测温读数。'],
 ['后段记温的次数更多。','前段三次，冷冷温。','后段三次，冷温温。','缺少前段，后段次数失去比较对象。']
]
const answerText=(a,b)=>pickList[a]+' → '+pickList[b]
test('六道题 × 九种末选组合，撤去前后分别锁定和计分，回查不带答案',()=>{
 const start=press(open('卯'),'jtMode2','jtCase1','jtReverse','jtMode3')
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
   let s=start,first=0,second=0
   for(const [i,pair] of actual.entries()){
     const visible=render(s).body
     const next=i===5?'jtAgain':'jtNext'
     assert.equal(field(s,'Count'),(i+1)+' / 6')
     assert.deepEqual(['Task','Left','Right'].map(k=>field(s,k)),prompts[i].slice(0,3))
     assert.equal(field(s,'Step'),'撤前')
     assert.equal(s.round.length,i)
     assert(!has(visible,'jtRemove'))
     assert.equal(press(s,'jtRemove','jtReveal','jtNext','jtAgain'),s)
     const chosen=press(s,'jtPick'+(2-a),'jtPick'+a)
     const after=press(chosen,'jtRemove')
     const last=press(after,'jtPick'+(2-b),'jtPick'+b)
     assert.deepEqual([after.first,after.pick,last.first,last.pick],[a,null,a,b])
     assert.equal(press(after,'jtReveal','jtRemove'),after)
     const removed=i===1||i===2?'Right':'Left'
     const kept=removed==='Left'?'Right':'Left'
     assert.equal(field(after,'Step'),'撤后')
     assert(!render(after).body.includes(field(s,removed)))
     assert.equal(field(after,kept),field(s,kept))
     assert.equal(field(after,removed),undefined)
     for(const pending of [s,chosen,after,last]){
       const {body}=render(pending)
       assert.deepEqual(choiceLabels(pending,'Pick'),pickList)
       assert.doesNotMatch(body,/jt(?:Name|Host|Clock|Branch|Gua|Answer|Result|Locate|Reason|Choices|Score|Mark|Why)|ol(?:Hour|Grid|Time|Yi)|正解|实选|卯时|大壮卦/)
       assert.equal(linkFor(pending,'jtLocate'),undefined)
       assert.equal(press(pending,'olHour0','jtReverse','jtAnswer0','jtNext','jtAgain','wmPick1'),pending)
       assert.equal(enterLesson('jt',pending,context,undefined,'jtLocate'),pending)
       for(const suffix of [...Object.keys(courses),'Blind']){
         assert.equal(linkFor(pending,'jt'+suffix),undefined)
         assert(!has(body,'jt'+suffix))
       }
     }
     const done=press(last,'jtReveal')
     assert.equal(press(done,'jtRemove','jtReveal','jtPick0',i===5?'jtNext':'jtAgain'),done)
     assert.deepEqual(done.round[i],[a,b])
     assert.equal(field(done,'Result'),answerText(...pair))
     assert.equal(field(done,'Choices'),answerText(a,b))
     assert.equal(field(done,'Reason'),prompts[i][3])
     first+=Number(a===pair[0])
     second+=Number(b===pair[1])
     assert.equal(field(done,'Score'),i===5?'撤前 '+first+'/6 · 撤后 '+second+'/6':undefined)
     assert.deepEqual(choiceLabels(done,'Pick'),[])
     assert(has(view(done),next))
     const targets=[[],[],['jtMode1','jtRange'],['jtMode2'],['jtMode2','jtCase1'],['jtMode2','jtCase2']]
     assert.deepEqual(visit(done,'jtLocate'),press(open('卯'),...targets[i]))
     assert.deepEqual(press(done,'jtMode2','jtMode3'),start)
     s=press(done,next)
   }
   assert.deepEqual(s,start)
 }
})

test('保留各页材料，换页重答，越界、撤去后的动作和错误课程均无效',()=>{
 const first=press(open(),'jtFlip','jtSource0','jtOther','jtAnswer1')
 const second=press(first,'jtMode1','jtEnd2','jtRange','jtImage','jtAnswer1')
 const third=press(second,'jtMode2','jtCase2','jtReverse','jtLevel','jtDrop','jtWhen','jtAnswer3')
 const back=press(third,'jtMode0')
 assert.equal(back.answer,null)
 assert.equal(field(back,'Lead0'),undefined)
 assert.equal(field(back,'Tail0'),'下利不止')
 assert.equal(field(back,'Aside'),field(first,'Aside'))
 assert.deepEqual(press(back,'jtMode1','jtMode2','jtAnswer3'),third)
 for(const s of [first,second,third,press(third,'jtMode3')]){
   for(const id of [undefined,null,42,{},['jtMode1'],'jtMode4','jtPick3','jtSource2','jtEnd4','jtCase3','olHour3',
     'jtAnswer4','jtReverse','jtDrop','jtLevel','wmMode0','wmLab','olTransition','jtTransition','jtLab2','__proto__','toString']){
     assert.equal(press(s,id),s)
     assert.equal(linkFor(s,id),undefined)
     assert.equal(send(s,id),undefined)
     assert.equal(studyLink(s,id),undefined)
   }
   assert.equal(enterLesson('ol',s,context,undefined,'jtSleep'),s)
 }
 assert.equal(send(first,'jtLab0'),undefined)
 assert.equal(send(third,'jtLab1'),undefined)
})

test('十八个试读位置与九课双向定位，少阴和厥阴只保留共用时支',()=>{
 for(const {branch,names} of sixColumns)for(const name of names){
   const start=startOutline(context.find(branch),name)
   const s=visit(start,'olTransition')
   const b='丑寅卯'.includes(branch)?branch:'丑'
   assert.equal(s.name,'厥阴')
   assert.equal(s.branch,b)
   assert.equal(field(s,'Gua'),{丑:'临',寅:'泰',卯:'大壮'}[b])
   for(const [suffix,key] of Object.entries(courses)){
     const out='jt'+suffix,link=key+'Transition'
     const prior=key==='ol'?start:enterLesson(key,start,context)
     assert(has(view(prior),link))
     assert.deepEqual(visit(prior,link),open(prior.branch))
     const target=visit(s,out)
     const row=key==='wm'?'少阴':'厥阴',carry=key==='wm'&&b==='卯'?'子':b
     assert.deepEqual([lessonKey(target),target.name,target.branch],[key,row,carry])
     assert(targetPassage(s,key,out))
     assert(targetPassage(target,'jt',link))
     assert(has(view(target),link))
     assert.deepEqual(visit(target,link),open(carry))
   }
   assert.equal(visit(s,'jtOutline').clue,4)
   const evidence=visit(s,'jtEvidence')
   assert.deepEqual([evidence.topic,evidence.field],[0,3])
   const gates=visit(s,'jtGates')
   assert.deepEqual([gates.mode,gates.open,gates.turn,gates.answer],[1,false,null,null])
   assert.doesNotMatch(view(gates),/id="gtArrow"/)
   assert.match(view(press(gates,'gtAnswer0')),/厥阴合 → 太阳开/)
   assert(visit(s,'jtPhases').ends)
   assert.equal(visit(s,'jtKeys').scope,2)
   const essay=readEssay(visit(s,'jtContext'))
   assert.deepEqual([essay.part,essay.label],['厥阴','寒温'])
   assert.equal(visit(s,'jtSpatial').mode,2)
   const blind=visit(s,'jtBlind')
   assert.deepEqual([blind.mode,blind.column],[3,b])
 }
})

test('遮名、撤日图、收时段和未揭晓的两种练习无旁路，揭晓后按盲练列回查',()=>{
 const s=open('卯')
 const locked=t=>{
   const id=lessonKey(t)+'Transition'
   assert(!has(view(t),id))
   assert.equal(linkFor(t,id),undefined)
   assert.equal(enterLesson('jt',t,context,undefined,id),t)
 }
 for(const [i,{branch}] of sixColumns.entries()){
   let t=press(visit(s,'jtBlind'),'cxCol'+i)
   for(const [at] of questionSet(branch).entries()){
     assert.equal(t.at,at)
     locked(t)
     const pending=press(t,'cxGuess0','cxHint')
     locked(pending)
     const shown=press(pending,'cxShow')
     assert(has(view(shown),'cxTransition'))
     assert.deepEqual(visit(shown,'cxTransition'),open(branch))
     t=press(shown,'cxNext')
   }
 }
 locked(press(visit(s,'jtGates'),'gtMask'))
 locked(press(visit(s,'jtPhases'),'phMode2','phDay'))
 locked(press(visit(s,'jtTiming'),'tfSource0'))
 locked(press(visit(s,'jtTiming'),'tfMode1'))
 locked(press(visit(s,'jtSleep'),'wmMode3'))
})

test('课件按需加载，改动可命中增量检查，不含个人数据、私有来源或上轮读屏',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert(!Object.keys(metafile.inputs).some(p=>/Six(?:Recheck|Transition)/.test(p)))
 const files=['Transition','Recheck'].flatMap(name=>['','View','Style'].map(s=>'src/timeAtlasSix'+name+s+'.js'))
 for(const path of [...files,'prompts/six-transition.prompt.md','prompts/views/six-transition__reading.ui.svg',
     '.pdd/cards/six-transition.prompt.svg','.pdd/records/prompts/six-transition.json',
     ...Object.keys(cases).flatMap(k=>['user_stories/six-transition-'+k+'.md','tests/six-transition-'+k+'.json'])]){
   const {unmapped,keys}=plan('changed',[path])
   assert.deepEqual(unmapped,[],path)
   for(const k of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(keys.includes(k),path+' / '+k)
 }
 const local={title:'内部假材料',find:()=>assert.fail('不可向本机研读包取文')}
 const states=[open(),press(open(),'jtOther','jtFlip','jtAnswer1'),press(open(),'jtMode1','jtRange','jtImage'),
   press(open(),'jtMode2','jtCase2','jtDrop','jtWhen','jtAnswer3')]
 let s=press(open(),'jtMode3')
 for(const [a,b] of actual){
   const removed=press(s,'jtPick'+a,'jtRemove')
   const done=press(removed,'jtPick'+b,'jtReveal')
   states.push(s,removed,done,visit(done,'jtLocate'))
   s=press(done,'jtNext')
 }
 for(const state of states){
   const clear=render(state)
   const loaded=render({...state,patient:local,privateIndex:local},{...context,patient:local,privateIndex:local,archive:local})
   assert.deepEqual(loaded,clear)
   assert.doesNotMatch(clear.html+clear.live,/旧读屏|内部假材料|file:\/\/|\/Users\/|<script|<input|<img|data-(?:book|source|share)|\bISBN\b/)
 }
})
