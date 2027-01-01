import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'
import {outlineContext as context,sixColumns,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,linkFor,lessonKey,targetPassage,readingExit} from '../src/timeAtlasSixOutlines.js'
import {levelsFeedback} from '../src/timeAtlasSixLevelsView.js'
import {questionSet} from '../src/timeAtlasSixContext.js'
import {at,read,clock,dateOf} from '../src/timeAtlasCycles.js'

const stories={terms:109,pair:75,notes:86,practice:297,links:59}
for(const [story,checks] of Object.entries(stories)){
 test('六经病与证层次辨读 · 故事回放 · '+story,()=>replayStory('levels',story,'lv',[4,15,checks]))
}

const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)
const open=(branch='丑',name)=>visit(startOutline(context.find(branch),name),'olLevels')
const press=(s,...ids)=>ids.reduce((row,id)=>changeOutline(row,id),s)
const html=(s,env=context)=>outlineHtml(s,env,false,false)
const exit=(s,id)=>readingExit(s,id,context,false)
const keyPairs=[[1,2],[0,0],[0,2],[0,2],[2,2],[1,1]]
const courses={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx',Spatial:'sp',Timing:'tf',
 Sleep:'wm',Transition:'jt',Bearing:'ty',Shaoyang:'sy',Yangming:'ym',Taiyang:'hs'}
const rows=[
 ['太阴','亥子丑','食不下','不渴',2],['少阴','子丑寅','想睡','心烦',2],
 ['厥阴','丑寅卯','有饥感','手足逆冷',3],['少阳','寅卯辰','口苦','脉弦细',0],
 ['太阳','巳午未','恶寒','汗出',2],['阳明','申酉戌','胃家实','便硬',2]
]

function render(s,env=context){
 const page=html(s,env).replace(/<style>.*?<\/style>/gs,'')
 const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
 const fields=new Map([...page.matchAll(/<span id="(lv\w+)">([^<]*)<\/span>/g)].map(m=>[m[1],{textContent:m[2]}]))
 const live={textContent:'上一题'}
 levelsFeedback(id=>id==='sixAnnounce'?live:fields.get(id),s)
 const spoken=live.textContent
 assert(spoken&&!spoken.includes('上一题'))
 return {page,spoken,content:page+spoken,has:id=>ids.includes('lv'+id),get:id=>fields.get('lv'+id)?.textContent}
}

function choices(s,correct,n=3){
 const {get,has}=render(s)
 assert.equal(get('Mark'),'未作答')
 assert(!has('Why'))
 let current=s
 for(let i=0;i<n;i++){
   const id='lvAnswer'+i
   current=press(current,id)
   assert.equal(current.answer,i)
   assert.equal(press(current,id,'lvMode'+s.mode),current)
   const {get,spoken}=render(current)
   assert.equal(get('Mark'),i===correct?'答对了':'再想一想')
   assert(get('Why')&&spoken.includes(get('Why')))
   assert.equal(press(current,'olHour1').answer,i)
   assert.equal(press(current,'lvMode'+((s.mode+1)%3)).answer,null)
 }
 assert.equal(press(current,'lvAnswer'+n),current)
}

