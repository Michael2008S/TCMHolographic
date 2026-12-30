import test from 'node:test'
import assert from 'node:assert/strict'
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
function solve(t,a,b){
 choose(t,'first',a)
 choose(t,'second',b)
 const out=t.pick('grade')
 assert.match(out.title,/两处都对/)
 return out
}
function retained(t,key){
 assert.equal(t.s.checked,0)
 assert.equal(t.s[key==='first'?'second':'first'],-1)
 assert(t.s[key]>=0)
}
test('辨据课只用公开别名，题前不标答案，换题和教师入口保持同一个课堂',()=>{
 for(const m of shelves.filter(l=>l.version>=151)){
   const v=m.version
   for(const q of [m.name,...Object.keys(m.words)]){
     const patch=studyTopic(q).selection
     for(const privateIndex of [null,{find:()=>[],pathFor:()=>undefined}]){
       const hit=resolveReading('查书 '+q,{privateIndex})
       assert.deepEqual(hit.targets.find(t=>t.version===v).selection,patch)
     }
     const t=open(v,patch),x=t.read()
     assert(x.waiting)
     assert.equal(x.basis.length,new Set(x.basis).size)
     for(const id of x.cards){
       if(v===228&&['X03','X04'].includes(id)){
         const row=c.bookLessons.get('blood').rows[id==='X03'?2:3]
         assert(row.bids.some(b=>x.basis.includes(b)))
         assert(x.teachers.some(t=>t.id==='blood'&&t.index===(id==='X03'?2:3)))
       }else if(id==='W12'){
         assert.equal(v,198)
         assert(c.bookLessons.get('Q08').rows[0].bids.some(b=>x.basis.includes(b)))
       }else assert.match(id,/^(P[AB]R[A-HJ-NP-Z2-9]{6}|[MC]\d\d)$/)
     }
     for(const r of x.teachers)assert(atRow(r.id,r.index,v))
     t.pick('second',1);t.pick('first',2)
     const checked=t.pick('grade')
     assert.equal(checked.waiting,false)
     assert.deepEqual(checked.cards,x.cards)
     assert(t.pick('nextPair').waiting)
     assert.deepEqual([t.s.first,t.s.second],[-1,-1])
     assert.deepEqual(t.pick('restart'),open(v).read())
   }
   for(const row of m.rows){
     const [id,k]=row.split('.'),s=atRow(id,+k,v)
     const result=open(v,s).read()
     assert(result.teachers.some(t=>t.id===id&&t.index===+k),v+' '+row)
   }
 }
})

test('V5.151 复述共源，撤去丙不抹去甲，点线只换焦点',()=>{
 for(const k of [0,1]){
   const t=open(151,{caseNo:k})
   const x=solve(t,'两条','另作比喻')
   assert.equal(x.scene.lights.length,1)
   assert.deepEqual(into(136,x.links[0].selection,151),{caseNo:k})
   assert.equal(t.pick('edge',2).waiting,false)
   t.pick('record',1);retained(t,'second')
   assert.match(t.read().plot,/甲乙共用/)
   choose(t,'first','一条');t.pick('grade')
   const empty=t.pick('image',0);retained(t,'first')
   assert.match(empty.plot,/丙未接入/)
   assert.equal(empty.cards.length,4)
   choose(t,'second','暂放图外')
   assert.match(t.pick('grade').title,/两处都对/)
   if(!k)for(const i of [2,3,4]){
     t.pick('image',i)
     assert.match(solve(t,'一条','另作比喻').plot,/风|雷|火/)
   }
 }
})

test('V5.152 在三种材料中分别撤下乙线、改正甲卡、换问题和切换读法',()=>{
 assert.deepEqual(into(44,{tab:0,material:1},152),{object:1})
 assert.equal(into(44,{tab:1,material:1},152),undefined)
 for(const row of shelves.find(m=>m.version===152).rows){
   const [id,k]=row.split('.'),{s}=open(152,atRow(id,+k,152))
   assert.notEqual(s.left,s.right)
 }
 for(const object of [0,1,2]){
   const t=open(152,{object})
   solve(t,'角度无关','保留连线')
   assert(!t.pick('words',1).waiting)
   t.pick('rightNote',2);retained(t,'first')
   choose(t,'second','补观察')
   assert.match(t.pick('grade').title,/两处都对/)
   t.pick('left',2);retained(t,'second')
   solve(t,'保留连线','补观察')
   t.pick('rightNote',0)
   assert.match(solve(t,'保留连线','保留连线').caption,/保留 2 条/)
   t.pick('words',0);t.pick('cycle',0);retained(t,'second')
   solve(t,'更正记录','保留连线')
   t.pick('left',1)
   assert.deepEqual([t.s.left,t.s.right,t.s.rightNote],[1,2,1])
   t.pick('aim',1);solve(t,'超出范围','更正记录')
   t.pick('aim',2);solve(t,'补问题','补问题')
 }
})

test('每课在核对后可查看说法、依据和缺项处理，未答时折起整块',()=>{
 for(const {version} of shelves.filter(l=>l.version>=151)){
   const t=open(version)
   const controls=[...(t.read().controls+t.read().plot).matchAll(/data-study="\w+" data-value="\d+"/g)].map(m=>m[0])
   assert.equal(controls.length,new Set(controls).size,'控件重名 '+version)
   assert(!t.read().related.includes('图中关系依据什么'))
   t.pick('first',0);t.pick('second',1)
   const x=t.pick('grade')
   assert.match(x.related,/<details[^>]*><summary>图中关系依据什么/)
   for(const label of ['说法归属','依据类型','成立条件','缺项处理'])assert(x.related.includes(label))
   assert(!t.pick('retryPair').related.includes('说法归属'))
 }
})

test('V5.153 只改前提时保留营卫分类，撤掉用字语境后不能凭字形作答',()=>{
 const t=open(153,{term:4})
 solve(t,'以气为本','依条件分类')
 assert.equal(t.pick('expanded',1).waiting,false)
 t.pick('lane',1);retained(t,'second')
 solve(t,'由无谈有','依条件分类')
 t.pick('origin',2);retained(t,'second')
 assert.doesNotMatch(t.read().plot,/分化|有的出现/)
 solve(t,'暂不确定','依条件分类')
 t.pick('term',3);retained(t,'first')
 solve(t,'暂不确定','本例约定')
 t.pick('toggleExample',0);retained(t,'first');assert.equal(t.s.given,0)
 assert.doesNotMatch(t.read().plot,/先天|后天/)
 solve(t,'暂不确定','暂不分')
 t.pick('given',1)
 for(const [i,label] of ['运动方向','状态变化','气化解释','本例约定','依条件分类','可辨轮廓','取象推演','概括规律'].entries()){
   t.pick('term',i)
   solve(t,'暂不确定',label)
 }
})

test('V5.154 五脏各有两个位置问题和三种局部问法，只有名词时独立留空',()=>{
 for(let organ=0;organ<5;organ++){
   const t=open(154,{organ})
   const out=solve(t,'取阴','取阴')
   assert.equal(out.scene.lights.length,1)
   assert.equal(out.links[0].selection.organ,organ)
   t.pick('place',1);retained(t,'second')
   const label=organ===1||organ===3?'取阳':'取阴'
   solve(t,label,'取阴')
   t.pick('axis',1);retained(t,'first')
   solve(t,label,'取阳')
   t.pick('one',0);retained(t,'second')
   solve(t,'暂不定','取阳')
   t.pick('two',0);retained(t,'first')
   solve(t,'暂不定','暂不定')
   t.pick('axis',2);t.pick('two',1)
   solve(t,'暂不定','取阴')
 }
})

test('V5.155 八格分别遮住对象、职分和两项，旁题不代填局部说明',()=>{
 for(const [tile,label]of ['宣达水液','受纳腐熟','脉中通行','局部血行','心神安定','肺的濡润','精与阴液','筋目涵养'].entries()){
   const t=open(155,{tile}),a=tile<4?'寒的影响':'阴分不足'
   const initial=solve(t,a,label)
   for(const missing of [1,2,3]){
     const x=t.pick('missing',missing)
     retained(t,'first')
     assert(!x.scene)
     assert.doesNotMatch(x.plot,/受纳腐熟|宣达水液|心神安定|筋目涵养/)
     if(missing&1)assert.match(x.plot,/对象空缺/)
     solve(t,a,['','问对象','问职分','两项都缺'][missing])
   }
   t.pick('extra',1);retained(t,'second')
   solve(t,'先问语境','两项都缺')
   t.pick('extra',2);solve(t,'多解待查','两项都缺')
   t.pick('missing',0);t.pick('extra',0)
   assert.deepEqual(solve(t,a,label),initial)
 }
 const t=open(155,{tile:1})
 solve(t,'寒的影响','受纳腐熟')
 t.pick('tile',2);retained(t,'first')
 assert.doesNotMatch(t.read().plot,/受纳腐熟/)
})

test('V5.156 排版不改时点，撤掉后记或只留程度不能认定转化，词签只辨类',()=>{
 const t=open(156)
 solve(t,'放在同次','内外对看')
 assert.equal(t.pick('flip',1).waiting,false)
 t.pick('time',1)
 solve(t,'放在后次','前后转变')
 t.pick('thin',1);retained(t,'first')
 solve(t,'放在后次','暂缓解释')
 t.pick('thin',0);t.pick('pattern',1)
 solve(t,'放在后次','后记受累')
 for(const i of [2,3]){
   t.pick('time',i)
   solve(t,'暂不放置','暂缓解释')
 }
 for(const [i,role]of ['状态词','解释关系','解释关系','状态词','状态词','治法名','治法名','状态词'].entries()){
   t.pick('term',i+1)
   const x=solve(t,'暂不放置',role)
   assert.doesNotMatch(x.controls,/(救阴|回阳)/)
   assert.doesNotMatch(x.plot,/<button[^>]*>(救阴|回阳)/)
   assert(!x.scene)
 }
 t.pick('time',1);retained(t,'second')
})

