import assert from 'node:assert/strict'
import test from 'node:test'
import {build} from 'esbuild'
import {outlineContext as context} from '../src/timeAtlasSixWindows.js'
import {begin,change,describe} from '../src/timeAtlasYiLab.js'
import {lessons as yi} from '../src/timeAtlasYiFigures.js'
import {sleepReading,sleepQuiz} from '../src/timeAtlasSixSleep.js'
import {sleepFeedback} from '../src/timeAtlasSixSleepView.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,lessonKey,linkFor,targetPassage,studyLink,sleepDestination} from '../src/timeAtlasSixOutlines.js'
import {questionSet,readEssay} from '../src/timeAtlasSixContext.js'
import {readEvidence} from '../src/timeAtlasSixEvidence.js'
import {sixNames} from '../src/timeAtlasBookSixNames.js'
import {materialIndex} from '../src/timeAtlasStudyContext.js'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'

const cases={words:[4,14,54],passages:[4,15,51],figures:[4,14,71],practice:[4,15,76],link:[4,15,39]}
for(const [key,totals] of Object.entries(cases)){
 test('少阴寤寐辨读 · 故事回放 · '+key,()=>replayStory('sleep',key,'wm',totals))
}

const source=(branch='丑',name)=>startOutline(context.find(branch),name)
const open=branch=>enterLesson('wm',source(branch),context)
const press=(s,...ids)=>ids.reduce((prior,id)=>changeOutline(prior,id),s)
const view=s=>outlineHtml(s,context,false,false)
const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)
const has=(html,id)=>html.includes('id="'+id+'"')
const field=(s,id)=>view(s).split('<span id="wm'+id+'">')[1]?.split('</span>')[0]
const offer=(s,id)=>sleepDestination(s,id,context)

test('晋与明夷 · 真正送出六画，与推演页合读并能按当前卦返回',()=>{
 const first=press(open(),'wmMode2')
 assert.doesNotMatch(yi[5].intro[1],/同样是三阴三阳/,'阴阳爻数随读图变化')
 for(let n=0;n<64;n++){
   const seq=n.toString(2).padStart(6,'0')
   const track=begin(seq)
   const lab=yi[5].figure({track})
   const jump=lab.controls.match(/data-sleep-figure="([^"]+)"/)?.[1]
   const name=seq==='000101'?'晋':seq==='101000'?'明夷':undefined
   assert.equal(jump,name,seq)
   if(!name)continue
   const from=enterLesson('wm',source('丑'),context,undefined,undefined,jump)
   assert.equal(field(from,'Figure'),name)
   assert.equal(field(from,'Gua'),'临')
   const order=change(track,'operation',0)
   const other=press(from,'wmSwap')
   assert.deepEqual(offer(from,'wmLab'),{section:5,seq})
   assert.equal(offer(other,'wmLab').seq,order.trail[order.cursor].seq)
   assert.equal(field(other,'Figure'),describe(order.trail[order.cursor].seq).name)
   assert.equal(field(other,'High'),field(from,'Low'))
   assert.equal(field(other,'Low'),field(from,'High'))
   assert.deepEqual(press(other,'wmSwap'),from)
 }
 assert.deepEqual(offer(first,'wmWater'),{section:0})
 for(let layer=0;layer<4;layer++)assert.equal(yi[0].figure({gua:0,layer}).controls.includes('data-six-sleep='),layer===3)
})