test('六经各取两段，只有太阳另段接上分证。换行、试读、撤段不带旧词和旧判断',()=>{
 for(const [i,[name,hours,clue,other]] of rows.entries()){
   const origin=press(open(),'lvName'+i)
   for(const extra of [false,true]){
     const row=extra?press(origin,'lvExtra'):origin
     const group=extra&&name==='太阳'
     const {page,spoken,get,has}=render(row)
     assert.equal(get('Source'),extra?'并读另段':'只读提纲')
     assert.equal(get('Broad'),name+'病')
     assert.equal(get('Item'),extra?other:clue)
     assert.equal(has('Tip'),extra)
     assert.equal(get('Group'),group?'太阳中风证':undefined)
     assert.equal(has('Gap'),!group)
     assert.equal(page.includes('lvJoined'),group)
     assert.equal(page.includes('同说“证”'),group)
     assert.equal(has('Word1'),group)
     assert.equal(spoken.includes('太阳中风证'),group)
     if(!group)assert.equal(press(row,'lvWord1'),row)
     for(const w of group?[0,1,2]:[0,2]){
       const s=press(row,'lvWord'+w)
       const label=get(['Broad','Group','Item'][w])
       assert.equal(render(s).get('Question'),'“'+label+'”在这里是哪一层？')
       choices(s,w===2&&!extra&&name==='阳明'?3:w,4)
       const picked=press(s,'lvAnswer0')
       assert.equal(press(picked,'lvName'+i,'lvWord'+w),picked)
       const swapped=press(picked,'lvExtra')
       assert.deepEqual([swapped.word,swapped.extra,swapped.answer],[2,!extra,null])
       if(extra){
         const left=render(swapped).content
         assert(!left.includes(get('Tip'))&&!left.includes(other)&&!left.includes('太阳中风证'),name)
       }
       for(const [j,branch] of [...hours].entries()){
         const trial=press(picked,'olHour'+j)
         assert.equal(trial.branch,branch)
         for(const [k,[target,slot]] of rows.entries()){
           const selected=press(trial,'lvName'+k)
           if(k===i)assert.equal(selected,trial)
           else assert.deepEqual([selected.name,selected.branch,selected.extra,selected.word,selected.answer],
             [target,slot.includes(branch)?branch:slot[0],extra,2,null])
         }
       }
     }
   }
 }
})

test('两份记录的 16 种组合。共同前情、第二条和改写独立撤补，缺记优先于比较',()=>{
 for(const cause of [true,false])for(const same of [true,false])for(const other of [true,false])for(const ask of [0,1]){
   let s=press(open(),'lvMode1','lvAsk'+ask)
   if(!cause)s=press(s,'lvCause')
   if(same)s=press(s,'lvSwap')
   if(!other)s=press(s,'lvOther')
   const {page,get,has,content}=render(s)
   assert.equal(get('CaseA'),'甲记下利。')
   assert.equal(content.includes('饮食失节'),cause)
   assert.equal((page.match(/<path /g)||[]).length,cause?1+Number(other):0)
   assert.equal(get('CaseB'),other?same?'乙记下利。':'乙记呕吐。':undefined)
   assert.equal(has('Swap'),other)
   assert.equal(content.includes('课堂改写'),same&&other)
   if(!other){
     assert.doesNotMatch(content,/改写|乙记下利|呕吐/)
     assert.equal(press(s,'lvSwap'),s)
     assert.equal(render(press(s,'lvOther')).get('CaseB'),same?'乙记下利。':'乙记呕吐。')
   }
   choices(s,!other||!ask&&!cause?2:same?1:0)
   const picked=press(s,'lvAnswer0')
   assert.equal(press(picked,'lvAsk'+ask),picked)
   for(const id of ['lvCause','lvOther','lvAsk'+(1-ask),...other?['lvSwap']:[]])
     assert.equal(press(picked,id).answer,null)
 }
})

test('五种渴感 × 三种另页记载 × 两种问法。未察、留白、否认各有边界，强弱不能代填',()=>{
 const records=['渴感一栏空着。','这次未察觉明显的渴感。','本人明确说不渴。','本人说有点渴。','本人说很渴。']
 for(const [note,record] of records.entries())for(const degree of [0,1,2])for(const probe of [0,1]){
   const s=press(open(),'lvMode2','lvNote'+note,'lvDegree'+degree,'lvProbe'+probe)
   const {get,content,spoken}=render(s)
   assert.equal(get('Record'),record)
   assert(spoken.includes(record))
   assert.equal(get('Extent'),[undefined,undefined,undefined,'渴感较轻','渴感较强'][note])
   assert.equal(get('Grade'),[undefined,'病情较轻','病情较重'][degree])
   if(note<3)assert.doesNotMatch(content,/渴感较[轻强]/)
   if(!degree)assert.doesNotMatch(content,/病情较[轻重]/)
   choices(s,probe?[2,0,1][degree]:[2,2,0,1,1][note])
   const picked=press(s,'lvAnswer2')
   assert.equal(press(picked,'lvNote'+note,'lvDegree'+degree,'lvProbe'+probe),picked)
   for(const id of ['lvNote'+((note+1)%5),'lvDegree'+((degree+1)%3),'lvProbe'+(1-probe)]){
     assert.equal(press(picked,id).answer,null)
     assert(!render(press(picked,id)).has('Why'))
   }
 }
})

