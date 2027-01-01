import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'
import {outlineContext as context,sixColumns,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,linkFor,lessonKey,targetPassage,figureDestination,readingExit} from '../src/timeAtlasSixOutlines.js'
import {at,read,clock,dateOf} from '../src/timeAtlasCycles.js'
import {lessons as yi} from '../src/timeAtlasYiFigures.js'
import {begin} from '../src/timeAtlasYiLab.js'
import {readEssay,questionSet} from '../src/timeAtlasSixContext.js'
import {yangmingFeedback} from '../src/timeAtlasSixYangmingView.js'

const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)
const open=(b='丑')=>visit(startOutline(context.find(b)),'olYangming')
const press=(s,...ids)=>ids.reduce((a,id)=>changeOutline(a,id),s)
const html=(s,env=context)=>outlineHtml(s,env,false,false)
const send=s=>figureDestination(s,'ymLab',context)

test('从丑时提纲进入阳明，试读申，主钟与提纲不变',()=>{
 const source=startOutline(context.find('丑'))
 assert.match(html(source),/id="olYangming"/)
 const s=open()
 assert.deepEqual([lessonKey(s),s.name,s.branch,source.branch],['ym','阳明','申','丑'])
 assert.match(html(s),/id="ymScene0">秋令收降，蒸动渐少。/)
})

const cases={scales:52,figures:68,flow:117,practice:195,link:46}
for(const [key,count] of Object.entries(cases)){
 test('阳明燥湿与通降凉辨读 · 故事回放 · '+key,()=>replayStory('yangming',key,'ym',[4,15,count]))
}