test('V5.157 三组分别核对方向、撤端、换起点、保留生理词签和四对反画',()=>{
 const tags=['水火相济','升与肃降','运与纳']
 for(const [pair,word]of tags.entries()){
   const t=open(157,{pair})
   assert.equal(solve(t,'相向',word).scene.lights.length,2)
   t.pick('motion',1);retained(t,'second');solve(t,'相背',word)
   t.pick('swap',1);retained(t,'second');solve(t,'相向',word)
   t.pick('motion',2);solve(t,'同向',word)
   for(const j of [1,2,0]){
     t.pick('mask',j)
     assert.equal(solve(t,'未明',word).scene?.lights.length||0,Number(!!j))
   }
   t.pick('lens',1);retained(t,'first')
   solve(t,'未明',['同气相引','舒展收敛','燥与润'][pair])
 }
 const cloud=solve(open(157,{pair:1,lens:3}),'相向','比较方向')
 assert(!cloud.scene)
 assert.equal(cloud.links[1].version,98)
 for(const e of [0,1,2,3]){
   const t=open(157,{lens:2,emblem:e})
   const out=solve(t,'相向','乾离艮震'[e]+'在下')
   assert.match(out.plot,/对应反画 3/)
   assert(!out.scene)
   t.pick('swap',1)
   const other=solve(t,'相背','坤坎兑巽'[e]+'在下')
   assert.notEqual(out.links[2].selection.pattern,other.links[2].selection.pattern)
   assert.equal((out.links[2].selection.pattern^other.links[2].selection.pattern),63)
 }
})

test('V5.158 面舌脉分开撤卡，脉的记录不依赖借喻，血的职分不能换成流量',()=>{
 const t=open(158,{spot:2})
 solve(t,'有此材料','两种')
 t.pick('beat',0);retained(t,'first')
 assert.match(solve(t,'有此材料','一种').plot,/有搏动/)
 t.pick('shape',0);solve(t,'有此材料','没有')
 assert(!t.pick('remove',0).waiting)
 t.pick('remove',2);retained(t,'second')
 solve(t,'本栏空缺','没有')
 t.pick('spot',1)
 assert.doesNotMatch(t.read().controls,/火势/)
 t.pick('mode',1);t.pick('shape',0)
 solve(t,'本栏空缺','有此材料')
 for(const [spot,job]of ['推动','储藏调节','约束','协助运行','化生来源'].entries()){
   const x=solve(open(158,{mode:2,spot}),job,'不能换算')
   assert.equal(x.links[0].selection.job,spot)
   assert.doesNotMatch(x.plot,/\d+\s*(毫升|mL)/i)
 }
 for(const [spot,head]of ['五液','五声','五变'].entries())for(let organ=0;organ<5;organ++){
   const x=solve(open(158,{mode:3,spot,organ}),head,'有此材料')
   assert.equal(x.teachers[0].index,13+spot)
   assert.deepEqual(x.links[0].selection,{tab:2,axis:13+spot,organ})
 }
 for(const [spot,label]of ['方位','时位','活动特征'].entries())solve(open(158,{mode:4,spot}),label,'有此材料')
})

test('V5.159 形态说独立于转输，辨明通行、轮转、上下与举例范围',()=>{
 const t=open(159)
 const first=solve(t,'通行条件','形态假说')
 t.pick('form',0);retained(t,'first')
 assert.deepEqual(solve(t,'通行条件','已撤下').scene,first.scene)
 t.pick('angle',1);solve(t,'周转之意','已撤下')
 t.pick('angle',2);solve(t,'升降之枢','已撤下')
 t.pick('job',1);solve(t,'本格缺据','已撤下')
 t.pick('angle',0);solve(t,'化生之意','已撤下')
 t.pick('form',1);t.pick('angle',3);solve(t,'另作比方','形态假说')
 t.pick('example',1);solve(t,'另作比方','限于个案')
 t.pick('form',0);retained(t,'second');solve(t,'本格缺据','限于个案')
 t.pick('example',2);solve(t,'本格缺据','须加限制')
})

test('V5.160 六段水液原路可逆问，方向与节点不随旁说改写',()=>{
 const sweat=open(160,{edge:6})
 const airway=solve(sweat,'肺','两项都有')
 for(const [flag,word] of [[0,'只留三焦'],[1,'都没保留'],[0,'只留腠理']]){
   sweat.pick('gate',flag);retained(sweat,'first')
   const y=solve(sweat,'肺',word)
   assert.deepEqual(y.scene,airway.scene)
   assert.deepEqual(y.links[0],airway.links[0])
 }
 const layers=['未加说明','换所问','区分去向','类比通闭','图外补述','变化与动作']
 for(const edge of [5,6,10,11,12,13]){
   const [a,b]=c.waterEdges[edge],name=n=>n===7?'汗':c.waterNodes[n][0]
   const t=open(160,{edge}),x=solve(t,name(a),edge===6?'两项都有':layers[0])
   assert.equal(x.links[1].selection.edge,edge)
   assert.deepEqual(into(15,x.links[0].selection,160).edge,edge)
   const direction=name(a)+'到'+name(b)
   assert(x.plot.includes(direction))
   t.pick('trace',0);retained(t,'second')
   for(const [i,label]of layers.entries()){
     t.pick('layer',i)
     const out=solve(t,name(b),edge===6&&i===0?'两项都有':label)
     assert(out.caption.includes(direction))
     assert.deepEqual(out.scene,x.scene)
     assert.equal(out.teachers[0].index,x.teachers[0].index)
   }
 }
})

test('V5.161 形性环境各有边界，四名原位接续，区域与单词不补点位或时段',()=>{
 for(const job of [0,1])for(let angle=0;angle<3;angle++){
   const t=open(161,{job,angle})
   const label=(job?angle===2:angle!==2)?'可作比拟':'条件尚缺'
   assert.equal(solve(t,label,'还要补时段').scene.lights.length,1)
   t.pick('caseNo',1);retained(t,'first')
   solve(t,label,'可比两次')
   t.pick('caseNo',2);solve(t,label,'还要补时段')
   t.pick('job',2);retained(t,'second')
   assert(!solve(t,'穴名','还要补时段').scene)
 }
 for(const job of [0,1])solve(open(161,{job,angle:3}),'保留职分','还要补时段')
 for(let card=0;card<6;card++){
   const x=solve(open(161,{job:2,card}),card<4?'穴名':card===4?'别名称呼':'宽泛区域','还要补时段')
   assert(!x.scene)
   if(card<4)assert.deepEqual(into(48,x.links[0].selection,161),{job:2,card})
 }
})

test('V5.162 同数未必同名，换计数规则不动成员，三项职分各回到精确教师行',()=>{
 const t=open(162,{set:1})
 solve(t,'11 项','解释设想')
 t.pick('idea',0);retained(t,'first')
 solve(t,'11 项','已经撤下')
 t.pick('query',1);solve(t,'11 项','胆')
 t.pick('unique',0);retained(t,'second')
 solve(t,'12 项','胆')
 t.pick('set',2);solve(t,'18 项','两张都有')
 t.pick('unique',1);solve(t,'12 项','两张都有')
 t.pick('query',2)
 for(const [job,word]of ['诸气','水液','精微'].entries()){
   t.pick('job',job)
   const x=solve(t,'12 项',word)
   assert.equal(x.links[1].selection.job,job)
   assert(x.teachers.some(q=>q.id==='Q26'&&q.index===job+1))
 }
})

import {reading as teacherReply,prepareLesson,accepted} from '../src/teacher.js'
import {bookRequest,bookPlan} from '../src/teacherBooks.js'
import {splitSpeech} from '../src/voice.js'
import {studyWording} from '../src/teacherWording.js'

test('V5.162 三焦和血行共用独立表述，教师回查、字幕和研读关联保持一致',()=>{
 for(const id of ['jiao','Q26','blood']){
   const row=c.bookLessons.get(id).rows[id==='blood'?3:1]
   if(id==='blood')assert.equal(row.to,'与心协作推动血行')
   else assert.deepEqual([row.verb,row.to],['使元气通达','参与调节诸气'])
   assert(row.bids.length>0)
 }
 const teachers=new Set(shelves.filter(m=>m.version>=151).flatMap(m=>m.rows.map(k=>k.split('.')[0])).concat('blood'))
 const plain=s=>s.replace(/[^\p{L}\p{N}]/gu,'')
 for(const id of teachers){
   const plan=bookPlan(id),reply=teacherReply(plan)
   assert.deepEqual(prepareLesson(bookRequest(id),[]),plan,id)
   assert(accepted(plan,reply.text),id)
   assert.deepEqual(reply.bids,c.bookLessons.get(id).bids,id)
   const visible=studyWording(reply.text)
   assert.equal(plain(splitSpeech(visible).join('')),plain(visible),id)
 }
})


test('V5.162 网页联读按需加载，旧课从共用上下文取得八纲和时序，不夹带模型和课程数据',async()=>{
 const {build}=await import('esbuild')
 const {fileURLToPath}=await import('node:url')
 const root=fileURLToPath(new URL('..',import.meta.url))
 const {metafile,outputFiles}=await build({absWorkingDir:root,entryPoints:['src/timeAtlasSeminars.js'],format:'esm',
   bundle:true,metafile:true,write:false,target:'es2021',charset:'utf8',minify:true,legalComments:'none'})
 assert.equal(outputFiles.length,1)
 for(const part of Object.values(metafile.outputs))assert.deepEqual(part.imports,[])
 for(const file of Object.keys(metafile.inputs))assert.match(file,/^src\/(?:timeAtlas\w+|relations)\.js$/)
 for(const v of [136,142,145,146,149,151,154,157,162])assert(course(v).render(course(v).initial,c).plot)
})

