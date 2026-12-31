import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {at,read,dateOf,clock} from '../src/timeAtlasCycles.js'
import {outlineContext as context,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,startKeys,enterLesson,changeOutline,outlineHtml,lessonKey,links,studyLink,targetPassage} from '../src/timeAtlasSixOutlines.js'
import {readScope,readSides,readProbe,keyQuiz} from '../src/timeAtlasSixKeys.js'
import {lessons as yi} from '../src/timeAtlasYiFigures.js'
import {lessons} from '../src/timeAtlasStudy.js'
import {materialIndex} from '../src/timeAtlasStudyContext.js'
import {seminars,sixOutlines} from '../src/timeAtlasSeminars.js'
import {plan} from './test-plan.mjs'
import {quizChecks} from './six-keys-quiz.mjs'

const press=(s,...events)=>events.reduce(changeOutline,s)
const view=s=>outlineHtml(s,context,false,false)
const parent=startOutline(context.find('丑'))
const open=(mode,scope)=>startKeys(parent,mode,scope)
const file=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const shell=file('../src/timeAtlas.html')
const cases=['scope','clue','samples','five','link']
const rows=['太阴','少阴','厥阴','少阳','太阳','阳明']
const slots=['亥子丑','子丑寅','丑寅卯','寅卯辰','巳午未','申酉戌']
const branches='亥子丑寅卯辰巳午未申酉戌'
const gua='坤 复 临 泰 大壮 夬 乾 姤 遯 否 观 剥'.split(' ')
const bool=[true,false]

// Derive the title from the destination's own rendered selection. The browser
// replay additionally checks the actual buttons, focus, clock and live labels.
function destination(s,id){
 const study=studyLink(s,id)
 if(study){
   const [version,selection]=study
   const lesson=lessons.concat(seminars).find(l=>l.version===version)
   const {controls}=lesson.render({...lesson.initial,...selection},materialIndex)
   return controls.match(/<button data-study="tab"[^>]*aria-pressed="true"[^>]*>([^<]+)/)[1]
 }
 if(id==='olTime')return shell.match(/<button data-mode="0"[^>]*>([^<]+)/)[1]
 if(id==='olYi')return yi[2].name
 if(id==='olGrid')return shell.match(/<h2 id="sixTitle"><span>([^<]+)/)[1]
 const next=id==='mkBack'?parent:links[id]&&enterLesson(links[id],s,context,undefined,id)
 if(next)return view(next).match(/<h2 id="olTitle"><span>([^<]+)/)[1]
}

function checkNode(html,check){
 const [op,selector,attr]=check
 const [tag,id]=selector.split('#')
 const tags=[...html.matchAll(new RegExp('<'+tag+' [^>]*id="'+id+'"[^>]*>','g'))]
 if(op==='html_count')return assert.equal(tags.length,check.at(-1),selector)
 assert.equal(tags.length,1,selector)
 if(op==='html_exists')return
 assert.equal(check.at(-2),'=')
 const [match]=tags
 const text=html.slice(match.index+match[0].length).split('</'+tag+'>')[0].trim()
 if(op==='html_attr')assert(match[0].includes(' '+attr+'="'+check[4]+'"'),selector)
 else{
   assert.equal(op,'html_text')
   assert.equal(text,check[3],selector)
 }
}

for(const [i,key] of cases.entries())test('病机课堂逐步回放 · '+key,()=>{
 const {steps}=JSON.parse(file('./six-keys-'+key+'.json'))
 const story=file('../user_stories/six-keys-'+key+'.md')
 const criteria=[...story.matchAll(/^\d+\. \*\*(.+?)\*\*/gm)].map(m=>m[1])
 const states=new Map(),covered=new Set()
 let count=0
 for(const step of steps){
   const {state,event}=step.input
   const source=event&&states.get(state.$step.split('#')[0])
   const id=event?.target
   const checks=Object.entries(step.checks||{}).flatMap(([name,items])=>{
     if(items.length)covered.add(name)
     return items
   })
   count+=checks.length
   if(id){
     assert.match(view(source),new RegExp('<button [^>]*id="'+id+'"'),step.id)
     const host=destination(source,id)
     if(host){
       const t=read(at('2026-12-31','02:18'))
       const ms=id==='olTime'||id==='olYi'?takeSixTime(t,source.branch):t.ms
       assert.equal(dateOf(ms),'2026-12-31')
       assert.deepEqual(checks,[['html_text','span#mkHost','=',host],['html_text','span#mkClock','=',clock(ms)]])
       continue
     }
   }
   const s=event?press(source,id):enterLesson('mk',parent,context)
   states.set(step.id,s)
   const html=view(s)
   for(const check of checks)checkNode(html,check)
 }
 assert.equal(criteria.length,5)
 assert.deepEqual(covered,new Set(criteria))
 assert.equal(steps.length,[11,14,12,14,15][i])
 assert.equal(count,[27,29,28,29,32][i])
})