function exercisePage(s){
 const {page,content,has,get}=render(s)
 const before=s.first==null,last=s.at===5,selected=s.pick!=null
 assert.equal(get('Count'),(s.at+1)+' / 6')
 assert.equal(get('Step'),before?'撤前':'撤后')
 assert.equal(has('Left'),before||[0,4].includes(s.at))
 assert.equal(has('Right'),before||[1,2,3,5].includes(s.at))
 assert.doesNotMatch(content,/lv(?:Clock|Host|Name|Gua|Branch|Question|Record|Tip|Grade|Item|CaseA|Before|Blind|Context)|ol(?:Hour|Grid|Yi|Time)|试读|<svg|只读提纲|选择经名/)
 for(const suffix in courses)assert.equal(has(suffix),false)
 for(const field of ['Pick0','Pick1','Pick2'])assert.equal(has(field),!s.shown)
 assert.equal(has('Remove'),before&&selected)
 assert.equal(has('Reveal'),!before&&selected&&!s.shown)
 for(const field of ['Locate','Choices','Result','Reason'])assert.equal(has(field),s.shown)
 assert.equal(has('Next'),!last&&s.shown)
 assert.equal(has('Again'),last&&s.shown)
 assert.equal(has('Score'),last&&s.shown)
 if(!s.shown){
   assert(!linkFor(s,'lvLocate'))
   assert.doesNotMatch(content,/正解|实选|你的选择| → |本题回查/)
 }
 for(const id of ['lvOutline','lvTaiyang','lvBlind','lvGates','lvKeys','lvContext','olGrid','olTime','olYi']){
   assert.equal(linkFor(s,id),undefined)
   assert.equal(exit(s,id),undefined)
 }
 assert.equal(press(s,'olHour0','olHour2','lvAnswer1','lvName2','lvAsk1','lvNote3','lvExtra'),s)
 return get
}

const questions=()=>press(open(),'lvMode3')
const pair=choices=>choices.map(i=>['支持','相反','不足'][i]).join(' → ')
test('六题逐一走九种作答组合，计分只认两次末选，回查用新读页，离开即清轮',()=>{
 const lookup=[press(open('巳'),'lvExtra'),open('申'),press(open(),'lvMode1'),
   press(open(),'lvMode2','lvNote2'),press(open(),'lvMode2','lvNote1'),
   press(open(),'lvMode2','lvNote4','lvDegree1','lvProbe1')]
 for(const x of [0,1,2])for(const y of [0,1,2]){
   let s=questions()
   const score=[0,0]
   for(const [i,[a,b]] of keyPairs.entries()){
     const first=(a+x+i)%3,second=(b+y+2*i)%3
     const prompt=exercisePage(s),gone=[0,4].includes(i)?'Right':'Left'
     assert.equal(press(s,'lvRemove','lvReveal','lvNext','lvAgain'),s)
     const selected=press(s,'lvPick'+((first+1)%3),'lvPick'+first)
     exercisePage(selected)
     assert.equal(press(selected,'lvReveal','lvNext'),selected)
     const after=press(selected,'lvRemove')
     exercisePage(after)
     assert.deepEqual([after.first,after.pick],[first,null])
     assert.equal(press(after,'lvReveal','lvRemove'),after)
     assert(!render(after).content.includes(prompt(gone)))
     const final=press(after,'lvPick'+second)
     exercisePage(final)
     assert.equal(press(final,'lvRemove','lvNext'),final)
     s=press(final,'lvReveal')
     score[0]+=Number(first===a)
     score[1]+=Number(second===b)
     const get=exercisePage(s)
     assert.equal(get('Result'),pair([a,b]))
     assert.equal(get('Choices'),pair([first,second]))
     assert.equal(get('Score'),i===5?'撤前 '+score[0]+'/6 · 撤后 '+score[1]+'/6':undefined)
     assert.equal(press(s,'lvReveal','lvRemove','lvPick0','lvMode3'),s)
     assert.deepEqual(visit(s,'lvLocate'),lookup[i])
     assert.equal(s.round.length,i+1)
     assert.deepEqual(press(s,'lvMode0','lvMode3'),questions())
     if(i===5){
       assert.equal(press(s,'lvNext'),s)
       assert.deepEqual(press(s,'lvAgain'),questions())
     }else{
       assert.equal(press(s,'lvAgain'),s)
       s=press(s,'lvNext')
     }
   }
 }
})

