import test from 'node:test'
import assert from 'node:assert/strict'
import {turn} from '../src/timeAtlasStudyTurn.js'
import story from './paired-practice.json' with {type:'json'}
import {seminars} from '../src/timeAtlasSeminars.js'
import {materialIndex as c} from '../src/timeAtlasStudyContext.js'
import {bookSeminars,goDeeper,shelves} from '../src/timeAtlasLibrary.js'
import {studyTopic} from '../src/timeAtlasStudy.js'
import {resolveReading} from '../src/teacherBooks.js'

const course=v=>seminars.find(m=>m.version===v)
const open=(v,patch={})=>{
 const lesson=course(v),s={...lesson.initial,...patch}
 function read(){
   const view=lesson.render(Object.freeze({...s}),c)
   const [q,choices,a,why]=view.quiz
   assert(q&&why&&choices[a]&&new Set(choices).size===choices.length)
   assert(view.bids.length&&view.cards.length&&view.teachers.length)
   const taught=view.teachers.flatMap(r=>c.bookLessons.get(r.id).rows[r.index].bids)
   if(v<140)assert.deepEqual(view.basis,[])
   assert.deepEqual(view.bids,[...new Set([...view.basis,...taught])])
   for(const b of view.bids)assert.match(b,/^[AB]R[A-HJ-NP-Z2-9]{6}$/)
   assert.doesNotMatch(JSON.stringify(view),/\b(?:undefined|NaN)\b|<script|ISBN|[AB]\d{1,3}\.\d|\d+页|第[一二]册\d|\.pdf#page\b/i)
   if(view.waiting){
     assert(!view.scene?.mark)
     assert.doesNotMatch(view.plot,/data-verdict|选对了|待改/)
   }
   return view
 }
 function pick(key,n=0){
   const x=read()
   assert((x.plot+x.controls).includes('data-study="'+key+'" data-value="'+n+'"'),x.title+' '+key+' '+n)
   lesson.change(s,key,n,c)
   assert.deepEqual(Object.keys(s).sort(),Object.keys(lesson.initial).sort())
   return read()
 }
 return {s,read,pick}
}
const labels=(view,key)=>[...view.plot.matchAll(new RegExp('<button data-study="'+key+'"[^>]*>([^<]+)','g'))].map(m=>m[1])
function choose(trial,key,label){
 const options=labels(trial.read(),key)
 assert.equal(options.length,3)
 assert.equal(new Set(options).size,3)
 const index=options.indexOf(label)
 assert(index>=0,JSON.stringify({options,label}))
 return trial.pick(key,index)
}
const into=(from,state,v)=>goDeeper(from,state).find(o=>o.version===v&&o.practice)?.selection
const atRow=(id,k,v)=>bookSeminars(id,k).find(o=>o.version===v)?.selection

test('跟图练习的课堂约定逐步落在同一个作答函数',()=>{
 const results=new Map(),covered=new Set()
 for(const {id,op,input,checks} of story.steps){
   assert.equal(op,'turn')
   const event=Object.fromEntries(Object.entries(input).map(([k,v])=>{
     if(!v?.$step)return [k,v]
     const [ref,key]=v.$step.split('#/')
     return [k,results.get(ref)[key]]
   }))
   for(const [criterion,assertions] of Object.entries(checks)){
     covered.add(criterion)
     for(const [type,path,operator,expected] of assertions){
       assert.equal(operator,'=')
       if(type==='error'){
         assert.equal(path,'/code')
         assert.throws(()=>turn(event),{code:expected})
       }else{
         assert.deepEqual([type,path],['result',''])
         const result=turn(event)
         assert.deepEqual(result,expected,id)
         results.set(id,result)
       }
     }
   }
 }
 assert.deepEqual([...covered],['pick-either','check-both','revise-one','fresh-example','no-guess'])
})

test('两处任意选序、重选和换题都不提前标答案，所有有效组合都按本题分别核对',()=>{
 const options=[0,1,2],slots=[-1,...options]
 for(const a of options)for(const b of options)for(const first of slots)for(const second of slots){
   const input=Object.freeze({first,second,answers:Object.freeze([a,b])})
   const x=turn({...input,action:'check'})
   const ready=first!==-1&&second!==-1
   assert.deepEqual(x,{first,second,phase:ready?'review':'picking',marks:ready?[+(first===a),+(second===b)]:[-1,-1]})
   assert.deepEqual(turn({...input,action:'reset'}),{first:-1,second:-1,phase:'picking',marks:[-1,-1]})
   for(const action of ['first','second'])for(const value of options){
     const after=turn({...input,action,value})
     const other=action==='first'?'second':'first'
     assert.equal(after[other],input[other])
     assert.equal(after[action],value)
     assert.equal(after.phase,input[other]===-1?'picking':'ready')
     assert.deepEqual(after.marks,[-1,-1])
   }
 }
 for(const v of [true,false,NaN,Infinity,-2,3,'0','',1.2,null,undefined,{},[]]){
   const good={first:-1,second:1,answers:[1,2],action:'check'}
   for(const extra of [{value:v},{first:v},{second:v},{answers:[0,v]},{action:'first',value:v}]){
     assert.throws(()=>turn({...good,...extra}),{code:'invalid_turn'})
   }
 }
})

test('V5.133 十二经六十列按角色核题，侧别独立，点位来自图谱，教师表每列各归原题',()=>{
 let count=0
 for(const [channel,r] of c.shuRows.entries())for(const [shu,p] of r.points.entries()){
   const row=c.bookLessons.get(p.code).rows[shu],phase=(r.yin?'木火土金水':'金水木火土')[shu]
   assert.deepEqual([row.from,row.verb],['井荥输经合'[shu],phase])
   const patch={channel,shu,side:1}
   for(const [from,tab] of [[19,0],[19,1],[19,2],[25,0],[37,0],[37,1],[122,1]]){
     assert.deepEqual(into(from,{...patch,tab},133),patch)
   }
   const t=open(133,patch)
   assert(!t.read().scene.mark)
   choose(t,'second',phase)
   assert(t.pick('grade').waiting)
   choose(t,'first',p.alias?p.name+'（候选）':row.to)
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.deepEqual([x.scene.mark.id,x.scene.mark.side],[p.code,1])
   assert.deepEqual(x.links[0].selection,{tab:1,...patch})
   assert.deepEqual([x.teachers[0].id,x.teachers[0].index],[p.code,shu])
   assert.equal(x.quiz[1][x.quiz[2]],c.shuRows[channel^1].points[shu].phase)
   if(p.alias){
     assert.match(x.caption,/候选/)
     assert.equal(x.links.at(-1).selection.duet,p.code==='BL66'?0:1)
   }
   const alias=r.points.find(pt=>pt.alias)
   if(alias){
     assert(x.plot.includes(alias.name+'*'))
     assert(x.caption.includes(alias.name+'为简称候选'))
     assert.equal(x.links.at(-1).selection.duet,alias.code==='BL66'?0:1)
   }
   const left=t.pick('side',0)
   assert.equal(left.scene.mark.side,0)
   assert.equal(left.title,x.title)
   for(let j=0;j<5;j++)assert.deepEqual(atRow(p.code,j,133),{channel,shu:j})
   assert.equal(atRow(p.code,5,133),undefined)
   assert(t.pick('channel',channel^1).waiting)
   assert.deepEqual([t.s.first,t.s.second,t.s.shu],[-1,-1,shu])
   count++
 }
 assert.equal(count,60)
 for(const [from,tab] of [[19,3],[25,1],[37,3],[122,0]])assert.equal(into(from,{tab},133),undefined)
})

test('V5.133 原位改一处可保留另一项，换题遍历六十格并清除旧标记',()=>{
 const t=open(133),states=new Set(),positions=new Set()
 choose(t,'first','鱼际')
 choose(t,'second','金')
 const x=t.pick('grade')
 assert.match(x.contrast,/整条经/)
 assert.match(x.title,/一处选对/)
 assert(choose(t,'second','火').waiting)
 assert.match(t.pick('grade').title,/两处都对/)
 let prior
 for(let i=0;i<60;i++){
   states.add([t.s.channel,t.s.shu].join('/'))
   const x=t.read(),p=c.shuRows[t.s.channel].points[t.s.shu]
   const pair=labels(x,'first').findIndex(v=>v.startsWith(p.name))+'-'+labels(x,'second').indexOf(p.phase)
   assert.notEqual(pair,prior)
   positions.add(pair)
   prior=pair
   assert(t.pick('nextPair').waiting)
   assert.deepEqual([t.s.first,t.s.second],[-1,-1])
   t.pick('first',0);t.pick('second',0);t.pick('grade')
 }
 assert.equal(states.size,60)
 assert.equal(positions.size,9)
 assert.deepEqual(t.pick('restart'),open(133).read())
})

test('练习入口只匹配课堂名和约定短语，研读包开关不改变教学入口',()=>{
 const simulated={find:()=>[],pathFor:()=>undefined}
 for(const {version,name,words} of shelves.filter(o=>o.practice)){
   for(const q of [name,...Object.keys(words)]){
     assert.equal(studyTopic(q).version,version,q)
     for(const privateIndex of [null,simulated]){
       const hit=resolveReading('查书 '+q,{privateIndex})
       assert(hit?.targets?.some(t=>t.version===version),q)
     }
   }
   assert.equal(studyTopic(name+'给我选穴'),undefined)
 }
})

test('V5.134 本行五格、兼性二十格、受助二十向和五条合述各取自己的讲解',()=>{
 const organs='肝心脾肺肾',phases='木火土金水',sources=new Set(),pairs=new Set()
 for(let a=0;a<5;a++){
   const siblings=[0,1,2,3,4].filter(i=>i!==a),id='M'+(a+1)
   for(let clue=0;clue<10;clue++){
     const collective=clue===9,incoming=clue>=5&&!collective,home=clue===a
     const b=clue<5?clue:collective?siblings[0]:siblings[clue-5]
     const label=collective?'其余四脏':incoming?organs[b]:phases[b]
     const role=collective?'合说其余四脏':incoming?'受另一脏影响':home?'本行':'兼性'
     const s={organ:a,clue},t=open(134,s)
     const old={organ:a,inner:b,tab:clue<5?0:1,lens:collective?2:incoming?1:0}
     assert.deepEqual(into(33,old,134),s)
     if(clue<5){
       assert.deepEqual(into(20,old,134),s)
       assert.deepEqual(into(25,{...old,tab:1},134),s)
     }
     assert.equal(t.read().scene,undefined)
     choose(t,'second',role)
     choose(t,'first',label)
     const x=t.pick('grade')
     assert.match(x.title,/两处都对/)
     assert.equal(x.scene.lights.length,incoming?2:1)
     assert.deepEqual(x.links[0].selection,old)
     const row=home?a:collective?0:2*siblings.indexOf(b)+(incoming?2:1)
     const teacher=home?'mutual':collective||incoming?id:id+'x'+(row+1)
     const primary=x.teachers[0]
     sources.add(primary.id+'.'+primary.index)
     assert.deepEqual([primary.id,primary.index],[teacher,row])
     assert.deepEqual(atRow(teacher,row,134),s)
     const r=c.bookLessons.get(teacher).rows[row]
     if(incoming){
       assert.deepEqual([r.from,r.to],[organs[b],organs[a]])
       assert.equal(x.links[1].selection.organ,b)
       const back=open(134,x.links[1].selection).read()
       const y=back.teachers[0]
       assert.deepEqual([y.id,c.bookLessons.get(y.id).rows[y.index].from],['M'+(b+1),organs[a]])
     }else if(collective){
       assert.equal(r.to.split('、').length,4)
       assert.match(x.contrast,/逐对/)
       for(const i of siblings)assert.deepEqual(into(33,{...old,inner:i},134),s)
     }else{
       if(!home)assert.equal(r.to,phases[a]+'中之'+phases[b])
       assert(x.bodyText.includes(c.inside[a][b].split('|')[0]))
     }
     pairs.add(t.s.first+':'+t.s.second)
     assert(t.pick('nextPair').waiting)
   }
   for(const ext of ['', 'x2','x4','x6','x8'])for(let i=0;i<9;i++){
     const j=(i-1)>>1
     assert.deepEqual(atRow(id+ext,i,134),{organ:a,clue:i===0?9:i%2?siblings[j]:5+j})
   }
 }
 assert.equal(sources.size,50)
 assert.equal(pairs.size,9)
 for(const [from,tab] of [[20,1],[25,0],[33,2]])assert(!into(from,{tab},134))
})

test('V5.135 十六栏可两两对读，五列一千二百题与两端的教师行相符',()=>{
 const t=open(135),seen=new Set()
 for(let step=0;step<1200;step++){
   const {axis:a,target:b,organ:i}=t.s
   const [from,clues]=c.axes[a],[to,targets]=c.axes[b],phase='木火土金水'[i]
   assert.notEqual(a,b)
   seen.add(a+'/'+b+'/'+i)
   const start=t.read()
   assert(!start.scene)
   assert(start.title.includes(from+' · '+clues[i]+' / '+to))
   const alt=labels(start,'second').filter(x=>!targets.includes(x))
   assert(alt.length===1&&!clues.includes(alt[0]))
   choose(t,'first',phase);choose(t,'second',targets[i])
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.equal(x.quiz[1][x.quiz[2]],targets[(i+1)%5])
   for(const [j,k] of [a,b].entries()){
     const q=x.teachers[j],r=c.bookLessons.get(q.id).rows[q.index]
     assert.deepEqual([q.id,q.index,r.verb,r.to,r.from[0]],['D'+(1+k),i,c.axes[k][0],c.axes[k][1][i],phase])
     assert.deepEqual(x.links[j].selection,{tab:2,axis:k,organ:i})
     assert.deepEqual(atRow(q.id,i,135),{axis:k,target:k===14?1:14,organ:i})
     assert.equal(atRow('matrix',k,135).axis,k)
   }
   assert(t.pick('nextPair').waiting)
 }
 assert.equal(seen.size,1200)
 assert.deepEqual(t.s,course(135).initial)
})

test('V5.135 选到对面一栏会对调，只换编辑目标保留作答，读错栏与读错列各有反馈',()=>{
 const t=open(135)
 choose(t,'first','金')
 choose(t,'second','呻')
 assert.match(t.pick('grade').contrast,/栏找对了/)
 choose(t,'second','咳')
 assert.match(t.pick('grade').contrast,/列找对了/)
 choose(t,'second','哭')
 const before=t.pick('grade')
 assert.match(t.pick('edit',0).title,/两处都对/)
 assert.equal(t.pick('category',1).plot,before.plot)
 assert(t.pick('category',14).waiting)
 assert.deepEqual([t.s.axis,t.s.target,t.s.organ],[14,1,3])
 t.pick('swapAxes');t.pick('category',5)
 assert.deepEqual([t.s.axis,t.s.target,t.s.organ],[5,14,3])
 for(let organ=0;organ<5;organ++){
   for(let axis=0;axis<16;axis++){
     const s=into(20,{tab:2,organ,axis},135)
     assert.deepEqual(s,{axis,target:axis===14?1:14,organ})
   }
   for(let slot=0;slot<4;slot++)assert.deepEqual(into(114,{tab:0,slot,organ},135),{axis:[1,14,15,12][slot],target:[14,1,12,15][slot],organ})
   assert.deepEqual(into(73,{tab:0,organ},135),{axis:10,target:8,organ})
   assert.deepEqual(into(70,{tab:0,fluid:organ},135),{axis:13,target:11,organ})
 }
 for(const v of [20,70,73,114])assert(!into(v,{tab:1},135))
})

test('V5.136 十八个主职与三层教师行一一对应，形神只作文字对读',()=>{
 const t=open(136),roles=c.bookLessons.get('roles').rows,seen=new Set()
 for(let n=0;n<18;n++){
   const {organ,role}=t.s,s={organ,role}
   const z='Z'+(organ+1),source=c.bookLessons.get(z).rows[role]
   const i=roles.findIndex(r=>r.to===source.to),f='F'+String(i+1).padStart(2,'0')
   assert.equal(source.from,'肝心脾肺肾'[organ])
   const phrase=source.to.slice(1),options=labels(t.read(),'second')
   const word=options.find(a=>a===phrase||'主'+a===phrase)
   assert(word,phrase)
   seen.add(phrase)
   assert(!t.read().scene)
   choose(t,'second',word);choose(t,'first',source.from)
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.deepEqual(x.links[0].selection,{...s,part:0})
   assert.deepEqual(into(13,{...s,part:0},136),s)
   const proof=[['roles',i],[z,role],[f,0]]
   assert.deepEqual(x.teachers.map(r=>[r.id,r.index]),proof)
   for(const [id,j] of proof)assert.deepEqual(atRow(id,j,136),s)
   assert.equal(atRow(f,1,136),undefined)
   if(['藏魂','藏神','藏意','藏魄','藏志'].includes(word)){
     assert.equal(x.scene,undefined)
     assert.deepEqual(into(16,{tab:2,cell:organ},136),s)
     assert.equal(x.links.at(-1).version,16)
   }else assert(x.scene.lights.length===1)
   const next=open(136,x.links[1].selection)
   assert.notDeepEqual(next.s,t.s)
   const ask=x.quiz[1][x.quiz[2]]
   assert(labels(next.read(),'second').includes(ask))
   assert(t.pick('nextPair').waiting)
 }
 assert.equal(seen.size,18)
 assert.deepEqual(t.s,course(136).initial)
 for(const [job,r] of c.blood.entries()){
   const s={organ:r[4],role:r[5]}
   assert.deepEqual(into(14,{tab:2,job},136),s)
   assert.deepEqual(into(47,{tab:0,job},136),s)
   assert.equal(open(136,s).read().links.at(-1).selection.job,job)
 }
 assert.deepEqual(into(101,{tab:0,predicate:2},136),{organ:1,role:0})
 for(const [v,s] of [[13,{part:1}],[14,{tab:1}],[16,{tab:2,cell:5}],[47,{tab:1}],[101,{tab:0,predicate:1}]])assert(!into(v,s,136))
})

test('V5.137 十五条关系各问两端，汗和呼气可分读，图外补充不增加连线',()=>{
 const t=open(137),seen=new Set(),used=new Set()
 const expected=['接收传递','接收传递','清浊分路','排出体外','清浊分路','向上转输','排出体外','布散通行','布散通行','疏泄协助','向下传送','向上转输','向下传送','排出体外','温助运化']
 const named=[2,4,5,6,8,9,10,11,12]
 for(let n=0;n<33;n++){
   const {edge:e,missing:m,outlet:o}=t.s
   seen.add([e,m,o].join('.'))
   const heart=e===15
   const [a,b]=heart?[14,14]:c.waterEdges[e]
   const name=k=>k===7?o?'呼气':'汗':c.waterNodes[k][0]
   choose(t,'first',name(m?b:a))
   choose(t,'second',heart?'保留旁注':expected[e])
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   const k=x.teachers[0].index
   used.add(k)
   const source=c.bookLessons.get('water').rows[k]
   assert.deepEqual(atRow('water',k,137),{edge:e,missing:1,outlet:o})
   if(heart){
     assert.equal(k,21)
     const diagram=x.plot.match(/<svg[^>]*>.*?<\/svg>/s)[0]
     assert.doesNotMatch(diagram+x.caption,/→|<path\b|<line\b|<polyline\b/)
     assert.match(diagram,/保留旁注/)
     assert.equal(x.scene,undefined)
     assert.match(x.caption,/不增加通路/)
   }else{
     assert.match(x.plot,/<path\b/)
     assert.deepEqual([source.from,source.to],[name(a),name(b)])
     assert(x.caption.includes(name(a)+' → '+name(b)))
     assert.deepEqual(x.links[2].selection,{edge:e,missing:1-m,outlet:o})
     assert.equal(x.quiz[2],named.includes(e)?0:1)
     if(e===6)assert.equal(x.links[3].selection.outlet,1-o)
     if(e===14)assert.match(x.contrast,/不沿这条线/)
     if(e===9)assert.match(x.contrast,/不画液体/)
   }
   const [first,second]=x.links
   const {route,at}=first.selection
   assert.equal(c.waterPaths[route][1][at],b)
   if(!heart)assert.equal(c.waterPaths[route][1][at-1],a)
   assert.deepEqual(into(29,second.selection,137),{edge:e,missing:heart?1:0,outlet:o})
   assert(t.pick('nextPair').waiting)
 }
 assert.equal(used.size,17)
 assert.equal(seen.size,33)
 assert.deepEqual(t.s,course(137).initial)
})

test('V5.137 从旧图当前点和左右两条出口倒查，可逐段带入，不把回读次序当箭头',()=>{
 for(const [route,[,nodes]] of c.waterPaths.entries())for(const [at,here] of nodes.entries()){
   const {edge,missing}=into(15,{route,at},137)
   if(route===7){assert.equal(edge,15);continue}
   assert.equal(missing,at===0?1:0)
   assert.equal(c.waterEdges[edge][1-missing],here)
 }
 for(const [outlet,edges] of [[6,5,4,1,0],[6,5,4,1,0],[3,2,1,0],[13,12,10,5,4,1,0]].entries()){
   for(const [edge,i] of edges.entries())for(const column of [0,1]){
     const s=into(100,{tab:0,edge,column,left:column?3:outlet,right:column?outlet:0},137)
     assert.deepEqual(s,{edge:i,missing:0,outlet:Number(outlet===1&&i===6)})
   }
 }
 assert.deepEqual(into(67,{tab:0,route:1,at:3},137),{edge:2,missing:0,outlet:0})
 for(const v of [29,67,100])assert(!into(v,{tab:1},137))
})

test('V5.138 八条原课记录各有六份乙，分别核对四诊来路、重抄与时间关系',()=>{
 const seen=new Set(),t=open(138)
 for(let n=0;n<48;n++){
   const {clue:i,variant:v}=t.s
   seen.add([i,v].join('/'))
   const [record,method]=c.clues[i]
   const a='望闻问切'[method],direct='望望闻闻闻切望切'[i]
   const b=[direct,'问','抄',direct,'待核','空'][v]
   const result=['同次另察','转述或照录','转述或照录','另次亲察','关系待核','只有甲'][v]
   assert(t.read().plot.includes(record))
   assert(!t.read().scene)
   choose(t,'first','甲'+a+' · 乙'+b)
   choose(t,'second',result)
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.deepEqual(x.links[0].selection,{tab:0,method,clue:i})
   assert.equal(x.links[1].selection.clue,i)
   assert.equal(x.links[2].selection.clue,i)
   assert.notEqual(x.links[2].selection.variant,v)
   const expected=[method+1,'望闻问切'.indexOf(b)+1,5].filter(Boolean)
   assert.deepEqual(x.teachers.map(p=>[p.id,p.index]),[...new Set(expected)].map(k=>['Q11',k]))
   assert.equal(x.quiz[1][x.quiz[2]],v===0?'有明确记录':v>=4?'材料不足':'只记其他来路')
   if(v===1||v===2){
     assert.match(x.contrast,/来自甲/)
     assert.match(x.plot,/<path d="M105 29L215 29/)
   }
   if(v===3)assert.match(x.plot,/后一次/)
   if(v===4||v===5)assert.doesNotMatch(x.plot,/<path\b/)
   if(v===5)assert.match(x.contrast,/不能据此/)
   if(method===2)assert.match(x.caption,/甲本人通过询问/)
   assert(t.pick('nextPair').waiting)
 }
 assert.equal(seen.size,48)
 assert.deepEqual(t.s,course(138).initial)
 for(let clue=0;clue<8;clue++)for(const ver of [23,38])assert.deepEqual(into(ver,{tab:0,clue},138),{clue})
 for(let subjectMatter=0;subjectMatter<4;subjectMatter++)for(let sourceMode=0;sourceMode<3;sourceMode++)
   assert.deepEqual(into(38,{tab:1,subjectMatter,sourceMode},138),{clue:[2,6,4,5][subjectMatter],variant:[0,1,5][sourceMode]})
 for(const via of [0,1])assert.equal(into(89,{tab:1,via},138).variant,via)
 for(const moment of [0,1,2])for(const copy of [0,1]){
   assert.equal(into(118,{tab:0,moment,copy},138).variant,copy?2:[0,3,4][moment])
 }
 for(const keyNo of [0,1,2,3]){
   const clue=into(118,{tab:2,mask:15,keyNo},138).clue
   assert.equal(c.clues[clue][1],keyNo)
   assert.equal(into(118,{tab:2,mask:15^(1<<keyNo),keyNo},138),undefined)
 }
 for(const [v,tab] of [[23,1],[38,2],[89,0],[118,1]])assert(!into(v,{tab},138))
})

test('V5.139 四张诸气卡逐条件取交集，保留暂无符合、单选和多选三种结果',()=>{
 const t=open(139),seen=new Set(),hits=new Set(),answers=new Set()
 const names=['元','宗','营','卫']
 const label=x=>!x.length?'暂无符合':x.length===4?'四种都留':x.join('、')
 for(let i=0;i<50;i++){
   const {sourceNo:a,extra:b}=t.s
   const first=['元宗营卫','元','宗','营卫','元'][a].split('')
   const second=b===9?['元','卫']:b?[names[(b-1)%4]]:names
   const result=first.filter(n=>second.includes(n))
   seen.add([a,b].join('/'));answers.add(result.length)
   choose(t,'first',label(first));choose(t,'second',label(result))
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   if(!result.length)assert.match(x.contrast,/没有交集/)
   assert.equal(x.quiz[1][x.quiz[2]],label(second))
   assert.equal(x.links[2].selection.sourceNo,a)
   if(b)assert.equal(x.links[2].selection.extra,0)
   for(let j=0;j<4;j++){
     const teacher='qix'+(j+10)
     const proof=x.teachers.find(r=>r.id===teacher)
     assert.equal(!!proof,first.includes(names[j])||!!b&&second.includes(names[j]))
     if(!proof)continue
     hits.add(proof.id)
     assert.equal(proof.index,j+9)
     assert.equal(c.bookLessons.get(teacher).rows[proof.index].from,names[j]+'气')
     assert.deepEqual(atRow(teacher,proof.index,139),{sourceNo:[1,2,3,3][j],extra:j+1})
   }
   assert(t.pick('nextPair').waiting)
 }
 assert.deepEqual([...answers].sort(),[0,1,2,4])
 assert.equal(hits.size,4)
 assert.equal(seen.size,50)
 assert.deepEqual(t.s,course(139).initial)
 for(const [kind,sourceNo] of [1,2,3,3].entries()){
   assert.deepEqual(into(14,{tab:0,qi:10+kind},139),{sourceNo,extra:kind+1})
   assert.deepEqual(into(28,{tab:2,kind,ask:2},139),{sourceNo,extra:kind+5})
 }
 for(const [source,sourceNo] of [0,2,1].entries()){
   assert.deepEqual(into(102,{tab:1,source,mask:7},139),{sourceNo,extra:0})
   assert(!into(102,{tab:1,source,mask:7^(1<<source)},139))
 }
 assert(!into(14,{tab:0,qi:20},139))
 assert(!into(28,{tab:1},139))
})

test('V5.140 每一格只用仍在图上的那张卡，收起一边时不改变另一边选项和选择',()=>{
 const groups=[[0,1],[2,3],[0,2],[1,3],[1,2],[0,3]]
 const names=['体取阴','用取阳','刚柔兼看','宜条达']
 const cards=['PBRRA8NJN','PARHLPFYT','PBRBE6UCU','PBRE6PBP9']
 const basis=[['BRRA8NJN','BRCS6NJ3'],['ARHLPFYT','ARSZL654'],['BRW3ZGHA','BR4HTSUB'],['BRMGS6M6','BR32F2EH']]
 const seen=new Set(),t=open(140)
 for(let n=0;n<24;n++){
   const {pair,mask}=t.s,[a,b]=groups[pair],proof=[a,b].filter((_,i)=>mask&(1<<i))
   seen.add(pair+':'+mask)
   choose(t,'first',mask&1?names[a]:'暂留空')
   choose(t,'second',mask&2?names[b]:'暂留空')
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.deepEqual(x.basis,proof.flatMap(i=>basis[i]))
   assert.deepEqual(x.cards,mask?proof.map(i=>cards[i]):['PBRRRTWD3'])
   for(const [i,ids] of basis.entries())for(const bid of ids)assert.equal(x.refs.includes(bid),proof.includes(i))
   assert.equal(x.quiz[2],mask^1)
   const {first,second}=t.s
   const flip=t.pick('evidence',0)
   assert(flip.waiting)
   assert.deepEqual([t.s.first,t.s.second,t.s.mask],[-1,second,mask^1])
   assert.deepEqual(labels(flip,'second'),labels(x,'second'))
   t.pick('evidence',0);t.pick('first',first);t.pick('grade')
   const other=t.pick('evidence',1)
   assert(other.waiting)
   assert.deepEqual([t.s.first,t.s.second,t.s.mask],[first,-1,mask^2])
   assert.deepEqual(labels(other,'first'),labels(x,'first'))
   t.pick('evidence',1);t.pick('second',second)
   assert.deepEqual(t.pick('grade'),x)
   t.pick('nextPair')
 }
 assert.equal(seen.size,24)
 assert.deepEqual(t.s,course(140).initial)
 assert.deepEqual(into(75,{tab:0,organ:0,ask:2},140),{pair:1})
 assert(!into(75,{tab:0,organ:1,ask:2},140))
 assert(!into(26,{tab:2,trait:1},140))
 assert(!into(46,{tab:0,subject:0,swap:1},140))
 assert(!into(136,{organ:0,role:0,checked:0},140))
 assert.deepEqual(into(136,{organ:0,role:1,checked:1},140),{pair:0})
})

test('V5.141 四站、五种对照和四种时段可独立变化，高低和转折有各自的依据',()=>{
 const t=open(141),seen=new Set()
 const level=[1,2,1,0]
 for(let n=0;n<80;n++){
   const {season:i,reference:r,span:b}=t.s
   const hi=r===4?'无从比较':level[i]===level[r]?'同高':level[i]>level[r]?'较高':'较低'
   const result=[
     ['只见单点','阳渐长','阳渐长','阳渐长'],
     ['只见单点','阳渐长','趋势折返','可谈转化'],
     ['只见单点','阴渐长','阴渐长','阴渐长'],
     ['只见单点','阴渐长','趋势折返','可谈转化']
   ][i][b]
   seen.add(i+'/'+r+'/'+b)
   choose(t,'first',hi);choose(t,'second',result)
   const x=t.pick('grade'),{first,second}=t.s
   assert.match(x.title,/两处都对/)
   assert.equal(x.refs.includes('ARR92K3W'),b===3)
   assert.equal(x.refs.includes('ARXBBFR8'),b>0)
   assert.equal(x.links[0].selection.season,i)
   assert.equal(x.quiz[1][x.quiz[2]],({'较高':'较低','较低':'较高'})[hi]||hi)
   assert(!x.scene)
   assert(t.pick('reference',(r+1)%5).waiting)
   assert.deepEqual([t.s.first,t.s.second],[-1,second])
   t.pick('reference',r);t.pick('first',first)
   assert(t.pick('span',(b+1)%4).waiting)
   assert.deepEqual([t.s.first,t.s.second],[first,-1])
   t.pick('span',b);t.pick('second',second)
   assert.deepEqual(t.pick('grade'),x)
   t.pick('nextPair')
 }
 assert.equal(seen.size,80)
 assert.deepEqual(t.s,course(141).initial)
 for(let i=0;i<4;i++){
   assert.deepEqual(into(21,{tab:1,season:i,move:5},141),{season:i,span:3,reference:(i+3)%4})
   assert.equal(into(32,{tab:0,scale:3,spoke:3*i},141).season,(i+3)%4)
   assert.equal(into(55,{tab:0,season:i,lock:0},141).season,i)
 }
 assert(!into(55,{tab:0,lock:1},141))
 assert(!into(32,{tab:0,scale:3,spoke:10},141))
 assert(!into(21,{tab:1,move:2},141))
})

test('V5.142 八种术语只填明说的栏，四种记录位置分别处理，空项不推成总纲',()=>{
 const t=open(142),seen=new Set(),outputs=new Set()
 const terms=['表虚','里热','表寒','里实','虚寒','实热','阴','阳']
 const fields=[
   '阴阳', // 总纲
   '表里', // 病位
   '寒热', // 性质
   '虚实'  // 邪正
 ]
 for(let n=0;n<288;n++){
   const {term,axis,extra,scope}=t.s
   const old=[...terms[term]].find(k=>fields[axis].includes(k))
   const word=fields[axis][extra-1]
   const text=!extra?'只用甲':scope===0?'分项并列':scope===1?'分时保留':scope===3?'先问时点':!old?'补上空格':old===word?'同格同字':'标记冲突'
   seen.add([term,axis,extra,scope].join('/'));outputs.add(text)
   choose(t,'first',old||'未交代')
   choose(t,'second',text)
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.equal(x.quiz[2],4-terms[term].length)
   assert.equal(x.links[0].selection.pair,axis)
   assert.equal(x.scene,undefined)
   if(!extra)assert.equal(scope,0)
   if(!old)assert.match(x.bodyText,/没有给出/)
   if(scope===1)assert.match(x.contrast,/不能回填/)
   if(scope===3)assert.match(x.contrast,/不清楚/)
   if(text==='标记冲突')assert.match(x.contrast,/不能任选/)
   assert(t.pick('nextPair').waiting)
 }
 assert.equal(seen.size,288)
 assert.equal(outputs.size,7)
 assert.deepEqual(t.s,course(142).initial)
 choose(t,'first','未交代')
 const a=t.s.first
 t.pick('extra',1);t.pick('scope',2)
 assert.deepEqual([t.s.first,t.s.second],[a,-1])
 t.pick('axis',0)
 assert.deepEqual([t.s.first,t.s.second,t.s.extra,t.s.scope],[-1,-1,0,0])
 for(const pair of [0,1,2,3])assert.equal(into(23,{tab:1,pair},142).axis,pair)
 assert(!into(118,{tab:0,copy:1},142))
 assert(!into(119,{tab:0,ask:2},142))
 assert.equal(into(40,{tab:0,nature:1},142).extra,2)
})

test('V5.143 十二经逐层补格，核对后只显示允许的本经线或单个络穴',()=>{
 const t=open(143),net=c.network,seen=new Set()
 for(let n=0;n<264;n++){
   const {channel:i,section:k,layer:j,atlas}=t.s
   const {divergences,sinews,collaterals,surfacePair}=net,peer=i^1
   const mark=c.markedPoint(collaterals[i],0).mark
   seen.add([i,j,k,atlas].join('/'))
   const word=[c.short[peer].slice(0,-1),divergences[i][k],mark.name,sinews[i][k],c.short[surfacePair(i)]][j]
   const tag=atlas&&j===0?'本经表线':atlas&&j===2?'单个络穴':'只读文字'
   choose(t,'first',word);choose(t,'second',tag)
   const x=t.pick('grade'),{first,second}=t.s
   assert.match(x.title,/两处都对/)
   assert.equal(x.quiz[1][x.quiz[2]],c.short[j===4?peer:surfacePair(i)])
   if(tag==='只读文字')assert(!x.scene)
   else if(j===0)assert.deepEqual(x.scene.routes,[i])
   else{
     assert.equal(x.scene.excerpt,'point');assert.equal(x.scene.mark.id,collaterals[i])
     assert.deepEqual(x.scene.routes,[i])
     const pt=c.channels[c.shuRows[i].id].points[x.scene.mark.index]
     assert.deepEqual([pt.name,pt.id],[word,collaterals[i]])
     assert.equal(t.pick('side',1).scene.mark.side,1)
     assert.deepEqual(t.pick('side',0),x)
   }
   assert.deepEqual(into(18,x.links[0].selection,143),{channel:i,layer:j,side:0,section:k,atlas:1})
   assert.deepEqual(into(36,x.links[1].selection,143),{channel:i,layer:j,side:0,section:k,atlas:1})
   if(j)assert.deepEqual(into(121,x.links[2].selection,143),{channel:i,layer:j,side:0,section:0,atlas})
   if(j===1||j===3){
     t.pick('section',(k+1)%4)
     assert.deepEqual([t.s.first,t.s.second],[-1,second])
     t.pick('section',k);t.pick('first',first)
   }
   const pending=t.pick('atlas',1-atlas)
   assert(pending.waiting&&!pending.scene)
   assert.deepEqual([t.s.first,t.s.second],[first,-1])
   t.pick('atlas',atlas);t.pick('second',second)
   assert.deepEqual(t.pick('grade'),x)
   t.pick('nextPair')
 }
 assert.equal(seen.size,264)
 assert.deepEqual(t.s,course(143).initial)
 for(const s of [{tab:1},{tab:3,luo:13},{tab:3,luo:14},{tab:3,luo:3,fine:1}])assert(!into(18,s,143))
 for(const s of [{tab:1,listed:1,extra:1},{tab:1,listed:0}])assert(!into(121,s,143))
 assert(!into(36,{tab:2,layer:1},143))
 assert.equal(into(18,{tab:3,luo:3,channel:0,side:1},143).channel,3)
 assert.equal(atRow('pair',0,143).channel,11)
})

test('V5.144 七例五签与两张表分别作答，空表、缺行与行内缺项分开',()=>{
 const t=open(144),seen=new Set(),types=new Set()
 const tags=['心','肺','脾','胃','肾','肝','大肠']
 const slips=['传统归类','材料描述','材料描述','传统归类','取象推想']
 const labels=['有这一项','该行未列','无行可查']
 const rows=[[0,1,2,3],[2,1,4],[1,2,6],[4,1],[1,5,4],[5,4],[5,4,6]]
 const buttons=[...t.read().controls.matchAll(/data-study="material" data-value="(\d)"[^>]*>([^<]+)</g)]
 assert.deepEqual(buttons.map(m=>Number(m[1])),[0,1,5,6,2,4,3])
 for(const [,index,name]of buttons){
   const source=c.sweet[Number(index)]
   assert.equal(name,source[0])
   assert(t.read().controls.includes(name+'<small>'+source[2]+'</small>'))
 }
 for(let n=0;n<735;n++){
   const {material:i,slip:f,table:j,field:k}=t.s
   seen.add([i,f,j,k].join('/'))
   const found=j===0||j===1&&i===0
   const expected=found?Number(!rows[i].includes(k)):2
   choose(t,'first',slips[f]);choose(t,'second',labels[expected])
   const x=t.pick('grade'),{first,second}=t.s
   types.add(slips[f]+'/'+expected)
   assert.match(x.title,/两处都对/)
   assert(x.plot.includes('查「'+tags[k]+'」'))
   assert(!x.scene)
   assert(x.contrast.includes(j===2?'撤下':!found?'同名':expected?'没有列':'列了'))
   const third=f===3||!j?Number(!rows[i].includes((k+1)%7)):2
   assert.equal(x.quiz[1][x.quiz[2]],labels[third])
   assert.deepEqual(into(41,x.links[0].selection,144),{material:i,slip:f})
   assert.equal(into(24,x.links[1].selection,144).material,i)
   if(i===1)assert.equal(into(130,x.links[2].selection,144).table,Number(j===1))
   if(n%19===0){
     const a=t.pick('slip',(f+1)%5)
     assert(a.waiting)
     assert.deepEqual([t.s.first,t.s.second],[-1,second])
     t.pick('slip',f);t.pick('first',first)
     for(const [key,val,max]of [['table',j,3],['field',k,7]]){
       const b=t.pick(key,(val+1)%max)
       assert(b.waiting)
       assert.deepEqual([t.s.first,t.s.second],[first,-1])
       t.pick(key,val);t.pick('second',second)
       assert.deepEqual(t.pick('grade'),x)
     }
   }
   t.pick('nextPair')
 }
 assert.equal(seen.size,735)
 assert.equal(types.size,9)
 assert.deepEqual(t.s,course(144).initial)
 assert(!into(24,{tab:3},144));assert(!into(41,{tab:2},144))
 assert.equal(into(62,{tab:1,aspect:3},144).slip,2)
 assert.equal(into(93,{tab:0,other:1},144).material,1)
 assert(!into(93,{tab:0,other:0},144))
 assert(!into(127,{tab:2,mask:0},144))
 assert.equal(into(127,{tab:2,mask:2},144).slip,1)
 assert(!into(130,{tab:0,chartNo:1,organ:3},144))
 assert.equal(atRow('R33',2,144).slip,4)
})

test('V5.145 两列覆盖每个候选和两个计法，角色名不替换对象名，甲乙互换后仍对应本项',()=>{
 const t=open(145),seen=new Set()
 const names=[...'肝心脾肺肾']
 const fu=['胆','小肠','胃','大肠','膀胱','三焦']
 const extra=c.special.map(q=>q[0]),officials=c.officers.map(q=>q[0])
 const sets=[names,fu,extra,officials]
 const list=[...new Set(sets.flat()),'精室']
 assert.equal(list.length,18)
 const opts=['两边都无','只在甲','只在乙','甲乙都有']
 for(let n=0;n<432;n++){
   const {left:a,right:b,subjectNo:j,unique:u}=t.s
   seen.add([a,b,j,u].join('/'))
   assert.notEqual(a,b)
   const member=k=>Number(sets[k].includes(list[j]))
   const count=[...sets[a],...sets[b]]
   const num=u?new Set(count).size:count.length
   assert.equal((t.read().plot.match(/>？</g)||[]).length,2)
   choose(t,'first',opts[member(a)+member(b)*2])
   choose(t,'second',num+' 项')
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.equal(x.quiz[1][x.quiz[2]],opts[member(b)+member(a)*2])
   assert.equal((x.plot.match(/<circle /g)||[]).length,2*(count.length-new Set(count).size))
   assert(!x.scene)
   if(list[j]==='精室'){
     assert.equal(x.links[0].selection.addendum,1)
     assert.match(x.bodyText,/另说/)
   }
   if(n%23===0){
     const {first,second}=t.s
     t.pick('unique',1-u)
     assert.deepEqual([t.s.first,t.s.second],[first,-1])
     t.pick('unique',u);t.pick('second',second)
     t.pick('subjectNo',(j+1)%18)
     assert.deepEqual([t.s.first,t.s.second],[-1,second])
     t.pick('subjectNo',j);t.pick('first',first)
     assert.deepEqual(t.pick('grade'),x)
   }
   t.pick('nextPair')
 }
 assert.equal(seen.size,432);assert.deepEqual(t.s,course(145).initial)
 t.pick('right',1);assert.deepEqual([t.s.left,t.s.right],[2,1])
 t.pick('left',1);assert.deepEqual(t.s,course(145).initial)
 for(const [officer,name]of officials.entries())assert.equal(list[into(17,{tab:2,officer},145).subjectNo],name)
 for(const [item,name]of extra.entries())assert.equal(list[into(17,{tab:1,item},145).subjectNo],name)
 assert.equal(into(17,{tab:1,addendum:1},145).subjectNo,17)
 assert.equal(into(17,{tab:0,lens:1},145).subjectNo,10)
 assert(!into(17,{tab:0,lens:0},145))
 assert(!into(49,{tab:0,office:0},145))
 assert.equal(into(99,{tab:1},145).subjectNo,10)
 assert(!bookSeminars('R22').some(t=>t.version===145))
 assert.deepEqual(atRow('R22',0,145),{})
 assert.equal(into(13,{organ:4},145).subjectNo,4)
})

test('V5.146 六个符号换搭档，主气和五气只按字核对，短句保留来源边界',()=>{
 const t=open(146),seen=new Set()
 const icons=['拂动换向','两边收紧','热流散开','沉重黏连','少润开裂','向上腾动']
 const counts=['没出现','一处','两处']
 const membership=[[1,1,1,1,1,0],[1,1,0,1,1,2]]
 for(let n=0;n<72;n++){
   const {evil:i,frame:f,setNo:g}=t.s
   const expected=f<2?counts[membership[f][i]]:['现场记录','词条说明','待查设想','缺上下文'][f-2]
   seen.add([i,f,g].join('/'))
   choose(t,'first',icons[i]);choose(t,'second',expected)
   const x=t.pick('grade'),{first,second}=t.s
   assert.match(x.title,/两处都对/)
   assert(x.bodyText.includes(c.evils[i][1]))
   assert.equal(x.quiz[1][x.quiz[2]],counts[membership[f===1?0:1][i]])
   assert.equal(x.links[0].selection.evil,i)
   assert.equal(x.links[1].selection.element,i)
   assert.equal((x.plot.match(/<g transform=/g)||[]).length,3)
   if(f===1)assert(x.plot.indexOf('少阳相火')<x.plot.indexOf('太阴湿土'))
   if(i===5)assert(!x.links.some(l=>l.version===20))
   assert(!x.scene)
   assert(t.pick('setNo',1-g).waiting)
   assert.deepEqual([t.s.first,t.s.second],[-1,second])
   t.pick('setNo',g);t.pick('first',first)
   assert(t.pick('frame',(f+1)%6).waiting)
   assert.deepEqual([t.s.first,t.s.second],[first,-1])
   t.pick('frame',f);t.pick('second',second)
   assert.deepEqual(t.pick('grade'),x)
   t.pick('nextPair')
 }
 assert.equal(seen.size,72)
 assert.deepEqual(t.s,course(146).initial)
 for(const [j,i]of [0,2,3,4,1].entries()){
   assert.deepEqual(into(20,{tab:2,axis:5,organ:j},146),{evil:i,frame:0})
   assert.equal(atRow('D6',j,146).evil,i)
 }
 assert.equal(into(22,{tab:2,evil:5},146).evil,5)
 assert(!into(22,{tab:1},146));assert(!into(39,{tab:3,causeMode:1},146))
 assert(!into(115,{tab:0,limit:1},146))
 assert.equal(into(87,{tab:2,item:3,weather:1},146).frame,2)
})

test('V5.147 思维六步、五神与五志各自补字，类名和说明不计入项目',()=>{
 const t=open(147),seen=new Set()
 const values=[c.thinking.map(r=>r[0]),c.spirits,c.axes[12][1]]
 const places=[c.thinking.map(r=>r[1]),c.axes[8][1],c.axes[8][1]]
 for(let n=0;n<48;n++){
   const {card:i,target:j}=t.s
   const source=i<6?0:i<11?1:2
   const term=values.flat()[i]
   seen.add(i+'/'+j)
   const pos=values[j].indexOf(term)
   choose(t,'first',term)
   choose(t,'second',pos<0?'本栏未列':places[j][pos])
   const x=t.pick('grade'),{first}=t.s
   assert.match(x.title,/两处都对/)
   assert.equal(x.quiz[1][x.quiz[2]],'意志思'.includes(term)?'两栏':'一栏')
   const {id,index}=x.teachers[0]
   assert.equal(atRow(id,index,147).card,i)
   assert.equal(into(16,x.links[0].selection,147).card,i)
   assert(!x.scene)
   if(term==='志'&&j===2)assert.match(x.contrast,/表头/)
   const other=x.links.find(l=>l.version===147)
   assert.equal(!!other,pos>=0&&source!==j)
   if(other){
     const reverse=open(147,other.selection)
     assert.deepEqual(reverse.read().links.find(l=>l.version===147).selection,{card:i,target:j})
   }
   assert(t.pick('target',(j+1)%3).waiting)
   assert.deepEqual([t.s.first,t.s.second],[first,-1])
   t.pick('target',j)
   choose(t,'second',pos<0?'本栏未列':places[j][pos])
   assert.deepEqual(t.pick('grade'),x)
   t.pick('nextPair')
 }
 assert.equal(seen.size,48);assert.deepEqual(t.s,course(147).initial)
 t.pick('card',5);t.pick('lens',1);assert.equal(t.s.card,10)
 t.pick('lens',2);assert.equal(t.s.card,15)
 assert(!into(76,{tab:1,sense:2},147))
 assert.equal(into(76,{tab:1,sense:1},147).card,13)
 assert(!into(114,{tab:0,slot:2},147))
 assert.deepEqual(into(114,{tab:0,slot:3,organ:2},147),{card:13,target:0})
})

test('V5.148 任意两张词卡区分目录与登记。跨栏不换算，同一项也可以有不同登记时点',()=>{
 const t=open(148),seen=new Set()
 const group=n=>n<6?0:n<10?1:2
 const label=['六经病类','卫气营血','三焦分层']
 const time=['只有排版','甲先记','乙先记','同时记','时间不全']
 for(let n=0;n<845;n++){
   const {left:i,right:j,record:r}=t.s
   const order=group(i)!==group(j)?'跨栏不比':i===j?'同一项':i<j?'甲在前':'乙在前'
   seen.add([i,j,r].join('/'))
   choose(t,'first',label[group(i)]);choose(t,'second',time[r])
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.equal(x.quiz[1][x.quiz[2]],order)
   assert.equal(x.links[0].selection.frame,group(i))
   assert(!x.scene)
   const swapped=x.links.at(-1).selection
   assert.deepEqual([swapped.left,swapped.right,swapped.record],[j,i,r])
   if(group(i)===0)assert.equal(x.links.find(l=>l.version===59).selection.termNo,i)
   if(n%41===0){
     const {first,second}=t.s
     assert(!t.pick('pickCard',1).waiting)
     assert.equal(t.pick('term',(j+1)%13).waiting,true)
     assert.deepEqual([t.s.first,t.s.second],[first,-1])
     t.pick('term',j);t.pick('second',second)
     t.pick('editing',0);t.pick('term',(i+1)%13)
     assert.deepEqual([t.s.first,t.s.second],[-1,second])
     t.pick('term',i);t.pick('first',first)
     assert.deepEqual(t.pick('grade'),x)
   }
   t.pick('nextPair')
 }
 assert.equal(seen.size,845);assert.deepEqual(t.s,course(148).initial)
 for(let termNo=0;termNo<6;termNo++)assert.equal(into(59,{tab:1,termNo},148).left,termNo)
 assert(!into(59,{tab:0,use:0},148))
 assert(!into(17,{tab:0,lens:3},148))
 assert.equal(into(17,{tab:0,lens:4},148).left,12)
 assert.equal(into(40,{tab:1,frame:1},148).left,6)
})

test('V5.149 六年逐节查两行，推算与核对观察分开，小寒和大寒分属两个运气年',async()=>{
 const {read,start}=await import('../src/timeAtlasCycles.js')
 const t=open(149),seen=new Set()
 const cards=['缺记录','当次相符','当次不符','地点不同','时段不同','年份不同','只有设想']
 for(let n=0;n<2016;n++){
   const {year:y,solar:i,layer:l,sample:m}=t.s
   const a=read(start(2024+y,i)+60000)
   const k=Math.floor(((i+1)%24)/4)
   assert.deepEqual([a.y,a.i,a.k],[2024+y,i,k])
   seen.add([y,i,l,m].join('/'))
   choose(t,'first',c.climate[l?a.guestQi:a.mainQi])
   choose(t,'second',cards[m])
   const x=t.pick('grade')
   assert.match(x.title,/两处都对/)
   assert.equal(x.quiz[1][x.quiz[2]],k===2?'司天位':k===5?'在泉位':'其余四步')
   assert.equal(x.links[0].selection.solar,i)
   assert.equal(x.links[1].selection.season,a.season)
   assert.equal(x.links[2].selection.layer,1-l)
   assert.equal(x.teachers[0].index,l?3:2)
   assert(!x.scene)
   if(i===22&&m===4){
     assert(x.plot.includes((2025+y)+'年小寒'))
     assert(x.plot.includes((2025+y)+'年大寒'))
   }
   if(i===23&&m===5)assert(x.plot.includes((2023+y)+'年大寒'))
   t.pick('nextPair')
 }
 assert.equal(seen.size,2016)
 assert.deepEqual(t.s,course(149).initial)
 choose(t,'first','少阴君火');choose(t,'second','地点不同')
 const before=t.pick('grade'),{second}=t.s
 assert.deepEqual(t.pick('stepNo',2),before)
 assert(t.pick('layer',0).waiting)
 assert.deepEqual([t.s.first,t.s.second],[-1,second])
 choose(t,'first','少阳相火')
 const kept=t.s.first
 t.pick('solar',8)
 assert.deepEqual([t.s.first,t.s.second],[kept,-1])
 t.pick('sample',5);choose(t,'second','年份不同')
 assert.match(t.pick('grade').title,/两处都对/)
 t.pick('year',4)
 assert.deepEqual([t.s.first,t.s.second],[kept,-1])
 t.pick('stepNo',0)
 assert.deepEqual([t.s.solar,t.s.first,t.s.second],[23,-1,-1])
 assert.deepEqual(into(54,{tab:0,solar:7},149),{solar:7,layer:0})
 assert(!into(54,{tab:0,solar:24},149))
 assert.equal(into(124,{tab:0,dir:6,place:5},149).solar,2)
 assert.equal(into(124,{tab:0,dir:7,place:4},149).solar,0)
 assert.equal(atRow('Q14',2,149).layer,0)
 assert.equal(atRow('Q14',3,149).layer,1)
})

test('V5.150 八图换位，分辨方向、对象和材料范围，遮图或待选时不预设位置',()=>{
 const t=open(150),seen=new Set()
 const names=[
   ['向上读','向下读','合看两向'],['内侧起点','过渡处','外侧一层','贯穿协调'],['上端起读','中段承接','末端收束'],
   ['主线','缓的一支','和的一支'],['共同主位','土水互参','取散','取收'],
   ['轴位','左升','右降'],['轴位','上方一组','下降一支'],['中间一组','三焦升','胆降','胃降']
 ]
 const claims=[0,1,2].map(k=>names.map((_,i)=>(k-i+9)%3))
 const answer=(n,r)=>n===0?'图内可见':n===1&&r?'旁注明说':'目前不支持'
 assert.deepEqual(names.map(o=>o.length),c.layouts.map(v=>v[4].length))
 for(let n=0;n<162;n++){
   const {chart:i,spot:j,phrase:f,reveal:r}=t.s
   const k=claims.findIndex(t=>t[i]===f)
   seen.add([i,j,f,r].join('/'))
   choose(t,'first',names[i][j]);choose(t,'second',answer(k,r))
   const x=t.pick('grade'),{first,second}=t.s
   assert.match(x.title,/两处都对/)
   assert.equal(x.basis.length,r+1)
   assert.equal(x.plot.includes('旁注已收起'),!r)
   assert.equal(x.plot.includes('旁注 · '),!!r)
   const note=x.plot.match(/旁注。([^"]+)"/)?.[1]
   assert.equal(Boolean(note),!!r)
   if(r){
     const hidden=open(150,{chart:i,spot:j,phrase:f,reveal:0}).read()
     assert(!hidden.plot.includes(note))
     assert(!hidden.bids.includes(x.basis[1]))
   }
   assert.equal(x.quiz[1][x.quiz[2]],answer((k+1)%3,r))
   assert.equal(x.links[2].version,i<5?96:66)
   for(const {version:v,selection:p}of x.links){
     assert.equal(p.chart,i)
     assert.deepEqual(into(v,{...course(v)?.initial,...p},150),{chart:i,spot:j})
   }
   assert(!x.scene)
   assert(t.pick('reveal',1-r).waiting)
   assert.deepEqual([t.s.first,t.s.second],[first,-1])
   t.pick('reveal',r);t.pick('second',second)
   assert(t.pick('spot',(j+1)%names[i].length).waiting)
   assert.deepEqual([t.s.first,t.s.second],[-1,second])
   t.pick('spot',j);t.pick('first',first)
   assert.deepEqual(t.pick('grade'),x)
   t.pick('nextPair')
 }
 assert.equal(seen.size,162)
 assert.deepEqual(t.s,course(150).initial)
 assert(!into(66,{tab:0,chart:6,spot:2,pending:1,mask:7},150))
 assert(!into(66,{tab:0,chart:6,spot:2,pending:0,mask:5},150))
 assert(!into(96,{tab:0,chart:1,branchNo:2,named:0},150))
 assert.equal(into(42,{tab:0,pair:1,part:2},150).spot,2)
 const grouped=[[0,1,2],[0,0,1,2,2,3,3,3,3,3],[0,1,1,2],[0,0,1,2],[0,1,1,2,3]]
 for(const [chart,spots]of grouped.entries())for(const [branchNo,j]of spots.entries()){
   assert.equal(into(96,{tab:0,chart,branchNo,named:1},150).spot,j)
 }
})
