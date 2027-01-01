import assert from 'node:assert/strict'
import test from 'node:test'
import {build} from 'esbuild'
import {outlineContext as context} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,lessonKey,linkFor,targetPassage,studyLink} from '../src/timeAtlasSixOutlines.js'
import {questionSet,readEssay} from '../src/timeAtlasSixContext.js'
import {sixNames} from '../src/timeAtlasBookSixNames.js'
import {materialIndex} from '../src/timeAtlasStudyContext.js'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'

const cases={layers:[4,13,46],compare:[4,15,47],withdraw:[4,15,53],practice:[4,14,48],link:[4,15,33]}
for(const [key,totals] of Object.entries(cases)){
 test('六经时相与方义 · 故事回放 · '+key,()=>replayStory('timing',key,'tf',totals))
}

const names=['太阴','少阴','厥阴','少阳','太阳','阳明']
const slots=['亥子丑','子丑寅','丑寅卯','寅卯辰','巳午未','申酉戌']
const other=['巳午未','本课未列','本课未列','本课未列','亥子丑','寅卯辰']
const examples=['四逆辈','四逆汤一类','乌梅丸','小柴胡汤','麻黄汤','白虎汤']
const images=['借收藏说温里','借复卦说初回','借冬春之交说寒温','借春气说舒展','借盛夏说开','借秋凉说降']
const branches='亥子丑寅卯辰巳午未申酉戌'
const gua=['坤','复','临','泰','大壮','夬','乾','姤','遯','否','观','剥']
const courses={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx',Spatial:'sp'}
const open=(name='太阴',branch='丑')=>enterLesson('tf',startOutline(context.find(branch),name),context)
const press=(s,...ids)=>ids.reduce((state,id)=>changeOutline(state,id),s)
const view=s=>outlineHtml(s,context,false,false)
const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)
const has=(html,id)=>html.includes('id="'+id+'"')
const field=(html,id)=>html.split('<span id="tf'+id+'">')[1]?.split('</span>')[0]

test('六行 × 五份材料的全部 32 种显隐组合 · 图、正文、问答与回查共用当前依据',()=>{
 for(const [n,name] of names.entries())for(let bits=0;bits<32;bits++){
   let s=open(name,slots[n][1])
   const on=i=>!!(bits&(1<<i))
   for(let i=0;i<5;i++)if(!on(i))s=press(s,'tfSource'+i)
   const html=view(s)
   const present=other[n]!=='本课未列'
   for(const [i,k,v] of [[0,'Slot',slots[n]],[0,'Branch',s.branch],[0,'Gua',gua[branches.indexOf(s.branch)]],
     [1,'Other',other[n]],[2,'Example',examples[n]],[2,'Image',images[n]],[3,'Later','另谈服药时机'],[4,'Quote','引号外的当治时']]){
     assert.equal(field(html,k),on(i)?v:undefined,name+'/'+bits+'/'+k)
     // 本课未列 remains a possible answer even if that field is masked.
     if(!on(i)&&v.length>=3)assert(!html.replace('>本课未列</button>','</button>').includes(v),name+' 撤去 '+v)
   }
   assert.equal(html.includes('class="tfOuter"'),on(0))
   assert.equal(html.includes('class="tfInner"'),on(1)&&present)
   assert.equal(html.includes('class="tfTrial"'),on(0))
   for(const [suffix,key] of Object.entries({...courses,Blind:'cx',Trace:'ph',Essay:'cx'})){
     const id='tf'+suffix
     const enabled=on(0)&&(suffix==='Trace'?on(1)&&present:suffix==='Essay'?on(2):true)
     assert.equal(has(html,id),enabled,id)
     assert.equal(linkFor(s,id),enabled?key:undefined)
     if(!enabled)assert.equal(enterLesson(key,s,context,undefined,id),s)
   }
   for(const id of ['olHour0','olHour1','olHour2','olTime','olYi','olGrid'])assert.equal(has(html,id),on(0),id)
   if(!on(0))assert.equal(press(s,'olHour0'),s)
   assert.equal(has(html,'tfQuoteLink'),on(0)&&on(4))
   assert.equal(!!studyLink(s,'tfQuoteLink'),on(0)&&on(4))
   const expected=[(bits&3)!==3?1:present?0:2,(bits&5)===5?0:1,[3,0,1,2][bits>>3]]
   for(const [k,count] of [3,2,4].entries()){
     const q=press(s,'tfAsk'+k)
     const options=[['可以对读','材料已遮','本课未列'],['可以对读','材料已遮'],['只见后文','只见另篇','两处都在','两处都遮']]
     assert.deepEqual([...view(q).matchAll(/id="tfAnswer\d"[^>]*>([^<]*)<\/button>/g)].map(m=>m[1]),options[k])
     for(let j=0;j<count;j++){
       const a=press(q,'tfAnswer'+j),out=view(a)
       assert.equal(field(out,'Mark'),expected[k]===j?'答对了':'再想一想',name+'/'+bits+'/'+k+'/'+j)
       assert(field(out,'Why'))
       assert.equal(press(a,'tfName'+n,'tfMode0','tfAsk'+k,'tfAnswer'+count),a)
       const changed=press(a,'tfSource'+k)
       assert.equal(changed.answer,null)
       assert.equal(field(view(changed),'Why'),undefined)
       assert.equal(press(a,'tfAll').answer,bits===31?j:null)
       assert.equal(press(a,'tfOnly').answer,bits===1?j:null)
       assert.equal(press(a,'tfAsk'+((k+1)%3)).answer,null)
     }
   }
 }
})