test('切页各自保留材料。重按原项、不可用按钮、跨页操作与越界输入都没有副作用',()=>{
 const a=press(open(),'lvName4','lvExtra','lvWord1','lvAnswer1')
 const b=press(a,'lvMode1','lvSwap','lvOther','lvCause','lvAsk1','lvAnswer2')
 const c=press(b,'lvMode2','lvDegree1','lvProbe1','lvNote4','lvAnswer0')
 const restored=press(c,'lvMode0')
 assert.deepEqual([restored.name,restored.extra,restored.word,restored.answer],['太阳',true,1,null])
 assert.deepEqual(press(restored,'lvMode1'),{...b,note:4,degree:1,probe:1,answer:null})
 assert.deepEqual(press(restored,'lvMode2'),{...c,answer:null})
 assert.equal(press(a,'lvAsk1','lvNote4','lvCause','lvOther','lvSwap','lvProbe1','lvPick0'),a)
 assert.equal(press(b,'lvSwap','lvName0','lvNote1','lvExtra','lvWord0','lvAnswer3'),b)
 assert.equal(press(c,'lvName2','lvOther','lvAsk1','lvWord0','lvCause','lvExtra','lvAnswer3'),c)
 for(const s of [a,b,c,questions()])for(const id of [null,0,{},[],'',false,'lvMode4','lvMode01','lvName6','lvWord3',
   'lvAsk2','lvNote5','lvDegree3','lvProbe2','lvAnswer4','olHour3','lvPick3','lv__proto__','__proto__','toString']){
   assert.equal(press(s,id),s)
   assert.equal(linkFor(s,id),undefined)
   assert.equal(exit(s,id),undefined)
 }
})

test('十八个读位各从十四课进入，三种读法逐一往返。专课固定经名，交叠的试读支仍可沿用',()=>{
 const fixed={wm:1,jt:2,ty:0,sy:3,ym:5,hs:4}
 let positions=0
 for(const {branch,names} of sixColumns)for(const name of names){
   positions++
   const row=startOutline(context.find(branch),name),s=open(branch,name)
   assert.deepEqual([s.name,s.branch],[name,branch])
   for(const [suffix,key] of Object.entries(courses)){
     const launch='lv'+suffix,back=key+'Levels'
     const origin=key==='ol'?row:enterLesson(key,row,context)
     assert(html(origin).includes('id="'+back+'"'),back)
     assert.deepEqual(visit(origin,back),open(origin.branch,origin.name))
     for(const mode of [0,1,2]){
       const parent=press(s,'lvMode'+mode)
       assert(render(parent).has(suffix))
       assert(targetPassage(parent,key,launch))
       const target=visit(parent,launch)
       const [n,hours]=rows[fixed[key]]||[name,branch]
       const b=hours.includes(branch)?branch:hours[0]
       assert.deepEqual([lessonKey(target),target.name,target.branch],[key,n,b],launch)
       assert(html(target).includes('id="'+back+'"'))
       assert(targetPassage(target,'lv',back))
       const next=visit(target,back)
       assert.deepEqual([next.kind,next.name,next.branch],['lv',n,b])
     }
   }
 }
 assert.equal(positions,18)
})