test('逐项撤回同份记录，三问只缺各自所需的依据，不能用复抄或脉位补空',()=>{
 for(const heat of bool)for(const cold of bool)for(const middle of bool)for(const echo of bool)for(let pulse=0;pulse<3;pulse++){
   let s=press(open(1),'mkPulse'+pulse)
   if(!echo)s=press(s,'mkEcho')
   if(!heat)s=press(s,'mkHeat')
   if(!cold)s=press(s,'mkCold')
   const html=view(s)
   const cards=html.split('<div class="mkSide">').slice(1).map(part=>part.split('</svg>')[0].replace(/<[^>]+>/g,'').replace(/\s/g,''))
   assert.equal(cards.length,2)
   assert.match(cards[0],/^甲·太阳提纲.*头项材料仍缺恶寒(已记|已撤)脉浮/)
   assert.match(cards[1],/^乙·少阴另段.*发热(已记|已撤)脉沉/)
   assert.equal(html.includes('id="mkEcho"'),heat)
   assert.equal(html.includes('id="mkCopies"'),heat)
   if(heat)assert(html.includes((echo?3:1)+' 处 · 1 条'))
   const check=(present,label,target)=>!present?'缺'+label+(pulse?'':'、脉位'):
    !pulse?'缺脉位':pulse===target?'两项相合':'脉位不合'
   const expected=[check(cold,'恶寒',2),check(heat,'发热',1)]
   assert.deepEqual(readSides(s).map(x=>x.verdict),expected)
   for(const [i,v] of expected.entries())assert(html.includes('id="mkSide'+i+'">'+v+'</span>'))
   s=press(s,'mkMode0')
   if(!middle)s=press(s,'mkMiddle')
   for(let scope=0;scope<3;scope++){
     s=press(s,'mkScope'+scope)
     const missing=[]
     if(!heat)missing.push('初记发热')
     if(scope===1&&!cold)missing.push('初记恶寒')
     if(scope===2&&!middle)missing.push('复记')
     const result=readScope(s)
     assert.deepEqual(result.missing,missing)
     assert.equal(result.term,['症机','证机','病机（狭义）'][scope])
     assert.equal(result.basis,missing.length?'缺'+missing.join('、'):'所需记录齐')
     const board=view(s)
     assert.match(board,/<b>末记<\/b><span>热退<\/span>/)
     assert.equal(board.includes('热仍在'),middle)
     assert.equal(board.includes('mkBracket mkWide'),scope===2)
     assert.equal(board.includes('mkBroken"'),missing.length>0)
     assert.deepEqual(readSides(s).map(x=>x.verdict),expected)
   }
   if(!heat)assert(view(press(s,'mkMode1','mkHeat')).includes((echo?3:1)+' 处 · 1 条'))
 }
})

