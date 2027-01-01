import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'
import {outlineContext as context,sixColumns,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,linkFor,lessonKey,targetPassage,figureDestination,studyLink} from '../src/timeAtlasSixOutlines.js'
import {shaoyangQuiz} from '../src/timeAtlasSixShaoyang.js'
import {shaoyangFeedback} from '../src/timeAtlasSixShaoyangView.js'
import {at,read,clock,dateOf} from '../src/timeAtlasCycles.js'
import {lessons as yi} from '../src/timeAtlasYiFigures.js'
import {begin} from '../src/timeAtlasYiLab.js'
import {readEssay,questionSet} from '../src/timeAtlasSixContext.js'

const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)
const open=(b='丑')=>visit(startOutline(context.find(b)),'olShaoyang')
const press=(s,...ids)=>ids.reduce((a,id)=>changeOutline(a,id),s)
const html=(s,env=context)=>outlineHtml(s,env,false,false)
const send=s=>figureDestination(s,'syLab',context)

test('从提纲打开少阳课，试读寅，主钟仍在丑',()=>{
 const source=startOutline(context.find('丑'))
 assert.match(html(source),/id="olShaoyang"/)
 const s=open()
 assert.equal(lessonKey(s),'sy')
 assert.equal(s.branch,'寅')
 assert.equal(source.branch,'丑')
 assert.match(html(s),/id="sySense">眩</)
})

// Exercise each fork of the approved Stories on the production reader.
const cases={tables:63,figures:73,pulse:59,practice:215,link:41}
for(const [key,count] of Object.entries(cases)){
 test('少阳窍位与脉文辨读 · 故事回放 · '+key,()=>replayStory('shaoyang',key,'sy',[4,15,count]))
}

