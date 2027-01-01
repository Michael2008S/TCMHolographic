import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'
import {outlineContext as context,sixColumns,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,linkFor,lessonKey,targetPassage,readingExit} from '../src/timeAtlasSixOutlines.js'
import {at,read,clock,dateOf} from '../src/timeAtlasCycles.js'
import {lessons as yi} from '../src/timeAtlasYiFigures.js'
import {begin} from '../src/timeAtlasYiLab.js'
import {water} from '../src/timeAtlasStudyWater.js'
import {readEssay,questionSet} from '../src/timeAtlasSixContext.js'
import {taiyangFeedback} from '../src/timeAtlasSixTaiyangView.js'

const cases={organs:79,figure:97,cycle:109,practice:254,link:52}
for(const [story,checks] of Object.entries(cases)){
 test('太阳寒水与气化辨读 · 故事回放 · '+story,()=>replayStory('taiyang',story,'hs',[4,15,checks]))
}

const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)
const open=(branch='丑')=>visit(startOutline(context.find(branch)),'olTaiyang')
const press=(s,...ids)=>ids.reduce((row,id)=>changeOutline(row,id),s)
const html=(s,env=context)=>outlineHtml(s,env,false,false)
const exit=(s,id)=>readingExit(s,id,context,false)
const hours=[...'巳午未']
const keyPairs=[[0,2],[1,1],[0,2],[1,2],[0,0],[2,2]]
const courses={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx',Spatial:'sp',Timing:'tf',
 Sleep:'wm',Transition:'jt',Bearing:'ty',Shaoyang:'sy',Yangming:'ym'}

function render(s,env=context){
 const page=html(s,env).replace(/<style>.*?<\/style>/gs,'')
 const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
 const fields=new Map([...page.matchAll(/<span id="(hs\w+)">([^<]*)<\/span>/g)].map(m=>[m[1],{textContent:m[2]}]))
 const live={textContent:'上一题'}
 taiyangFeedback(id=>id==='sixAnnounce'?live:fields.get(id),s)
 const spoken=live.textContent
 assert(spoken&&!spoken.includes('上一题'))
 return {page,spoken,content:page+spoken,has:id=>ids.includes('hs'+id),get:id=>fields.get('hs'+id)?.textContent}
}

function answers(s,answer){
 assert.equal(render(s).get('Mark'),'未作答')
 for(const i of [0,1,2]){
   const picked=press(s,'hsAnswer'+i)
   const {get,spoken}=render(picked)
   assert.equal(get('Mark'),i===answer?'答对了':'再想一想')
   assert(get('Why')&&spoken.includes(get('Why')))
   assert.equal(press(picked,'hsAnswer'+i,'hsMode'+s.mode),picked)
   assert.equal(press(picked,'olHour2').answer,i)
   assert.equal(press(picked,'hsMode'+((s.mode+1)%3)).answer,null)
 }
}

test('逐一撤补三处材料。职能控制水液路线，另一栏不能代答或改写名单',()=>{
 const targets=['膀胱 · 下行与贮排','小肠 · 转输与布散','肺 · 宣发向外']
 const origins=['足太阳之腑','手太阳之腑','另段参读']
 const facts=['藏津液','受盛、化物','水之上源']
 const gloss=['由水府','单拈盛字','居高联想到']
 for(const i of [0,1,2])for(const text of [true,false])for(const note of [true,false]){
   let s=open()
   if(!text)s=press(s,'hsText')
   if(!note)s=press(s,'hsGloss')
   s=press(s,'hsOrgan'+i)
   const {get,has,page,spoken}=render(s)
   assert.deepEqual([get('Topic'),get('Pair')],[targets[i].split(' ')[0],origins[i]])
   for(const view of [page,spoken]){
     assert.equal(view.includes(facts[i]),text)
     assert.equal(view.includes(gloss[i]),note)
   }
   assert.deepEqual([has('Fact'),has('Water'),has('Extra')],[text,text,note])
   const route=exit(s,'hsWater')
   if(text){
     assert.deepEqual([route.type,route.options[0]],['study',water.version])
     assert.equal(water.render(route.options[1]).title,targets[i])
   }else assert.equal(route,undefined)
   assert.equal(exit(s,'hsLab'),undefined)
   answers(s,i===0?(text?0:2):(note?1:2))
   const answered=press(s,'hsAnswer1')
   assert.equal(press(answered,'hsOrgan'+i),answered)
   for(const id of ['hsOrgan'+((i+1)%3),'hsText','hsGloss'])assert(!render(press(answered,id)).has('Why'))
 }
})