test('五例分读，换例、换色脉、换旁查都清空已撤去的条件',()=>{
 const wind=open(2)
 for(const [i,topic] of ['风掉眩','寒收引','痛痒疮','湿肿满','暴强直'].entries()){
   const s=press(wind,'mkSeen2','mkVia2','mkStrength2','mkCase'+i)
   const html=view(s)
   assert(html.includes('id="mkTopic">'+topic+'</span>'))
   assert(html.includes('id="mkCenter">'+'肝肾心脾风'[i]+'</span>'))
   assert.equal(html.includes('id="mkObserved"'),!i)
   if(!i)continue
   assert.equal(readProbe(s),null)
   assert.doesNotMatch(html,/id="mk(?:Via|Seen|Strength|Trace|Explain|Five)|面青|火虚/)
   for(const id of ['mkSeen2','mkVia0','mkStrength1'])assert.equal(press(s,id),s)
   assert.deepEqual(press(s,'mkCase0'),wind)
 }
 const paths=['水生木','金克木','木生火','木克土']
 const readings=[
   ['选段未展开','水虚，木少所养'],['金盛，制木太过','金虚，制木不足'],
   ['火盛，金受制','火虚，子耗母气'],['选段未展开','土虚，培木不足']
 ]
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const s=press(wind,'mkSeen2','mkVia'+i,'mkStrength'+j,'mkAnswer1')
   const expected=j?readings[i][j-1]:'待查盛虚'
   assert.deepEqual(readProbe(s),{observed:'明记两项未见',path:paths[i],label:['肾水','肺金','心火','脾土'][i],explain:expected})
   assert(view(s).includes('id="mkExplain">'+expected+'</span>'))
   assert.equal(press(s,'mkSeen2','mkVia'+i,'mkStrength'+j,'mkCase0'),s)
   const other=press(s,'mkVia'+(i+1)%4)
   assert.equal(readProbe(other).explain,'待查盛虚')
   assert.equal(other.answer,null)
   const unknown=readProbe(press(s,'mkStrength0'))
   assert.equal(unknown.path,paths[i])
   assert.equal(unknown.explain,'待查盛虚')
   for(const n of [0,1]){
     const cleared=press(s,'mkSeen'+n)
     assert.deepEqual(readProbe(cleared),{observed:n?'见面青、脉弦':'待查色脉'})
     if(n)assert.match(view(cleared),/有直接线索，盛虚仍需另查/)
     assert.doesNotMatch(view(cleared),/id="mk(?:Path|Via|Strength|Explain)|制木|培木|火虚/)
     assert.deepEqual(press(cleared,'mkSeen2'),press(wind,'mkSeen2'))
   }
 }
})

test('七道问题可重答，改条件后旧答案收回，试读不改所问',()=>{
 const lessons=[open(),open(1),...[0,1,2,3,4].map(i=>press(open(2),'mkCase'+i))]
 for(const [i,s] of lessons.entries()){
   const [question,labels,correct,reason]=quizChecks[i]
   assert.deepEqual(keyQuiz(s).slice(0,3),[question,labels,correct])
   assert(view(s).includes('<strong>'+question+'</strong>'))
   assert(view(s).includes('尚未作答'))
   for(const [j,label] of labels.entries()){
     const answer=press(s,'mkAnswer'+j)
     const html=view(answer)
     assert(html.includes('id="mkAnswer'+j+'" aria-pressed="true">'+label+'</button>'))
     assert(html.includes(j===correct?'答对了':'再想一想'))
     assert.match(html.match(/id="mkReasonText">([^<]+)/)[1],reason)
     const hit=press(answer,'mkAnswer'+correct)
     assert.equal(hit.answer,correct)
     assert.equal(press(hit,'mkMode'+s.mode),hit)
     assert.equal(press(hit,'mkName3','olHour1').answer,correct)
     const changes=[['mkScope2','mkMiddle'],['mkPulse2','mkHeat','mkCold','mkEcho'],['mkSeen1','mkCase1']][i]||['mkCase0']
     for(const id of ['mkMode'+(s.mode+1)%3,...changes])assert.equal(press(hit,id).answer,null,id)
   }
 }
})

test('六经十八格保持同支优先，四课双向试读，另问三条提纲时定位到对应文字',()=>{
 for(const [i,row] of rows.entries())for(const [j,b] of [...slots[i]].entries()){
   const s=press(open(1),'mkPulse2','mkCold','mkAnswer2','mkName'+i,'olHour'+j)
   assert.equal(lessonKey(s),'mk')
   assert.equal(s.name,row)
   assert.equal(s.branch,b)
   assert(view(s).includes('id="mkGua">'+gua[branches.indexOf(b)]+'</span>'))
   const before=readSides(s)
   for(const [k,other] of rows.entries()){
     const trial=press(s,'mkName'+k)
     assert.equal(trial.name,other)
     assert.equal(trial.branch,slots[k].includes(b)?b:slots[k][0])
     assert.deepEqual(readSides(trial),before)
     assert.equal(trial.answer,2)
   }
   for(const [button,key] of Object.entries({mkOutline:'ol',mkEvidence:'ev',mkGates:'gt',mkPhases:'ph'})){
     assert.equal(links[button],key)
     const lesson=enterLesson(key,s,context)
     assert.equal(lessonKey(lesson),key)
     assert.equal(lesson.name,row)
     assert.equal(lesson.branch,b)
     assert.equal(links[key+'Keys'],'mk')
     assert(view(lesson).includes('id="'+key+'Keys"'))
     const reverse=enterLesson('mk',lesson,context)
     assert.deepEqual(reverse,startKeys(s,key==='ev'?1:0))
   }
   for(const [n,name,clue] of [[0,'太阳',0],[1,'少阴',0],[2,'少阳',2]]){
     const from=press(s,'mkMode'+(n===2?2:1)),id='mkTrace'+n
     assert(targetPassage(from,'ol',id))
     const target=enterLesson('ol',from,context,undefined,id)
     assert.equal(target.name,name)
     assert.equal(target.clue,clue)
     assert.equal(target.tab,0)
     assert.equal(target.branch,slots[rows.indexOf(name)].includes(b)?b:slots[rows.indexOf(name)][0])
     assert(view(target).includes('id="olClue'+clue+'" aria-pressed="true">'+['脉浮','脉微','目眩'][n]))
   }
 }
 assert.equal(enterLesson('mk',press(parent,'olTab2'),context).mode,1)
})

test('研习按实际分题进入，记录和作答不越课，未展示的控件不生效',()=>{
 for(let i=0;i<3;i++){
   const s=press(open(0,i),'mkMiddle','mkAnswer1')
   assert.deepEqual(studyLink(s,'mkReason'),[23,{tab:2,layer:3,mech:2-i}])
   assert.deepEqual(studyLink(s,'mkPriority'),[118,{tab:1,ask:3,scope:+(i===2)}])
   assert.equal(studyLink(s,'mkFive'),undefined)
   assert.equal(studyLink(s,'mkLogic'),undefined)
   assert.equal(enterLesson('mk',parent,context,0,null,i).scope,i)
 }
 assert.deepEqual(studyLink(open(1),'mkLogic'),[40,{tab:2,passage:1,scope:1}])
 assert.deepEqual(studyLink(open(2),'mkFive'),[83,{tab:2,extra:1}])
 assert.equal(studyLink(press(open(2),'mkCase1'),'mkFive'),undefined)
 assert.equal(studyLink(parent,'mkReason'),undefined)
 for(const bad of [null,7,-1,1.1,{},'map','constructor','1',NaN])assert.deepEqual(open(bad,bad),open())
 for(const mode of [0,1,2])for(const s of [open(mode),press(open(mode),'mkHeat','mkCase4')]){
   const html=view(s)
   const ids=[null,{},'__proto__','mkName01','mkCase-1','mkMode9','mkPulse1x','mkSeen','mkMiddle','mkHeat','mkCold','mkEcho']
   for(const stem of ['mkName','mkMode','mkScope','mkAnswer','mkPulse','mkCase','mkSeen','mkVia','mkStrength','olHour']){
     for(let i=0;i<7;i++)ids.push(stem+i)
   }
   for(const id of ids)if(!html.includes('id="'+id+'"'))assert.equal(press(s,id),s,String(id))
   if(mode!==1)assert.equal(targetPassage(s,'ol','mkTrace0'),false)
 }
})

test('课件按需载入，正文与研读包隔离，增量覆盖实现和全部材料',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert(!Object.keys(metafile.inputs).some(p=>/SixKeys|SixOutlinesStyle/.test(p)))
 assert.equal(sixOutlines.startKeys,startKeys)
 assert(plan('changed',['tests/six-keys-quiz.mjs']).keys.includes('time/clockComparison'))
 const privateData={title:'仅限本地的样例标题',author:'仅限本地的样例署名',excerpt:'仅限本地的样例段落'}
 for(const s of [open(),open(1),...[0,1,2,3,4].map(i=>press(open(2),'mkCase'+i,'mkSeen2','mkStrength2'))]){
   const html=outlineHtml({...s,extra:privateData},{...context,reading:privateData},false,false)
   assert.equal(view(s),html)
   assert.doesNotMatch(html,/仅限本地|ISBN|file:\/\/|\/Users\/|<script|<img|data-study|data-source|data-share|data-book/)
   assert(html.includes('仅供文献辨读'))
   const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
   assert.equal(new Set(ids).size,ids.length)
 }
 for(const path of ['src/timeAtlasSixKeys.js','src/timeAtlasSixKeysStyle.js','src/timeAtlasSixKeysView.js','src/timeAtlasSixOutlinesStyle.js',
   'prompts/six-keys.prompt.md','prompts/views/six-keys__board.ui.svg','.pdd/cards/six-keys.prompt.svg',
   '.pdd/records/prompts/six-keys.json',...cases.flatMap(k=>['user_stories/six-keys-'+k+'.md','tests/six-keys-'+k+'.json'])]){
   const result=plan('changed',[path])
   assert.deepEqual(result.unmapped,[],path)
   for(const key of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(result.keys.includes(key),path+' · '+key)
 }
})