const ids=markup=>[...markup.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
function render(s,env=context){
 const page=html(s,env),tags=ids(page)
 assert.equal(tags.length,new Set(tags).size)
 const fields=new Map([...page.matchAll(/<(?:span|small) id="(sy\w+)">([^<]*)<\//g)].map(m=>[m[1],{textContent:m[2]}]))
 const live={textContent:'上一条提示'}
 shaoyangFeedback(id=>id==='sixAnnounce'?live:fields.get(id),s)
 const spoken=live.textContent
 assert(spoken&&!spoken.includes('上一条提示'))
 return {page,spoken,content:page.replace(/<style>.*?<\/style>/gs,'')+spoken,get:name=>fields.get('sy'+name)?.textContent}
}

function answers(s,correct){
 const {labels}=shaoyangQuiz(s)
 assert.equal(shaoyangQuiz(s).correct,correct)
 for(let i=0;i<labels.length;i++){
   const chosen=press(s,'syAnswer'+i)
   const {get,spoken}=render(chosen)
   assert.equal(get('Mark'),i===correct?'答对了':'再想一想')
   assert(get('Why')&&spoken.includes(get('Why')))
   assert.equal(press(chosen,'syAnswer'+i),chosen)
 }
 assert.equal(press(s,'syAnswer'+labels.length),s)
}
const keep=(bits,index)=>!!(bits&(1<<index))

const keepBranches=['寅','卯','辰']

test('三表 × 八部位 × 遮挡。切表只改计数法，不找邻表代填，动作和感受分栏',()=>{
 const cells=[
   ['口的开合','咽的开合','目的开合'],
   ['脾与口',null,'肝与目','肾与耳','肺与鼻','心与舌'],
   ['一口',null,'左目、右目','左耳、右耳','左鼻孔、右鼻孔',null,'前阴一处','后阴一处']
 ]
 const feels=['苦','干','眩'],motions=['说话时张合','吞咽','眨眼'],ideas=['借苦味说火','借近火易干作比','借动摇比风火']
 for(const [table,expected] of cells.entries())for(const [point,part] of ['口','咽','目','耳','鼻','舌','前阴','后阴'].entries())for(const hide of [false,true]){
   let s=open()
   if(hide)s=press(s,'syCover')
   const reverse=press(s,'syTable'+table,'syPoint'+point)
   s=press(s,'syPoint'+point,'syTable'+table)
   assert.deepEqual(s,reverse)
   const {content,get,spoken,page}=render(s)
   const gesture=table===0&&point<3,sense=gesture&&!hide
   assert.equal(get('Part'),part)
   assert.equal(get('Detail'),expected[point]||'本表没有这一栏')
   assert.equal(get('Action'),gesture?motions[point]:undefined)
   assert.equal(get('Hinge'),gesture?'借开合说枢':undefined)
   assert.equal(get('Sense'),sense?feels[point]:undefined)
   assert.equal(get('Reading'),sense?ideas[point]:undefined)
   assert.equal(ids(page).includes('syCover'),gesture)
   assert.equal((page.match(/<i><\/i>/g)||[]).length,[3,5,9][table])
   for(let i=0;i<3;i++){
     assert.equal(spoken.includes(motions[i]),gesture&&point===i)
     assert.equal(content.includes(ideas[i]),sense&&point===i)
   }
   if(!sense)assert.doesNotMatch(content,/sySense|syReading|苦|干|眩/)
   if(!gesture)assert.equal(press(s,'syCover'),s)
   assert.equal(press(s,'syTable0','syPoint0').cover,hide)
   const correct=!expected[point]?2:table===2&&[2,3,4].includes(point)?1:0
   answers(s,correct)
   const done=press(s,'syAnswer'+correct)
   assert.equal(press(done,'syTable'+table,'syPoint'+point),done)
   assert.equal(press(done,'olHour1').answer,correct)
   assert.equal(press(done,'syTable'+(table+1)%3).answer,null)
   assert.equal(press(done,'syPoint'+(point+1)%8).answer,null)
   assert.equal(visit(s,'syOutline').clue,point<3?point:2)
   const sp=visit(s,'sySpatial')
   assert.deepEqual([sp.name,sp.mode,sp.spot,sp.mask],['少阳',1,point<3?point:2,gesture&&hide])
 }
})

test('六十四卦只给泰、否两卦少阳回读，同时保留原交接入口。所示爻序和送入推演的一致',()=>{
 for(let i=0;i<64;i++){
   const seq=i.toString(2).padStart(6,'0')
   const expected=seq==='111000'?'泰':seq==='000111'?'否':null
   const {controls}=yi[5].figure({track:begin(seq)})
   assert.equal(controls.includes('data-six-shaoyang="少阳"'),!!expected,seq)
   if(!expected)continue
   for(const key of ['transition','shaoyang'])assert(controls.includes('data-'+key+'-figure="'+expected+'"'))
   const s=enterLesson('sy',startOutline(context.find('卯')),context,undefined,undefined,expected)
   assert.deepEqual([s.mode,s.branch,render(s).get('Figure')],[1,'卯',expected])
   assert.deepEqual(send(s),{section:5,seq})
 }
})

test('从任一试读支换卦、撤一双或收解释。只剩七处就不再成图，补齐总从泰开始',()=>{
 for(const [i,branch] of keepBranches.entries())for(let mask=0;mask<8;mask++){
   let s=press(open(branch),'syMode1')
   const removed=keep(mask,0),off=keep(mask,1),reverse=keep(mask,2),missing=removed||off
   if(reverse)s=press(s,'syFlip')
   if(removed)s=press(s,'syNose')
   if(off)s=press(s,'sySymbol')
   const {get,spoken,content}=render(s)
   assert.equal(get('Branch'),branch)
   assert.equal(get('Gua'),['泰','大壮','夬'][i])
   assert.equal(get('Pairs'),removed?'耳 · 目':'耳 · 目 · 鼻')
   assert.equal(get('Singles'),'口 · 前阴 · 后阴')
   assert.equal(get('Counted'),removed?'2 双 + 3 单 = 7 处可见':'3 双 + 3 单 = 9 处')
   assert.equal((content.match(/<i><\/i>/g)||[]).length,removed?7:9)
   assert.equal(s.flip,!missing&&reverse)
   if(missing){
     assert.equal(send(s),undefined)
     assert.equal(press(s,'syFlip'),s)
     assert.doesNotMatch(content,/syFlip|syLab|syFigure|syIdea|syUpper|syLower|<svg|借相交|借不交|谈痞/)
     assert.doesNotMatch(spoken,/上卦|下卦|取象泰|取象否/)
     let restore=s
     if(removed)restore=press(restore,'syNose')
     if(off)restore=press(restore,'sySymbol')
     assert.deepEqual(restore,press(open(branch),'syMode1'))
   }else{
     assert.deepEqual([get('Upper'),get('Lower'),get('Figure'),get('Idea')],reverse?
       ['乾','坤','否','借不交说塞']:['坤','乾','泰','借相交说通'])
     const topDown=[...content.matchAll(/<path d="([^"]+)"/g)].map(m=>m[1].includes('M57')?'0':'1').join('')
     assert.equal(topDown,reverse?'111000':'000111')
     assert.equal(content.includes('借否谈痞'),reverse)
     assert.deepEqual(send(s),{section:5,seq:reverse?'000111':'111000'})
     assert.deepEqual(press(s,'syFlip','syFlip'),s)
   }
   answers(s,missing?2:Number(reverse))
   assert.equal(press(s,'syAnswer0','syNose').answer,null)
   assert.equal(press(s,'syAnswer0','sySymbol').answer,null)
 }
})

test('两段各撤两格 × 查甲乙 × 合读。64 种状态逐个核对前情、随文、脉语和读屏',()=>{
 const keys=['Prior0','Sign0','Prior1','Sign1','Also']
 const lines=['伤寒一段写到头痛、发热。','弦细','原有太阳病未解，随后转入少阳。','沉紧',
   '还写胁下硬满、干呕而吃不下、寒热往来，未用吐下。']
 for(let bits=0;bits<16;bits++)for(let ask=0;ask<2;ask++)for(const theory of [false,true]){
   let s=press(open(),'syMode2','syAsk'+ask)
   if(theory)s=press(s,'syTheory')
   const actions=['syLead0','syPulse0','syLead1','syPulse1'].filter((_,i)=>!keep(bits,i))
   const initial=s
   s=press(s,...actions)
   const {get,content,spoken}=render(s)
   for(const [i,id] of keys.entries()){
     const visible=keep(bits,i===4?2:i)
     assert.equal(get(id),visible?lines[i]:undefined)
     assert.equal(content.includes(lines[i]),visible)
     assert.equal(spoken.includes(lines[i]),visible)
   }
   assert.equal(get('Question'),'甲乙'[ask]+'段的两格还剩哪些？')
   assert.equal(get('Common'),theory&&bits===15?'讲者从舒展受阻解释两段。脉语仍各归原段。':undefined)
   assert.equal(get('Need'),theory&&bits!==15?'补齐两段才可合读。':undefined)
   assert.equal(content.includes('舒展受阻'),theory&&bits===15)
   const expected=[3,2,1,0][(bits>>(2*ask))&3]
   answers(s,expected)
   const done=press(s,'syAnswer0')
   assert.equal(press(done,'syAsk'+ask),done)
   for(const id of ['syAsk'+(1-ask),'syTheory','syPulse1','syLead0'])assert.equal(press(done,id).answer,null)
   assert.deepEqual(press(s,...actions.reverse()),initial)
 }
})

const keyPairs=[[0,2],[1,1],[0,2],[1,1],[0,2],[2,2]]
const lookups=[['Detail','左目、右目'],['Detail','本表没有这一栏'],['Figure','泰'],['Figure','否'],['Sign1','沉紧'],['Sign0',undefined]]
const banner=pair=>pair.map(i=>['支持','相反','不足'][i]).join(' → ')
const questions=()=>press(open('卯'),'syMode3')

// Independent oracle for the two judgements and the exact point to inspect.
const readings=[
 ['此处的两目分计两项。','这一组是两目。','按九窍表把左右分开数。',1,'还知道部位，缺少计数规则。',['syTable2']],
 ['舌是九窍中另列的一孔。','九窍表不把舌另列为孔。','五窍表以舌联系心。',1,'否定这句话的材料还在。',['syTable2','syPoint5']],
 ['眼前的图是泰。','上卦为坤。','下卦为乾。',0,'只有下卦，不能定六画。',['syMode1']],
 ['换卦后，双组也移到下排。','改的是上下卦。','双组仍在上排。',0,'双组位置未变，仍有明文。',['syMode1','syFlip']],
 ['这一段把转入少阳和沉紧写在一起。','本段脉语为沉紧。','同段先说太阳未解，接着转入少阳。',1,'留下脉语，转入的前情已经撤去。',['syMode2','syAsk1']],
 ['本段脉语为弦细。','这一段写到头痛。','还写到发热。',1,'两份材料都没有写脉。',['syMode2','syPulse0']]
]
function exercisePage(s){
 const output=render(s),{get,spoken,content}=output
 const [task,left,right,remove,why]=readings[s.at]
 const after=s.first!=null,count=(s.at+1)+' / 6'
 assert.equal(get('Count'),count)
 assert.equal(get('Step'),after?'撤后':'撤前')
 assert.equal(get('Task'),task)
 const notes=['撤去再答',count,after?'撤后':'撤前',task]
 for(const [i,material] of [left,right].entries()){
   const visible=!after||remove!==i
   assert.equal(get(i?'Right':'Left'),visible?material:undefined)
   if(visible)notes.push('甲乙'[i]+material)
   else assert(!content.includes(material))
 }
 assert.equal(get('Reason'),s.shown?why:undefined)
 if(s.shown){
   notes.push('正解'+banner(keyPairs[s.at]),'实选'+banner([s.first,s.pick]),why)
   if(s.at===5)notes.push(get('Score'))
 }else{
   assert(!content.includes(why))
   if(s.pick!=null)notes.push('已选'+['支持','相反','不足'][s.pick])
 }
 assert.equal(spoken,notes.join('，').replaceAll('。，','。'))
 assert.doesNotMatch(content,/syScope|syPrior|syFigure|sySense|syHost|syClock|syGua|syName|syBranch|syLab|syOutline|syBlind|olGrid|olHour|olTime|olYi|试读卯/)
 assert.equal(send(s),undefined)
 for(const id of ['syOutline','syBlind','syContext','sySpatial','syBearing'])assert.equal(linkFor(s,id),undefined)
 return output
}

function hidden(s){
 const {content,page}=exercisePage(s)
 assert.doesNotMatch(content,/syResult|syReason|syScore|syChoices|syLocate|syNext|syAgain|答对了|再想一想/)
 assert.equal(linkFor(s,'syLocate'),undefined)
 assert.equal(enterLesson('sy',s,context,undefined,'syLocate'),s)
 assert.deepEqual(ids(page).filter(k=>k.startsWith('syPick')),['syPick0','syPick1','syPick2'])
 for(const id of ['syAgain','syNext','syPulse1','syTable2','syAnswer2','syLab','syFlip','olHour0'])assert.equal(press(s,id),s)
}

test('六题每一步都验证先选后撤、再选再揭晓。54 种选择组合可区分实选和正解，回查不改分',()=>{
 for(let first=0;first<3;first++)for(let second=0;second<3;second++){
   let s=questions()
   const scores=[0,0]
   for(const [i,[a,b]] of keyPairs.entries()){
     assert.equal(s.at,i)
     assert.equal(s.round.length,i)
     assert.equal(press(s,'syRemove','syReveal'),s)
     hidden(s)
     s=press(s,'syPick'+(first+1)%3,'syPick'+first)
     hidden(s)
     assert.equal(press(s,'syReveal'),s)
     s=press(s,'syRemove')
     assert.deepEqual([s.first,s.pick],[first,null])
     hidden(s)
     assert.equal(press(s,'syRemove','syReveal'),s)
     s=press(s,'syPick'+second)
     hidden(s)
     s=press(s,'syReveal')
     assert.equal(press(s,'syReveal','syPick1','syRemove'),s)
     const {get,content,spoken}=exercisePage(s)
     assert(spoken.includes('正解'+banner([a,b])))
     assert(spoken.includes('实选'+banner([first,second])))
     assert.equal(get('Choices'),banner([first,second]))
     assert.equal(get('Result'),banner([a,b]))
     assert(!ids(content).includes('syPick0'))
     scores[0]+=Number(a===first)
     scores[1]+=Number(b===second)
     assert.equal(get('Score'),i<5?undefined:'撤前 '+scores[0]+'/6 · 撤后 '+scores[1]+'/6')
     const target=visit(s,'syLocate')
     assert.deepEqual(target,press(open('卯'),...readings[i][5]))
     const [id,value]=lookups[i]
     assert.equal(render(target).get(id),value)
     assert.equal(target.answer,null)
     assert.deepEqual(target.round,[])
     assert.deepEqual(press(s,'syMode1','syMode3'),questions())
     if(i===5){
       assert.equal(press(s,'syNext'),s)
       assert.deepEqual(press(s,'syAgain'),questions())
     }else{
       assert.equal(press(s,'syAgain'),s)
       s=press(s,'syNext')
     }
   }
 }
})

const courses={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx',Spatial:'sp',Timing:'tf',Sleep:'wm',Transition:'jt',Bearing:'ty'}
test('十八个读位都能与十一课互查，进入原课的对应读法。固定经名只带共同支',()=>{
 for(const {branch,names} of sixColumns)for(const name of names){
   const src=startOutline(context.find(branch),name)
   const s=visit(src,'olShaoyang'),b='寅卯辰'.includes(branch)?branch:'寅'
   assert.deepEqual([s.name,s.branch],['少阳',b])
   for(const [suffix,key] of Object.entries(courses)){
     const launch='sy'+suffix,back=key+'Shaoyang'
     const origin=key==='ol'?src:enterLesson(key,src,context)
     assert(ids(html(origin)).includes(back),back)
     assert.deepEqual(visit(origin,back),open(origin.branch))
     assert(ids(html(s)).includes(launch))
     const target=visit(s,launch)
     assert(targetPassage(s,key,launch))
     const expected=key==='jt'?['厥阴',b==='辰'?'丑':b]:key==='wm'?['少阴',b==='寅'?'寅':'子']:
       key==='ty'?['太阴','亥']:['少阳',b]
     assert.deepEqual([lessonKey(target),target.name,target.branch],[key,...expected])
     assert(ids(html(target)).includes(back))
     assert(targetPassage(target,'sy',back))
     assert.deepEqual(visit(target,back),open(expected[1]))
   }
   assert.equal(visit(s,'syOutline').clue,2)
   const food=visit(s,'syEvidence')
   assert.deepEqual([food.topic,food.field],[0,1])
   const gate=visit(s,'syGates')
   assert.deepEqual([gate.mode,gate.open,gate.answer],[0,false,null])
   assert.match(html(press(gate,'gtAnswer0')),/调节开合/)
   assert.equal(visit(s,'syPhases').mode,1)
   assert.deepEqual([visit(s,'syKeys').mode,visit(s,'syKeys').sample],[2,0])
   assert.match(html(visit(s,'syKeys')),/风掉眩/)
   const essay=readEssay(visit(s,'syContext'))
   assert.deepEqual([essay.part,essay.label,essay.topic],['少阳','升降','小柴胡汤'])
   assert.equal(visit(s,'sySpatial').mode,1)
   assert.equal(visit(s,'syTiming').mode,0)
   const blind=visit(s,'syBlind')
   assert.deepEqual([blind.mode,blind.column],[3,b])
 }
})

test('遮名、撤日时、盲题未揭晓时不能旁路进入。揭晓后按所练列回查',()=>{
 const locked=t=>{
   const id=lessonKey(t)+'Shaoyang'
   assert(!ids(html(t)).includes(id))
   assert.equal(linkFor(t,id),undefined)
   assert.equal(enterLesson('sy',t,context,undefined,id),t)
 }
 const s=open()
 for(const [i,{branch}] of sixColumns.entries()){
   let t=press(visit(s,'syBlind'),'cxCol'+i)
   for(const [j] of questionSet(branch).entries()){
     assert.equal(t.at,j)
     locked(t)
     const chosen=press(t,'cxGuess0','cxHint')
     locked(chosen)
     const shown=press(chosen,'cxShow')
     assert(ids(html(shown)).includes('cxShaoyang'))
     assert.deepEqual(visit(shown,'cxShaoyang'),open(branch))
     t=press(shown,'cxNext')
   }
 }
 locked(press(visit(s,'syGates'),'gtMask'))
 locked(press(visit(s,'syPhases'),'phMode2','phDay'))
 locked(press(visit(s,'syTiming'),'tfSource0'))
 locked(press(visit(s,'syTiming'),'tfMode1'))
 locked(press(visit(s,'sySleep'),'wmMode3'))
 locked(press(visit(s,'syTransition'),'jtMode3'))
 locked(press(visit(s,'syBearing'),'tyMode3'))
})

test('固定经名的返回按钮不能给盲练、换例或撤证题暗示经名',()=>{
 for(const origin of ['sy','ty','wm','jt']){
   const entry=enterLesson(origin,startOutline(context.find('辰')),context)
   const direct=visit(entry,origin+'Blind')
   const viaEssay=press(visit(entry,origin+'Context'),'cxMode3')
   const timing=press(visit(entry,origin+'Timing'),'tfMode1')
   const practice=press(visit(entry,origin+(origin==='sy'?'Bearing':'Shaoyang')),origin==='sy'?'tyMode3':'syMode3')
   for(const t of [direct,viaEssay,press(direct,'cxCol5'),press(viaEssay,'cxCol2','cxGuess0','cxHint'),timing,practice]){
     const page=outlineHtml(t,context,false,false,origin)
     const button=page.match(new RegExp('<button[^>]*id="'+t.kind+'Back"[^>]*>[^<]+</button>'))?.[0]
     assert(button)
     assert.doesNotMatch(button,/太阴|少阴|厥阴|少阳|太阳|阳明/)
     assert.match(button,/>返回上一课</)
   }
 }
})

test('三支同日换支取中心，同支保留分钟。撤证期间禁改试读支',()=>{
 for(const [b,center] of [['寅','04:00'],['卯','06:00'],['辰','08:00']]){
   const s=open(b)
   for(const date of ['2026-12-31','2028-02-29'])for(const stamp of ['03:00','04:59','05:00','06:59','07:00','08:59','02:18','23:56']){
     const t=read(at(date,stamp)),ms=takeSixTime(t,s.branch)
     assert.equal(dateOf(ms),date)
     assert.equal(clock(ms),t.hour.label[0]===b?stamp:center)
   }
   const blind=press(s,'syMode3')
   assert.equal(press(blind,'olHour0','olHour1','olHour2'),blind)
 }
})

test('不适用的操作不改状态。换页清作答，其他三页的读位、遮挡、撤项互不干扰',()=>{
 const start=press(open(),'syCover','syPoint1','syAnswer0')
 const figure=press(start,'syMode1','syFlip','syAnswer1')
 const pulse=press(figure,'syMode2','syAsk1','syPulse0','syLead1','syTheory','syAnswer1')
 const back=press(pulse,'syMode0')
 assert.deepEqual(back,{...start,answer:null,flip:true,ask:1,theory:true,pulse:[false,true],lead:[true,false]})
 assert.deepEqual(press(back,'syMode2'),{...pulse,answer:null})
 assert.equal(render(press(back,'syMode1')).get('Figure'),'否')
 assert.deepEqual(open(),press(open(),'syMode3','syPick2','syRemove','syMode0'))
 assert.equal(press(start,'syFlip','sySymbol','syNose','syAsk0','syLead1','syPulse0','syTheory','syAnswer3'),start)
 assert.equal(press(figure,'syTable2','syCover','syPoint7','syTheory','syAsk1','syPulse0','syAnswer3'),figure)
 assert.equal(press(pulse,'syTable2','syCover','syPoint7','syAsk2','syNose','syFlip','sySymbol'),pulse)
 for(const s of [start,figure,pulse,questions()]){
   for(const id of [null,[],{},NaN,undefined,0,'__proto__','toString','constructor','syMode4','syMode01','olHour3',
     'syTable3','syPoint8','syPoint-1','syPulse2','syLead2','syAnswer9','syAsk00','syPick3','syBranch','syNext','syReveal',
     'syFlip2','tyImage','wmMode3','olAnswer0','wmLab','jtLab0','phMeasure','gtMask','mkReason','cxTrace','syLocate','<img>']){
     assert.equal(changeOutline(s,id),s)
     assert.equal(figureDestination(s,id,context),undefined)
     assert.equal(studyLink(s,id),undefined)
     assert.equal(linkFor(s,id),undefined)
   }
   assert.equal(press(s,'syMode'+s.mode),s)
 }
})

test('按需加载的课件无外部模块。新文件逐个命中增量。私人材料不参与表述、回查或反馈',async()=>{
 const metadata=async(entryPoints,external=[])=>Object.keys((await build({entryPoints,external,bundle:true,metafile:true,write:false,format:'esm'})).metafile.inputs)
 const shell=await metadata(['src/timeAtlasSixWindows.js'],['./timeAtlasSeminars.js'])
 assert(!shell.some(p=>p.includes('SixShaoyang')))
 const lesson=await metadata(['src/timeAtlasSeminars.js'])
 assert(lesson.every(p=>/^src\/(?:timeAtlas\w+|relations)\.js$/.test(p)))
 const modules=['','View','Style'].map(x=>'src/timeAtlasSixShaoyang'+x+'.js')
 for(const path of modules)assert(lesson.includes(path))
 for(const path of [...modules,'tests/timeAtlasSixShaoyang.test.mjs','prompts/six-shaoyang.prompt.md','prompts/views/six-shaoyang__reading.ui.svg',
     '.pdd/cards/six-shaoyang.prompt.svg','.pdd/records/prompts/six-shaoyang.json',
     ...Object.keys(cases).flatMap(k=>['user_stories/six-shaoyang-'+k+'.md','tests/six-shaoyang-'+k+'.json'])]){
   const {keys,unmapped}=plan('changed',[path])
   assert.deepEqual(unmapped,[],path)
   for(const k of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(keys.includes(k),path+' / '+k)
 }
 const local={title:'内部测试素材',find:()=>assert.fail('不读取私人内容')}
 const rows=[open(),press(open(),'syCover','syAnswer0'),press(open(),'syTable1','syPoint5'),
   press(open(),'syMode1','syFlip'),press(open(),'syMode1','syNose'),press(open(),'syMode2','syLead1','syTheory')]
 let s=questions()
 for(const [a,b] of keyPairs){
   const withdrawn=press(s,'syPick'+a,'syRemove'),shown=press(withdrawn,'syPick'+b,'syReveal')
   rows.push(s,withdrawn,shown,visit(shown,'syLocate'))
   s=press(shown,'syNext')
 }
 for(const s of rows){
   const clear=render(s)
   const loaded=render({...s,patient:local,privateIndex:local},{...context,patient:local,privateIndex:local,archive:local})
   assert.equal(loaded.content,clear.content)
   assert.doesNotMatch(clear.content,/内部测试素材|file:\/\/|\/Users\/|<script|<input|<img|data-(?:book|source|share)|\bISBN\b/)
 }
})