const options=[
 ['力度和宽窄','只有力度','只有宽窄','两项都遮'],
 ['未记结果','已经睡着','明确没睡','例记已遮'],
 ['烦与睡意同见','前情后接假设','尚缺依据'],
 ['借图讲寤','借图讲寐','只见卦形']
]
const exerciseText=[
 ['例记已交代睡着了。','起初觉得困。','后来睡着了。','撤去结果，只能读到困意。'],
 ['例记已交代睡着了。','到这时一直没睡着。','有些困。','明确否定仍在。'],
 ['补文把烦和睡意放在一处。','想吐却没吐出。','心里烦，也想睡。','留下的一份仍同时提到两项。'],
 ['这里实测并记录了颜色。','自利时又觉得渴。','若见小便色白。','假设本来就不能算实测。'],
 ['这次读图借了入睡的比方。','坤在上，离在下。','以日入地比作寐。','比方已撤，剩下的是位置。'],
 ['脉词交代了力度和宽窄。','脉微。','脉细。','留下的一项只说宽窄。']
]
const labels=(s,stem)=>[...view(s).matchAll(/<button [^>]*id="wm(Answer|Pick)(\d)"[^>]*>([^<]+)<\/button>/g)]
 .filter(m=>m[1]===stem).map(m=>[+m[2],m[3]])
const indexed=values=>values.map((v,i)=>[i,v])
function checkAnswers(s,n,correct){
 const html=view(s)
 assert.equal(field(s,'Mark'),'未作答')
 assert(!has(html,'wmWhy'))
 assert.equal((html.match(/id="wmAnswer\d"/g)||[]).length,n)
 assert.deepEqual(labels(s,'Answer'),indexed(options[s.mode?s.mode+1:s.ask]))
 assert.equal(sleepQuiz(s).correct,correct)
 const why=field(press(s,'wmAnswer'+correct),'Why')
 assert(why)
 for(let i=0;i<n;i++){
   const chosen=press(s,'wmAnswer'+i)
   assert.equal(field(chosen,'Mark'),i===correct?'答对了':'再想一想')
   assert.equal(field(chosen,'Why'),why)
   assert.equal(press(chosen,'wmAnswer'+i,'wmMode'+s.mode),chosen)
   assert.equal(press(chosen,'olHour'+(s.branch==='子'?2:0)).answer,i)
   assert.equal(press(chosen,['wmWord1','wmPart0','wmSwap'][s.mode]).answer,null)
 }
}
const times={子:'复',丑:'临',寅:'泰'}

test('三支 × 12 种词与推演 × 四种例记 × 两问 · 不从推演补足例记',()=>{
 const notes=['我有些困。','过了一会儿，我睡着了。','到这时我一直没睡着。']
 for(const [branch,gua] of Object.entries(times))for(let bits=0;bits<12;bits++){
   let s=open(branch)
   for(let i=0;i<3;i++)if(!(bits&(1<<i)))s=press(s,'wmWord'+i)
   if(bits>=8)s=press(s,'wmWord2','wmIdea')
   if(!s.words[2])assert.equal(press(s,'wmIdea'),s)
   assert.equal(field(s,'Gua'),gua)
   for(const [i,term] of ['脉微','脉细','但欲寐'].entries()){
     const expected=!!(bits&(1<<i))||i===2&&bits>=8
     assert.equal(field(s,['Force','Width','Want'][i]),expected?term:undefined)
     assert.equal(view(s).includes(term),expected)
   }
   assert.equal(has(view(s),'wmIdea'),bits>=4)
   assert.equal(view(s).includes('想睡而难入睡'),bits>=8)
   assert.equal(press(s,'wmWord2','wmWord2').idea,false)
   for(let note=0;note<4;note++){
     const next=press(s,note===3?'wmHide':'wmNote'+note)
     assert.equal(field(next,'Record'),notes[note])
     assert.equal(has(view(next),'wmHide'),note!==3)
     for(const [i,text] of notes.entries())assert.equal(view(next).includes(text),i===note)
     checkAnswers(next,4,[3,1,2,0][bits%4])
     checkAnswers(press(next,'wmAsk1'),4,note)
     assert.deepEqual(press(next,'wmOnly'),press(open(branch),'wmHide'))
   }
 }
})