const ids=markup=>[...markup.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
function render(s,env=context){
 const page=html(s,env),tags=ids(page)
 assert.equal(tags.length,new Set(tags).size)
 const fields=new Map([...page.matchAll(/<(?:span|small) id="(ym\w+)">([^<]*)<\//g)].map(m=>[m[1],{textContent:m[2]}]))
 const live={textContent:'上一条提示'}
 yangmingFeedback(id=>id==='sixAnnounce'?live:fields.get(id),s)
 const spoken=live.textContent
 assert(spoken&&!spoken.includes('上一条提示'))
 return {page,spoken,content:page.replace(/<style>.*?<\/style>/gs,'')+spoken,get:name=>fields.get('ym'+name)?.textContent}
}

const exit=(s,id,masked=false)=>readingExit(s,id,context,masked)
const toggle=(s,id,show)=>show?s:press(s,id)
const has=(mask,i)=>Boolean(mask&(1<<i))
const branches=['申','酉','戌']
function answers(s,correct){
 for(const i of [0,1,2]){
   const chosen=press(s,'ymAnswer'+i)
   const {get,spoken}=render(chosen)
   assert.equal(get('Mark'),i===correct?'答对了':'再想一想')
   assert(get('Why')&&spoken.includes(get('Why')))
   assert.equal(spoken.split(get('Why')).length,2)
   assert(!spoken.includes('胃家实，胃家实'))
   assert.equal(press(chosen,'ymAnswer'+i),chosen)
 }
 assert.equal(press(s,'ymAnswer3'),s)
}

test('查甲和查乙只用本例线索。撤去图和字后，另一例不能代填，旧讲解同步清空',()=>{
 const clues=['秋令收降，蒸动渐少。','湿布近火，布面渐干。']
 for(const b of branches)for(const ask of [0,1])for(let mask=0;mask<4;mask++){
   const start=press(open(b),'ymAsk'+ask)
   const s=toggle(toggle(start,'ymClue0',has(mask,0)),'ymClue1',has(mask,1))
   const {page,get,spoken}=render(s)
   assert.equal(get('Question'),'甲乙'[ask]+'例的燥怎样读？')
   assert.equal(get('Gua'),'否观剥'[branches.indexOf(b)])
   const cards=page.match(/<section class="wmCard ymScene.*?<\/section>/gs)
   assert.equal(cards.length,2)
   for(const i of [0,1]){
     assert.equal(get('Scene'+i),has(mask,i)?clues[i]:undefined)
     assert.equal(spoken.includes(clues[i]),has(mask,i))
     assert.equal(cards[i].includes('<svg'),has(mask,i))
     assert.equal(cards[i].includes('正在查'),i===ask)
     assert.equal(cards[i].includes('aria-label="撤去'+'甲乙'[i]+'例线索"'),has(mask,i))
     const amended=press(s,'ymAnswer0','ymClue'+i)
     assert.equal(amended.answer,null)
     assert.equal(render(amended).get('Why'),undefined)
     assert.deepEqual(press(amended,'ymClue'+i),s)
   }
   answers(s,has(mask,ask)?ask:2)
 }
})

test('推演的六十四种组合只让需、讼回读阳明，序列由下往上，拆开和合上方向一致',()=>{
 for(let i=0;i<64;i++){
   const seq=i.toString(2).padStart(6,'0')
   const name=seq==='111010'?'需':seq==='010111'?'讼':null
   const {controls}=yi[5].figure({track:begin(seq)})
   assert.equal(controls.includes('data-six-yangming="阳明"'),!!name,seq)
   if(!name)continue
   assert(controls.includes('data-yangming-figure="'+name+'"'))
   const s=enterLesson('ym',startOutline(context.find('酉')),context,undefined,undefined,name)
   assert.deepEqual([s.mode,s.branch,render(s).get('Figure')],[1,'酉',name])
   assert.deepEqual(send(s),{section:5,seq})
 }
})

test('需讼上下交换、撤上卦、关取象各自独立。逐爻核对阴阳、上下位置和送卦内容',()=>{
 for(const b of branches)for(let mask=0;mask<8;mask++){
   const [flip,top,symbol]=[0,1,2].map(i=>has(mask,i))
   const full=press(open(b),'ymMode1',...flip?['ymFlip']:[])
   const s=toggle(toggle(full,'ymSymbol',symbol),'ymTop',top)
   const {page,get,spoken}=render(s)
   const [low,high,name,seq,idea]=flip?['坎','乾','讼','010111','天在上，水在下，借此说燥。']:['乾','坎','需','111010','水在上，天在下，借此说湿。']
   assert.deepEqual(['Lower','Upper','Figure','Idea'].map(get),[low,top?high:undefined,top?name:undefined,top&&symbol?idea:undefined])
   assert.equal(spoken.includes('上卦'+high),top)
   assert.equal(spoken.includes(idea),top&&symbol)
   const pic=page.match(/<svg [^>]*role="img".*?<\/svg>/s)[0]
   assert(pic.includes('aria-label="'+(top?name+'卦，上'+high+'下'+low:'仅下卦'+low)+'"'))
   assert.deepEqual([...pic.matchAll(/<path d="([^"]+)"/g)].map(m=>m[1]),
     [95,79,63,37,21,5].slice(0,top?6:3).map((y,i)=>'M5 '+y+(seq[i]==='1'?'H115':'H50M70 '+y+'H115')))
   for(const id of ['ymFlip','ymLab','ymSymbol'])assert.equal(ids(page).includes(id),top)
   assert.deepEqual(exit(s,'ymLab'),top?{type:'figure',options:{section:5,seq}}:undefined)
   if(!top){
     assert(!page.includes(high)&&!spoken.includes(high),'撤上卦，说明也不能保留原上卦名')
     assert.equal(press(s,'ymFlip','ymSymbol'),s)
     assert.deepEqual(press(s,'ymTop'),toggle(full,'ymSymbol',symbol))
   }
   answers(s,top&&symbol?Number(flip):2)
 }
})

test('胃肠图与讲者拆解的 64 种状态。缺位不等于虚，去一项只断相邻关系',()=>{
 const labels=['六腑传行','向下而行','收敛之凉','通降相成','降凉相伴']
 for(let mask=0;mask<64;mask++){
   const [same,gut,theory,a,b,c]=[0,1,2,3,4,5].map(i=>has(mask,i))
   let s=press(open(),'ymMode2',...same?['ymSwap']:[])
   for(const [i,keep] of [a,b,c].entries())s=toggle(s,'ymPart'+i,keep)
   s=toggle(toggle(s,'ymTheory',theory),'ymGut',gut)
   const {page,get,spoken}=render(s)
   assert.deepEqual(['Text','Stomach0','Bowel0','Stomach1','Bowel1'].map(get),['胃家实','虚','实','实',gut?same?'实':'虚':undefined])
   assert.equal((page.match(/class="ymFull"/g)||[]).length,2+Number(gut&&same))
   assert.equal((page.match(/class="ymEmpty"/g)||[]).length,1+Number(gut&&!same))
   // A correct count can still put both dots on the wrong organs.
   const cells=[...page.matchAll(/<span>(胃|肠)<\/span><i [^>]*class="(ymFull|ymEmpty)"><\/i>\s*<span id="ym(\w+)">([虚实])<\/span>/g)]
   assert.deepEqual(cells.map(m=>m.slice(1)),[
     ['胃','ymEmpty','Stomach0','虚'],['肠','ymFull','Bowel0','实'],['胃','ymFull','Stomach1','实'],
     ...gut?[['肠',same?'ymFull':'ymEmpty','Bowel1',same?'实':'虚']]:[]
   ])
   assert.equal(ids(page).includes('ymSwap'),gut)
   assert.equal(spoken.includes('后图肠'),gut)
   if(!gut){
     assert(!page.split('<b>后图</b>')[1].split('</section>')[0].includes('肠'),'后图缺项，不能保留第二格标签')
     assert.equal(press(s,'ymSwap'),s)
     assert.equal(render(press(s,'ymGut')).get('Bowel1'),same?'实':'虚')
   }
   if(!theory)assert.equal(press(s,'ymPart0','ymPart1','ymPart2'),s)
   assert.equal((page.match(/class="ymLine"/g)||[]).length,theory&&b?Number(a)+Number(c):0)
   const pairs=[...page.matchAll(/id="ymPart(\d)"[^<]*<\/button>\s*<\/div><span class="ymLine"/g)]
   assert.deepEqual(pairs.map(m=>m[1]),theory&&b?[...a?['0']:[],...c?['1']:[]]:[])
   for(const [i,needed] of [a,b,c,a&&b,b&&c].entries()){
     const id=['Word0','Word1','Word2','Edge0','Edge1'][i]
     assert.equal(get(id),theory&&needed?labels[i]:undefined)
     assert.equal(spoken.includes(labels[i]),theory&&needed)
   }
   const join=same?'讲者用通、降、凉三者有失来解释胃肠同实。':'借虚实相替看传行。'
   assert.equal(get('Join'),theory&&a&&b&&c&&gut?join:undefined)
   assert.equal(spoken.includes(join),theory&&a&&b&&c&&gut)
   assert.deepEqual(press(s,'ymAnswer0','ymTheory','ymTheory'),s)
   answers(s,gut?Number(same):2)
 }
})

const keyPairs=[[0,2],[1,1],[0,2],[1,2],[0,2],[2,2]]
const lookups=[['Question','甲例的燥怎样读？'],['Question','乙例的燥怎样读？'],['Figure','需'],['Figure','讼'],['Bowel1','实'],['Bowel1',undefined]]
const banner=pair=>pair.map(i=>['支持','相反','不足'][i]).join(' → ')
const questions=()=>press(open('酉'),'ymMode3')
const readings=[
 ['这里从本性讲燥。','这里说到燥。','说的是秋令整体收降。',1,'只剩一个燥字，读不出所指的范围。',[]],
 ['两例中的燥都指整体的凉。','近火一例只谈局部燥热。','另有一例讲秋令。',1,'局部燥热这一例仍在，足以反驳。',['ymAsk1']],
 ['眼前的六画是需。','上卦是坎。','下卦是乾。',0,'只有下卦，不能定出六画。',['ymMode1']],
 ['讲者在此借讼说湿。','这里明确以讼比燥，与湿相对。','讼的上卦为乾。',0,'撤前有反证，撤后只知上卦。',['ymMode1','ymFlip']],
 ['后图中胃和肠都实。','后图的胃栏记实。','后图的肠栏记实。',1,'胃栏不能代填肠栏。',['ymMode2','ymSwap']],
 ['可以确定后图的肠为实。','一项讲六腑传行。','另一项讲阳明的凉。',1,'这两项讲解都没有记录后图的肠。',['ymMode2','ymGut']]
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
 assert.doesNotMatch(content,/ymScene|ymIdea|ymFigure|ymJoin|ymWord|ymBowel|ymHost|ymClock|ymGua|ymName|ymBranch|ymLab|ymOutline|ymBlind|olGrid|olHour|olTime|olYi|试读酉/)
 for(const id of ['ymLab','olGrid','olTime','olYi','olFamily','gtMotion','phMeasure'])assert.equal(exit(s,id),undefined)
 for(const id of ['ymOutline','ymBlind','ymContext','ymSpatial','ymBearing'])assert.equal(linkFor(s,id),undefined)
 return output
}

function hidden(s){
 const {content,page}=exercisePage(s)
 assert.doesNotMatch(content,/ymResult|ymReason|ymScore|ymChoices|ymLocate|ymNext|ymAgain|答对了|再想一想/)
 assert.equal(linkFor(s,'ymLocate'),undefined)
 assert.equal(enterLesson('ym',s,context,undefined,'ymLocate'),s)
 assert.deepEqual(ids(page).filter(k=>k.startsWith('ymPick')),['ymPick0','ymPick1','ymPick2'])
 for(const id of ['ymAgain','ymNext','ymGut','ymClue1','ymAnswer2','ymLab','ymFlip','olHour0'])assert.equal(press(s,id),s)
}

test('六题每一步都验证先选后撤、再选再揭晓。54 种选择组合可区分实选和正解，回查不改分',()=>{
 for(let first=0;first<3;first++)for(let second=0;second<3;second++){
   let s=questions()
   const scores=[0,0]
   for(const [i,[a,b]] of keyPairs.entries()){
     assert.equal(s.at,i)
     assert.equal(s.round.length,i)
     assert.equal(press(s,'ymRemove','ymReveal'),s)
     hidden(s)
     s=press(s,'ymPick'+(first+1)%3,'ymPick'+first)
     hidden(s)
     assert.equal(press(s,'ymReveal'),s)
     s=press(s,'ymRemove')
     assert.deepEqual([s.first,s.pick],[first,null])
     hidden(s)
     assert.equal(press(s,'ymRemove','ymReveal'),s)
     s=press(s,'ymPick'+second)
     hidden(s)
     s=press(s,'ymReveal')
     assert.equal(press(s,'ymReveal','ymPick1','ymRemove'),s)
     const {get,content,spoken}=exercisePage(s)
     assert(spoken.includes('正解'+banner([a,b])))
     assert(spoken.includes('实选'+banner([first,second])))
     assert.equal(get('Choices'),banner([first,second]))
     assert.equal(get('Result'),banner([a,b]))
     assert(!ids(content).includes('ymPick0'))
     scores[0]+=Number(a===first)
     scores[1]+=Number(b===second)
     assert.equal(get('Score'),i<5?undefined:'撤前 '+scores[0]+'/6 · 撤后 '+scores[1]+'/6')
     const target=visit(s,'ymLocate')
     assert.deepEqual(target,press(open('酉'),...readings[i][5]))
     const [id,value]=lookups[i]
     assert.equal(render(target).get(id),value)
     assert.equal(target.answer,null)
     assert.deepEqual(target.round,[])
     assert.deepEqual(press(s,'ymMode1','ymMode3'),questions())
     if(i===5){
       assert.equal(press(s,'ymNext'),s)
       assert.deepEqual(press(s,'ymAgain'),questions())
     }else{
       assert.equal(press(s,'ymAgain'),s)
       s=press(s,'ymNext')
     }
   }
 }
})

const courses={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx',Spatial:'sp',Timing:'tf',Sleep:'wm',Transition:'jt',Bearing:'ty',Shaoyang:'sy'}
test('从十八个时相读位逐一经十二课进入阳明，再由三页回查。固定经名只保留共同支',()=>{
 for(const {branch,names} of sixColumns)for(const name of names){
   const src=startOutline(context.find(branch),name)
   const s=visit(src,'olYangming'),b=branches.includes(branch)?branch:'申'
   assert.deepEqual([s.name,s.branch],['阳明',b])
   for(const [suffix,key] of Object.entries(courses)){
     const launch='ym'+suffix,back=key+'Yangming'
     const origin=key==='ol'?src:enterLesson(key,src,context)
     assert(ids(html(origin)).includes(back),back)
     assert.deepEqual(visit(origin,back),open(origin.branch))
     for(const mode of [0,1,2]){
       const parent=press(s,'ymMode'+mode)
       assert(ids(html(parent)).includes(launch))
       const target=visit(parent,launch)
       assert(targetPassage(parent,key,launch))
       const expected={jt:['厥阴','丑'],wm:['少阴','子'],ty:['太阴','亥'],sy:['少阳','寅']}[key]||['阳明',b]
       assert.deepEqual([lessonKey(target),target.name,target.branch],[key,...expected])
       assert(ids(html(target)).includes(back))
       assert(targetPassage(target,'ym',back))
       assert.deepEqual(visit(target,back),open(expected[1]))
     }
   }
 }
})

test('回查按当前读法打开实、家、秋脉、秋令方论或正阳阳明从果读。盲练按试读列出题',()=>{
 for(const b of branches){
   const s=open(b),fig=press(s,'ymMode1'),flow=press(s,'ymMode2')
   assert.deepEqual([s,fig,flow].map(t=>visit(t,'ymOutline').clue),[2,2,1])
   const thirsty=visit(s,'ymEvidence')
   assert.deepEqual([thirsty.topic,thirsty.field],[1,4])
   assert.equal(visit(s,'ymGates').mode,0)
   assert.equal(visit(s,'ymPhases').mode,1)
   const keys=visit(s,'ymKeys')
   assert.deepEqual([keys.mode,keys.sample],[2,3])
   assert.match(html(keys),/湿肿满/)
   const pulse=visit(s,'ymContext'),essay=readEssay(visit(fig,'ymContext')),route=visit(flow,'ymContext')
   assert.deepEqual([pulse.mode,pulse.season,pulse.pulse],[0,2,2])
   assert.deepEqual([essay.part,essay.label,essay.topic],['阳明','秋令','白虎汤'])
   assert.deepEqual([route.mode,route.route,route.sense],[1,1,1])
   const spot=visit(s,'ymSpatial')
   assert.deepEqual([spot.mode,spot.spot],[1,1])
   assert.equal(visit(s,'ymTiming').mode,0)
   const blind=visit(s,'ymBlind')
   assert.deepEqual([blind.mode,blind.column],[3,b])
   for(const t of [blind,press(pulse,'cxMode3'),press(visit(s,'ymTiming'),'tfMode1'),press(visit(s,'ymShaoyang'),'syMode3')]){
     const page=outlineHtml(t,context,false,false,'ym')
     assert(page.includes('id="'+t.kind+'Back">返回上一课</button>'))
     assert.equal(exit(t,'olTime'),undefined)
   }
 }
})

test('遮名、撤日时、盲题未揭晓时不能旁路进入。揭晓后按所练列回查',()=>{
 const locked=t=>{
   const id=lessonKey(t)+'Yangming'
   assert(!ids(html(t)).includes(id))
   assert.equal(linkFor(t,id),undefined)
   assert.equal(enterLesson('ym',t,context,undefined,id),t)
 }
 const s=open()
 for(const [i,{branch}] of sixColumns.entries()){
   let t=press(visit(s,'ymBlind'),'cxCol'+i)
   for(const [j] of questionSet(branch).entries()){
     assert.equal(t.at,j)
     locked(t)
     const chosen=press(t,'cxGuess0','cxHint')
     locked(chosen)
     const shown=press(chosen,'cxShow')
     assert(ids(html(shown)).includes('cxYangming'))
     assert.deepEqual(visit(shown,'cxYangming'),open(branch))
     t=press(shown,'cxNext')
   }
 }
 locked(press(visit(s,'ymGates'),'gtMask'))
 locked(press(visit(s,'ymPhases'),'phMode2','phDay'))
 locked(press(visit(s,'ymTiming'),'tfSource0'))
 locked(press(visit(s,'ymTiming'),'tfMode1'))
 locked(press(visit(s,'ymSleep'),'wmMode3'))
 locked(press(visit(s,'ymTransition'),'jtMode3'))
 locked(press(visit(s,'ymBearing'),'tyMode3'))
 locked(press(visit(s,'ymShaoyang'),'syMode3'))
})

test('三支分别带到时序或日图。同支留分，换支取当日中心，撤证期间不能改时',()=>{
 for(const [i,b] of branches.entries()){
   const s=press(open(),'olHour'+i)
   assert.equal(s.branch,b)
   for(const [id,type] of [['olGrid','grid'],['olTime','time'],['olYi','yi']])assert.equal(exit(s,id).type,type)
   for(const date of ['2026-12-31','2028-02-29'])for(const stamp of ['15:00','16:59','17:00','18:59','19:00','20:59','01:18','23:56']){
     const t=read(at(date,stamp)),ms=takeSixTime(t,s.branch)
     assert.equal(dateOf(ms),date)
     assert.equal(clock(ms),t.hour.label[0]===b?stamp:['16:00','18:00','20:00'][i])
   }
   const blind=press(s,'ymMode3')
   assert.equal(press(blind,'olHour0','olHour1','olHour2'),blind)
 }
})

test('撤证页和遮名状态不能越过可见出口。其他课的月候、六子、气机和章句入口仍按各自条件开放',()=>{
 const s=open(),gt=visit(s,'ymGates'),ph=press(visit(s,'ymPhases'),'phMode2')
 assert.equal(exit(gt,'gtMotion').type,'motion')
 assert.equal(exit(press(gt,'gtMask'),'gtMotion'),undefined)
 assert.equal(exit(press(visit(s,'ymOutline'),'olTab1'),'olFamily').type,'family')
 assert.deepEqual(exit(ph,'phMeasure'),{type:'study',options:[86,{tab:0,branch:0}]})
 assert.equal(exit(ph,'phMeasure',true),undefined)
 assert.equal(exit(press(ph,'phDay'),'olYi'),undefined)
 assert.equal(exit(press(visit(s,'ymTiming'),'tfSource0'),'olGrid'),undefined)
 assert.equal(exit(visit(s,'ymKeys'),'mkPriority').type,'study')
 for(const t of [s,press(s,'ymMode1','ymTop'),press(s,'ymMode2'),questions()]){
   for(const id of [null,[],{},NaN,undefined,0,'__proto__','toString','constructor','ymMode4','ymMode01','olHour3',
     'ymClue2','ymPart3','ymPart-1','ymAnswer3','ymAsk00','ymPick3','ymNext','ymReveal','ymLab',
     'syFlip','tyImage','wmMode3','olAnswer0','olFamily','wmLab','gtMotion','phMeasure','gtMask','mkReason','cxTrace','ymLocate','<img>']){
     assert.equal(changeOutline(t,id),t)
     assert.equal(exit(t,id),undefined)
     assert.equal(linkFor(t,id),undefined)
   }
   assert.equal(press(t,'ymMode'+t.mode),t)
 }
})

test('切换读法只清作答。各页的遮挡可分别恢复，离开练习清空两次选择',()=>{
 const start=press(open(),'ymClue1','ymAsk1','ymAnswer2')
 const fig=press(start,'ymMode1','ymFlip','ymSymbol','ymTop','ymAnswer2')
 const flow=press(fig,'ymMode2','ymSwap','ymPart1','ymGut','ymTheory','ymAnswer2')
 const back=press(flow,'ymMode0')
 assert.deepEqual([back.ask,back.clues,back.answer],[1,[true,false],null])
 assert.equal(render(press(back,'ymMode1','ymTop')).get('Figure'),'讼')
 assert.deepEqual(press(back,'ymMode2'),{...flow,answer:null})
 assert.deepEqual(press(back,'ymMode3','ymPick2','ymRemove','ymPick1','ymMode0'),back)
 assert.equal(press(start,'ymFlip','ymSymbol','ymGut','ymPart1','ymTheory'),start)
 assert.equal(press(fig,'ymFlip','ymSymbol','ymClue1','ymAsk0','ymTheory'),fig)
 assert.equal(press(flow,'ymTop','ymPart0','ymSwap','ymClue0','ymAsk0'),flow)
})

test('按需加载的课件无外部模块。新文件逐个命中增量。私人材料不参与表述、回查或反馈',async()=>{
 const metadata=async(entryPoints,external=[])=>Object.keys((await build({entryPoints,external,bundle:true,metafile:true,write:false,format:'esm'})).metafile.inputs)
 const shell=await metadata(['src/timeAtlasSixWindows.js'],['./timeAtlasSeminars.js'])
 assert(!shell.some(p=>p.includes('SixYangming')))
 const lesson=await metadata(['src/timeAtlasSeminars.js'])
 assert(lesson.every(p=>/^src\/(?:timeAtlas\w+|relations)\.js$/.test(p)))
 const modules=['','View','Style'].map(x=>'src/timeAtlasSixYangming'+x+'.js')
 for(const path of modules)assert(lesson.includes(path))
 for(const path of [...modules,'tests/timeAtlasSixYangming.test.mjs','prompts/six-yangming.prompt.md','prompts/views/six-yangming__reading.ui.svg',
     '.pdd/cards/six-yangming.prompt.svg','.pdd/records/prompts/six-yangming.json',
     ...Object.keys(cases).flatMap(k=>['user_stories/six-yangming-'+k+'.md','tests/six-yangming-'+k+'.json'])]){
   const {keys,unmapped}=plan('changed',[path])
   assert.deepEqual(unmapped,[],path)
   for(const k of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(keys.includes(k),path+' / '+k)
 }
 const local={title:'内部测试素材',find:()=>assert.fail('不读取私人内容')}
 const rows=[open(),press(open(),'ymClue0','ymAnswer2'),press(open(),'ymAsk1','ymClue1'),
   press(open(),'ymMode1','ymFlip'),press(open(),'ymMode1','ymTop'),press(open(),'ymMode2','ymSwap','ymPart1')]
 let s=questions()
 for(const [a,b] of keyPairs){
   const withdrawn=press(s,'ymPick'+a,'ymRemove'),shown=press(withdrawn,'ymPick'+b,'ymReveal')
   rows.push(s,withdrawn,shown,visit(shown,'ymLocate'))
   s=press(shown,'ymNext')
 }
 for(const s of rows){
   const clear=render(s)
   const loaded=render({...s,patient:local,privateIndex:local},{...context,patient:local,privateIndex:local,archive:local})
   assert.equal(loaded.content,clear.content)
   assert.doesNotMatch(clear.content,/内部测试素材|file:\/\/|\/Users\/|<script|<input|<img|data-(?:book|source|share)|\bISBN\b/)
 }
})