test('从词义回查病类、对应提纲或另段，从前情查比较，从轻重查辨渴和十九病机',()=>{
 for(const [i,[name,,term,other,clue]] of rows.entries()){
   const s=press(open(),'lvName'+i),extra=press(s,'lvExtra'),broad=press(extra,'lvWord0')
   const ol=visit(broad,'lvOutline')
   assert.deepEqual([ol.tab,ol.lens,visit(ol,'olLevels').word],[1,5,0])
   assert(html(ol).includes('id="olValue">'+name+'病<'))
   assert.equal(visit(s,'lvOutline').clue,clue,term)
   const added=visit(extra,'lvOutline')
   assert.deepEqual([added.tab,added.extra,visit(added,'olLevels').extra],[2,true,true])
   assert(html(added).match(/<p id="olAdded">(.*?)<\/p>/)[1].includes(other.replace('脉弦细','弦细')))
   assert(!visit(press(added,'olExtra'),'olLevels').extra)
   const pair=press(broad,'lvMode1'),notes=press(pair,'lvMode2')
   assert.deepEqual([s,broad,pair,notes].map(p=>{
     const m=visit(p,'lvKeys')
     return [m.mode,m.scope]
   }),[[0,name==='阳明'?2:0],[0,2],[1,0],[2,0]])
   assert.equal(visit(extra,'lvKeys').scope,0)
   assert.equal(visit(pair,'lvContext').mode,1)
   assert.equal(visit(notes,'lvContext').mode,0)
   assert.equal(visit(notes,'lvSpatial').mode,2)
   assert.equal(visit(notes,'lvEvidence').topic,1)
   assert.equal(visit(notes,'lvEvidence').source,1)
   assert.equal(visit(notes,'lvBlind').column,notes.branch)
   assert.equal(visit(s,'lvTiming').name,name)
   assert.equal(visit(s,'lvSpatial').mode,name==='少阳'?1:2)
   if(name==='阳明')assert.deepEqual([s,extra].map(x=>visit(x,'lvContext').route),[1,0])
   if(name==='太阴')assert.deepEqual([s,extra].map(x=>visit(x,'lvEvidence').topic),[0,1])
   if(name==='少阳')assert.equal(visit(extra,'lvShaoyang').mode,2)
   if(name==='少阴')assert.equal(visit(extra,'lvSleep').mode,1)
   if(name==='厥阴')assert.equal(visit(extra,'lvTransition').sample,1)
   if(name==='太阳'){
     const group=press(extra,'lvWord1')
     assert.equal(visit(group,'lvKeys').scope,1)
     const hs=visit(extra,'lvTaiyang')
     assert.equal(hs.mode,2)
     assert(visit(hs,'hsLevels').extra)
     for(const id of ['hsPart0','hsPart1','hsAsk1','hsBridge'])
       assert(!visit(press(hs,id),'hsLevels').extra)
   }
 }
})

test('每列盲题揭晓前、遮名、撤日时及其他专课练习都不能借病证入口看答案',()=>{
 const locked=t=>{
   const id=lessonKey(t)+'Levels'
   assert(!html(t).includes('id="'+id+'"'))
   assert.equal(linkFor(t,id),undefined)
   assert.equal(enterLesson('lv',t,context,undefined,id),t)
   assert.equal(enterLesson('lv',t,context),t)
 }
 const s=open()
 for(const [i,{branch}] of sixColumns.entries()){
   let t=press(visit(s,'lvBlind'),'cxCol'+i)
   for(const [j,q] of questionSet(branch).entries()){
     assert.equal(t.at,j)
     locked(t)
     const chosen=press(t,'cxGuess0','cxHint')
     locked(chosen)
     const shown=press(chosen,'cxShow')
     assert(html(shown).includes('id="cxLevels"'))
     assert.deepEqual(visit(shown,'cxLevels'),open(branch,q.name))
     t=press(shown,'cxNext')
   }
 }
 locked(press(visit(s,'lvGates'),'gtMask'))
 locked(press(visit(s,'lvPhases'),'phMode2','phDay'))
 locked(press(visit(s,'lvTiming'),'tfSource0'))
 locked(press(visit(s,'lvTiming'),'tfMode1'))
 for(const suffix of ['Sleep','Transition','Bearing','Shaoyang','Yangming','Taiyang']){
   const t=press(visit(s,'lv'+suffix),courses[suffix]+'Mode3')
   locked(t)
   assert.match(outlineHtml(t,context,false,false,'lv'),/返回上一课/)
 }
})