test('V5.163 改问方法只收起右边的分类。移除联想不能改写十一条原问',()=>{
 const labels=['学术方法','自发活动','辨识思量','整体统摄','五神归类','形成印象','保有材料','志向','情志归类','彼此约束','职分比照']
 for(const [entry,label] of labels.entries()){
   const t=open(163,{entry})
   const b=entry===4?'魂归肝':entry===8?'怒应肝':'收起配属线'
   const view=solve(t,label,b)
   if(entry===4||entry===8)assert.match(view.plot,/与肝相配/)
   t.pick('image',0);assert(t.s.checked)
   t.pick('angle',1);retained(t,'first')
   const alt=solve(t,label,'标方法借喻')
   assert(!alt.scene);assert.doesNotMatch(alt.plot,/与肝相配/)
   t.pick('missing',1);retained(t,'second')
   solve(t,'先补前后文','标方法借喻')
   t.pick('angle',0);solve(t,'先补前后文','收起配属线')
   t.pick('image',1);t.pick('missing',0)
   assert.deepEqual(solve(t,label,b),view)
 }
})

test('V5.164 换人不增来路。两次读数独立撤回，转述与散页都不作新观察',()=>{
 const t=open(164)
 const a=['本人记录','问得转述','转抄问答','现场读表','来路不明','概念比方']
 for(const [i,word]of a.entries()){
   t.pick('slip',i)
   solve(t,word,'两路')
   for(const v of [1,2,0])assert.equal(t.pick('viewer',v).waiting,false)
   t.pick('sampled',0)
   if(i!==3)retained(t,'first')
   solve(t,i===3?'没有读数':word,'一路')
   t.pick('time',1);solve(t,word,'两路')
   t.pick('late',0)
   const x=solve(t,i===3?'没有读数':word,'一路')
   assert.doesNotMatch(x.plot,/21 ℃/)
   t.pick('late',1);t.pick('time',0)
   solve(t,i===3?'没有读数':word,'一路')
   t.pick('sampled',1);solve(t,word,'两路')
 }
})

test('V5.165 共有项不消去冲突，未记录与明确相反在九种组合中逐栏区分',()=>{
 const type=['合','缺','抵']
 const layers=['单项症状','阶段概括','病的范围','反问原因','问证机','题中假设','借势作比']
 for(let left=0;left<3;left++)for(let right=0;right<3;right++){
   const t=open(165,{left,right})
   for(const [j,answer]of layers.entries()){
     if(j){t.pick('level',j);retained(t,'first')}
     const v=solve(t,'甲'+type[left]+'乙'+type[right],answer)
     if(left===1||right===1)assert.match(v.plot,/断|待补|补问/)
     if(left===2||right===2)assert.match(v.plot,/抵 · 撤回/)
     if(!left&&!right)assert.match(v.caption,/都保留/)
     assert.equal(v.links[0].selection.layer,Math.min(3,j))
   }
   t.pick('right',(right+1)%3);retained(t,'second')
 }
})

test('V5.166 三组目录独立于五种时序，六处爻位均不自动成为阶段或史证',()=>{
 const order=['甲乙丙顺次','仅甲先于丙','乙丙同记','丙乙甲倒序','只有乙']
 const phase=['暂合先后','中段未明','有同记项','与假设反向','无法排段']
 for(let frame=0;frame<3;frame++){
   const t=open(166,{frame})
   for(const [i,answer]of order.entries()){
     t.pick('event',i)
     const x=solve(t,answer,phase[i])
     if(i===1)assert.match(x.plot,/甲、空、丙/)
     t.pick('lens',2);retained(t,'first')
     t.pick('reason',0);solve(t,answer,'先保留问题')
     t.pick('reason',1);solve(t,answer,i===0||i===3?'可讨论理由':'先保留问题')
     t.pick('lens',3)
     for(let j=0;j<6;j++){
       t.pick('point',j)
       assert.equal(solve(t,answer,'局部位置').links[1].selection.at,j)
     }
     t.pick('lens',0);solve(t,answer,'属于哪一栏')
     t.pick('lens',1)
   }
 }
})

test('V5.166 换目录只改栏号与词目，登记先后和另记理由各自保留',()=>{
 const t=open(166,{event:2})
 for(const lens of [1,2]){
   t.pick('lens',lens)
   const y=solve(t,'乙丙同记',lens===1?'有同记项':'先保留问题')
   for(const frame of [1,2,0]){
     const z=t.pick('frame',frame)
     assert(!z.waiting)
     assert.equal((z.plot.match(/[一二三四五六]栏 · /g)||[]).length,[6,4,3][frame])
     assert.equal(z.bodyText,y.bodyText)
     assert.equal(z.contrast,y.contrast)
   }
 }
})


test('V5.166 旧课与练习共用带序号的词签和分类栏，切换后名称仍可单独查读',()=>{
 const words=(v,s,k)=>{
   const m=course(v),x=m.render({...m.initial,...s},c)
   return labels({plot:x.controls+x.plot},k)
 }
 const names=words(48,{tab:3},'source')
 assert.equal(names.length,4)
 const all=words(161,{job:2},'card')
 assert.equal(all.length,6)
 assert.deepEqual(names,all.slice(0,4))
 all.forEach((t,i)=>assert(t.startsWith('甲乙丙丁戊己'[i]+'签 · ')))
 const cols=words(40,{tab:1},'frame')
 assert.deepEqual(cols,['六经病类','卫气营血','三焦分区'])
 assert.deepEqual(cols,words(166,{},'frame'))
 for(const i of [0,1,2]){
   const m=course(40)
   const x=m.render({...m.initial,tab:1,frame:i},c)
   assert.equal((x.plot.match(/[一二三四五六]栏</g)||[]).length,13)
 }
})

test('V5.167 切换窗口只重判个人，群组标准和分母独立；稀疏时不连空格',()=>{
 const a=['单次描述','仍一人一次','一人两次','中间有变','中途未明','两层相合','相反可并存','不同面并看']
 const b=['限表内比较','补定义','问样本来路','补总人数','分栏保留','限表内比较']
 const t=open(167)
 for(const [i,one]of a.entries()){
   t.pick('window',i)
   for(const [j,two]of b.entries()){
     t.pick('study',j)
     const v=solve(t,one,two)
     if(i===4)assert.equal((v.plot.match(/<circle/g)||[]).length,2)
     if(i===1)assert.match(v.plot,/一人 · 1 次/)
     if(j===3)assert.match(v.plot,/5 \/ \?/)
     if(j===5)assert.match(v.plot,/8 \/ 20/)
     assert(!t.pick('display',1-t.s.display).waiting)
     assert(!t.pick('when',1-t.s.when).waiting)
     assert(!t.pick('topic',(t.s.topic+1)%3).waiting)
   }
 }
 t.pick('window',0);retained(t,'second')
 solve(t,'单次描述','限表内比较');t.pick('study',2);retained(t,'first')
})

test('V5.168 四种标签的缺项与恢复，八格镜看只改朝向，三项穴名始终为单点',()=>{
 const t=open(168)
 const terms=['方向词','图格','取义推想','穴名']
 for(const [i,label]of terms.entries()){
   t.pick('kind',i)
   const second=['只留文字','抽象方格','只留文字','一个参照'][i]
   const x=solve(t,label,second)
   if(i!==3)assert(!x.scene)
   t.pick('shown',0)
   const y=solve(t,'暂不能分','只留文字')
   assert(!y.scene);assert.doesNotMatch(y.plot,/data-study="cell"/)
   t.pick('shown',1)
   assert.deepEqual(solve(t,label,second),x)
   if(i===1)for(let cell=0;cell<8;cell++){
     t.pick('cell',cell)
     const a=t.read(),b=t.pick('face',1)
     assert.equal(b.links[0].selection.palmCell,cell)
     assert(!b.waiting&&!b.scene)
     assert.deepEqual(t.pick('face',0),a)
   }
 }
 for(const [entry,id]of ['GB21','KI1','LU10'].entries()){
   t.pick('entry',entry)
   const {scene}=t.read()
   assert.equal(scene.excerpt,'point')
   assert.equal(scene.mark.id,id);assert(!scene.mark.peer)
   t.pick('atlas',0);retained(t,'first')
   assert(!solve(t,'穴名','只留文字').scene)
   t.pick('atlas',1);solve(t,'穴名','一个参照')
 }
})

test('V5.169 逐签收起，另三签答题不变；断开同字等同线仍保留材料',()=>{
 const labels=['质地记录','气味记录','名称联想','行动描述']
 const t=open(169)
 for(const [i,label]of labels.entries()){
   t.pick('focus',i)
   const x=solve(t,label,'同指可连')
   t.pick('slip',i);retained(t,'second')
   const y=solve(t,'本签无据','同指可连')
   assert(y.basis.length<x.basis.length)
   const j=(i+1)%4
   assert(!t.pick('slip',j).waiting)
   t.pick('slip',j);t.pick('slip',i)
   assert.deepEqual(solve(t,label,'同指可连'),x)
 }
 t.pick('side',1);retained(t,'first')
 assert.match(solve(t,'行动描述','断开同指').plot,/断开<\/text>/)
 t.pick('side',2);solve(t,'行动描述','只比外形')
 for(const i of [0,1,3])t.pick('slip',i)
 solve(t,'本签无据','只比外形')
 t.pick('focus',2);solve(t,'名称联想','只比外形')
})

test('V5.170 甘平七例分别撤去描述、归类，重复只算一组；传说不补胶质',()=>{
 const status=['两栏都缺','只见材料','只见归类','两项都在']
 for(let i=0;i<7;i++){
   const t=open(170,{left:i,right:i})
   assert.match(solve(t,status[3],status[3]).plot,/去重 · 1 组/)
   for(const k of [0,1,2,3]){
     t.pick('a',k);retained(t,'second')
     solve(t,status[k],status[3])
   }
   t.pick('right',(i+1)%7);retained(t,'first')
   assert.match(solve(t,status[3],status[3]).plot,/去重 · 2 组/)
 }
 const t=open(170,{mode:2})
 solve(t,'观察描述','本签还在')
 assert.equal(t.pick('slip',2).waiting,false)
 t.pick('slip',0);retained(t,'second')
 solve(t,'本签未列','本签还在')
 t.pick('slip',1);solve(t,'本签未列','这里缺项')
 t.pick('mode',1);solve(t,'转述说法','本签还在')
 t.pick('slip',0);solve(t,'本签未列','本签还在')
 t.pick('mode',3);t.pick('tagNo',2)
 assert.match(solve(t,'取象解释','本签还在').plot,/离卦中画/)
 t.pick('slip',2);assert.doesNotMatch(solve(t,'本签未列','本签还在').plot,/离卦中画/)
})