test('两处补文，前情、细节与假设逐片收放，提纲不参与补齐',()=>{
 const pieces=[['想吐却没吐出','心烦','仍有睡意'],['五六日时自利','口渴','若小便色白']]
 for(const b of Object.keys(times))for(let pair=0;pair<2;pair++)for(let bits=0;bits<8;bits++){
   const whole=press(open(b),'wmMode1','wmPair'+pair)
   let s=whole
   for(let i=0;i<3;i++)if(!(bits&(1<<i)))s=press(s,'wmPart'+i)
   const html=view(s)
   assert.match(html,/提纲参照/)
   for(const [i,v] of pieces[pair].entries()){
     const on=!!(bits&(1<<i))
     assert.equal(field(s,'ABC'[i]),on?v:undefined)
     assert.equal(html.includes(v),on)
   }
   for(const v of pieces[1-pair])assert(!html.includes(v))
   checkAnswers(s,3,bits===7||!pair&&bits===6?pair:2)
   assert.deepEqual(press(s,'wmPair'+(1-pair),'wmPair'+pair),whole)
   if(bits!==7)assert.deepEqual(press(s,'wmWhole'),whole)
   else assert.deepEqual(press(s,'wmWhole').parts,[false,false,false])
 }
})

test('图层显隐不改六爻，换卦保留各层选择，撤掉取象可继续推演',()=>{
 for(const [b,g] of Object.entries(times))for(let f=0;f<2;f++)for(let bits=0;bits<8;bits++){
   let s=press(open(b),'wmMode2')
   if(f)s=press(s,'wmSwap')
   if(!(bits&2))s=press(s,'wmGate')
   if(!(bits&4))s=press(s,'wmHeart')
   if(!(bits&1))s=press(s,'wmImage')
   const image=!!(bits&1),gate=image&&!!(bits&2),heart=image&&!!(bits&4)
   const html=view(s),seq=f?'101000':'000101'
   const strokes=[...html.matchAll(/stroke-width="10" d="([^"]+)"/g)].map(m=>m[1])
   assert.deepEqual(strokes,[...seq].reverse().map((bit,i)=>{
     const y=7+i%3*23
     return 'M0 '+y+(bit==='1'?'H148':'H66 M82 '+y+'H148')
   }))
   assert.equal(field(s,'Gua'),g)
   assert.equal(field(s,'Scene'),image?f?'日入地中，借喻寐':'日出地上，借喻寤':undefined)
   assert.equal(html.includes('class="wmSun"'),image)
   assert.equal(html.includes('cy="'+(f?52:17)+'" r="11"'),image)
   assert.equal(field(s,'Join'),gate?f?'阳明合 → 太阴开':'厥阴合 → 太阳开':undefined)
   assert.equal(field(s,'Pivot'),gate?'少阴枢':undefined)
   const text=html.replace(/<[^>]+>/g,'')
   if(gate)assert.match(text,/少阴枢调节三阴的开合/)
   else assert.doesNotMatch(text,/少阴枢|调节三阴的开合/)
   assert.equal(field(s,'Organ'),heart?f?'借肾讲收藏':'借心讲开放':undefined)
   assert.equal(has(html,'wmWater'),heart)
   assert.equal(has(html,'wmGate'),image)
   assert.equal(has(html,'wmHeart'),image)
   assert.deepEqual(offer(s,'wmWater'),heart?{section:0}:undefined)
   assert.deepEqual(offer(s,'wmLab'),{section:5,seq})
   if(!image)assert.equal(press(s,'wmHeart','wmGate'),s)
   assert.deepEqual(press(s,'wmImage','wmSwap','wmImage','wmSwap'),s)
   assert.equal(sleepReading(s,context).seq,seq)
   checkAnswers(s,3,image?f:2)
 }
})