test('十八个读位核对十二消息。换支取当日中心，同支留分，检查闰日、年末和子时边界',()=>{
 const hours=[...'子丑寅卯辰巳午未申酉戌亥']
 const signs=['复','临','泰','大壮','夬','乾','姤','遯','否','观','剥','坤']
 for(const [name,slot] of rows)for(const b of slot){
   const s=open(b,name),i=hours.indexOf(b)
   const {get}=render(s)
   assert.deepEqual([get('Name'),get('Branch'),get('Gua')],[name,b,signs[i]])
   for(const [id,type] of [['olGrid','grid'],['olTime','time'],['olYi','yi']])assert.equal(exit(s,id).type,type)
   for(const day of ['2026-12-31','2028-02-29'])for(const stamp of ['00:00','00:59','01:00','02:18','10:59','11:00','15:00','22:59','23:00','23:59']){
     const t=read(at(day,stamp)),ms=takeSixTime(t,s.branch)
     assert.equal(dateOf(ms),day)
     assert.equal(clock(ms),t.hour.label[0]===b?stamp:String(i*2).padStart(2,'0')+':00')
   }
 }
})

test('惰性课件与研读包隔离。三种读法、练习、揭晓和每次回查不从私有索引取字',async()=>{
 const bundle=async(entryPoints,external=[])=>Object.keys((await build({entryPoints,external,bundle:true,metafile:true,write:false,format:'esm'})).metafile.inputs)
 const shell=await bundle(['src/timeAtlasSixWindows.js'],['./timeAtlasSeminars.js'])
 assert(!shell.some(p=>p.includes('SixLevels')))
 const lesson=await bundle(['src/timeAtlasSeminars.js'])
 assert(lesson.every(p=>/^src\/(?:timeAtlas\w+|relations)\.js$/.test(p)))
 for(const suffix of ['','View','Style'])assert(lesson.includes('src/timeAtlasSixLevels'+suffix+'.js'))
 const local={title:'内部测试素材',find:()=>assert.fail('不读取私人内容')}
 const rows=[open(),press(open(),'lvName4','lvExtra','lvWord1','lvAnswer1'),
   press(open(),'lvMode1','lvOther','lvCause'),press(open(),'lvMode2','lvNote3','lvDegree2','lvProbe1','lvAnswer1')]
 let s=questions()
 for(const [a,b] of keyPairs){
   const after=press(s,'lvPick'+a,'lvRemove'),shown=press(after,'lvPick'+b,'lvReveal')
   rows.push(s,after,shown,visit(shown,'lvLocate'))
   s=press(shown,'lvNext')
 }
 for(const row of rows){
   const loaded=render({...row,patient:local,privateIndex:local},{...context,patient:local,privateIndex:local,archive:local})
   assert.equal(loaded.content,render(row).content)
   assert.doesNotMatch(loaded.content,/内部测试素材|file:\/\/|\/Users\/|<script|<input|<img|data-(?:book|source|share)|\bISBN\b/)
 }
})

test('每个新增文件都能触发时序、联读、按需加载与离线增量检查',()=>{
 for(const path of [...['','View','Style'].map(s=>'src/timeAtlasSixLevels'+s+'.js'),
     'tests/timeAtlasSixLevels.test.mjs','prompts/six-levels.prompt.md','prompts/views/six-levels__reading.ui.svg',
     '.pdd/cards/six-levels.prompt.svg','.pdd/records/prompts/six-levels.json',
     ...Object.keys(stories).flatMap(k=>['user_stories/six-levels-'+k+'.md','tests/six-levels-'+k+'.json'])]){
   const {keys,unmapped}=plan('changed',[path])
   assert.deepEqual(unmapped,[],path)
   for(const k of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(keys.includes(k),path+' / '+k)
 }
})