test('V5.170 三处甘平目录共用语音可辨的七个编号，原料本名不带序号',async()=>{
 const {materiaMedica}=await import('../src/timeAtlasStudyMateriaMedica.js')
 const choices=(m,key)=>{
   const v=m.render({...m.initial,tab:1},c)
   return labels({plot:v.controls+v.plot},key)
 }
 const expected=c.sweet.map(([name],i)=>'一二三四五六七'[i]+'号 · '+name)
 for(const k of ['left','right']){
   assert.deepEqual(choices(materiaMedica,k),expected)
   const v=open(170).read()
   assert.deepEqual(labels({plot:v.controls},k),expected)
 }
 assert.deepEqual(choices(course(41),'material'),expected)
})

test('V5.171 花和子分别改写四种结论。时令与厚薄不重设另一边',()=>{
 const actions=['缩小范围','列明例外','只写这一例','撤回概括']
 for(const kind of [0,1]){
   const t=open(171,{kind})
   for(const [packet,word]of actions.entries()){
     t.pick('packet',packet)
     const view=solve(t,word,'另看轻重')
     if(packet===1||packet===2)assert.match(view.plot,/相反的材料/)
     assert.equal(view.links[0].selection.detail,Number(packet===1||packet===2))
     t.pick('visible',0);retained(t,'first')
     solve(t,word,'该项未列');t.pick('visible',1);solve(t,word,'另看轻重')
   }
   t.pick('aspect',1);solve(t,'撤回概括','分记两向')
   t.pick('aspect',2);solve(t,'撤回概括','只记时令')
   assert(!t.pick('season',1).waiting)
   t.pick('aspect',4);retained(t,'first')
   solve(t,'撤回概括','查厚薄说')
 }
})

test('V5.172 三签各归其栏，原方和加味分别保存，撤名不补早晚',()=>{
 for(const caseNo of [0,1]){
   const t=open(172,{caseNo})
   const known=caseNo?'保留为设问':'对读名和说'
   const missing=caseNo?'保留为设问':'后说不补名'
   solve(t,'方的记载',known)
   t.pick('take',1);retained(t,'first')
   solve(t,'方的记载',missing)
   t.pick('slip',1);retained(t,'second')
   const x=solve(t,'留空',missing)
   assert.doesNotMatch(x.plot,/条目用名|课堂代号/)
   t.pick('variant',1);solve(t,'用名一栏',known)
   t.pick('take',2);solve(t,'用名一栏','用名可查')
   t.pick('variant',0);solve(t,'留空',missing)
   t.pick('take',0);t.pick('slip',2)
   solve(t,'后来的解释',missing)
   t.pick('take',2);solve(t,'留空','暂留三空')
   t.pick('variant',1);solve(t,'留空','用名可查')
 }
})

test('V5.173 交换左右保留原题，逐幅去说明。上下和表里不互补，设问留作设问',()=>{
 for(const [pair,words]of [['上下相向','上下相向'],['表里轴','上下轴'],['未定方向','向下'],
   ['反向','上下相应'],['向下','向内'],['内外两向','未定上下'],['上下相向','暂借上下']].entries()){
   const t=open(173,{pair,task:1})
   const x=solve(t,...words)
   assert(!t.pick('swap',1).waiting)
   assert.notEqual(t.read().plot,x.plot)
   assert.deepEqual(t.pick('swap',0),x)
   t.pick('changeNote',0);retained(t,'second')
   solve(t,'本段缺据',words[1])
   t.pick('changeNote',1);retained(t,'first')
   assert.doesNotMatch(solve(t,'本段缺据','本段缺据').plot,/stroke-width="2"/)
   t.pick('changeNote',0);solve(t,words[0],'本段缺据')
 }
 solve(open(173,{pair:6,task:2}),'同一比方','另提设想')
})

test('V5.174 八图原位往返，掩去旁注不移箭头。六个缺项不编造归纳',()=>{
 let count=0
 for(const [chart,row]of c.layouts.entries()){
   for(const [spot]of row[4].entries()){
     const t=open(174,{chart,spot,layer:2})
     const v=t.read()
     assert.deepEqual(v.links[0].selection,{chart,spot,phrase:2,reveal:1})
     assert.deepEqual(into(150,{...v.links[0].selection,first:0,second:0,checked:1},174),{chart,spot,layer:2,notes:1})
     if(![2,7].includes(chart))assert.match(v.plot,/本格无内容/)
     count++
   }
 }
 assert.equal(count,27)
 const t=open(174,{layer:1})
 solve(t,'旁注说法','1 条')
 t.pick('notes',0);retained(t,'second');solve(t,'这一层空缺','1 条')
 t.pick('spot',1);retained(t,'first');solve(t,'这一层空缺','2 条')
 t.pick('chart',8);solve(t,'历史称谓','对象不齐')
 assert.equal(t.pick('notes',0).waiting,false)
 t.pick('study',0);retained(t,'first')
 solve(t,'历史称谓','问题已收')
})

test('V5.175 三十个旧格逐一核对，再撤条件。金箔不能沿用剑锋的理由',()=>{
 const labels=['可举本例','另有变化','资料待核','只列名称']
 const data=['023201','200122','212202','202123','130212']
 for(const [col,line]of data.entries())for(let main=0;main<6;main++){
   const peer=(main+1)%6,t=open(175,{col,main,peer})
   const x=solve(t,labels[line[main]],labels[line[peer]])
   assert.equal(x.links[0].selection.stemPair,main)
   assert.deepEqual(into(33,x.links[0].selection,175),{col,main,peer})
   t.pick('resetFields',0)
   solve(t,'只列名称','只列名称')
   t.pick('resetFields',0)
   assert.deepEqual(solve(t,labels[line[main]],labels[line[peer]]),x)
 }
 const t=open(175,{col:2,main:4,peer:0})
 solve(t,'可举本例','资料待核')
 t.pick('field',0);retained(t,'second')
 solve(t,'资料待核','资料待核')
 t.pick('main',1);solve(t,'资料待核','资料待核')
 t.pick('field',0);solve(t,'另有变化','资料待核')
})

async function basicReview(v,patch){
 const {lessons}=await import('../src/timeAtlasStudy.js')
 const lesson=lessons.find(x=>x.version===v)
 return lesson.render({...lesson.initial,...patch},c)
}
test('V5.175 物象借义有条件。两课共用方意题，季节对读换轨后仍定位同一季',async()=>{
 const r=await basicReview(24,{tab:0,facet:13})
 assert.match(r.bodyText,/中间一画/)
 const left=await basicReview(24,{tab:3,chart:6,spot:0})
 const right=course(42).render({...course(42).initial,tab:3,lens:3,example:1},c)
 assert.equal(left.title,right.title)
 assert.match(left.title,/怎样配合/)
 for(let season=0;season<4;season++)for(const graph of [0,1]){
   const v=course(63).render({...course(63).initial,tab:1,season,graph},c)
   assert.equal(v.title[0],'春夏秋冬'[season])
   assert.match(v.plot,/四季依时序分两行排列/)
   assert.equal(v.plot.match(/季<strong>/g).length,4)
   assert(v.plot.includes('data-study="season" data-value="'+season+'" aria-pressed="true"'))
   assert.equal(v.links[1].selection.season,season)
   assert.equal(v.teachers[0].index,graph)
 }
})

test('V5.176 脏内兼性不随局部图迁移，四个整行和五列独立核对',()=>{
 const names=['一脏的兼性','面部区域','局部再分','目部区域','分类层数']
 for(let organ=0;organ<5;organ++)for(let axis=0;axis<4;axis++){
   const t=open(176,{organ,axis})
   for(const [mode,value]of names.entries()){
     if(mode){t.pick('mode',mode);retained(t,'second')}
     const x=solve(t,value,c.axes[8+axis][0])
     assert.equal(!!x.scene,mode===0)
     assert.equal(x.teachers[0].index,8+axis)
     assert.deepEqual(x.links[1].selection,{tab:2,axis:8+axis,organ})
     if(mode===1||mode===3)for(let i=0;i<5;i++){
       const y=t.pick('inner',i)
       assert(!y.waiting)
       assert.equal(y.links[0].selection.plane,1)
     }
     if(mode===4||mode===2)assert.doesNotMatch(x.controls,/data-study="inner"/)
   }
 }
})

test('V5.176 同一对象在不同分类下保留自己的名称与作用，问题与依据按原索引对齐',async()=>{
 const water=await basicReview(15,{route:4,at:0})
 assert.match(water.bodyText,/承接.+清浊/)
 const alt=await basicReview(17,{tab:1,addendum:1})
 for(const [item,[name,role]]of c.special.entries()){
   const basic=await basicReview(17,{tab:1,item})
   const follow=course(85).render({...course(85).initial,tab:1,item},c)
   assert(basic.plot.includes(name+'<strong>'+role+'</strong>'))
   assert(alt.plot.includes(name+'（'+role+'）'))
   assert(follow.controls.includes(name+' · '+role))
   assert(follow.title.includes(name+' · '+role))
 }
 const p=(v,state)=>course(v).render({...course(v).initial,...state},c)
 assert.match(p(35,{tab:2,branch:4,nodeNo:1}).plot,/看肾气/)
 assert.match(p(50,{tab:2,scope:2}).controls,/同见气虚/)
 for(const [v,tab,field,total]of [[51,1,'candidate',5],[67,0,'claim',4]]){
   for(let i=0;i<total;i++){
     const x=p(v,{tab,[field]:i})
     assert(x.controls.includes('一二三四五'[i]+'号 · '+x.title.split(' · ')[0]))
     assert(x.controls.includes('data-study="'+field+'" data-value="'+i+'" aria-pressed="true"'))
   }
 }
})