test('六题 × 九种前后作答 · 锁定撤前末选、分栏记分、逐题回查、离开清空',()=>{
 const expected=[[0,2],[1,1],[0,0],[2,2],[0,2],[0,2]]
 const removed=['Right','Right','Left','Right','Right','Left']
 const names=['支持','相反','不足']
 const pair=(x,y)=>names[x]+' → '+names[y]
 const from=press(open('寅'),'wmWord1','wmIdea','wmMode1','wmPart1','wmMode2','wmHeart','wmMode0')
 const start=press(from,'wmMode3')
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
   let s=start
   for(const [i,[x,y]] of expected.entries()){
     const f=(x+a)%3,r=(y+b)%3,removedText=field(s,removed[i])
     assert.deepEqual(['Task','Left','Right'].map(id=>field(s,id)),exerciseText[i].slice(0,3))
     assert(removedText)
     assert.equal(field(s,'Count'),(i+1)+' / 6')
     assert.equal(field(s,'Step'),'撤前')
     assert.equal(press(s,'wmReveal','wmRemove','wmNext','wmAgain','olHour1','wmAnswer1','wmMode3'),s)
     assert(!has(view(s),'wmRemove'))
     const picked=press(s,'wmPick'+(f+1)%3,'wmPick'+f)
     assert(has(view(picked),'wmRemove'))
     assert.equal(press(picked,'wmReveal'),picked)
     const after=press(picked,'wmRemove')
     assert.equal(after.first,f)
     assert.equal(after.pick,null)
     assert.equal(field(after,'Step'),'撤后')
     assert(!has(view(after),'wmReveal'))
     assert.equal(press(after,'wmReveal','wmRemove'),after)
     const pending=press(after,'wmPick'+(r+2)%3,'wmPick'+r)
     assert(has(view(pending),'wmReveal'))
     for(const t of [s,picked,after,pending]){
       const html=view(t)
       assert.deepEqual(labels(t,'Pick'),indexed(names))
       assert.doesNotMatch(html,/id="(?:wm(?:Score|Choices|Result|Reason|Locate|Mark|Next|Again|Question|Gua|Figure|Name|Branch|Outline|Timing|Blind|Water|Lab)|olHour\d|olGrid|olTime|olYi)"|<svg|泰卦|答对了/)
       for(const id of ['wmOutline','wmBlind','wmLocate','wmTiming','wmLab','wmWater']){
         assert.equal(linkFor(t,id),undefined)
         assert.equal(offer(t,id),undefined)
       }
       assert.equal(enterLesson('wm',t,context,undefined,'wmLocate'),t)
     }
     const shown=press(pending,'wmReveal')
     for(const t of [after,pending,shown]){
       assert(!has(view(t),'wm'+removed[i]))
       assert(!view(t).includes(removedText))
       assert(has(view(t),removed[i]==='Right'?'wmLeft':'wmRight'))
     }
     assert.equal(press(shown,'wmReveal','wmPick2','wmRemove'),shown)
     assert.doesNotMatch(view(shown),/id="wm(?:Pick\d|Reveal|Remove)"/)
     assert.equal(field(shown,'Task'),exerciseText[i][0])
     assert.equal(field(shown,'Reason'),exerciseText[i][3])
     assert.equal(field(shown,'Result'),pair(x,y))
     assert.equal(field(shown,'Choices'),pair(f,r))
     assert.equal(shown.round.length,i+1)
     assert.equal(field(shown,'Score'),i<5?undefined:'撤前 '+(a?0:6)+'/6 · 撤后 '+(b?0:6)+'/6')
     assert.equal(has(view(shown),'wmAgain'),i===5)
     assert.equal(has(view(shown),'wmNext'),i<5)
     assert.equal(linkFor(shown,'wmLocate'),'wm')
     assert.deepEqual(press(shown,'wmMode0'),from)
     const target=visit(shown,'wmLocate')
     const references=[['wmNote1','wmAsk1'],['wmNote2','wmAsk1'],['wmMode1'],['wmMode1','wmPair1'],['wmMode2','wmSwap'],['wmOnly']]
     assert.deepEqual(target,press(open('寅'),...references[i]))
     if(i===5)assert.deepEqual(press(shown,'wmAgain'),start)
     else s=press(shown,'wmNext')
   }
 }
})