test('十八个试读位置 · 共支保留、换支保留回答、七课双向和三个指定段落',()=>{
 for(const [n,slot] of slots.entries())for(const [j,b] of [...slot].entries()){
   const name=names[n],s=open(name,b)
   assert.equal(field(view(s),'Gua'),gua[branches.indexOf(b)])
   const chosen=press(s,'tfSource3','tfAsk1','tfAnswer0')
   assert.equal(press(chosen,'olHour'+j),chosen)
   assert.equal(press(chosen,'olHour'+((j+1)%3)).answer,0)
   for(const [i,next] of slots.entries()){
     const changed=press(chosen,'tfName'+i)
     assert.deepEqual([changed.name,changed.branch,changed.ask,changed.answer],[names[i],next.includes(b)?b:next[0],1,i===n?0:null])
     assert.deepEqual(changed.visible,[true,true,true,false,true])
   }
   for(const [suffix,key] of Object.entries(courses)){
     const id='tf'+suffix,next=visit(chosen,id)
     assert(targetPassage(chosen,key,id))
     assert.deepEqual([lessonKey(next),next.name,next.branch],[key,name,b])
     assert(has(view(next),key+'Timing'))
     assert(targetPassage(next,'tf',key+'Timing'))
     assert.deepEqual(visit(next,key+'Timing'),s)
   }
   const essay=visit(s,'tfEssay')
   assert.deepEqual([essay.mode,essay.name,essay.branch,readEssay(essay).part,readEssay(essay).label],
     [2,name,b,name,['方类','复卦','寒温','时相','借时','秋令'][n]])
   if(other[n]!=='本课未列'){
     const trace=visit(s,'tfTrace')
     assert.deepEqual([trace.mode,trace.name,trace.branch],[1,name,b])
     assert(view(trace).includes('id="phOpposite">'+other[n]+'</span>'))
   }
   const [v,selection]=studyLink(s,'tfQuoteLink')
   assert.equal(v,59)
   const target=sixNames.render({...sixNames.initial,...selection},materialIndex)
   assert.equal(target.title,name+' · 转引与引申')
   assert.match(target.controls,/aria-pressed="true">引号内外<\/button>/)
   assert(target.controls.includes('data-six-timing="'+name+'"'))
 }
})