test('V5.177 物例不动，三种问法分别撤证，七条整行和教师位置逐格对应',()=>{
 const rows=[0,1,3,4,5,6,7]
 for(let element=0;element<5;element++){
   const t=open(177,{element})
   const x=solve(t,'阴阳相对','动的一面取阳')
   t.pick('motion',0);retained(t,'first')
   const y=solve(t,'阴阳相对','还缺动作')
   assert.deepEqual(y.links,x.links)
   t.pick('task',1)
   for(const [i,axis]of rows.entries()){
     if(i){t.pick('axis',i);retained(t,'first')}
     const z=solve(t,'五行归类',c.axes[axis][1][element])
     assert.equal(z.teachers[0].index,axis)
     assert.deepEqual(z.links[0].selection,{tab:2,organ:element,axis})
     assert.deepEqual(atRow('matrix',axis,177),{axis:i,task:1})
   }
   assert(!t.pick('motion',1).waiting)
   t.pick('task',2)
   solve(t,'卦象作比',['巽象','离象','坤象','暂不取象','坎象'][element])
   assert(!t.pick('axis',0).waiting)
   t.pick('show',0);retained(t,'first')
   solve(t,'卦象作比','暂不取象')
   t.pick('task',0)
   solve(t,'阴阳相对','动的一面取阳')
 }
})

test('V5.177 换问法保留图的原位。端点分类沿用同一格，编者举例不能充当先后',async()=>{
 const eyes=await basicReview(21,{focus:2})
 assert.match(eyes.plot,/上眼.*深点.*下眼.*浅点/)
 for(let j=0;j<6;j++){
   for(const [tab,key]of [[1,'move'],[2,'kind']]){
     const s=await basicReview(21,{tab,[key]:j})
     assert(s.controls.includes('一二三四五六'[j]+'号 · '))
     assert(s.controls.includes('data-study="'+key+'" data-value="'+j+'" aria-pressed="true"'))
   }
 }
 const show=(v,state)=>course(v).render({...course(v).initial,...state},c)
 for(const kind of [0,1,2,4,5]){
   const item=await basicReview(21,{tab:2,kind})
   assert.match(item.plot,/y="58".*y="91".*→/)
 }
 const y=await basicReview(21,{tab:2,kind:3})
 assert.match(y.contrast,/外在表现.*内在性质/)
 assert.equal(show(32,{tab:3,spoke:5}).contrast,y.contrast)
 for(const [i,label]of ['气血','精气','精血','诸气'].entries()){
   const x=show(28,{tab:1,form:i}),t=show(44,{question:i})
   assert(x.plot.includes(x.title.slice(0,3)+'<strong>读'+label+'</strong>'))
   assert(x.contrast.includes('编者')&&x.quiz[2]===1)
   assert(t.controls.includes(t.title.split(' · ').at(-1)+' · '))
 }
 assert.match(show(28,{tab:3,pair:1,readingNo:1}).plot,/为心行血助力/)
})

test('V5.178 六年二十四个交节的前、当、后沿用原时序，换圈和换站不改变指针',async()=>{
 const {read,start,dateOf,clock,qiNames}=await import('../src/timeAtlasCycles.js')
 for(let year=0;year<6;year++)for(let solar=0;solar<24;solar++)for(let edge=0;edge<3;edge++){
   const a=read(start(year+2024,solar)+(edge-1)*60000)
   const x=open(178,{year,solar,edge,scale:0})
   const when=dateOf(a.ms)+' '+clock(a.ms)
   for(const [scale,value]of [[...'春夏秋冬'][a.season]+'季',qiNames[a.k]+'气','第'+(a.i+1)+'格'].entries()){
     if(scale)x.pick('scale',scale)
     const y=solve(x,value,'尚无观察')
     assert(y.plot.includes(when))
     assert.equal(y.links[1].selection.solar,a.i)
     assert.equal(y.links[0].selection.year,year)
   }
 }
 const t=open(178,{record:2})
 const first=solve(t,'初气','本次甲站')
 t.pick('record',3);retained(t,'first');solve(t,'初气','站点不同')
 t.pick('record',2);t.pick('edge',0);solve(t,'终气','时点不同')
 t.pick('edge',1)
 for(let i=0;i<144;i++)t.pick('move',1)
 assert.deepEqual(solve(t,'初气','本次甲站'),first)
 t.pick('within',1);assert.equal(t.s.solar,0)
 t.pick('segment',5);t.pick('within',3);assert.equal(t.s.solar,22)
 t.pick('move',1);assert.deepEqual([t.s.year,t.s.solar],[3,23])
 t.pick('move',0);assert.deepEqual([t.s.year,t.s.solar],[2,22])
})

test('V5.178 旧课三种圆图按卦名读，换刻度不改变底层的十二位',()=>{
 const show=(v,state)=>course(v).render({...course(v).initial,...state},c)
 const words=c.yi.cycle
 assert.equal(words.length,12)
 for(const [spoke,name]of words.entries()){
   assert.equal(name.length,spoke===3?2:1)
   const d=show(32,{scale:4,spoke})
   assert(d.plot.includes('>'+name+'卦</text>'))
   for(const [v,tab]of [[108,2],[124,1]]){
     const item=show(v,{tab,spoke})
     assert(item.plot.includes('>'+name+'卦</text>'))
     assert(item.controls.includes('data-study="spoke" data-value="'+spoke+'" aria-pressed="true">'+name+'卦</button>'))
     assert.equal(item.links[0].selection.spoke,spoke)
   }
 }
})

test('V5.179 八向投影保长，对面翻转横位及深度，文字表同题。只转图不交换脏名',async()=>{
 const {projectMark}=await import('../src/timeAtlasBookHorizon.js')
 for(let markNo=0;markNo<6;markNo++)for(let yaw=0;yaw<8;yaw++){
   const p=projectMark(markNo,yaw),r=projectMark(markNo,(yaw+4)%8)
   assert(Math.abs(p.d*p.d+p.x*p.x+p.y*p.y-1)<1e-9)
   assert(Math.abs(p.x+r.x)<1e-9&&Math.abs(p.d+r.d)<1e-9&&p.y===r.y)
   const t=open(179,{yaw,markNo})
   const h=p.x<0?'画面左':p.x>0?'画面右':'在中线'
   const a=solve(t,h,p.d<0?'背面遮挡':p.d>0?'正面可见':'在轮廓')
   const y=t.pick('top',1)
   assert(!y.waiting);assert.deepEqual(y.scene,a.scene)
   assert.equal(y.links[2].selection.markNo,markNo)
   assert.equal(y.links[2].selection.yaw,(yaw+4)%8)
   assert.doesNotMatch(t.pick('table',1).plot,/<svg/)
   t.pick('top',0)
   assert.deepEqual(t.pick('table',0),a)
   t.pick('depth',0);retained(t,'first')
   solve(t,h,'深度未记')
 }
 assert.equal(projectMark(0,0).x,1)
 assert.equal(projectMark(1,0).x,-1)
 assert.equal(projectMark(0,2).d,-1)
})

test('V5.179 分清皮部、篇次与经名用法。六带和三组命名例子各自回到原选择',async()=>{
 const show=(v,state)=>course(v).render({...course(v).initial,...state},c)
 const {samples}=await import('../src/timeAtlasBookOrders.js')
 const net=await basicReview(18,{tab:5})
 assert.match(net.controls,/经筋十二组.*皮部十二区/)
 for(let i=0;i<6;i++){
   const title=show(59,{termNo:i}).title
   const name=title.split(' · ')[0]
   assert(net.plot.includes('>'+name+'组</button>'))
   assert(show(71,{tab:2,part:i}).controls.includes('>'+name+'篇</button>'))
   const band=show(52,{at:i})
   assert(band.plot.includes('初二三四五上'[i]+'爻 · 对读'))
 }
 for(let mask=0;mask<16;mask++){
   const v=show(71,{tab:1,mask})
   assert.equal(v.plot.includes('脉来不急'),!!(mask&2))
   assert(v.plot.includes('从脉的节奏读和缓之意'))
 }
 for(const [kind,group]of samples.entries())for(const [example,id]of group.entries()){
    const p=show(37,{tab:2,kind,example})
    assert(p.plot.includes('>'+id+'</text>'))
    assert(p.controls.includes('data-value="'+example+'" aria-pressed="true">'+p.subject+'穴</button>'))
    assert.equal(p.subject,c.markedPoint(id).mark.name)
 }
})

test('V5.180 八格两向逐界核对三画，并从画组反查。连续取样和分层计数分开',async()=>{
 const {symbolAt,partAt,angleAt,share}=await import('../src/timeAtlasBookCircleSample.js')
 const yi=c.yi
 for(let reverse=0;reverse<2;reverse++)for(let slot=0;slot<8;slot++){
   const d=symbolAt(slot,reverse,yi),other=symbolAt((slot+4)%8,reverse,yi)
   assert.equal(yi.bits[d].split('').map(x=>1-x).join(''),yi.bits[other])
   for(let edge=0;edge<4;edge++){
     const k=partAt(slot,edge),a=angleAt(slot,edge),name=symbolAt(k,reverse,yi)
     assert.equal(k,edge?slot:(slot+7)%8)
     assert.equal(k,Math.floor(a+.5)%8)
     assert.equal(share(a,true)+share((a+4)%8,true),1)
     const t=open(180,{mode:2,slot,edge,reverse})
     for(let j=0;j<3;j++){
       if(j)t.pick('stage',j)
       const bit=yi.bits[name][j]
       const view=solve(t,bit==='1'?'连画':'断画',j===2?name:j?'两种':'四种')
       assert.equal(view.links[0].selection.bits,parseInt(yi.bits[name].slice(0,2),2))
     }
     t.pick('symbol',yi.early.indexOf(d))
     assert.equal(t.s.edge,3)
     assert.equal(t.s.slot,slot)
   }
 }
 assert.equal(share(0,false),null)
 assert.equal(share(2,true),.5)
 assert.equal(share(1,false),1)
 assert.equal(share(1,true),.25)
 const t=open(180,{mode:1,slot:1})
 solve(t,'浅段长','两色等面积')
 t.pick('stage',1);solve(t,'深段长','两色等面积')
 t.pick('stage',2);solve(t,'深段长','合计一条半径')
 t.pick('mode',3);solve(t,'保留两分','另给划分法')
 t.pick('stage',1);solve(t,'彼此含有','另给划分法')
 t.pick('stage',2);solve(t,'按约定起读','另给划分法')
 t.pick('mode',4);t.pick('stage',2);solve(t,'最底一画','给了顺序')
})