const slots={太阴:'亥子丑',少阴:'子丑寅',厥阴:'丑寅卯',少阳:'寅卯辰',太阳:'巳午未',阳明:'申酉戌'}
const courses={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx',Spatial:'sp',Timing:'tf'}

test('十八个试读位置与八课双向 · 固定少阴，保留同支，回查直达相应段落',()=>{
 for(const [name,slot] of Object.entries(slots))for(const b of slot){
   const origin=source(b,name)
   const s=visit(origin,'olSleep'),branch=b in times?b:'子'
   assert.equal(s.name,'少阴')
   assert.equal(s.branch,branch)
   assert.equal(field(s,'Gua'),times[branch])
   for(const [suffix,key] of Object.entries(courses)){
     const id='wm'+suffix
     const link=key+'Sleep'
     const initial=key==='ol'?origin:enterLesson(key,origin,context)
     assert(has(view(initial),link),link)
     assert.deepEqual(visit(initial,link),s)
     assert(has(view(s),id),id)
     assert(targetPassage(s,key,id))
     const destination=visit(s,id)
     assert.deepEqual([lessonKey(destination),destination.name,destination.branch],[key,'少阴',branch])
     assert(has(view(destination),link),link)
     assert(targetPassage(destination,'wm',link))
     assert.deepEqual(visit(destination,link),s)
   }
   assert.equal(visit(s,'wmOutline').clue,2)
   const evidence=readEvidence(visit(s,'wmEvidence'))
   assert.equal(evidence.source,'另段')
   assert.deepEqual([evidence.cells[0],evidence.cells.at(-1)],['口渴','小便色白'])
   assert.equal(visit(s,'wmKeys').scope,1)
   const essay=readEssay(visit(s,'wmContext'))
   assert.deepEqual([essay.part,essay.label],['少阴','提纲'])
   assert.equal(visit(s,'wmSpatial').mode,2)
   const blind=visit(s,'wmBlind')
   assert.deepEqual([blind.mode,blind.column],[3,branch])
 }
 for(let termNo=0;termNo<6;termNo++){
   const {controls}=sixNames.render({...sixNames.initial,termNo},materialIndex)
   assert.match(controls,/data-six-sleep="少阴" aria-haspopup="dialog">少阴寤寐辨读<\/button>/)
 }
})

test('盲练揭晓后按题列进，遮名、收起日图、撤去欲解时及换例时封住旁路',()=>{
 const s=open()
 const locked=t=>{
   const id=lessonKey(t)+'Sleep'
   assert(!has(view(t),id),id)
   assert.equal(linkFor(t,id),undefined)
   assert.equal(enterLesson('wm',t,context,undefined,id),t)
 }
 for(const [i,b] of [...'亥子丑寅卯辰巳午未申酉戌'].entries()){
   let t=press(visit(s,'wmBlind'),'cxCol'+i)
   for(const [at] of questionSet(b).entries()){
     assert.equal(t.at,at)
     locked(t)
     const pending=press(t,'cxGuess1','cxHint')
     locked(pending)
     const shown=press(pending,'cxShow')
     assert(has(view(shown),'cxSleep'))
     assert.deepEqual(visit(shown,'cxSleep'),open(b))
     t=press(shown,'cxNext')
   }
 }
 locked(press(visit(s,'wmGates'),'gtMask'))
 locked(press(visit(s,'wmPhases'),'phMode2','phDay'))
 locked(press(visit(s,'wmTiming'),'tfSource0'))
 locked(press(visit(s,'wmTiming'),'tfMode1'))
})

test('过时按钮、越界编号、错误课名均不跳转',()=>{
 const s=open()
 for(const id of [null,42,{},['wmNote1'],'wmMode4','wmAsk2','wmNote3','wmPair1','wmPart2','wmPick1',
   'wmAnswer4','olHour3','wmSwap','wmHeart','wmLab','wmImage','wmLocate','tfLocate','wmWater','wmReveal',
   'wmNext','wmAgain','olSleep','tfSleep','wmSleep','toString','__proto__']){
   assert.equal(press(s,id),s)
   assert.equal(linkFor(s,id),undefined)
   assert.equal(studyLink(s,id),undefined)
   assert.equal(offer(s,id),undefined)
 }
 assert.equal(enterLesson('sp',s,context,undefined,'wmTiming'),s)
 assert.equal(press(press(s,'wmMode1'),'wmAnswer3').answer,null)
})

test('首屏依赖中不含寤寐课件，改动均可命中对时、研读、离线和按需载入检查',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert(!Object.keys(metafile.inputs).some(p=>p.includes('SixSleep')))
 for(const path of ['','View','Style'].map(s=>'src/timeAtlasSixSleep'+s+'.js').concat(
   'prompts/six-sleep.prompt.md','prompts/views/six-sleep__reading.ui.svg','.pdd/cards/six-sleep.prompt.svg',
   '.pdd/records/prompts/six-sleep.json',...Object.keys(cases).flatMap(k=>['user_stories/six-sleep-'+k+'.md','tests/six-sleep-'+k+'.json']))){
   const result=plan('changed',[path])
   assert.deepEqual(result.unmapped,[],path)
   for(const key of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(result.keys.includes(key),path+' / '+key)
 }
})

test('课窗、回查与读屏均不取用研读索引或个人记录，内部材料不能进入公开输出',()=>{
 const sentinel='内部材料甲乙丙'
 const privateIndex={title:sentinel,excerpt:sentinel,find:()=>assert.fail('课堂不查本机材料')}
 const patient={name:sentinel,notes:sentinel}
 const forbidden=/内部材料甲乙丙|file:\/\/|\/Users\/|(?:<script|<img|<input)\b|data-(?:source|share|book)|\bISBN\b/
 const s=open()
 const states=[s,press(s,'wmIdea','wmAsk1','wmNote2','wmAnswer2'),press(s,'wmWord2','wmHide'),
   press(s,'wmMode1','wmPair1','wmPart1'),press(s,'wmMode2','wmSwap'),press(s,'wmMode2','wmImage')]
 let practice=press(s,'wmMode3')
 for(let i=0;i<6;i++){
   const step=press(practice,'wmPick0','wmRemove')
   const done=press(step,'wmPick2','wmReveal')
   states.push(practice,step,done,visit(done,'wmLocate'))
   practice=press(done,'wmNext')
 }
 const render=(state,env)=>{
   const html=outlineHtml(state,env,false,false)
   const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
   assert.equal(ids.length,new Set(ids).size)
   const fields=new Map([...html.matchAll(/<span id="(wm\w+)">([^<]*)<\/span>/g)].map(m=>[m[1],{textContent:m[2]}]))
   const status={textContent:sentinel}
   sleepFeedback(id=>id==='sixAnnounce'?status:fields.get(id),state)
   assert(status.textContent)
   assert.doesNotMatch(html+status.textContent,forbidden)
   return {html,live:status.textContent}
 }
 for(const state of states){
   const clear=render(state,context)
   assert.deepEqual(render({...state,patient,privateIndex},{...context,patient,privateIndex,archive:patient}),clear)
   if(state.mode===3&&!state.shown)assert.doesNotMatch(clear.live,/正解|实选|撤前 \d\/6|寅时|丑时|临卦/)
 }
 const hidden=render(states[2],context)
 assert.doesNotMatch(hidden.live,/难入睡|但欲寐|我有些困/)
 assert.doesNotMatch(render(states[3],context).live,/口渴/)
 assert.doesNotMatch(render(states[5],context).live,/阳明合|讲收藏|日入地/)
})
