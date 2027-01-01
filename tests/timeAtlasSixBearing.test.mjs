import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'
import {outlineContext as context,sixColumns,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,linkFor,lessonKey,targetPassage,figureDestination,studyLink} from '../src/timeAtlasSixOutlines.js'
import {bearingQuiz} from '../src/timeAtlasSixBearing.js'
import {bearingFeedback} from '../src/timeAtlasSixBearingView.js'
import {at,read,clock,dateOf} from '../src/timeAtlasCycles.js'
import {lessons as yi} from '../src/timeAtlasYiFigures.js'
import {scales} from '../src/timeAtlasBookScales.js'
import {materialIndex} from '../src/timeAtlasStudyContext.js'
import {begin} from '../src/timeAtlasYiLab.js'
import {readEssay,questionSet} from '../src/timeAtlasSixContext.js'

// Replay the accepted action graph, including forks, against the actual
// panel, hour transfer, study and Yi destinations. No duplicate case data.
const cases={words:67,seasons:49,hours:59,practice:114,link:37}
for(const [key,count] of Object.entries(cases)){
 test('太阴承载与四时辨读 · 故事回放 · '+key,()=>replayStory('bearing',key,'ty',[4,15,count]))
}

const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)
const open=(b='丑')=>visit(startOutline(context.find(b)),'olBearing')
const press=(s,...ids)=>ids.reduce((a,id)=>changeOutline(a,id),s)
const html=(s,env=context)=>outlineHtml(s,env,false,false)
const send=s=>figureDestination(s,'tyLab',context)
const ids=markup=>[...markup.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
function render(s,env=context){
 const page=html(s,env),tags=ids(page)
 assert.equal(tags.length,new Set(tags).size)
 const fields=new Map([...page.matchAll(/<(?:span|small) id="(ty\w+)">([^<]*)<\//g)].map(m=>[m[1],{textContent:m[2]}]))
 const live={textContent:'上一条提示'}
 bearingFeedback(id=>id==='sixAnnounce'?live:fields.get(id),s)
 const spoken=live.textContent
 assert(spoken&&!spoken.includes('上一条提示'))
 return {page,spoken,content:page.replace(/<style>.*?<\/style>/gs,'')+spoken,get:name=>fields.get('ty'+name)?.textContent}
}

function answers(s,correct){
 const {labels}=bearingQuiz(s)
 assert.equal(bearingQuiz(s).correct,correct)
 for(let i=0;i<labels.length;i++){
   const chosen=press(s,'tyAnswer'+i)
   const {get,spoken}=render(chosen)
   assert.equal(get('Mark'),i===correct?'答对了':'再想一想')
   assert(get('Why')&&spoken.includes(get('Why')))
   assert.equal(press(chosen,'tyAnswer'+i),chosen)
 }
 assert.equal(press(s,'tyAnswer'+labels.length),s)
}
const keep=(bits,index)=>!!(bits&(1<<index))

test('五项收放 × 三个换词 × 取象开关，512 个组合只看可见原项，补回保留原对照',()=>{
 const words=['腹满','呕吐','吃不下','自利加重','腹痛时作']
 const alternatives=['不想吃','明写另有诱因的下利','一直腹痛']
 for(let mask=0;mask<32;mask++)for(let alt=0;alt<8;alt++)for(const image of [true,false]){
   let s=open()
   const originals=[]
   for(const [i,w] of words.entries()){
     const swap=i>1&&keep(alt,i-2)
     if(swap)s=press(s,'tySwap'+i)
     if(!keep(mask,i))s=press(s,'tyItem'+i)
     else if(!swap)originals.push(w)
   }
   if(!image)s=press(s,'tyImage')
   const {page,get,content,spoken}=render(s)
   const count=names=>originals.filter(w=>names.includes(w)).length
   const a=count(['呕吐','吃不下','自利加重']),b=count(['腹满','腹痛时作'])
   assert.equal(get('Carry'),image?'承载 · 藏纳 '+a+' 项':undefined)
   assert.equal(get('Grow'),image?'资生 · 运化 '+b+' 项':undefined)
   assert.equal(page.includes('class="tyTree"'),image)
   if(!image)assert.doesNotMatch(content,/tyCarry|tyGrow|藏纳|运化/)
   const rows=[...page.matchAll(/<div class="tyWord">([\s\S]*?id="tyItem\d"[^>]*>[^<]*<\/button>)/g)]
   assert.equal(rows.length,5)
   for(let i=0;i<5;i++){
     const visible=keep(mask,i),swap=i>1&&keep(alt,i-2)
     const text=swap?alternatives[i-2]:words[i]
     assert.equal(get('Word'+i),visible?text:undefined)
     if(visible)assert(spoken.includes(text))
     else{
       assert(!content.includes(text),text)
       const row=rows[i][1].replace(/<[^>]*>|\s/g,'')
       assert.equal(row,'一二三四五'[i]+'补回','撤项后只留序号及补回')
       assert.equal(press(s,'tySwap'+i),s)
       assert.equal(render(press(s,'tyItem'+i)).get('Word'+i),text)
     }
     assert.equal(ids(page).includes('tySwap'+i),visible&&i>1)
     if(i>1)assert.equal(!!get('Hint'+i),visible)
     if(image){
       const lane=[0,4].includes(i)?'GrowWords':'CarryWords'
       assert.equal(get(lane).includes(words[i]),visible&&!swap)
     }
   }
   answers(s,!image||a+b===0?3:a===0?2:b===0?1:0)
   assert.deepEqual(press(s,'tyReset'),open())
 }
})

test('同一试点逐一换算三种范围与四季，月支送入原脾土配时，试读时支不变',()=>{
 const labels=['辰 · 春末三月','未 · 夏末六月','戌 · 秋末九月','丑 · 冬末十二月']
 for(let i=0;i<4;i++)for(let day=0;day<2;day++)for(let rule=0;rule<3;rule++){
   const s=press(open('子'),'tyMode1','tyMonth'+i,'tyDay'+day,'tyRule'+rule)
   const {page,get,spoken}=render(s)
   assert.equal(get('Period'),labels[i])
   assert.equal(get('Point'),['倒数第十九日','倒数第十八日'][day])
   assert.equal(get('Total'),rule===1?'4 × 18 = 72 日':undefined)
   assert.equal(get('Branch'),'子')
   assert.equal(get('Gua'),'复')
   assert(spoken.includes(get('Period'))&&spoken.includes(get('Point')))
   assert.equal(page.includes('class="tyFifth"'),rule===2)
   assert.equal((page.match(/class="tyLit"/g)||[]).length,[8,4,0][rule])
   assert.equal((page.match(/<i><\/i>/g)||[]).length,Number(rule!==2))
   if(rule!==1)assert.doesNotMatch(page+spoken,/72 日|tyTotal"/)
   answers(s,[[0,0],[1,0],[2,2]][rule][day])
   const [v,k]=studyLink(s,'tyScale')
   assert.deepEqual([v,k],[32,{tab:1,earth:[2,3,1][rule],spoke:[4,7,10,1][i]}])
   const output=scales.render({...scales.initial,...k},materialIndex)
   assert(output.title.includes(['四季之末','各十八日','长夏'][rule]))
   if(rule===0)assert(output.caption.startsWith(labels[i][0]))
   assert.equal(send(s),undefined)
 }
})

test('三支 × 三卡 × 八种可见组合 × 旁证，半圈不能借其他卡补足，试读列也不能代填',()=>{
 for(const [branch,opposite] of ['亥巳','子午','丑未'])for(let ask=0;ask<3;ask++){
   for(let mask=0;mask<8;mask++)for(const pulse of [false,true]){
     let s=press(open(branch),'tyMode2','tyAsk'+ask)
     for(let i=0;i<3;i++)if(!keep(mask,i))s=press(s,'tyCard'+i)
     if(pulse)s=press(s,'tyPulse')
     const {content,get,spoken}=render(s)
     const visible=[keep(mask,0),(mask&3)===3,keep(mask,2)]
     const rows=['亥 · 子 · 丑','巳 · 午 · 未','剧烈活动或烦劳']
     rows.forEach((row,i)=>{
       assert.equal(get('ABC'[i]),visible[i]?row:undefined)
       assert.equal(content.includes(row),visible[i])
       assert.equal(spoken.includes(row),visible[i])
     })
     assert.equal(get('Pair'),visible[1]?branch+' → '+opposite:undefined)
     if(!visible[1])assert(!content.includes(' → '+opposite))
     assert.equal(content.includes('五月和十一月'),pulse)
     assert.equal(content.includes('移六位'),keep(mask,1))
     answers(s,visible[ask]?ask:3)
     const answered=press(s,'tyAnswer0')
     const changed=press(answered,'olHour'+('亥子丑'.indexOf(branch)+1)%3)
     assert.equal(changed.answer,0)
     assert.equal(press(changed,'tyPulse').answer,null)
   }
 }
})

const keyPairs=[[0,2],[1,1],[1,2],[0,2],[1,1],[2,2]]
const lookups=[['Word2','吃不下'],['Word3','明写另有诱因的下利'],['Point','倒数第十九日'],
 ['Point','倒数第十八日'],['Question','乙卡的材料从哪里来？'],['Note','另段用五月和十一月对读趋表与趋里。']]
const banner=pair=>pair.map(i=>['支持','相反','不足'][i]).join(' → ')
const questions=()=>press(open('子'),'tyMode3')

// Keep the six readings independent of both the renderer and its answer key.
// Check each sentence against the accepted exercise, including the spoken text.
const readings=[
 ['这项在讲者的承载一组。','这一项写吃不下。','讲者把吃不下归入承载。',1,'留下的是材料，分组的解释已撤。',[]],
 ['这次下利明写为自行发生。','明确否认自行发生，另记诱因。','旁边还记了腹满。',1,'否认自行发生的材料仍在。',['tySwap3']],
 ['试点在所取范围内。','试点在季末月倒数第十九日。','只取各季末十八日。',1,'没有划界方法，不能只凭试点判定。',['tyMode1','tyRule1']],
 ['能算出全年合计七十二日。','一年取四段。','每段十八日，各段不重叠。',0,'还知道每段多长，缺少段数。',['tyMode1','tyRule1','tyDay1']],
 ['乙卡记录了当天实际发生的时刻。','乙由甲移六位推得，没有实测。','甲列出三个时辰。',1,'推演的说明仍在，不能改作实测。',['tyMode2','tyAsk1']],
 ['活动发生在午时。','记有一次剧烈活动。','旁边另列五月和十一月。',1,'两份都没交代活动的钟点。',['tyMode2','tyAsk2','tyPulse']]
]
function exercisePage(s){
 const output=render(s),{get,spoken,content}=output
 const [task,left,right,remove,why]=readings[s.at]
 const after=s.first!=null
 assert.equal(get('Step'),after?'撤后':'撤前')
 assert.equal(get('Task'),task)
 assert(spoken.includes(task))
 for(const [i,material] of [left,right].entries()){
   const visible=!after||remove!==i
   assert.equal(get(i?'Right':'Left'),visible?material:undefined)
   assert.equal(spoken.includes('甲乙'[i]+material),visible)
   if(!visible)assert(!content.includes(material))
 }
 assert.equal(get('Reason'),s.shown?why:undefined)
 assert.equal(spoken.includes(why),s.shown)
 if(!s.shown)assert(!content.includes(why))
 return output
}

function hidden(s){
 const {content,page}=exercisePage(s)
 assert.doesNotMatch(content,/tyResult|tyReason|tyScore|tyChoices|tyLocate|tyNext|tyAgain|tyWord|tyPair|tyHost|tyBranch|tyClock|tyName|tyGua|tyScale|tyLab|tyOutline|tyBlind|tyTransition|olGrid|olHour|olTime|olYi|答对了|再想一想|试读子/)
 assert.equal(send(s),undefined)
 assert.equal(studyLink(s,'tyScale'),undefined)
 for(const id of ['tyLocate','tyEvidence','tyBlind','tyContext']){
   assert.equal(linkFor(s,id),undefined)
   assert.equal(enterLesson('ty',s,context,undefined,id),s)
 }
 assert.deepEqual(ids(page).filter(k=>k.startsWith('tyPick')),['tyPick0','tyPick1','tyPick2'])
 for(const id of ['tyNext','tyAgain','tyItem1','tyCard1','tyAnswer2','tyLab','tyScale','olHour0'])assert.equal(press(s,id),s)
}

test('六题每一步都验证先选后撤、再选再揭晓。54 种选择组合可区分实选和正解，回查不改分',()=>{
 for(let first=0;first<3;first++)for(let second=0;second<3;second++){
   let s=questions()
   const scores=[0,0]
   for(const [i,[a,b]] of keyPairs.entries()){
     assert.equal(s.at,i)
     assert.equal(s.round.length,i)
     assert.equal(press(s,'tyRemove','tyReveal'),s)
     hidden(s)
     s=press(s,'tyPick'+(first+1)%3,'tyPick'+first)
     hidden(s)
     assert.equal(press(s,'tyReveal'),s)
     s=press(s,'tyRemove')
     assert.deepEqual([s.first,s.pick],[first,null])
     hidden(s)
     assert.equal(press(s,'tyRemove','tyReveal'),s)
     s=press(s,'tyPick'+second)
     hidden(s)
     s=press(s,'tyReveal')
     assert.equal(press(s,'tyReveal','tyPick1','tyRemove'),s)
     const {get,content,spoken}=exercisePage(s)
     assert(spoken.includes('正解'+banner([a,b])))
     assert(spoken.includes('实选'+banner([first,second])))
     assert.equal(get('Choices'),banner([first,second]))
     assert.equal(get('Result'),banner([a,b]))
     assert(!ids(content).includes('tyPick0'))
     scores[0]+=Number(a===first)
     scores[1]+=Number(b===second)
     assert.equal(get('Score'),i<5?undefined:'撤前 '+scores[0]+'/6 · 撤后 '+scores[1]+'/6')
     const target=visit(s,'tyLocate')
     assert.deepEqual(target,press(open('子'),...readings[i][5]))
     const [id,value]=lookups[i]
     assert.equal(render(target).get(id),value)
     assert.equal(target.answer,null)
     assert.deepEqual(target.round,[])
     assert.deepEqual(press(s,'tyMode1','tyMode3'),questions())
     if(i===5){
       assert.equal(press(s,'tyNext'),s)
       assert.deepEqual(press(s,'tyAgain'),questions())
     }else{
       assert.equal(press(s,'tyAgain'),s)
       s=press(s,'tyNext')
     }
   }
 }
})

test('坤图由六画决定，试读时钟独立。六十四卦仅坤兼有太阴和厥阴入口',()=>{
 for(let i=0;i<64;i++){
   const seq=i.toString(2).padStart(6,'0')
   const {controls}=yi[5].figure({track:begin(seq)})
   assert.equal(controls.includes('data-six-bearing="太阴"'),i===0,seq)
   if(i===0){
     assert(controls.includes('data-transition-figure="坤"'))
     assert(controls.includes('data-bearing-figure="坤"'))
   }
 }
 for(const [branch,gua,center] of [['亥','坤','22:00'],['子','复','00:00'],['丑','临','02:00']]){
   const s=press(open(branch),'tyImage','tyItem0')
   assert.equal(render(s).get('Gua'),gua)
   assert.deepEqual(send(s),{section:5,seq:'000000'})
   assert.equal((html(s).match(/H43M57 /g)||[]).length,6)
   const date='2026-12-31'
   for(const hour of ['02:18','23:50','00:02','21:46','11:23']){
     const time=read(at(date,hour))
     const ms=takeSixTime(time,s.branch)
     assert.equal(dateOf(ms),date)
     assert.equal(clock(ms),time.hour.label[0]===branch?hour:center)
   }
 }
})

const courses={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx',Spatial:'sp',Timing:'tf',Sleep:'wm',Transition:'jt'}
test('十八个读位都能与十课互查，进入原课的对应读法。固定经名只带共同支',()=>{
 for(const {branch,names} of sixColumns)for(const name of names){
   const src=startOutline(context.find(branch),name)
   const s=visit(src,'olBearing'),b='亥子丑'.includes(branch)?branch:'亥'
   assert.deepEqual([s.name,s.branch],['太阴',b])
   for(const [suffix,key] of Object.entries(courses)){
     const launch='ty'+suffix,back=key+'Bearing'
     const origin=key==='ol'?src:enterLesson(key,src,context)
     assert(ids(html(origin)).includes(back),back)
     assert.deepEqual(visit(origin,back),open(origin.branch))
     assert(ids(html(s)).includes(launch))
     const target=visit(s,launch)
     assert(targetPassage(s,key,launch))
     const expected=key==='jt'?['厥阴','丑']:key==='wm'?['少阴',b==='亥'?'子':b]:['太阴',b]
     assert.deepEqual([lessonKey(target),target.name,target.branch],[key,...expected])
     assert(ids(html(target)).includes(back))
     assert(targetPassage(target,'ty',back))
     assert.deepEqual(visit(target,back),open(expected[1]))
   }
   assert.equal(visit(s,'tyOutline').clue,2)
   const food=visit(s,'tyEvidence')
   assert.deepEqual([food.topic,food.field],[0,2])
   const gate=visit(s,'tyGates')
   assert.deepEqual([gate.mode,gate.open,gate.answer],[0,false,null])
   assert.match(html(press(gate,'gtAnswer0')),/启动收藏/)
   assert.equal(visit(s,'tyPhases').mode,1)
   assert.equal(visit(s,'tyKeys').scope,1)
   const essay=readEssay(visit(s,'tyContext'))
   assert.deepEqual([essay.part,essay.label,essay.topic],['太阴','方类','四逆辈'])
   assert.equal(visit(s,'tySpatial').mode,2)
   assert.equal(visit(s,'tyTiming').mode,0)
   const blind=visit(s,'tyBlind')
   assert.deepEqual([blind.mode,blind.column],[3,b])
 }
})

test('遮名、撤日时、盲题未揭晓时不能旁路进入。揭晓后按所练列回查',()=>{
 const locked=t=>{
   const id=lessonKey(t)+'Bearing'
   assert(!ids(html(t)).includes(id))
   assert.equal(linkFor(t,id),undefined)
   assert.equal(enterLesson('ty',t,context,undefined,id),t)
 }
 const s=open()
 for(const [i,{branch}] of sixColumns.entries()){
   let t=press(visit(s,'tyBlind'),'cxCol'+i)
   for(const [j] of questionSet(branch).entries()){
     assert.equal(t.at,j)
     locked(t)
     const chosen=press(t,'cxGuess0','cxHint')
     locked(chosen)
     const shown=press(chosen,'cxShow')
     assert(ids(html(shown)).includes('cxBearing'))
     assert.deepEqual(visit(shown,'cxBearing'),open(branch))
     t=press(shown,'cxNext')
   }
 }
 locked(press(visit(s,'tyGates'),'gtMask'))
 locked(press(visit(s,'tyPhases'),'phMode2','phDay'))
 locked(press(visit(s,'tyTiming'),'tfSource0'))
 locked(press(visit(s,'tyTiming'),'tfMode1'))
 locked(press(visit(s,'tySleep'),'wmMode3'))
 locked(press(visit(s,'tyTransition'),'jtMode3'))
})

test('非法、跨页和隐去的动作保持原状态，切页只清小问，收起取象不丢换词',()=>{
 const start=press(open(),'tySwap2','tyImage','tyItem4','tyAnswer3')
 const more=press(start,'tyMode1','tyRule2','tyAnswer2')
 const next=press(more,'tyMode2','tyAsk1','tyPulse','tyCard0','tyAnswer3')
 assert.deepEqual(press(next,'tyMode0'),{...start,answer:null,rule:2,ask:1,cards:[false,true,true],pulse:true})
 assert.deepEqual(press(next,'tyMode1'),{...next,mode:1,answer:null})
 assert.equal(press(start,'tySwap0','tySwap1','tySwap4','tyRule1','tyAsk2','tyPulse'),start)
 assert.equal(press(more,'tySwap2','tyItem1','tyImage','tyAsk2','tyPulse','tyDay2','tyRule3','tyAnswer3'),more)
 assert.equal(press(next,'tyItem0','tySwap3','tyReset','tyRule1','tyMonth2','tyAsk3','tyCard3'),next)
 for(const s of [start,more,next,questions()]){
   for(const id of [null,[],{},NaN,undefined,0,'__proto__','toString','constructor','tyMode4','tyMode01','olHour3',
     'tyItem5','tyItem-1','tyItem2x','tyAnswer9','tyCard9','tyAsk00','tySlot1','tyPick3','tyBranch','tyNext','tyReveal',
     'jtFlip','wmMode3','olAnswer0','wmLab','jtLab0','phMeasure','gtMask','mkReason','cxTrace','tyLocate','<img>']){
     assert.equal(changeOutline(s,id),s)
     assert.equal(figureDestination(s,id,context),undefined)
     assert.equal(studyLink(s,id),undefined)
     assert.equal(linkFor(s,id),undefined)
   }
   assert.equal(press(s,'tyMode'+s.mode),s)
   assert.equal(enterLesson('ol',s,context,undefined,'tySleep'),s)
 }
})

test('圆图只在甲乙齐全时出现，时针与两端标记随试读，三次切换保留原答',()=>{
 let s=press(open(),'tyMode2','tyAsk1','tyAnswer1')
 for(const [i,[from,to,angle]] of [['亥','巳',330],['子','午',0],['丑','未',30]].entries()){
   s=press(s,'olHour'+i)
   const {page,spoken}=render(s)
   assert(page.includes('aria-label="沿十二支移六位，'+from+'到'+to+'"'))
   assert(page.includes('rotate('+angle+' 80 80)'))
   assert(spoken.includes(from+' → '+to))
   assert.deepEqual([...page.matchAll(/<circle r="12"\/><text y="5">(.)<\/text>/g)].map(m=>m[1]).sort(),[from,to].sort())
   assert(page.includes('答对了'))
   for(const k of ['tyCard0','tyCard1']){
     const hidden=render(press(s,k))
     assert.doesNotMatch(hidden.content,/tyWheel|tyPair|沿十二支移六位|答对了|tyWhy/)
     assert(!hidden.content.includes(from+' → '+to))
   }
 }
})

test('按需加载的课件无外部模块。新文件逐个命中增量。私人材料不参与表述、回查或反馈',async()=>{
 const metadata=async(entryPoints,external=[])=>Object.keys((await build({entryPoints,external,bundle:true,metafile:true,write:false,format:'esm'})).metafile.inputs)
 const shell=await metadata(['src/timeAtlasSixWindows.js'],['./timeAtlasSeminars.js'])
 assert(!shell.some(p=>p.includes('SixBearing')))
 const lesson=await metadata(['src/timeAtlasSeminars.js'])
 assert(lesson.every(p=>/^src\/(?:timeAtlas\w+|relations)\.js$/.test(p)))
 const modules=['','View','Style'].map(x=>'src/timeAtlasSixBearing'+x+'.js')
 for(const path of modules)assert(lesson.includes(path))
 for(const path of [...modules,'prompts/six-bearing.prompt.md','prompts/views/six-bearing__reading.ui.svg',
     '.pdd/cards/six-bearing.prompt.svg','.pdd/records/prompts/six-bearing.json',
     ...Object.keys(cases).flatMap(k=>['user_stories/six-bearing-'+k+'.md','tests/six-bearing-'+k+'.json'])]){
   const {keys,unmapped}=plan('changed',[path])
   assert.deepEqual(unmapped,[],path)
   for(const k of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(keys.includes(k),path+' / '+k)
 }
 const local={title:'内部测试素材',find:()=>assert.fail('不读取私人内容')}
 const rows=[open(),press(open(),'tySwap2','tyImage','tyAnswer3'),press(open(),'tyMode1','tyRule1'),
   press(open(),'tyMode2','tyCard0','tyPulse'),press(open(),'tyMode2','tyAnswer1')]
 let s=questions()
 for(const [a,b] of keyPairs){
   const withdrawn=press(s,'tyPick'+a,'tyRemove'),shown=press(withdrawn,'tyPick'+b,'tyReveal')
   rows.push(s,withdrawn,shown,visit(shown,'tyLocate'))
   s=press(shown,'tyNext')
 }
 for(const s of rows){
   const clear=render(s)
   const loaded=render({...s,patient:local,privateIndex:local},{...context,patient:local,privateIndex:local,archive:local})
   assert.equal(loaded.content,clear.content)
   assert.doesNotMatch(clear.content,/内部测试素材|file:\/\/|\/Users\/|<script|<input|<img|data-(?:book|source|share)|\bISBN\b/)
 }
})