test('V5.180 将形象与解释分开，同一条火的描述可从三处核查，删去天气不改变局部材料',async()=>{
 const show=(v,state)=>course(v).render({...course(v).initial,...state},c)
 const base=await basicReview(22,{tab:2,evil:5})
 const x=show(39,{tab:3,causeMode:1,mixture:1})
 assert.match(base.bodyText,/向上的趋势.*传统说法/)
 const explanation=c.evils[5][2]
 assert(base.bodyText.includes(explanation)&&x.plot.includes(explanation))
 for(const weather of [0,1]){
   const y=show(87,{tab:2,item:5,weather})
   assert(y.plot.includes(explanation))
   assert.equal(y.quiz[2],0)
   assert.equal(y.links[0].selection.evil,5)
   assert.equal(y.bodyText.includes('外部致因待查'),!weather)
 }
})

test('V5.181 二画四个分叉逐一回退，八组计画、亲子与反画分开验证',()=>{
 for(let n=8;n<16;n++){
   const code=(n-8).toString(2).padStart(3,'0')
   const t=open(181,{node:n>>2})
   t.pick('grow',+code[1])
   const root=t.read()
   t.pick('grow',+code[2]);assert.equal(t.s.node,n)
   const yin=[...code].filter(k=>k==='0').length
   const index=code.indexOf(yin===1?'0':'1')
   const mixed=yin===1||yin===2
   const name=['底画','中画','上画'][index]
   const x=solve(t,yin+' 阴画',mixed?name:'没有少数画')
   assert.deepEqual(t.pick('trim',0),root)
   t.pick('grow',1-Number(code[2]));assert.equal(t.s.node,n^1)
   t.pick('grow',+code[2])
   t.pick('mode',1);solve(t,'逐画相反','3 阳画')
   for(let j=0;j<3;j++){
     t.pick('broken',j+1)
     solve(t,['底画同','中画同','上画同'][j],code[j]==='1'?'4 阳画':'2 阳画')
   }
   t.pick('mode',2)
   solve(t,mixed?name:'没有改动',mixed?'六子之一':'两亲之一')
   t.pick('root',yin>=2?1:0);assert.equal(t.s.node,n^7)
   assert.equal(x.links.at(-1).selection.stage,2)
   assert.equal(into(180,{mode:2,edge:3,reverse:0,stage:2,slot:x.links.at(-1).selection.slot},181).node,n)
 }
 for(const organ of [0,1]){
   const t=open(181,{mode:3,organ,node:organ?10:13,lens:1})
   const a=organ?'水':'火'
   const v=solve(t,a,'可作比方')
   t.pick('toggleAt',2);retained(t,'first')
   assert.deepEqual(solve(t,a,'先撤下').scene,v.scene)
   t.pick('lens',0);solve(t,a,'此问不展开')
   t.pick('lens',1);t.pick('toggleAt',0)
   assert.deepEqual(solve(t,a,'可作比方'),v)
 }
})

test('V5.181 三画上下组与单选组都按同一号查形，八个名字仍能回到同一编码',()=>{
 const old=course(31),v=old.render({...old.initial},c)
 const words=c.lab.gua.map((name,i)=>'一二三四五六七八'[i]+'号 · '+name)
 const q=open(181)
 assert.deepEqual(labels({plot:q.read().controls},'named'),words)
 for(const key of ['low','high'])assert.deepEqual(labels({plot:v.controls},key),words)
 for(let i=0;i<8;i++){
    q.pick('named',i)
    const code=(q.s.node-8).toString(2).padStart(3,'0')
    assert.equal(c.yi.trigram(code),c.lab.gua[i])
 }
})



test('V5.181 卦象推演的上下两组共用新编号，每项各带一幅三画图',async()=>{
 const {lessons}=await import('../src/timeAtlasYiFigures.js')
 const {begin}=await import('../src/timeAtlasYiLab.js')
 const {controls}=lessons[5].figure({track:begin(),playing:false})
 for(const key of ['upper','lower']){
   const buttons=[...controls.matchAll(/<button[^>]+data-yi="(upper|lower)"[^>]*>([\s\S]*?)<\/button>/g)]
    .filter(m=>m[1]===key).map(m=>m[2])
   assert.equal(buttons.length,8)
   buttons.forEach((b,i)=>{
     assert.match(b,/<svg[^>]*aria-hidden="true"/)
     assert.equal(b.replace(/<[^>]*>/g,''),'一二三四五六七八'[i]+'号 · '+c.lab.gua[i])
   })
 }
})



test('V5.181 旧圆图的四方与中轴在日年两种读法下只给出研读别名',async()=>{
 const {lessons}=await import('../src/timeAtlasYiFigures.js')
 const seen=new Set()
 for(let phase=0;phase<5;phase++)for(const unit of [0,1]){
   const {refs}=lessons[4].figure({phase,unit,axis:0,flow:0})
   const list=[...refs.matchAll(/<span>第([一二])册 ([AB]K[A-HJ-NP-Z2-9]{6})(?: 图\d{3})?<\/span>/g)]
   assert.equal(list.length,4)
   assert.equal(list.map(m=>m[0]).join(''),refs)
   for(const m of list)assert.equal(m[2][0],m[1]==='一'?'A':'B')
   const key=list.find(m=>m[1]==='二')[2]
   if(unit)assert(seen.has(key))
   else seen.add(key)
 }
 assert.equal(seen.size,5)
})

test('V5.182 八方逐一锁方、锁象、锁脏。撤辅助图不动主配，形与行分别撤回',()=>{
 for(let dir=0;dir<8;dir++){
   const yi=c.yi,g=yi.later[dir],o=yi.organs[dir],name=o+yi.element[dir]
   const t=open(182,{dir})
   const x=solve(t,g,name)
   t.pick('plate',1);retained(t,'second')
   assert.deepEqual(solve(t,yi.early[dir],name).scene,x.scene)
   t.pick('lock',1)
   solve(t,yi.direction[yi.early.indexOf(g)],name)
   t.pick('aux',0);assert.deepEqual(solve(t,'要先恢复',name).scene,x.scene)
   t.pick('aux',1);t.pick('plate',0);t.pick('lock',2)
   const places=yi.organs.filter(k=>k===o).length+' 处'
   const placed=solve(t,places,name)
   t.pick('plate',1);retained(t,'second')
   assert.deepEqual(solve(t,'本栏不计',name).scene,placed.scene)
   t.pick('plate',0)
   assert.deepEqual(solve(t,places,name),placed)
   t.pick('topic',1)
   const label=yi.physical[g],shape=solve(t,places,label)
   assert.deepEqual(shape.scene.spot[0],yi.locks[g])
   t.pick('match',0);retained(t,'second')
   assert.deepEqual(solve(t,'本栏不计',label).scene,shape.scene)
   t.pick('shape',0);assert(!solve(t,'本栏不计','缺形态').scene)
   assert.equal(into(181,{node:8+parseInt(yi.bits[g],2)},182).dir,dir)
 }
 const r=open(182,{dir:6,topic:2,caseNo:2})
 const water=solve(r,'坎','可按主配')
 r.pick('caseNo',3);retained(r,'first')
 assert.deepEqual(solve(r,'坎','另取理由').scene,water.scene)
 r.pick('caseNo',0);assert(!solve(r,'坎','对象不同').scene)
})

test('V5.182 固定脉词换参照，九个方面在旧题和描述片共用选项。两处未配对的空栏不能补齐',async()=>{
 const {dimensions,dimensionLabels}=await import('../src/timeAtlasBookSigns.js')
 assert.equal(new Set(dimensionLabels).size,9)
 const v=(i,s)=>course(i).render({...course(i).initial,...s},c)
 for(const [i,[name,,pair]]of dimensions.entries()){
   const old=v(38,{tab:2,dimension:i}),next=v(117,{phrase:i,place:pair?i:9})
   const term='第'+(i+1)+'栏 · '+name
   assert(old.controls.includes('>'+term+'</button>'))
   assert(next.controls.includes('>'+term+'</button>'))
   assert.equal(next.links[0].selection.dimension,i)
   assert.equal(next.quiz[2],pair?0:1)
   assert.match(next.plot,/对应/)
 }
 const text=v(58,{tab:1,phrase:3})
 assert.match(text.plot,/形体大.*借波涛.*来强去弱.*来去的强弱/)
 assert.match(text.bodyText,/来时.*去时/)
})