test('换例的每道题和 36 种首末答配对 · 先选后揭、不可重复计分、按题留证、回板复原',()=>{
 const correct=[2,0,1,5,4,3]
 const categories=['欲解所列','相对推演','借时说方','本篇后文','另篇引申','依据不足']
 const rows=[4,4,0,1,3,3],masks=[5,1,3,3,17,9]
 const board=press(open('厥阴','卯'),'tfSource1','tfAsk2','tfAnswer2')
 for(let first=0;first<6;first++)for(let last=0;last<6;last++){
   let s=press(board,'tfMode1'),a=0,z=0
   for(const [i,answer] of correct.entries()){
     const prior=view(s)
     assert.equal(field(prior,'Count'),(i+1)+' / 6')
     assert.deepEqual([...prior.matchAll(/id="tfGuess\d"[^>]*>([^<]*)<\/button>/g)].map(m=>m[1]),categories)
     assert.doesNotMatch(prior,/id="(?:tf(?:Name|Branch|Gua|Reveal|Result|Reason|Record|Score|Mark|Locate|Next|Again|Trace|QuoteLink|Outline|Essay|Blind)|olHour0|olTime|olYi|olGrid)"|<svg|<canvas|四逆辈|卯时|大壮/)
     assert.equal(press(s,'tfNext','tfAgain','tfReveal','tfName2','olHour0','tfAll','tfAnswer1'),s)
     assert.equal(linkFor(s,'tfLocate'),undefined)
     assert.equal(studyLink(s,'tfQuoteLink'),undefined)
     assert.equal(linkFor(s,'tfSpatial'),undefined)
     // Offset the pair by the answer so every question sees all pairs,
     // including a run of six correct first guesses and six wrong revisions.
     const f=(answer+first)%6,g=(answer+last)%6
     a+=Number(f===answer)
     z+=Number(g===answer)
     const pending=press(s,'tfGuess'+f,'tfGuess'+g)
     const hidden=view(pending)
     assert(has(hidden,'tfReveal'))
     assert.doesNotMatch(hidden,/id="tf(?:Result|Reason|Record|Score|Locate)"|末答正确|再辨一层/)
     const shown=press(pending,'tfReveal')
     assert.equal(press(shown,'tfGuess5','tfReveal','tfMode1'),shown)
     const html=view(shown)
     assert.doesNotMatch(html,/id="tf(?:Guess\d|Reveal)"/)
     assert.equal(field(html,'Record'),'首答'+categories[f]+' · 末答'+categories[g])
     assert.equal(field(html,'Result'),categories[answer])
     assert(field(html,'Reason'))
     assert.equal(field(html,'Score'),i===5?'首答 '+a+'/6 · 末答 '+z+'/6':undefined)
     assert.equal(shown.round.length,i+1)
     assert.deepEqual(press(shown,'tfMode0'),board)
     const target=visit(shown,'tfLocate')
     const n=rows[i]
     assert.equal(target.name,names[n])
     assert.equal(target.branch,slots[n].includes('卯')?'卯':slots[n][0])
     assert.equal(target.ask,[1,0,0,0,2,2][i])
     assert.deepEqual(target.visible,[1,2,4,8,16].map(bit=>!!(masks[i]&bit)))
     assert.equal(target.answer,null)
     assert.equal(target.mode,0)
     assert.deepEqual(target.round,[])
     assert.equal(view(shown),html)
     if(i===5){
       assert.equal(press(shown,'tfNext'),shown)
       assert.deepEqual(press(shown,'tfAgain'),press(board,'tfMode1'))
     }else s=press(shown,'tfNext')
   }
 }
})

test('按盲练实际列和揭晓题目进入，未揭晓、遮名、日图收起均无入口',()=>{
 const s=open('太阳','午')
 const blind=visit(s,'tfBlind')
 assert.equal(blind.mode,3)
 assert.equal(blind.column,'午')
 for(const [i,b] of [...branches].entries()){
   let round=press(blind,'cxCol'+i)
   for(const [index,q] of questionSet(b).entries()){
     assert.equal(round.at,index)
     const pending=press(round,'cxGuess0','cxHint')
     for(const state of [round,pending]){
       assert(!has(view(state),'cxTiming'))
       assert.equal(linkFor(state,'cxTiming'),undefined)
       assert.equal(enterLesson('tf',state,context,undefined,'cxTiming'),state)
     }
     const shown=press(pending,'cxShow')
     assert(has(view(shown),'cxTiming'))
     assert.deepEqual(visit(shown,'cxTiming'),open(q.name,b))
     round=press(shown,'cxNext')
   }
 }
 for(const masked of [press(visit(s,'tfGates'),'gtMask'),press(visit(s,'tfPhases'),'phMode2','phDay')]){
   const id=masked.kind+'Timing'
   assert(!has(view(masked),id))
   assert.equal(linkFor(masked,id),undefined)
   assert.equal(enterLesson('tf',masked,context,undefined,id),masked)
 }
})

test('过时动作与越界按钮不改变状态，也不跨课',()=>{
 const s=open()
 for(const id of [null,42,{},['tfName3'],'','tfName6','tfSource5','tfGuess0','tfMode2','tfAnswer3',
    'tfLocate','tfAsk3','tfNext','tfReveal','tfAgain','olHour3','spTrace','olTiming','cxTiming','__proto__','toString']){
   assert.equal(press(s,id),s)
   assert.equal(linkFor(s,id),undefined)
   assert.equal(studyLink(s,id),undefined)
 }
 assert.equal(enterLesson('tf',s,context,undefined,'tfLocate'),s)
 const from=s.name
 const back=visit(press(s,'tfName1'),'tfTrace')
 assert.equal(back.name,'少阴')
 assert.equal(s.name,from)
})

test('首屏不装入时相与方义课件，所有课程文件进入同一组增量联测',async()=>{
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert(!Object.keys(metafile.inputs).some(p=>p.includes('SixTiming')))
 for(const path of ['','View','Style'].map(s=>'src/timeAtlasSixTiming'+s+'.js').concat(
   'prompts/six-timing.prompt.md','prompts/views/six-timing__board.ui.svg','.pdd/cards/six-timing.prompt.svg',
   '.pdd/records/prompts/six-timing.json',...Object.keys(cases).flatMap(k=>['user_stories/six-timing-'+k+'.md','tests/six-timing-'+k+'.json']))){
   const result=plan('changed',[path])
   assert.deepEqual(result.unmapped,[],path)
   for(const key of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(result.keys.includes(key),path+' / '+key)
 }
})