test('从六十四卦回查。只认上下皆坎或上下皆坤，保留坤的原入口，往返不改试读支',()=>{
 for(let n=0;n<64;n++){
   const seq=n.toString(2).padStart(6,'0')
   const sign=seq==='010010'?'坎':seq==='000000'?'坤':null
   const {controls}=yi[5].figure({track:begin(seq)})
   assert.equal(controls.includes('data-six-taiyang="太阳"'),!!sign,seq)
   if(!sign)continue
   assert(controls.includes('data-taiyang-figure="'+sign+'"'))
   if(sign==='坤')assert(controls.includes('data-six-bearing="太阴"'))
   const s=enterLesson('hs',startOutline(context.find('午')),context,undefined,null,sign)
   assert.deepEqual([s.mode,s.branch,s.stack,render(s).get('Sign')],[1,'午',true,sign])
   assert.deepEqual(exit(s,'hsLab'),{type:'figure',options:{section:5,seq}})
 }
})

test('逐画核对中爻。撤去留空，改画同时改两组，收讲解不改卦画，补回不自动重叠',()=>{
 for(const earth of [false,true])for(const explain of [true,false])for(const stack of [false,true]){
   let s=press(open(),'hsMode1')
   if(stack)s=press(s,'hsStack')
   if(earth)s=press(s,'hsChange')
   if(!explain)s=press(s,'hsExplain')
   const {get,has,page,spoken}=render(s)
   const name=earth?'坤':'坎',seq=(earth?'000':'010').repeat(stack?2:1)
   assert.deepEqual([get('Line'),get('Sign'),get('Image'),get('Gua')],[earth?'阴':'阳',name,earth?'地':'水','乾'])
   assert.deepEqual([has('Idea'),has('Lab'),get('Stacked')],[explain,stack,stack?'上下皆'+name:undefined])
   assert.equal(spoken.includes('讲者借中间')||spoken.includes('改画对照'),explain)
   const lines=[...page.matchAll(/<path[^>]*d="M6 (\d+)([^"]+)"/g)]
   assert.equal(lines.map(([,y,path])=>path.includes('M70 '+y)?0:1).join(''),seq)
   assert.deepEqual(lines.map(m=>+m[1]),stack?[130,110,90,60,40,20]:[60,40,20])
   assert.deepEqual(exit(s,'hsLab')?.options,stack?{section:5,seq}:undefined)
   assert(!exit(s,'hsWater'))
   answers(s,Number(earth))
   const missing=press(s,'hsAnswer1','hsMiddle'),v=render(missing)
   assert(!missing.stack&&!exit(missing,'hsLab'))
   assert.equal(press(missing,'hsExplain','hsChange','hsStack'),missing)
   assert.doesNotMatch(v.content,/hs(Line|Sign|Image|Idea|Stacked|Change|Stack|Explain|Lab|Why)|坤|坎|中间一阳|三画全阴/)
   assert.deepEqual([...v.page.matchAll(/<path d="M6 (\d+)/g)].map(m=>+m[1]),[60,20])
   answers(missing,2)
   assert.deepEqual(press(missing,'hsMiddle'),{...s,stack:false})
 }
})

test('八种条件、两种类比开关、两处选问逐项验算，撤图同时撤箭头、文字与读屏内容',()=>{
 for(let mask=0;mask<8;mask++)for(const bridge of [true,false])for(const ask of [0,1]){
   let s=press(open(),'hsMode2','hsAsk'+ask)
   const present=i=>!!(mask&(1<<i))
   for(const i of [0,1,2])if(!present(i))s=press(s,'hsPart'+i)
   if(!bridge)s=press(s,'hsBridge')
   const {has,page,spoken}=render(s)
   const ways=[(mask&3)===3,(mask&5)===5]
   for(const i of [0,1,2])assert.equal(has('Source'+i),present(i))
   const pictures=page.split('class="hsSide">').slice(1).map(x=>x.split('</div>')[0])
   assert.equal(pictures.length,2)
   for(const i of [0,1]){
     const link=bridge&&ways[i]
     assert.equal(has('Way'+i),ways[i])
     assert.equal(has('Link'+i),link)
     assert.equal(pictures[i].includes('<svg'),ways[i])
     if(ways[i])assert(pictures[i].includes(i?'M129 29':'M21 82'))
     for(const text of [page,spoken]){
       assert.equal(text.includes(i?'遇寒凝结成雨':'水气上蒸为云'),ways[i])
       assert.equal(text.includes(i?'腑证举渴':'经证举汗'),link)
       assert.equal(text.includes('相接，合看一轮'),mask===7)
     }
   }
   assert.equal(has('Whole'),mask===7)
   assert(!exit(s,'hsWater')&&!exit(s,'hsLab'))
   answers(s,bridge&&ways[ask]?ask:2)
   const picked=press(s,'hsAnswer0')
   assert.equal(press(picked,'hsAsk'+ask),picked)
   for(const key of ['hsAsk'+(1-ask),'hsBridge','hsPart0','hsPart1','hsPart2']){
     assert.equal(press(picked,key).answer,null)
   }
 }
})

function exercisePage(s){
 const {page,content,has,get}=render(s)
 const before=s.first==null,last=s.at===5,selected=s.pick!=null
 assert.equal(get('Count'),(s.at+1)+' / 6')
 assert.equal(get('Step'),before?'撤前':'撤后')
 assert.equal(has('Left'),before||s.at!==3)
 assert.equal(has('Right'),before||s.at===3)
 assert.doesNotMatch(content,/hs(?:Clock|Host|Name|Gua|Branch|Question|Fact|Lab|Water|Blind|Context)|ol(?:Hour|Grid|Yi|Time)|试读|<svg|讲者取象/)
 for(const suffix in courses)assert.equal(has(suffix),false)
 for(const field of ['Pick0','Pick1','Pick2'])assert.equal(has(field),!s.shown)
 assert.equal(has('Remove'),before&&selected)
 assert.equal(has('Reveal'),!before&&selected&&!s.shown)
 for(const field of ['Locate','Choices','Result','Reason'])assert.equal(has(field),s.shown)
 assert.equal(has('Next'),!last&&s.shown)
 assert.equal(has('Again'),last&&s.shown)
 assert.equal(has('Score'),last&&s.shown)
 if(!s.shown){
   assert(!linkFor(s,'hsLocate'))
   assert.doesNotMatch(content,/正解|实选|你的选择| → |本题回查/)
 }
 for(const id of ['hsOutline','hsYangming','hsBlind','hsGates','hsWater','hsLab','olGrid','olTime','olYi']){
   assert.equal(linkFor(s,id),undefined)
   assert.equal(exit(s,id),undefined)
 }
 assert.equal(press(s,'olHour0','olHour2','hsAnswer1','hsOrgan2','hsAsk1','hsStack'),s)
 return get
}

const questions=()=>press(open('午'),'hsMode3')
const pair=choices=>choices.map(i=>['支持','相反','不足'][i]).join(' → ')
test('六题逐一走九种作答组合，计分只认两次末选，回查用新读页，离开即清轮',()=>{
 const lookup=[{organ:0},{organ:2},{mode:1,middle:false},{mode:1,earth:true},{mode:2},{mode:2,ask:1}]
 for(const x of [0,1,2])for(const y of [0,1,2]){
   let s=questions()
   const score=[0,0]
   for(const [i,[a,b]] of keyPairs.entries()){
     const first=(a+x+i)%3,second=(b+y+2*i)%3
     const prompt=exercisePage(s),gone=i===3?'Left':'Right'
     assert.equal(press(s,'hsRemove','hsReveal','hsNext','hsAgain'),s)
     const selected=press(s,'hsPick'+((first+1)%3),'hsPick'+first)
     exercisePage(selected)
     assert.equal(press(selected,'hsReveal','hsNext'),selected)
     const after=press(selected,'hsRemove')
     exercisePage(after)
     assert.deepEqual([after.first,after.pick],[first,null])
     assert.equal(press(after,'hsReveal','hsRemove'),after)
     assert(!render(after).content.includes(prompt(gone)))
     const final=press(after,'hsPick'+second)
     exercisePage(final)
     assert.equal(press(final,'hsRemove','hsNext'),final)
     s=press(final,'hsReveal')
     score[0]+=Number(first===a)
     score[1]+=Number(second===b)
     const get=exercisePage(s)
     assert.equal(get('Result'),pair([a,b]))
     assert.equal(get('Choices'),pair([first,second]))
     assert.equal(get('Score'),i===5?'撤前 '+score[0]+'/6 · 撤后 '+score[1]+'/6':undefined)
     assert.equal(press(s,'hsReveal','hsRemove','hsPick0','hsMode3'),s)
     assert.deepEqual(visit(s,'hsLocate'),{...open('午'),...lookup[i]})
     assert.equal(s.round.length,i+1)
     assert.deepEqual(press(s,'hsMode0','hsMode3'),questions())
     if(i===5){
       assert.equal(press(s,'hsNext'),s)
       assert.deepEqual(press(s,'hsAgain'),questions())
     }else{
       assert.equal(press(s,'hsAgain'),s)
       s=press(s,'hsNext')
     }
   }
 }
})

test('读页各自记住已撤条件。无效操作和不可见的出口不能改变状态',()=>{
 const a=press(open(),'hsOrgan2','hsGloss','hsText','hsAnswer2')
 const b=press(a,'hsMode1','hsChange','hsExplain','hsStack','hsAnswer1')
 const c=press(b,'hsMode2','hsAsk1','hsBridge','hsPart1','hsAnswer2')
 const orig=press(c,'hsMode0')
 assert.deepEqual([orig.organ,orig.gloss,orig.text,orig.answer],[2,false,false,null])
 const fig=press(orig,'hsMode1')
 assert.deepEqual([fig.stack,fig.earth,fig.explain,fig.answer],[true,true,false,null])
 assert.deepEqual(press(fig,'hsMode2'),{...c,answer:null})
 assert.equal(press(a,'hsChange','hsPart1','hsAsk0','hsPick1'),a)
 assert.equal(press(b,'hsText','hsBridge','hsPart0','hsOrgan1'),b)
 assert.equal(press(c,'hsStack','hsMiddle','hsExplain','hsGloss','hsOrgan1','hsAsk2'),c)
 for(const s of [a,b,c,questions()])for(const id of [null,0,{},'','hsMode4','hsMode01','hsPart3','hsAnswer3','olHour3','hsPick3','hs__proto__']){
   assert.equal(press(s,id),s)
   assert.equal(linkFor(s,id),undefined)
   assert.equal(exit(s,id),undefined)
 }
})

test('十八个时相读位逐一从十三课进入太阳，再由三种读法往返。同行保留试读支',()=>{
 const fixed={wm:['少阴','子'],jt:['厥阴','丑'],ty:['太阴','亥'],sy:['少阳','寅'],ym:['阳明','申']}
 let positions=0
 for(const {branch,names} of sixColumns)for(const name of names){
   positions++
   const row=startOutline(context.find(branch),name)
   const s=visit(row,'olTaiyang'),b=hours.includes(branch)?branch:'巳'
   assert.deepEqual([s.name,s.branch],['太阳',b])
   for(const [suffix,key] of Object.entries(courses)){
     const launch='hs'+suffix,back=key+'Taiyang'
     const origin=key==='ol'?row:enterLesson(key,row,context)
     assert(html(origin).includes('id="'+back+'"'),back)
     assert.deepEqual(visit(origin,back),open(origin.branch))
     for(const mode of [0,1,2]){
       const parent=press(s,'hsMode'+mode)
       assert(html(parent).includes('id="'+launch+'"'))
       assert(targetPassage(parent,key,launch))
       const target=visit(parent,launch),expected=fixed[key]||['太阳',b]
       assert.deepEqual([lessonKey(target),target.name,target.branch],[key,...expected])
       assert(html(target).includes('id="'+back+'"'))
       assert(targetPassage(target,'hs',back))
       assert.deepEqual(visit(target,back),open(expected[1]))
     }
   }
 }
 assert.equal(positions,18)
})

test('按当前读页选择脏腑、六子或六气，联动辨渴、寒收引、手足、三路、夏脉和借时方论',()=>{
 for(const b of hours){
   const s=open(b),fig=press(s,'hsMode1','hsChange','hsStack'),rain=press(s,'hsMode2','hsAsk1')
   const meanings=[s,fig,rain].map(t=>visit(t,'hsOutline'))
   assert.deepEqual(meanings.map(t=>[t.tab,t.lens]),[[1,2],[1,4],[1,3]])
   assert.match(html(meanings[1]),/id="olValue">震/)
   const ev=visit(rain,'hsEvidence'),mk=visit(rain,'hsKeys')
   assert.deepEqual([ev.topic,ev.field,ev.source],[1,4,0])
   assert.match(html(ev),/排尿不畅/)
   assert.equal(visit(s,'hsGates').mode,0)
   assert.equal(visit(s,'hsPhases').mode,1)
   assert.deepEqual([mk.mode,mk.sample],[2,1])
   assert.match(html(mk),/寒收引/)
   for(const [row,route] of [[s,0],[press(s,'hsOrgan1'),1],[press(s,'hsOrgan2'),0],[press(s,'hsOrgan1','hsMode2'),0]]){
     const sp=visit(row,'hsSpatial')
     assert.deepEqual([sp.mode,sp.route],[0,route])
   }
   const path=visit(s,'hsContext'),pulse=visit(fig,'hsContext'),essay=readEssay(visit(rain,'hsContext'))
   assert.deepEqual([path.mode,path.route],[1,0])
   assert.deepEqual([pulse.mode,pulse.season,pulse.pulse],[0,1,1])
   assert.deepEqual([essay.part,essay.label,essay.topic],['太阳','借时','麻黄汤'])
   assert.equal(visit(s,'hsTiming').mode,0)
   const drill=visit(s,'hsBlind')
   assert.deepEqual([drill.mode,drill.column],[3,b])
 }
})

test('每列盲题揭晓前、遮名、撤日时及其他专课练习都不能借太阳入口看答案',()=>{
 const locked=t=>{
   const id=lessonKey(t)+'Taiyang'
   assert(!html(t).includes('id="'+id+'"'))
   assert.equal(linkFor(t,id),undefined)
   assert.equal(enterLesson('hs',t,context,undefined,id),t)
 }
 const s=open()
 for(const [i,{branch}] of sixColumns.entries()){
   let t=press(visit(s,'hsBlind'),'cxCol'+i)
   for(const [j] of questionSet(branch).entries()){
     assert.equal(t.at,j)
     locked(t)
     const chosen=press(t,'cxGuess0','cxHint')
     locked(chosen)
     const shown=press(chosen,'cxShow')
     assert(html(shown).includes('id="cxTaiyang"'))
     assert.deepEqual(visit(shown,'cxTaiyang'),open(branch))
     t=press(shown,'cxNext')
   }
 }
 locked(press(visit(s,'hsGates'),'gtMask'))
 locked(press(visit(s,'hsPhases'),'phMode2','phDay'))
 locked(press(visit(s,'hsTiming'),'tfSource0'))
 locked(press(visit(s,'hsTiming'),'tfMode1'))
 for(const suffix of ['Sleep','Transition','Bearing','Shaoyang','Yangming']){
   const t=press(visit(s,'hs'+suffix),courses[suffix]+'Mode3')
   locked(t)
   assert.match(outlineHtml(t,context,false,false,'hs'),/返回上一课/)
 }
})

test('时序和医易只在明确带时辰时对时，三支边界同支留分，换支取中心，不跨日',()=>{
 const parent=startOutline(context.find('丑'))
 for(const [i,b] of hours.entries()){
   const s=press(visit(parent,'olTaiyang'),'olHour'+i)
   assert.equal(parent.branch,'丑')
   const {get}=render(s)
   assert.deepEqual([get('Name'),get('Branch'),get('Gua')],['太阳',b,'乾姤遯'[i]])
   for(const [id,type] of [['olGrid','grid'],['olTime','time'],['olYi','yi']])assert.equal(exit(s,id).type,type)
   for(const day of ['2026-12-31','2028-02-29'])for(const stamp of ['02:18','08:59','09:00','10:59','11:00','12:59','13:00','14:59','15:00','23:59']){
     const t=read(at(day,stamp)),ms=takeSixTime(t,s.branch)
     assert.equal(dateOf(ms),day)
     assert.equal(clock(ms),t.hour.label[0]===b?stamp:['10:00','12:00','14:00'][i])
   }
 }
})

test('惰性课件与研读包隔离。三种读法、练习、揭晓和每次回查不从私有索引取字',async()=>{
 const bundle=async(entryPoints,external=[])=>Object.keys((await build({entryPoints,external,bundle:true,metafile:true,write:false,format:'esm'})).metafile.inputs)
 const shell=await bundle(['src/timeAtlasSixWindows.js'],['./timeAtlasSeminars.js'])
 assert(!shell.some(p=>p.includes('SixTaiyang')))
 const lesson=await bundle(['src/timeAtlasSeminars.js'])
 assert(lesson.every(p=>/^src\/(?:timeAtlas\w+|relations)\.js$/.test(p)))
 for(const suffix of ['','View','Style'])assert(lesson.includes('src/timeAtlasSixTaiyang'+suffix+'.js'))
 const local={title:'内部测试素材',find:()=>assert.fail('不读取私人内容')}
 const rows=[open(),press(open(),'hsOrgan2','hsGloss','hsAnswer2'),press(open(),'hsMode1','hsStack'),
   press(open(),'hsMode1','hsMiddle'),press(open(),'hsMode2','hsPart1','hsAsk1','hsAnswer1')]
 let s=questions()
 for(const [a,b] of keyPairs){
   const after=press(s,'hsPick'+a,'hsRemove'),shown=press(after,'hsPick'+b,'hsReveal')
   rows.push(s,after,shown,visit(shown,'hsLocate'))
   s=press(shown,'hsNext')
 }
 for(const row of rows){
   const loaded=render({...row,patient:local,privateIndex:local},{...context,patient:local,privateIndex:local,archive:local})
   assert.equal(loaded.content,render(row).content)
   assert.doesNotMatch(loaded.content,/内部测试素材|file:\/\/|\/Users\/|<script|<input|<img|data-(?:book|source|share)|\bISBN\b/)
 }
})

test('每个新增文件都能触发时序、联读、按需加载与离线增量检查',()=>{
 for(const path of [...['','View','Style'].map(s=>'src/timeAtlasSixTaiyang'+s+'.js'),
     'tests/timeAtlasSixTaiyang.test.mjs','prompts/six-taiyang.prompt.md','prompts/views/six-taiyang__reading.ui.svg',
     '.pdd/cards/six-taiyang.prompt.svg','.pdd/records/prompts/six-taiyang.json',
     ...Object.keys(cases).flatMap(k=>['user_stories/six-taiyang-'+k+'.md','tests/six-taiyang-'+k+'.json'])]){
   const {keys,unmapped}=plan('changed',[path])
   assert.deepEqual(unmapped,[],path)
   for(const k of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(keys.includes(k),path+' / '+k)
 }
})