test('V5.183 六十四组逐一核对邻、同位和中正，右边三种解释不因翻画而改变',()=>{
 const examples=['一收一展','一散一降','上下配合']
 for(let pattern=0;pattern<64;pattern++)for(let at=0;at<6;at++){
   const b=pattern.toString(2).padStart(6,'0')
   const middle=at%3===1,ok=Number(b[at])===(at+1)%2
   const subject=(pattern+at)%3,w=examples[subject]
   const t=open(183,{pattern,at,subject})
   for(let rule=0;rule<2;rule++){
     if(rule)t.pick('rule',1)
     const k=rule?at:at-1
     const label=k<0||k===5?'这一端无邻':b[k]===b[k+1]?'同类无比':b[k]==='0'?'承与亲比':'乘与逆比'
     solve(t,label,w)
   }
   t.pick('rule',2);retained(t,'second')
   const same=b[at]===b[(at+3)%6]
   const a=solve(t,same?'同位无应':'同位有应',w)
   t.pick('invert',(at+3)%6);retained(t,'second')
   assert.deepEqual(solve(t,same?'同位有应':'同位无应',w).scene,a.scene)
   t.pick('invert',(at+3)%6)
   t.pick('rule',3)
   const v=solve(t,middle?ok?'中且正':'只居中':ok?'只当位':'两者皆否',w)
   assert.equal(v.links[0].selection.pattern,pattern)
   t.pick('rule',4)
   const value=[...b].filter(d=>d==='1').length
   const which=value===3?'两者同数':value>3?'连画较多':'断画较多'
   solve(t,which,w)
   t.pick('tie',0);retained(t,'first')
   assert.deepEqual(solve(t,which,'只读原职分').scene,a.scene)
 }
})

test('V5.183 图与文字用同样的上下顺序。改画和撤掉比方都不会对调右栏',()=>{
 for(const [subject,upper,lower] of [[2,'心火','肾水'],[1,'宣发','肃降'],[0,'疏泄','藏血']]){
   const t=open(183,{subject})
   for(const {plot} of [t.read(),t.pick('invert',3),t.pick('tie',0),t.pick('tie',1)]){
     const labels=new Map([...plot.matchAll(/<text [^>]*y="([0-9.]+)"[^>]*>([^<]+)<\/text>/g)]
       .map(([,y,label])=>[label,Number(y)]))
     assert(labels.get(upper)<labels.get(lower))
     assert(plot.includes('上栏为'+upper+'，下栏为'+lower))
   }
 }
})

test('V5.184 六十四种输入可逆选择，成对复算交、综、错、互，以及同形的多条路',()=>{
 const group={只有错:0,只有综:0,错综均到:0}
 const n0='只知高低'
 const t=open(184)
 const reached=new Set()
 for(let i=0;i<64;i++){
   const j=t.s.pattern
   reached.add(j)
   const s=j.toString(2).padStart(6,'0')
   const rev=[...s].reverse().join(''),swap=s.slice(3)+s.slice(0,3)
   const answer=rev===swap?'同形异路':'结果有别'
   const a=solve(t,answer,n0)
   assert(a.plot.includes('，'+swap))
   for(const op of [2,3,1]){
     t.pick('op',op);retained(t,'second')
     if(op===2)assert(solve(t,answer,n0).plot.includes('，'+rev))
     if(op===3){
       const inner=s.slice(1,4)+s.slice(2,5)
       const k=inner.split('1').length-s.split('1').length
       const x=solve(t,k>0?'连画变多':k<0?'连画变少':'连画同数',n0)
       assert(x.plot.includes('，'+inner))
     }
     if(op===1){
       const opposite=[...s].map(b=>1-b).join('')
       t.pick('stepPair',1)
       const mate=t.s.pattern.toString(2).padStart(6,'0')
       const number=key=>c.lab.describe(key).number-1
       assert.equal(number(s)^1,number(mate))
       const label=mate===opposite?(mate===rev?'错综均到':'只有错'):'只有综'
       assert(mate===opposite||mate===rev)
       group[label]++
       t.pick('stepPair',1)
       assert.equal(t.s.pattern,j)
       assert(solve(t,label,n0).plot.includes('，'+opposite))
     }
     assert.equal(t.s.pattern,j)
   }
   for(let k=0;k<6;k++){
     t.pick('op',4+k)
     const x=solve(t,['初与四','二与五','三与上'][k%3],n0)
     assert.equal(x.links[0].selection.at,k)
     assert.equal(x.links[0].selection.pattern,j)
   }
   t.pick('op',0)
   assert.deepEqual(solve(t,answer,n0),a)
   t.pick('stepPair',i%2===0?1:2)
 }
 assert.equal(reached.size,64)
 assert.deepEqual(group,{只有错:8,只有综:48,错综均到:8})
 t.pick('stepPair',0);t.pick('stepPair',2)
 assert.equal(t.s.pattern,16)
})
test('V5.184 独立三例各自缺一层时保留读法，只改一图不清另一问',()=>{
 const t=open(184)
 const words=['只知高低','约定在先','先并列两问','轮廓近似','配合的引申','各留其据','两步联想','下断上连','失位仍相邻','还要看近旁','到了图顶','同位有应']
 for(const [i,w]of words.entries()){
   t.pick('caseNo',i)
   if(i)retained(t,'first')
   const x=solve(t,'同形异路',w)
   assert.equal(x.links[1].selection.pattern,[16,2,17,29,29,29][i]??6)
   assert.match(x.quiz[0],/脏腑/)
   t.pick('op',11);retained(t,'second')
   assert.match(solve(t,'12 层',w).plot,/停止拼接/)
   t.pick('op',10);solve(t,'9 层',w)
   t.pick('op',0)
   t.pick('invert',1);t.pick('invert',1)
   assert.deepEqual(solve(t,'同形异路',w),x)
 }
})

test('V5.184 六经目录的两行各有三枚词签，栏名紧随读序且可逐栏定位',()=>{
 const trial=open(166)
 trial.pick('frame',1)
 const plot=trial.pick('frame',0).plot
 const cells=[...plot.matchAll(/<text x="(\d+)" y="(\d+)"[^>]*>([^<]+)<\/text>/g)].slice(1,13)
 assert.equal(cells.length,12)
 for(let i=0;i<6;i++){
   const [,x,y,col]=cells[i*2], [,u,v,name]=cells[i*2+1]
   assert.equal(col,'一二三四五六'[i]+'栏')
   assert.equal(v,y)
   assert(Number(x)<Number(u))
   assert(plot.includes(col+' · '+name))
   if(i<3){
     assert.equal(x,cells[i*2+6][1])
     assert(Number(y)<Number(cells[i*2+6][2]))
   }
 }
})

test('V5.185 三组材料倒查不动两项答案，反例与材料缺失各从最早的断处解释',()=>{
 for(const topic of [0,1,2]){
   const t=open(185,{topic})
   const a=solve(t,'三步都可接','图内可核')
   assert.match(a.plot,/暂留三例/)
   const back=t.pick('reverse',1)
   assert.deepEqual(back.basis,a.basis)
   assert.equal(a.teachers[0].index,0)
   assert.equal(back.teachers[0].index,1)
   assert.deepEqual(a.teachers.slice(1),back.teachers.slice(1))
   for(let k=4;k>=0;k--){
     const y=t.pick('station',k)
     assert.match(y.title,/两处都对/)
     assert.equal(y.links[0].version,[152,160,150][topic])
   }
   assert.deepEqual(t.pick('reverse',0),a)
   for(const j of [1,2,3,4,5]){
     t.pick('third',j);retained(t,'second')
     const v=solve(t,'回推处','图内可核')
     assert.match(v.plot,j===1?/限于前两例/:j===5?/第三例待查/:/另列新条件/)
   }
   t.pick('third',1);solve(t,'回推处','图内可核')
   t.pick('supply',1)
   assert.match(solve(t,'归纳处','图内可核').plot,/限于单例/)
   t.pick('supply',2)
   solve(t,'借义处','图内可核')
   t.pick('aim',1);retained(t,'first')
   solve(t,'借义处','还须外证')
   for(const d of [3,4]){
     t.pick('supply',d);solve(t,'借义处','还须外证')
   }
   for(const d of [0,5,6]){
     t.pick('supply',d)
     solve(t,'回推处','可作讨论')
     t.pick('model',1-t.s.model);retained(t,'first')
     solve(t,'回推处','可作讨论')
     t.pick('aim',2);retained(t,'first')
     assert.equal(solve(t,'回推处','还须外证').links.at(-1).version,120)
     t.pick('aim',1)
   }
   t.pick('supply',0);t.pick('third',0);t.pick('aim',0);t.pick('model',0)
   assert.deepEqual(solve(t,'三步都可接','图内可核'),a)
 }
})

test('V5.185 从个例找原则仍然止于所问。撤去效应依据时三种观察可以保留',()=>{
 const show=(v,state)=>course(v).render({...course(v).initial,...state},c)
 for(let rule=0;rule<6;rule++){
   const q=show(40,{tab:4,rule})
   assert.equal(q.quiz[1][q.quiz[2]],q.title)
   assert(q.plot.includes('一二三四五六'[rule]+'号 · '+q.title.split(' · ')[0]))
   assert.match(q.plot,/停步/)
 }
 for(const [sense,word]of ['未给','外观可见','可听到声音','触摸可辨形状'].entries()){
   for(const category of [0,1])for(const effect of [0,1]){
     const x=show(57,{tab:1,sense,effect,category})
     assert(x.plot.includes(word))
     assert.equal(x.plot.includes('目前没有'),sense===0)
     assert.equal(x.bodyText.includes('形状的情形'),effect===1&&sense===3)
   }
 }
})

test('V5.185 隐去数签或将乙放在前面不改变依据，换成复述则须重答',()=>{
 for(const topic of [0,1,2]){
   const t=open(185,{topic})
   const a=solve(t,'三步都可接','图内可核')
   const chosen={...t.s}
   for(const d of [6,5,0,5,6,0]){
     const view=t.pick('supply',d)
     assert.deepEqual(t.s,{...chosen,supply:d})
     assert.equal(view.title,a.title)
     for(const k of ['first','second'])assert.deepEqual(labels(view,k),labels(a,k))
     if(d===6)assert.match(view.plot,/数签收起/)
     if(d===5)assert(view.plot.indexOf('乙 · ')<view.plot.indexOf('甲 · '))
   }
   t.pick('supply',1)
   assert.deepEqual([t.s.checked,t.s.first,t.s.second],[0,-1,-1])
 }
})

test('V5.185 水液图和方图各自给出三个符合的例子与一个反例',()=>{
 const water=open(185,{topic:1})
 const path=e=>c.waterEdges[e].slice(0,2).map(i=>c.waterNodes[i][0])
 for(const e of [6,7,10]){
   assert.equal(path(e)[0],'肺')
   assert(water.read().plot.includes(path(e).join('→')))
 }
 assert.notEqual(path(11)[0],'肺')
 assert(water.pick('third',1).plot.includes(path(11).join('→')))
 const links=open(185,{topic:2})
 for(const label of ['甲','乙','丙'])assert(links.read().plot.includes(label+'连丁'))
 assert(links.pick('third',1).plot.includes('乙连丙'))
})

test('V5.185 图上提示与核对后的讲解一起随材料收放，不能拿复述当第二个分支',()=>{
 for(const topic of [0,1,2]){
   const t=open(185,{topic,station:1,aim:1})
   const normal=t.read()
   assert.match(solve(t,'三步都可接','可作讨论').contrast,/只讨论甲图/)
   for(const supply of [1,2,3,4]){
     const limited=t.pick('supply',supply)
     assert.match(limited.plot,[null,/复述只指向甲/,/空栏/,/只剩旁注/,/补齐另一端/][supply])
     const x=solve(t,supply===1?'归纳处':'借义处',supply===1?'可作讨论':'还须外证')
     if(supply===1)assert.match(x.contrast,/复述只指向甲/)
     else assert.match(x.contrast,/先补入依据/)
     for(const field of [limited.plot,x.plot,x.contrast])assert.doesNotMatch(field,/两个分支各自/)
   }
   assert.deepEqual(t.pick('supply',0),normal)
 }
})

test('V5.186 同词四路均能落到题面，撤去提问只剩分路，不给出隐藏题的答案',async()=>{
 const {readingPaths,readingKinds,wordPath,studyIntent}=await import('../src/timeAtlasReadingPaths.js')
 const {lessons}=await import('../src/timeAtlasStudy.js')
 const seen=new Set()
 assert.equal(readingPaths.length,9)
 assert.equal(wordPath('气'.repeat(2)),undefined)
 for(const [i,{words,steps}] of readingPaths.entries()){
   for(const name of words){
     assert(!seen.has(name));seen.add(name)
     assert.equal(wordPath(name),i)
   }
   assert.equal(steps.length,4)
   const t=open(186,{term:i})
   for(const k of [0,1,2,3]){
     const {version,selection,label,prompt}=studyIntent(i,k)
     const m=course(version)||lessons.find(x=>x.version===version)
     assert(m)
     for(const key of Object.keys(selection))assert(Object.hasOwn(m.initial,key)&&!['first','second','checked'].includes(key),version+' '+key)
     const view=m.render({...m.initial,...selection},c)
     if(version>=133)assert(view.waiting)
     t.pick('intent',k)
     assert(t.read().plot.includes(prompt))
     assert(!t.read().plot.includes('入口 · V5.'))
     const result=solve(t,readingKinds[k],'保留并另列')
     assert(result.plot.includes('入口 · V5.'+version+' '+label))
     assert.deepEqual(result.links[0].selection,selection)
     assert.equal(result.links[0].version,version)
     t.pick('shown',0);retained(t,'second')
     const blank=solve(t,'先问目的','保留并另列')
     assert(!blank.plot.includes(prompt))
     assert(!blank.plot.includes('入口 · V5.'))
     assert.equal(blank.links.length,1)
     t.pick('shown',1);retained(t,'second')
   }
 }
 const t=open(186,atRow('qi',3,186))
 solve(t,'概念','保留并另列')
 t.pick('request',1);retained(t,'first');solve(t,'概念','给出候选')
 t.pick('request',2);retained(t,'first');solve(t,'概念','先读内置课')
})

test('V5.186 逐个核对本卡入口与换题对照，题面和材料须同处一个预设，进入时不保留答案',async()=>{
 const {practiceCardKeys,cardPractices,comparePractices,compareReadings}=await import('../src/timeAtlasCardPractices.js')
 for(const get of [cardPractices,comparePractices])assert.deepEqual(get('example'),[])
 const direct=new Set(),nearby=new Set()
 let checked=0,comparisons=0
 for(const id of practiceCardKeys()){
   const destinations=new Set()
   for(const {mode,version,selection,prompt} of [...cardPractices(id),...comparePractices(id)]){
     const note=id+' · '+version
     assert(!destinations.has(version),note)
     destinations.add(version)
     const initial=course(version).initial
     assert.equal(mode,7)
     for(const key of Object.keys(selection)){
       assert(Object.hasOwn(initial,key),note)
       assert(!['first','second','checked'].includes(key),note)
     }
     const t=open(version,selection),view=t.read()
     assert(view.waiting&&t.s.first===-1&&t.s.second===-1&&!t.s.checked,note)
     const comparison=compareReadings(version,t.s).find(x=>x.id===id)
     if(prompt){
       assert(!view.cards.includes(id),note)
       assert.equal(comparison?.prompt,prompt,note)
       nearby.add(id)
       comparisons++
     }else{
       assert(view.cards.includes(id),note)
       assert(!comparison,note)
       direct.add(id)
       checked++
     }
   }
 }
 assert(direct.size>=324&&checked>=339)
 assert(nearby.size>=26&&comparisons>=26)
})

test('V5.186 旧题回到指定一栏，旁读有相互入口。两者都不增加本题依据',async()=>{
 const {earlierTopic,companionCards,revisit,shared}=await import('../src/timeAtlasCardTopics.js')
 const {lessons}=await import('../src/timeAtlasStudy.js')
 const {cardPractices}=await import('../src/timeAtlasCardPractices.js')
 const rows=new Set()
 assert.equal(revisit.length,62)
 assert.equal(shared.length,30)
 for(const [id,version,name,selection] of revisit){
   assert(!rows.has(id))
   rows.add(id)
   assert.deepEqual(cardPractices(id),[])
   const {mode}=earlierTopic(id)
   assert.deepEqual(earlierTopic(id),{version,name,mode,selection})
   assert.equal(mode,version<13?6:7)
   if(version===8){
     assert.deepEqual(Object.keys(selection).sort(),['dir','hold','lens'])
     assert(c.yi.direction[selection.dir])
   }else if(version===12){
     assert(Number.isInteger(selection.pattern)&&selection.pattern>=0&&selection.pattern<64)
   }else{
     const m=course(version)||lessons.find(x=>x.version===version)
     assert(m)
     for(const key of Object.keys(selection))assert(Object.hasOwn(m.initial,key))
     const current=m.render({...m.initial,...selection},c)
     assert(current.title&&!JSON.stringify(current).includes('undefined'))
   }
 }
 const checked=new Set()
 for(const [a,b]of shared){
   assert.notEqual(a,b)
   assert(!checked.has(a))
   checked.add(a)
   assert.equal(earlierTopic(a),undefined)
   assert.deepEqual(cardPractices(a),[])
   assert.deepEqual(companionCards(a),[b])
   assert(companionCards(b).includes(a))
 }
 assert.deepEqual(companionCards('example'),[])
})


test('V5.186 同一提问换材料时，回看能指出图中这一例，答错后也给同一解释',()=>{
 const notes=(v,patch,k='contrast')=>{
   const l=course(v),s={...l.initial,...patch}
   const at=(first,second)=>l.render({...s,first,second,checked:1},c)
   const answer=at(0,0)
   const pair=[...answer.plot.matchAll(/data-study="(?:first|second)" data-value="(\d)" aria-pressed="(?:true|false)" data-verdict="right"/g)].map(t=>+t[1])
   assert.equal(pair.length,2)
   const good=at(...pair)[k].split('<br>').at(-1)
   const retry=at(...pair.map(j=>(j+1)%3))[k]
   assert(retry.endsWith(good))
   return good
 }
 assert.match(notes(157,{lens:2}),/连、连、连/)
 assert.match(notes(157,{lens:2,swap:1}),/断、断、断/)
 assert.match(notes(158,{spot:2,beat:0}),/只开了形状/)
 assert.match(notes(158,{spot:2,shape:0}),/只开了动势/)
 for(const [gates,hint] of [/都收起/,/只展开局部/,/只展开通路/,/分别打开/].entries())
    assert.match(notes(160,{edge:6,gates}),hint)
 for(const [job,hint]of [/气的调节/,/沿水道/,/饮食所化/].entries())
    assert.match(notes(162,{query:2,job}),hint)
 assert.match(notes(163,{entry:4}),/五神/)
 assert.match(notes(163,{entry:8}),/五志/)
 assert.match(notes(174,{chart:5,spot:1}),/2 条.*甲的连线、朝上的箭头/)
 assert.match(notes(174,{chart:5,spot:2}),/2 条.*甲的连线、朝下的箭头/)
 assert.match(notes(174,{chart:7,layer:1},'bodyText'),/转述.*中间一组/)
 assert.match(notes(180,{mode:2,stage:0}),/四种.*中层和外层/)
 assert.match(notes(180,{mode:2,stage:1}),/两种.*外层未读/)
 assert.match(notes(181,{node:10}),/断、连、断.*中画是连画/)
 assert.match(notes(181,{node:10,mode:1}),/左侧有1画，右侧有2画/)
 for(const pattern of [0,63])for(let at=0;at<6;at++){
   const note=notes(183,{pattern,rule:3,at},'bodyText')
   assert(note.includes(pattern?'现在是连画':'现在是断画'))
   assert(note.endsWith((!!pattern===!(at%2))?'，当位。':'，未当位。'))
 }
 for(let at=0;at<6;at++){
   const note=notes(184,{op:4+at},'bodyText')
   assert(note.includes('动了'+c.lab.levels[at]+'位，要与'+c.lab.levels[(at+3)%6]+'位合看'))
 }
 for(const op of [10,11])assert(notes(184,{op},'bodyText').includes('另一组还有'+(op===10?3:6)+'层'))
})
