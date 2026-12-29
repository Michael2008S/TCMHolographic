import test from 'node:test'
import assert from 'node:assert/strict'
import {shelves,goDeeper,bookSeminars} from '../src/timeAtlasLibrary.js'
import {lessons,studyTopic} from '../src/timeAtlasStudy.js'
import {seminars} from '../src/timeAtlasSeminars.js'
import {materialIndex} from '../src/timeAtlasStudyContext.js'
import {exactStudy} from '../src/teacherStudy.js'
import {resolveReading} from '../src/teacherBooks.js'
import {read,at} from '../src/timeAtlasCycles.js'

const ctx={...materialIndex,clock:read(at('2026-06-08','10:30'))}
const lesson=v=>[...lessons,...seminars].find(l=>l.version===v)
function view(v,s={}){
 const m=lesson(v),x=m.render(Object.freeze({...m.initial,...s}),ctx)
 assert(!/(?:第[一二]册|[ⅠⅡ])[\s·第]*\d+|\d+\s*[页頁]|[AB][RK][A-HJ-NP-Z2-9]{6}[、.–—〜~～-]\d+/.test(JSON.stringify(x)),'V5.'+v+' 仅使用公开研读编号')
 assert(!/\b(?:undefined|NaN|Infinity)\b|<script/i.test(JSON.stringify(x)),x.title)
 const [q,a,i,d]=x.quiz
 assert(q&&a[i]&&d&&a.length===new Set(a).size,x.title)
 if(v>=67){
  assert(x.bids.length&&x.cards.length&&x.teachers.length,x.title)
  assert(x.bids.every(b=>/^[AB]R[A-HJ-NP-Z2-9]{6}$/.test(b)))
  if(x.compareBids)assert.deepEqual(x.compareBids,x.bids.slice(0,2))
  for(const {id,index} of x.teachers){
   const t=ctx.bookLessons.get(id)
   assert(t&&(index==null||t.rows[index]),id)
  }
 }
 return x
}
function play(v,patch,...steps){
 const m=lesson(v),s={...m.initial,...patch}
 for(const [k,n] of steps){
  const x=view(v,s)
  assert((x.controls+x.plot).includes('data-study="'+k+'" data-value="'+n+'"'),v+' '+k+' '+n+' '+x.title)
  m.change(s,k,n,ctx)
  assert.deepEqual(Object.keys(s).sort(),Object.keys(m.initial).sort())
 }
 return view(v,s)
}
const into=(a,s,b)=>goDeeper(a,{...lesson(a).initial,...s}).find(x=>x.version===b)?.selection

test('旧课换选项后仍按课堂问题组织讲解，隐去书目线索',()=>{
 for(let organ=0;organ<5;organ++)for(let aspect=0;aspect<6;aspect++){
  assert.match(view(13,{part:2,organ,aspect}).contrast,/比较形体.*五液与五志/)
 }
 const mental=view(34,{tab:3,reference:1})
 assert.doesNotMatch(JSON.stringify(mental),/书名|封面|扉页|ISBN/)
 assert.match(mental.bodyText,/学术传统/)
 for(const volume of [0,1])view(25,{tab:2,volume})
 for(let other=0;other<4;other++)view(27,{tab:2,other})
 for(const trial of [0,1])view(66,{tab:3,trial})
 for(let fragment=0;fragment<9;fragment++){
  const x=view(42,{tab:1,fragment,part:0})
  assert.match(x.title,/本题读/)
  assert.match(x.quiz[0],/关系/)
 }
 for(const mask of [30,31])for(const full of [0,1])for(const open of [0,1]){
  const x=view(47,{tab:1,mask,full,open})
  assert.equal(x.bodyText.includes('血量充足'),!full)
  assert.equal(x.bodyText.includes('心阳推动有力'),mask===30)
  assert.equal(x.bodyText.includes('脉有弹性且通畅'),!open)
 }
})

test('辨据各课的原位入口、精确教师行、表头与复原',()=>{
 for(const {version:v,rows,name,words,from} of shelves.filter(l=>l.version>=67)){
  const m=lesson(v)
  assert.equal(studyTopic(name).version,v)
  for(const row of rows){
   const [id,k]=row.split('.')
   assert(ctx.bookLessons.get(id).rows[+k])
   const t=bookSeminars(id,+k).find(t=>t.version===v)
   assert(t&&t.name===name)
   view(v,t.selection)
  }
  assert(from.every(n=>n<v&&lesson(n)))
  for(const s of Object.values(words)){
   assert.deepEqual(play(v,s,['restart',0]),view(v))
   assert(Object.keys(s).every(k=>Object.hasOwn(m.initial,k)))
  }
 }
})

test('从旧课换一个选项再进入辨据课，不能把旧课选项序号当作新题的下标',()=>{
 const starts=new Set(shelves.filter(t=>t.version>=67).flatMap(t=>t.from))
 const seen=new Set()
 for(const from of starts){
   const m=lesson(from)
   const check=s=>{
     for(const {version,selection} of goDeeper(from,s)){
       if(version<67)continue
       const id=JSON.stringify([from,version,selection])
       if(seen.has(id))continue
       seen.add(id)
       for(const key of Object.keys(selection))assert(Object.hasOwn(lesson(version).initial,key),id)
       view(version,selection)
     }
   }
   const choices=s=>{
     const v=m.render(Object.freeze({...s}),ctx)
     return [...(v.controls+v.plot).matchAll(/data-study="(\w+)" data-value="(\d+)"/g)]
       .filter(([,k])=>!['lesson','related'].includes(k)).map(([,k,n])=>[k,+n])
   }
   const select=(state,key,n)=>{
     const next={...state}
     if(m.change)m.change(next,key,n,ctx)
     else next[key]=n
     return next
   }
   const tabs=choices(m.initial).filter(([k])=>k==='tab').map(([k,n])=>select(m.initial,k,n))
   for(const s of [m.initial,...tabs]){
     check(s)
     for(const [k,n] of choices(s))check(select(s,k,n))
   }
 }
 assert(seen.size>0)
})

test('V5.67 两肠三处材料独立撤据，图338不加线，四词分别归位',()=>{
 const m=lesson(67)
 const old=view(29,{route:0,at:2}).plot.match(/<svg [^>]+>([\s\S]+?)<\/div>/)[1]
 for(let mask=0;mask<8;mask++){
  const expected=[Number(!!(mask&1))+Number(!!(mask&2)),Number(!!(mask&2)),Number(!!(mask&4)),3]
  for(const [claim,a] of expected.entries()){
   const x=view(67,{claim,mask})
   assert.equal(x.quiz[2],a)
   assert(x.plot.includes(old))
   assert.equal(x.bids.includes('BRZ8XZ6P'),!!(mask&2))
  }
 }
 assert.deepEqual(into(29,{at:2},67),{route:0,at:2,claim:0})
 assert.equal(play(67,{},['waterPoint',3],['mask',5]).title,'大肠主津 · 待查')
 const sorted=play(67,{},['tab',1],['put',1],['verb',1],['put',2],['verb',2],['put',2],['verb',3],['put',1])
 assert.match(sorted.bodyText,/四词已归位/)
 assert.match(play(67,{tab:1},['put',2]).bodyText,/受纳/)
 assert.deepEqual([0,1].map(way=>view(67,{tab:2,way}).quiz[2]),[1,2])
 for(const [q,first] of [['大肠主津','BRZ8XZ6P'],['小肠主液','BR4PGSR7']]){
  for(const privateIndex of [null,{find:()=>[],pathFor:()=>{}}]){
   const x=resolveReading('查书 '+q,{privateIndex})
   assert.equal(x.targets[0].version,m.version)
   assert.equal(x.parallel[0][0],first)
   assert.equal(x.parallel.length,3)
  }
 }
})

test('V5.68 化与运分别选，撤心肺转述仍有中央，水液不补心脉运载',()=>{
 assert(into(46,{subject:1,task:0},68))
 assert.equal(into(29,{route:4,at:2},67),undefined)
 assert.deepEqual(into(15,{route:4,at:1},67),{route:1,at:3,claim:1})
 for(const mask of [0,1,2,3])for(const focus of [0,1])for(const water of [0,1]){
  const v=view(68,{mask,focus,water})
  assert.equal(v.quiz[2],mask)
  assert.match(v.wrong[4],/BRZKGJUG.*并列.*不能接成/)
  assert.equal(v.scene.lights.length,focus&&mask>=2?3:1)
  assert.equal(v.bids.includes('BRZ8XZ6P'),!!water)
 }
 const result=play(68,{},['focus',1],['mask',1],['water',1],['verb',0],['verb',1],['water',0])
 assert.match(result.plot,/脾自散精.*后半待查/)
 assert.deepEqual(result,view(68,{mask:1,focus:1}))
 for(const caseNo of [0,1])assert.equal(view(68,{tab:1,caseNo,extra:0}).quiz[2],0)
})

test('V5.69 腠理区别近义与宽说，遮卫气职分保留濡养，复述不多算',()=>{
 assert(into(29,{tab:1,object:2},69))
 assert.equal(into(29,{route:0,at:5,outlet:1},69),undefined)
 for(let alias=0;alias<3;alias++)for(const wide of [0,1])assert.equal(view(69,{alias,wide}).quiz[2],wide)
 for(let mask=0;mask<8;mask++){
  for(let job=0;job<4;job++)assert.equal(view(69,{tab:1,mask,job}).quiz[2],job?[0,0,1,1,1,1,2,2][mask]:mask%2)
 }
 assert.match(play(69,{},['tab',1],['mask',6],['job',2]).title,/濡润/)
 assert.equal(view(69,{tab:1,mask:0}).bids.join(), 'BR2KM4CE')
 assert.equal(view(69,{tab:2}).quiz[2],0)
})

test('研读范围的首尾都用独立编号',()=>{
 const old=view(40)
 assert.match(old.refs,/ARZS2CYH、ARQQF5UY/)
 const pair=view(69,{tab:2,aside:1})
 for(const id of ['BR3CHRM4','BR67WCYL'])assert(pair.bids.includes(id)&&pair.plot.includes(id))
})

test('V5.70 口津同词保留两项，撤起源段仍留表内配属，不用耳部指代唾',()=>{
 for(const [clue,n] of [0,1,2,0].entries())for(const origin of [0,1]){
  const v=view(70,{tab:1,clue,origin})
  assert.equal(v.quiz[2],n)
  assert.equal(v.bids.includes('BRVVK6Y7'),!!origin)
  assert.equal(view(70,{tab:1,clue,origin,ask:1}).quiz[2],origin)
 }
 for(let fluid=0;fluid<5;fluid++){
  assert.equal(into(20,{tab:2,axis:13,organ:fluid},70).fluid,fluid)
  assert.equal(view(70,{fluid,show:0}).quiz[2],fluid)
 }
 const saliva=play(70,{fluid:4},['origin',0])
 assert.equal(saliva.scene.spot[2],'口部参照')
 assert(saliva.bids.includes('BR2P3X6W'))
 assert.match(view(70,{fluid:0}).bodyText,/略过/)
 assert.doesNotMatch(view(70,{fluid:1}).bodyText,/略过/)
})

test('V5.71 脉词与四项分别撤据，一篇可有两方，厥阴经校读，旧方图带原名',()=>{
 for(let i=0;i<7;i++)assert.equal(view(71,into(29,{tab:2,meaning:i},71)).quiz[2],i)
 for(let mask=0;mask<16;mask++){
  const v=view(71,{tab:1,mask})
  assert.deepEqual(v.bids,['BRV3HWXD','BRCS7LLL'])
  assert.equal(v.quiz[2],mask===15?2:1)
 }
 const v=play(71,{tab:2},['part',1],['other',1],['part',5])
 assert.match(v.title,/厥阴篇 · 乌梅丸/);assert.equal(v.bids[0],'BR8UKVMF')
 for(const [part,other,chart] of [[1,0,3],[2,0,7],[3,1,5]]){
  const x=view(71,{tab:2,part,other})
  assert.equal(x.links.find(r=>r.version===24).selection.chart,chart)
  assert.match(x.title,new RegExp(ctx.layouts[chart][0]))
 }
 assert.match(view(71,into(66,{chart:5},71)).title,/理中汤/)
 assert.match(view(71,{tab:2,part:4}).refs,/BR62VLD8/)
})

test('V5.72 七组有五分工，撤活动不删声音，保留待议项，常解不可逐项硬配',()=>{
 for(let strip=0;strip<7;strip++){
   const v=view(72,{strip})
   assert.equal(v.quiz[2],[0,1,1,1,1,1,2][strip]);assert.equal(v.bids[0],['BR7KJMTC','BR2LJZRX','BR6GNEEJ','BRQWDXRT','BRM56BEL','BR5PFWVV','BRQ4Y8YB'][strip])
 }
 const v=play(72,{},['strip',2],['pending',2],['tab',1],['scope',1])
 assert.equal(v.quiz[2],2);assert(!v.bids.includes('BRQ4Y8YB'));assert(v.bids.includes('BR6GNEEJ'))
 assert.equal(v.links[0].selection.strip,2)
 const z=view(72,{tab:1,scope:2})
 assert(!z.scene);assert.match(z.bodyText,/不能唯一/);assert.equal(z.quiz[2],0)
 assert.match(view(72,{tab:2,align:1}).wrong[0],/共通背景/)
 assert.equal(into(48,{tab:2},72).strip,5)
 for(let strip=0;strip<7;strip++){
   const question=view(72,{strip})
   assert.doesNotMatch(question.plot+question.title,/肺气虚|诊断/)
   assert.equal(question.quiz[1].length,3)
 }
 const perspire=view(72,{strip:3})
 assert.equal(perspire.links[0].version,69);assert.equal(perspire.links[0].selection.tab,1)
 assert.equal(view(72,{strip:2}).links[0].version,48)
})

function transfer(v,first,both){
 const tabs=[...view(v).controls.matchAll(/data-study="tab" data-value="(\d+)"/g)]
 const tab=+tabs.at(-1)[1]
 const labels=[]
 for(const proofStep of [0,1,2]){
   const q=play(v,{tab},['proofStep',proofStep])
   assert.equal(q.bids.length,proofStep===1?2:1)
   assert.equal(q.links[0].version,v)
   assert.notEqual(view(v,q.links[0].selection).title,q.title)
   labels.push(q.quiz[1][q.quiz[2]])
 }
 assert.deepEqual(labels,[first,both,first])
}
test('未提供、另段和同段抄件分别设预期，不能以卡片数量判定',()=>{
 transfer(67,'只见小肠主液','并见大肠主津')
 transfer(68,'仅见这条水路','另有两种说明')
 transfer(69,'可认别名','可再读开合')
 transfer(70,'只见涎段','两段共有口津')
 transfer(71,'可解释脉词','可列四项示例')
 transfer(72,'只见分组举例','两段同词异问')
})

test('V5.73 毛与发分开，撤血养仍保留所华，齿不替换发，比较引说和两释',()=>{
 const start=into(13,{organ:4,part:2,aspect:2},73)
 const v=play(73,start,['mask',2])
 assert.match(v.plot,/所华 · 发/);assert.equal(v.quiz[2],4)
 const hair=play(73,start,['mask',2],['site',1])
 assert(!hair.bids.includes('BR5SNRME'));assert.doesNotMatch(hair.plot,/肾精|血养/)
 assert.deepEqual(play(73,start,['mask',2],['site',1],['site',0]).plot,v.plot)
 assert.equal(view(73,{tab:1,site:3}).quiz[2],3)
 for(let i=0;i<5;i++)assert.match(view(73,{organ:i}).plot,new RegExp(ctx.bookLessons.get('pair').rows[5+i].to))
 for(let source=0;source<3;source++)assert.equal(view(73,{tab:2,source}).quiz[2],source)
 assert.match(view(17,view(73,{tab:2}).links[0].selection).title,/肾|作强/)
})

test('V5.73 换例与重复引用的边界',()=>transfer(73,"只见原分类","另有形质比较"))

test('V5.74 鼻区与整面互不覆盖，色泽未填，言语有独立的依据，回看眼睑不带舌区',()=>{
 const start=into(30,{fromBook:1,sector:2},74)
 assert.equal(start.sector,2)
 const n=play(74,start,['field',1],['field',3],['sector',0],['sector',2])
 assert.match(n.title,/鼻配脾.*保留/)
 assert.equal(n.plot.match(/所见未填/g).length,2)
 const local=play(74,start,['whole',0])
 assert.doesNotMatch(local.plot,/<ellipse/);assert(!local.bids.includes('BRR68GNE'))
 for(let mask=0;mask<8;mask++)for(let reason=0;reason<3;reason++){
   const v=view(74,{tab:1,mask,reason})
   assert.equal(v.quiz[2],Number(!(mask&(1<<reason))))
   for(const [j,b] of ['BR56TXK6','BR5SU5Y6','BRMXDYLQ'].entries())assert.equal(v.bids.includes(b),!!(mask&(1<<j)))
 }
 const eye=play(74,{tab:1},['mask',5],['tab',2],['lens',3])
 assert.match(eye.plot,/肉轮/);assert.doesNotMatch(eye.plot,/舌尖|tongueZone|言语/)
 assert.deepEqual(eye.links[0].selection,{tab:2,part:0})
})

test('V5.74 换例与重复引用的边界',()=>transfer(74,"只可分清范围","还可追问光泽"))

test('V5.75 同一心位换问，撤去曲直不补方向，肺三问和肾闭藏分读',()=>{
 const a=view(75,into(13,{organ:1,part:1},75)),b=play(75,{},['ask',1])
 assert.match(a.title,/炎上/);assert.match(b.title,/宜降/);assert.deepEqual(a.scene,b.scene)
 assert.equal(a.plot.split('studyPair')[0],b.plot.split('studyPair')[0])
 for(let organ=0;organ<5;organ++)for(let ask=0;ask<3;ask++){
  const v=play(75,{},['organ',organ],['ask',ask])
  assert.equal(v.quiz[2],ask);assert.doesNotMatch(v.plot,/走法待查|直升|圆升|%刚/)
 }
 const no=view(75,{tab:1,curve:0})
 assert.match(no.plot,/走法待查/);assert(!no.bids.includes('BRDWGK9J'))
 assert.match(play(75,{tab:1},['curve',2]).bodyText,/偏态/)
 assert.match(play(75,{ask:1},['organ',3]).title,/华盖/)
 assert.match(view(75,{organ:3,ask:1}).title,/娇脏/)
 assert.match(view(75,{organ:4,ask:2}).title,/守位/)
})

test('V5.75 换例与重复引用的边界',()=>transfer(75,"只知向上","可讨论两种走法"))

test('V5.76 俗语不能定脏，撤发动仍能查所应，认知义与所藏不继承气机',()=>{
 const a=view(76,into(34,{tab:2,organ:0},76))
 assert.doesNotMatch(a.plot+a.bodyText,/应肝|肝|心|肺|肾/);assert.equal(a.quiz[2],3)
 const b=play(76,{},['reveal',0],['reveal',1],['mask',2])
 assert.match(b.plot,/怒应肝/);assert(!b.bids.includes('BR7ZZHUM'));assert.equal(b.quiz[2],1)
 for(let emotion=0;emotion<5;emotion++)for(let mask=0;mask<8;mask++){
  const v=view(76,{emotion,mask})
  assert.equal(v.quiz[2],[3,0,1,2][mask&3])
  assert.equal(v.bids.includes('BR2P3X6W'),!!(mask&2))
 }
 const t=play(76,{tab:1,sense:1},['sense',0])
 assert.doesNotMatch(t.plot+t.bodyText,/气结/)
 assert.match(view(76,{tab:1,sense:2}).bodyText,/作者提出/)
 const z=play(76,{tab:2},['word',1])
 assert.doesNotMatch(z.plot+z.bodyText,/气下/)
 assert.match(view(76,{tab:2,word:2}).plot,/肺 · 悲.*心 · 忧/)
})

test('V5.76 换例与重复引用的边界',()=>transfer(76,"先认日常表达","另能说明怒的配属"))

test('V5.77 撤回醒后叙述不否定梦，两支可以独立收起，古注与拟读不同',()=>{
 const a=play(77,{},['where',3],['record',7],['where',2])
 assert.match(a.plot,/梦境已列，回忆缺记/);assert.match(a.plot,/魂.*识神/);assert(!a.scene)
 for(let record=0;record<16;record++)for(let ways=0;ways<4;ways++){
  const x=view(77,{record,ways})
  assert.equal(x.bids.includes('BRFNU67T'),!!(record&4&&ways&2))
  assert.equal(x.bids.includes('BRFKPHEL'),!!(record&4&&ways&1))
  assert.equal(x.quiz[2],3-((record&4)?2:0)-((record&8)?1:0))
 }
 const b=view(77,into(34,{moment:2},77))
 assert.match(b.title,/醒后能述/)
 assert.match(play(77,{},['tab',1],['kind',2]).bodyText,/考证/)
 assert.match(view(77,{tab:1,record:7}).plot,/回忆缺记/)
})

test('V5.77 换例与重复引用的边界',()=>transfer(77,"可以问情景如何变化","两种提问可以并列"))

test('V5.78 两张卡随问题换列，属不能改成等于，撤数序只留禀受',()=>{
 const a=play(78,into(35,{tab:2,branch:4,nodeNo:2},78),['equal',1])
 assert.match(a.title,/等号不成立/);assert.match(a.bodyText,/合说/)
 for(const id of ['BRFVLXFL','BRTMLRJX','BR85SV35','BRHK5EPR'])assert(a.bids.includes(id))
 for(let axis=0;axis<4;axis++)for(let caseNo=0;caseNo<2;caseNo++){
  const x=view(78,{axis,caseNo})
  assert.match(x.plot,/生长发育.*纳气/);assert.equal(!!x.scene,false)
 }
 const b=play(78,{},['tab',2],['show',0])
 assert(b.bids.includes('BRTGKJVV'));assert(!b.bids.includes('BRXTHVA5'));assert.match(b.plot,/父母所禀/)
 const k=view(78,{tab:2,note:1})
 assert.match(k.plot,/阴画.*2 画.*阳画.*1 画/);assert.match(k.bodyText,/只能数卦画/)
 assert(view(78,{tab:1,stage:2}).links.some(t=>t.version===47&&t.selection.job===4))
})

test('V5.78 换例与重复引用的边界',()=>transfer(78,"可以谈归属","只填肾阴会漏掉合说"))

test('V5.79 缩写可还原，撤物候不动历注，换节气不沿用旧观察',()=>{
 const a=play(79,into(43,{},79),['phase',1],['leaf',0])
 assert.match(a.plot,/立秋/);assert.match(a.plot,/物候未知/);assert.match(a.bodyText,/暂缺/)
 const b=play(79,{},['person',1],['leaf',2],['phase',0])
 assert.doesNotMatch(b.plot,/已经落叶|几年来/);assert.match(b.plot,/省略/)
 const c=play(79,{},['person',1],['leaf',2],['phase',0],['show',1])
 assert.match(c.plot,/已经落叶/);assert.match(c.plot,/几年来/)
 const d=play(79,{},['weather',1],['when',1])
 assert.match(d.plot,/白露/);assert.doesNotMatch(d.plot,/当晚有雨|尚未落叶/)
 assert.equal(new Set([0,1,2].map(caseNo=>view(79,{tab:2,caseNo}).bodyText)).size,3)
 assert.match(view(79,{tab:2,caseNo:1}).bodyText,/方向相反/)
})

test('V5.79 换例与重复引用的边界',()=>transfer(79,"可读先后","可补这一棵的观察"))

test('V5.80 同数两读，转述与取义并列，同一爻不能混填三栏',()=>{
 const q=view(80)
 assert.match(q.title,/少阳或少阴/);assert.doesNotMatch(q.plot,/起于|阳渐长/)
 const a=play(80,{},['phase',2]),b=play(80,{},['phase',2],['exchange',2])
 for(const v of [a,b])assert.match(v.plot,/阴画 1.*阳画 1/)
 assert(a.bids.includes('ARTPTZZ3'));assert(!b.bids.includes('ARTPTZZ3'));assert(b.bids.includes('ARK56EDQ'))
 assert.match(a.plot,/阳渐长/);assert.match(b.plot,/阴渐长/)
 const x=play(80,{bits:2,phase:2},['tab',1],['layer',1],['lens',1])
 assert.match(x.title,/肺 · 兑/);assert.match(x.plot,/阳中之太阴.*阳中之少阴/);assert.match(x.plot,/题与文待校/)
 assert.match(view(80,{tab:1,organ:2}).bodyText,/交接/)
 const z=view(80,into(52,{at:0},80))
 assert.match(z.plot,/命门.*膀胱.*足少阴肾经/)
 for(let at=0;at<6;at++)for(let col=0;col<3;col++){
  const y=view(80,{tab:2,at,col});assert(!y.scene)
  assert.equal(y.quiz[2],col);assert.equal(y.links[0].selection.at,at)
  assert(y.quiz[1][2].endsWith('经'))
 }
 assert.match(view(80,{tab:2,at:5,col:2}).title,/手太阴肺经/)
})

test('V5.80 换例与重复引用的边界',()=>transfer(80,"六藏首项可定","同位经名另有依据"))

test('课堂题名兼容旧问法，只匹配整句并保留原来的分支',()=>{
 const a=studyTopic('主气与气根'),b=studyTopic('胆与诸脏的两解')
 assert.deepEqual(a,{mode:7,version:48,selection:{breath:3,root:1}})
 assert.deepEqual(b,{mode:7,version:49,selection:{}})
 assert.deepEqual(studyTopic('肺是气之主，肾是气之根'),a)
 assert.deepEqual(studyTopic('11 藏都取决于胆'),b)
 assert.deepEqual(resolveReading('查书 主气与气根').targets,[a])
 assert.deepEqual(resolveReading('查书 胆与诸脏的两解').targets,[b])
 const familiar=resolveReading('查书 凡11藏都取决于胆')
 assert.equal(familiar.item.id,'R22')
 assert.deepEqual(bookSeminars(familiar.item.id).map(({name,...dest})=>dest),[
   b,{mode:7,version:111,selection:{person:1}}
 ])
 assert.equal(studyTopic('我的11藏都取决于胆吗'),undefined)
})

test('V5.81 只有寒热保留两个候选，互损终幅不能倒推，格拒同刻不串线',()=>{
 for(let sign=0;sign<2;sign++){
  const m=view(81,{sign});assert.equal(m.quiz[2],2);assert.doesNotMatch(m.controls,/增出|缺减/)
  const a=play(81,{sign},['cover',0],['right',0]),b=play(81,{sign},['cover',0],['right',1])
  assert.equal(a.plot.split('M160 5')[0],b.plot.split('M160 5')[0]);assert.notDeepEqual(a.bids,b.bids)
  assert.match(b.bodyText,/相对/);assert.equal(b.quiz[2],1)
  const y=play(81,{tab:2,inside:sign},['region',1])
  assert.match(y.title,/同刻看外/);assert(!y.scene)
 }
 for(let first=0;first<3;first++){
  const x=view(81,{tab:1,first})
  assert.equal(x.quiz[2],first)
  assert.equal(x.bids.includes('ARGPUUH2'),first===2)
  assert.equal(x.bids.includes('AR7Q9JFH'),first===1)
 }
 const p=into(21,{tab:2,kind:1,side:0},81)
 assert.equal(p.sign,1);assert.equal(p.cover,0)
 assert.match(view(81,{tab:1}).plot,/不能从终幅/)
})

test('V5.81 换例与重复引用的边界',()=>transfer(81,"可说两侧均不足","可补出阴在先"))

test('V5.82 错综可回推，抽移保留身份，翻两端不等于换序，撤条件止于卦变',()=>{
 for(let member=0;member<4;member++)for(let method=0;method<2;method++){
  const q=view(82,{member,method}),j=q.quiz[2]
  assert.equal(j,member^(method?2:1))
  assert.equal(play(82,{member,method},['follow',j]).quiz[2],member)
 }
 for(let way=0;way<2;way++){
  const entry=into(31,{tab:1,lessonCase:2,detail:way},82)
  const t=play(82,entry,['stage',1],['stage',2]);assert.match(t.title,/未放回/);assert.match(t.plot,/手中/)
  const r=play(82,entry,['stage',3])
  assert(r.plot.includes(way?'000111 → 100011':'111000 → 110001'))
  assert.match(r.bodyText,way?/上画.*初、四/:/初画.*三、上/)
  assert.doesNotMatch(view(82,{way,tab:1,stage:4}).title,/损|益/)
  const a=play(82,{tab:2,way},['assume',1],['assume',0])
  assert(!a.bids.includes('ARDG9HFV'));assert.match(a.plot,/暂不推论/);assert.doesNotMatch(a.plot,/补与泻/)
 }
})

test('V5.82 换例与重复引用的边界',()=>transfer(82,"可指认原初画","可区分身份和槽位"))

test('V5.83 成器后撤炼制理由，条件撤销时退出该段，编者设问不补结论',()=>{
 const a=play(83,into(33,{tab:2,trial:2},83),['metal',1])
 assert.match(a.plot,/可能反坏/);assert(!a.bids.includes('AR3EZRQD'))
 const z=play(83,{},['tab',1],['water',1])
 assert(z.bids.includes('AR9HASA3'));assert.match(z.bodyText,/不在|不能接触/)
 const b=play(83,{tab:1,water:1},['water',0])
 assert(!b.bids.includes('AR9HASA3'))
 for(const water of [0,1])assert.match(view(83,{tab:1,wood:1,water}).title,/未说/)
 for(let chain=0;chain<3;chain++)for(let extra=0;extra<3;extra++){
  const t=view(83,{tab:2,chain,extra})
  assert.equal(t.quiz[2],Number(chain<2&&extra===1));assert(!t.scene)
 }
})

test('V5.83 换例与重复引用的边界',()=>transfer(83,"可谈锻炼助成器","要分尚未成器和已成器"))

test('V5.84 重排仍锁同一卡，撤结构位置即退，药理换问题时重新核查',()=>{
 const x=play(84,{},['card',4],['ask',0])
 assert.equal(x.scene.lights[0][0],'lungs')
 const y=play(84,{card:4,ask:0},['structure',0])
 assert(!y.scene);assert.match(y.title,/待核/);assert(!y.bids.includes('ARJZZ6RN'))
 const z=play(84,{},['structure',0],['scheme',1])
 assert.match(z.title,/合整体 · 行水 · 有据/);assert.match(z.bodyText,/通调水道/);assert(!z.scene)
 for(const scheme of [0,1])for(let card=0;card<5;card++)for(let ask=0;ask<4;ask++){
   const t=view(84,{scheme,card,ask})
   assert.equal(!!t.scene,ask===0&&card===4);if(ask>=2)assert.equal(t.quiz[2],0)
 }
 const a=play(84,{tab:2},['claim',1],['topic',1])
 assert.match(a.title,/重新待核/);assert.match(a.plot,/未选/)
 assert.match(view(84,into(53,{tab:1,record:1},84)).title,/合整体.*待核/)
})

test('V5.84 换例与重复引用的边界',()=>transfer(84,"可复述联系","另一问要补结构资料"))

test('V5.85 起源推想和图谱开关互不代证，切脉不补画深线',()=>{
 for(let vessel=0;vessel<3;vessel++)for(let focus=0;focus<4;focus++)for(let paint=0;paint<2;paint++){
  const v=view(85,{vessel,focus,paint})
  assert.deepEqual(v.scene?.routes,paint&&focus===3?view(18,{tab:1,vessel}).scene?.routes:undefined)
  if(v.scene){
   assert.equal(v.subject,ctx.vessels[vessel][0])
   assert.match(v.scene.legend,vessel===1?/背面/:/正面/)
  }
 }
 const a=play(85,{},['subject',1],['focus',2])
 assert(!a.scene);assert.equal(a.quiz[2],1);assert.match(a.plot,/stroke-dasharray/)
 const b=play(85,{subject:1,focus:2},['extend',0],['paint',0])
 assert.equal(b.quiz[2],0);assert(!b.bids.includes('BRLPAMVM'));assert.doesNotMatch(b.plot,/作者推想|stroke-dasharray/)
 for(const code of ['BRKFDHJ7','BRJ4F4PY'])assert(b.bids.includes(code))
 assert.match(view(85,into(17,{tab:1,item:3},85)).title,/奇恒 · 脉/)
 for(let kind=0;kind<3;kind++)assert(!view(85,{tab:2,kind}).scene)
})

test('V5.85 换例与重复引用的边界',()=>transfer(85,"女子胞与冲任有关","另有作者提出的解释"))

test('V5.86 月候独立，收起转释仍查时辰，简称由教师进入同字课时不落点',()=>{
 for(const [branch,label] of ['寅时','子时'].entries()){
  const notes=view(86,{branch}).plot
  for(const phase of [0,1,2]){
   const a=play(86,{branch},['phase',phase],['gloss',0])
   for(const id of ['BRLRZJTK','BR3TD6WA'])assert(a.bids.includes(id))
   assert(!a.bids.includes('BRBYANVK'));assert(!a.scene)
   for(const t of [label,branch?'十一月':'正月',branch?'渭水':'河水'])assert(notes.includes(t)&&a.plot.includes(t))
  }
 }
 for(const [duet,word] of ['通谷','窍阴'].entries()){
   const {item}=resolveReading('查书 '+word)
   assert.equal(item.target,null)
   const link=bookSeminars(item.id).find(t=>t.version===37)
   const v=view(37,link.selection)
   assert(!v.scene);assert.match(v.title,/全称待选/)
   assert.equal(play(37,link.selection,['member',1]).scene.mark.id,duet?'GB11':'KI20')
   for(let mask=0;mask<8;mask++){
    const x=view(86,{tab:1,mask,duet})
    assert(!x.scene);assert.equal(x.quiz[2],Number(mask===7))
    if(mask===7)assert.match(x.bodyText,duet?/足窍阴 GB44/:/足通谷 BL66/)
   }
 }
 const r=play(86,{tab:1,mask:7},['duet',1]);assert.match(r.title,/尚未核全/)
 assert.match(view(86,into(37,{tab:1,channel:10,readRing:2},86)).title,/胆经 · 时辰子时/)
})

test('V5.86 换例与重复引用的边界',()=>transfer(86,"先读月候所指","可说明作者怎样过渡"))

test('V5.87 控制位置与时点两种变化，暑火只亮共同项，撤天气仍保留术语',()=>{
 const x=play(87,{},['pattern',1],['pattern',2])
 assert.equal(x.quiz[2],2);assert.match(x.plot,/甲直立、未见、甲直立、未见/)
 assert.doesNotMatch(x.plot,/乙直立/)
 assert.match(play(87,{},['pattern',3]).plot,/左倾/)
 assert.match(play(87,{tab:1},['meaning',1],['pair',2]).bodyText,/沉重/)
 const y=play(87,{tab:2},['weather',0],['item',5])
 assert.match(y.title,/耗气伤津 · 暑、火/);assert.match(y.bodyText,/外部致因待查.*火的传统/)
 assert.match(view(87,{tab:2,feature:3}).title,/暑、燥、火/)
 assert.equal(view(87,into(39,{tab:3},87)).quiz[2],1)
})

test('V5.87 换例与重复引用的边界',()=>transfer(87,"不能说位置游移","可借显隐来读数变"))

test('V5.88 兼象并列不排时序，撤回反馈保留产物和观察，本与变不互填',()=>{
 for(let look=0;look<5;look++){
  const v=play(88,{look},['mask',1],['mask',3],['forward',1]);assert.match(v.bodyText,/并列.*没有时间/)
 }
 for(const sight of [0,1,2,3]){
  const a=play(88,{tab:1,sight},['next',1],['loop',1])
  assert.match(a.plot,/stroke-dasharray/);assert(a.bids.includes('BR2HDZ8X'));assert.equal(a.quiz[2],0)
  const b=play(88,{tab:1,sight,next:1,loop:1},['loop',0])
  assert.doesNotMatch(b.plot,/stroke-dasharray/);assert.match(b.plot,/痰 · 产物/);assert(!b.scene)
  assert.deepEqual(a.bids.filter(id=>id!=='BR2HDZ8X'),b.bids)
 }
 for(let part=0;part<5;part++)assert.equal(view(88,{tab:2,part}).quiz[2],Number(part<3))
 assert.match(view(88,into(57,{tab:1,sense:1},88)).title,/可感知/)
})

test('V5.88 换例与重复引用的边界',()=>transfer(88,"能讲反馈关系","可另述所列三处"))

test('V5.89 先问时间不补地点，缺答留空，亲闻改成转述，切诊不能补齐四栏',()=>{
 const a=play(89,{},['latest',0])
 assert.match(a.title,/部位待问/);assert.doesNotMatch(a.plot,/前额|阳明/);assert(!a.bids.includes('BRK7MU66'))
 const b=play(89,{},['latest',3]);assert.match(b.plot,/问过未答/);assert.match(b.bodyText,/否认/)
 const c=play(89,{},['latest',1],['review',1]);assert.match(c.plot,/前额一带与阳明并举/);assert(!c.scene)
 assert.deepEqual(play(89,{},['latest',1],['review',1],['asked',0]),view(89))
 for(const via of [0,1])for(const sort of [0,1,2]){
  const x=view(89,{tab:1,via,sort});assert.match(x.plot,/旁边传来两声咳嗽/);assert.equal(x.quiz[2],via)
 }
 const y=play(89,{tab:2},['oneOnly',8])
 assert.equal(y.plot.match(/没有材料/g).length,3);assert(!y.bids.includes('BR2868AX'))
 assert.match(view(89,into(38,{tab:1,sourceMode:1},89)).title,/询问得知/)
})

test('V5.89 换例与重复引用的边界',()=>transfer(89,"还缺具体部位","可复述区域例子"))

test('V5.90 收放两组符号，撤前提不猜机制，换问题时保留原回答并重评',()=>{
 assert.match(view(90).title,/两组均漏/)
 assert.match(play(90,{},['broad',1]).title,/两组重叠/)
 assert.equal(view(90,{record:3,broad:1}).quiz[2],0)
 const a=play(90,{tab:1},['mask',2],['mask',0])
 assert.doesNotMatch(a.plot,/情志侧重|气机侧重/);assert.match(a.bodyText,/不能选定/)
 for(const turn of [0,1,2]){
  const target=[1,2,0][turn],s=view(90,{tab:2,turn,scope:target})
  const t=play(90,{tab:2,turn,scope:target},['scope',(target+1)%3])
  assert.match(s.title,/层次相合/);assert.match(t.title,/需要重评/);assert.equal(t.quiz[2],s.quiz[2])
  assert.match(t.quiz[3],/重新组织/)
 }
 assert.match(view(90,{tab:3,meaning:1}).bodyText,/无时间记录/)
 const targets=['疾病全程','一组表现','单项颧红','时机']
 for(const [scope,target] of targets.entries()){
   for(const entry of [into(40,{tab:2,scope},90),into(23,{tab:2,layer:3,mech:scope},90)]){
     assert.deepEqual(entry,scope===3?{tab:3,meaning:1}:{tab:2,scope})
     assert(view(90,entry).title.includes(target))
   }
   if(scope<3)assert.deepEqual(into(23,{tab:2,layer:2-scope,mech:3},90),{tab:2,scope})
 }
})

test('V5.90 换例与重复引用的边界',()=>transfer(90,"要看同名下的前提","还要核对回答对象"))

test('V5.91 换组清掉温的假设，双卡限于原例，撤引说不撤并举和甘平回路',()=>{
 const x=play(91,{},['a',4],['b',3],['lock',1],['a',2],['b',3])
 assert.match(x.title,/锁辛 · 附子与石膏/);assert.doesNotMatch(x.plot,/温/)
 for(const lock of [0,1])for(let i=0;i<(lock?4:5);i++){
   const v=play(91,{lock},['a',i])
   const [a,b]=v.title.split(' · ')[1].split('与')
   assert.notEqual(a,b)
 }
 const y=play(91,{tab:1,pair:1},['citeMore',0])
 assert.match(y.title,/牡丹皮与赤芍/);assert(!y.bids.includes('BR7ADRUF'));assert.doesNotMatch(y.plot,/偏散|偏敛/)
 assert.equal(y.quiz[2],0)
 assert.equal(view(91,{tab:2,sense:2}).quiz[2],1)
 assert.deepEqual(view(91,into(24,{tab:1,left:4,right:3},91)).links[0].selection,{tab:1,left:4,right:3,reveal:2})
})

test('V5.91 换例与重复引用的边界',()=>transfer(91,"可问另一栏的味","同称甘温仍可辨程度"))

test('V5.92 分辨位、效与观察，加材料不扩大为全称，换部位不反转方向',()=>{
 for(let word=0;word<3;word++){
  const x=play(92,{word},['put',word]);assert.match(x.title,/对应/)
  assert.match(play(92,{word,put:word},['word',(word+1)%3]).title,/未归类/)
 }
 const x=play(92,{tab:1},['depth',1],['depth',2]);assert.match(x.bodyText,/联想到筋/);assert.equal(x.quiz[2],0)
 const y=play(92,{tab:1,depth:2},['example',1]);assert.doesNotMatch(y.plot,/油润感/)
 for(const part of [0,4]){
  const p=play(92,{tab:2},['part',part],['exception',1],['exception',0])
  assert.match(p.plot,/作用方向.*暂不指定/);assert.match(p.bodyText,/不能升级/)
  assert.equal(p.links[0].selection.part,part)
 }
 assert.match(view(92,into(41,{tab:0,chartNo:3,organ:0},92)).bodyText,/柴胡和香附/)
 for(const plant of [0,1])for(let part=0;part<10;part++){
  const before=view(62,{plant,part})
  const patch=into(62,{plant,part},92)
  const next=view(92,patch)
  assert.equal(next.title,before.title+' · 趋向另查')
  assert.deepEqual(next.links[0].selection,{plant,part})
  assert(before.bids.every(id=>next.bids.includes(id)))
 }
})

test('V5.92 换例与重复引用的边界',()=>transfer(92,"先辨位与效","还要区分生长观察"))

test('V5.93 同物状态与地点独立，撤状态不默认为生，山药不继承前例，撤卦仍有物象',()=>{
 for(const stateNo of [0,1,2])assert.match(view(93,{stateNo}).plot,/河南/)
 const x=play(93,{},['stateNo',2],['read',1],['other',1])
 assert.match(x.title,/山药 · 同地 · 未载/);assert.doesNotMatch(x.plot,/转黑|记作黑色|黄色/)
 assert.match(x.plot,/断面白/);assert.match(x.plot,/河南/)
 const y=play(93,{},['stateNo',0])
 assert.match(y.title,/未载/);assert.match(y.bodyText,/不按生品/)
 const z=play(93,{tab:2},['show',1],['show',0])
 assert.match(z.plot,/润与含水/);assert.doesNotMatch(z.plot,/<line/)
 assert.equal(into(63,{tab:2,dimension:1},93).stateNo,2)
})

test('V5.93 换例与重复引用的边界',()=>transfer(93,"只保留共同地点","增加山药自己的物象"))

test('V5.94 单行不补乙，换主语时只重读方向，撤卦、换方不借用原角色',()=>{
 const a=play(94,{},['duo',0]);assert.match(a.title,/单行/);assert.doesNotMatch(a.plot,/data-study="reverse" data-value="1"/)
 const b=play(94,{},['reverse',1])
 assert.match(b.title,/从乙看 · 相杀/);assert.equal(b.quiz[2],1)
 assert.match(play(94,{relation:4},['reverse',1]).title,/相畏/)
 assert.match(play(94,{relation:1},['reverse',1]).title,/合读 · 相须/)
 assert.equal(view(94,{tab:1}).quiz[2],1)
 const c=play(94,{tab:1,kind:1},['comment',0]);assert.match(c.plot,/咸水/);assert.doesNotMatch(c.plot,/<line/)
 assert.match(view(94,{tab:2,proof:1}).plot,/使 · 调和/)
 assert.equal(play(94,{tab:2,proof:1},['book',1],['proof',1]).quiz[2],0)
 assert.equal(studyTopic('配伍七情').version,24);assert.equal(studyTopic('七情配伍').version,24)
 assert.equal(studyTopic('七情换主语').version,94);assert.equal(resolveReading('查书 七情配伍').blocked,true)
 assert.equal(into(24,{tab:2,pair:0},94).duo,0)
})

test('V5.94 换例与重复引用的边界',()=>transfer(94,"可辨关系词","另有借卦的解释"))

test('V5.95 撤反问留常解，撤沿革留祖方释义，鱼眼只取三格并逐线分类',()=>{
 const v=play(95,{dispute:1},['challenge',0])
 assert.match(v.plot,/通行解释/);assert.doesNotMatch(v.plot,/作者反问/);assert(!v.bids.includes('BRQVJ38P'))
 const h=play(95,{tab:1},['chronicle',0])
 assert.doesNotMatch(h.plot,/<path|宋明/);assert(!h.bids.includes('BR2LWK3P'))
 assert.equal(h.quiz[2],1)
 for(let angle=0;angle<3;angle++){
  const v=play(95,{tab:2},['angle',angle]);assert.match(v.bodyText,/互藏/)
  const x=play(95,{tab:2},['angle',angle],['reveal',1])
  assert.deepEqual(x.plot,view(64,x.links[0].selection).plot)
 }
 assert.deepEqual([0,1,2,3,4].map(edge=>view(95,{tab:3,edge}).quiz[2]),[0,1,2,3,2])
 assert.match(view(95,into(64,{axis:0,level:1,reveal:1},95)).title,/一对 · 寒温/)
})

test('V5.95 换例与重复引用的边界',()=>transfer(95,"可以复述作者的质疑","可另述作者提出的分期"))

test('V5.96 五图逐线与八图三问，换图后没有上一图的方向和旁读',()=>{
 const diagrams=new Set()
 for(const [chart,total] of [3,10,4,4,5].entries()){
  for(let k=0;k<total;k++){
   const v=play(96,{chart},['branchNo',k])
   diagrams.add(v.plot.match(/<svg[^>]*>(.*?)<\/svg>/s)[1])
   assert(!v.scene);assert.equal(v.bids.length,1)
   assert(!JSON.stringify(v).includes(ctx.layouts[chart][0]))
   const w=play(96,{chart},['branchNo',k],['named',1],['showText',1],['explain',1])
   assert(w.plot.includes('课堂分组')&&w.plot.includes('方名另释'))
   assert(w.links[0].selection.chart===chart&&w.bids.length>=2)
   const h=play(96,{chart,branchNo:k,showText:1,named:1},['named',0])
   assert(!h.plot.includes('方名另释'));assert.equal(h.bids[0],v.bids[0])
  }
  for(const spot of ctx.layouts[chart][4].keys()){
   const s=into(42,{tab:2,chart,spot},96)
   assert.equal(view(96,s).links[0].selection.spot,spot)
  }
 }
 assert.equal(diagrams.size,26)
 const down=play(96,{},['showText',1],['explain',1],['sourceNo',3],['branchNo',9],['chart',2])
 assert.match(down.plot,/向下读/);assert.doesNotMatch(down.plot,/向外|协调支|作者 · 层次/)
 assert(!down.bids.includes('BRSXPHKU'));assert(down.bids.includes('BRWNZJZM'))
 assert.match(view(96,{chart:0}).quiz[3],/中轴/)
 const swap=play(96,{tab:1},['focusLine',2],['leftDiagram',2])
 assert.match(swap.title,/借什么象/);assert.deepEqual(swap.links.slice(0,2).map(l=>l.selection.chart),[2,1])
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(i!==j){
  const pair=view(96,{tab:1,leftDiagram:i,rightDiagram:j})
  assert.equal(pair.quiz[2],i>=5?j>=5?2:0:j>=5?1:3)
 }
 assert.deepEqual([0,1,2].map(noteNo=>view(96,{tab:2,noteNo}).quiz[2]),[0,1,2])
})

test('V5.96 换例与重复引用的边界',()=>transfer(96,"先保留内外层次","另认一组逐层向下"))

test('V5.97 中轴短箭、反向、方向未记和词义各自保留',()=>{
 const motions=[0,1,2,3,4].map(motion=>play(97,{},['motion',motion]))
 assert.deepEqual(motions.map(x=>x.quiz[2]),[0,1,2,3,3])
 for(const [i,y]of [171,136,43].entries())assert(motions[i].plot.includes('L240 '+y))
 for(const x of motions.slice(3))assert(!x.plot.includes('L240 ')&&x.plot.includes('<circle'))
 assert.notEqual(motions[3].bodyText,motions[4].bodyText)
 for(let records=0;records<16;records++)for(let ask=0;ask<4;ask++){
   const t=view(97,{tab:1,records,ask,motion:2})
   assert.equal(t.quiz[2],records&(1<<ask)?0:2)
   assert(t.plot.includes('明确向上'))
 }
 for(let meaning=0;meaning<7;meaning++){
  const x=view(97,into(71,{meaning},97))
  assert.deepEqual(x.links[0].selection,{meaning})
  assert.equal(x.quiz[2],meaning===1?0:1)
 }
 assert(!into(46,{tab:0},97))
 assert.equal(view(97,into(46,{tab:1},97)).quiz[2],1)
})

test('V5.98 宣降六格分开补对象，换行保存方向，云雨不能补缺',()=>{
 for(let object=0;object<3;object++)for(let column=0;column<2;column++){
  const s=into(29,{tab:1,object,direction:column},98)
  assert.deepEqual(s,{object,column})
  const k=column?'right':'left',dir=column?'inward':'outward'
  const a=play(98,s,[k,object])
  assert.equal(a.quiz[2],0)
  assert.deepEqual(a.links[0].selection,{tab:1,object,direction:column})
  assert.equal(play(98,s,[k,object],[dir,2]).quiz[2],2)
  assert.equal(play(98,s,[k,object],['object',(object+1)%3]).quiz[2],1)
  const b=play(98,s,[k,object],['column',1-column],[column?'left':'right',3],['column',column])
  assert.equal(b.quiz[2],0)
  assert.equal(play(98,{},['cell',object*2+column]).title,a.title)
 }
 for(let both=0;both<4;both++){
  const a=view(98,{tab:2,both}),b=play(98,{tab:2,both},['weather',1])
  assert.deepEqual(a.quiz,b.quiz)
  assert.notEqual(a.plot,b.plot)
  assert.equal(b.quiz[2],[0,1,1,2][both])
 }
 assert.equal(view(98,{tab:1,scale:0}).quiz[2],0)
})

test('V5.99 三喻单独撤据，总称只改分组，部位与字形各自独立',()=>{
 for(let region=0;region<3;region++)for(let mask=0;mask<8;mask++)for(let places=0;places<=1;places++){
  const v=view(99,{region,mask,places})
  assert.equal(v.quiz[2],mask&(1<<region)?region:3)
  assert.equal(v.plot.includes('上焦'),!!places)
  const whole=play(99,{region,mask,places},['tab',1])
  assert.match(whole.plot,/一焦/)
  assert(!whole.scene&&!whole.plot.includes('上焦'))
  assert.equal(whole.plot.split('缺动作').length,v.plot.split('缺动作').length)
 }
 assert.equal(view(99,into(17,{lens:3,region:2},99)).quiz[2],2)
 assert.equal(view(99,into(51,{tab:3,context:1},99)).quiz[2],1)
 for(const glyph of [0,1])assert.equal(view(99,{tab:2,glyph,question:1}).quiz[2],1)
})

test('V5.100 四出口六配对逐边反查，旁说和比喻均不改变原线',()=>{
 const common=[[5,5,2,4],[5,5,2,4],[2,2,4,2],[4,4,2,7]]
 for(let left=0;left<4;left++)for(let right=0;right<4;right++){
  const s={left,right}
  for(let column=0;column<2;column++){
   const length=[5,5,4,7][column?right:left]
   for(let i=0;i<length;i++){
    const v=play(100,s,['column',column],['edge',i])
    assert.equal(v.quiz[2],i>=length-common[left][right]?2:column)
    assert(v.title.includes('共用 '+common[left][right]+' 段'))
    assert.equal(v.links.length,left===right?1:2)
    const jump=v.links[left===right?0:column]
    assert.equal(jump.selection.at,length)
    assert.match(view(29,jump.selection).title,new RegExp(['汗','呼气','大便','尿'][column?right:left]))
   }
  }
  const x=view(100,{...s,tab:1}),y=play(100,{...s,tab:1},['aside',0])
  assert.deepEqual(x.plot.split('</div>').slice(0,3),y.plot.split('</div>').slice(0,3))
  assert.deepEqual(view(100,s),play(100,s,['tab',1],['aside',0],['tab',0]))
  assert(!y.bids.includes('BRRVJMTN'))
 }
 assert.equal(play(100,{tab:2},['move',1]).quiz[2],1)
 assert.equal(view(100,into(29,{route:0,outlet:1},100)).links[0].selection.outlet,1)
 assert.equal(play(100,{left:3,edge:6},['left',2]).quiz[2],0)
})

test('V5.101 四个谓词分别取证，藏统交集和同段复用不相混',()=>{
 for(let mask=0;mask<16;mask++)for(let predicate=0;predicate<4;predicate++){
  const a=play(101,{mask,predicate},['proof',predicate])
  assert.equal(a.quiz[2],mask&(1<<predicate)?0:2)
 }
 for(let i=0;i<4;i++){
  const x=play(101,{predicate:i,proof:i},['predicate',(i+1)%4])
  assert.equal(x.quiz[2],1)
 }
 const remain=play(101,{},['mask',13],['proof',0])
 assert(remain.plot.includes('化赤')&&!remain.plot.includes('温煦'))
 assert.equal(remain.quiz[2],0)
 assert.equal(view(101,into(47,{job:1},101)).quiz[2],1)
 assert.equal(play(101,{tab:1},['include',0]).quiz[2],0)
 for(let repeat=0;repeat<2;repeat++)for(let extend=0;extend<2;extend++){
  const d=view(101,{tab:2,repeat,extend})
  assert.equal(d.bids.length,1+extend)
  assert.equal(d.quiz[2],extend)
  assert.equal(d.plot.split('BRCNUDL2').length,2+repeat)
 }
})

test('V5.102 元宗营卫六配对和八种材料组合，撤据只改所涉线',()=>{
 const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
 for(let p=0;p<6;p++)for(let mask=0;mask<8;mask++){
  const x=view(102,{pair:p,mask})
  const want=pairs[p].reduce((acc,i,j)=>{
    const required=[5,3,1,1][i]
    return acc+((mask&required)===required?0:1<<j)
  },0)
  assert.equal(x.quiz[2],want)
  assert.deepEqual(x.links.map(q=>q.selection.kind),pairs[p])
 }
 assert.equal(play(102,{},['mask',5]).quiz[2],2)
 assert.equal(play(102,{},['mask',3]).quiz[2],1)
 assert.equal(play(102,{tab:1},['source',1],['mask',5]).quiz[2],0)
 assert.equal(play(102,{tab:2},['together',0]).quiz[2],0)
 assert.equal(view(102,into(101,{},102)).quiz[2],1)
 for(let qi=10;qi<14;qi++){
  const t=into(14,{qi},102)
  assert.equal(pairs[t.pair][t.focus],qi-10)
 }
})

test('研读目录补齐既有精确课程，安全问题不借部分命中切课',()=>{
 const terms='气与炁 五轮 八廓 神明之心 命门穴 少火与壮火 君火与相火 精室 女子胞 阴阳转化 阴阳格拒 痰饮 同邪异应 证型与证候 正治与反治 奇经八脉 经别 经筋 皮部 经水 十二官'.split(' ')
 for(const term of terms){
  const {name,...target}=exactStudy(term)
  assert(name)
  assert.deepEqual(target,studyTopic(term))
  view(target.version,target.selection)
 }
 for(const term of ['我应该服什么','今天的脉正常吗','五轮能治眼病吗','脾升胃降','constructor'])assert.equal(exactStudy(term),undefined)
})

test('V5.103 生长纳气的理由可带到方论，同名阳虚逐脏核对',()=>{
 for(let role=0;role<2;role++)for(let equal=0;equal<2;equal++){
  const s=into(78,{axis:3,caseNo:role,equal},103)
  assert.deepEqual(s,{role,equal})
  const v=view(103,s),link=v.links[0]
  assert.equal(v.quiz[2],equal)
  const old=view(95,link.selection)
  assert(old.plot.includes(['生长','纳气'][role]))
  assert(old.plot.includes(equal?'试作同义':'按属性归类'))
  assert.deepEqual(into(95,link.selection,103),{tab:2,role,equal})
  assert.match(old.quiz[0],/整段方意/)
 }
 assert.equal(new Set([0,1,2].map(dispute=>view(95,{dispute}).quiz[0])).size,3)
 for(let i=0;i<3;i++){
  const v=play(95,{tab:2},['angle',i],['scaleCheck',i])
  assert.match(v.plot,/对应/)
  assert.match(v.quiz[0],/完整方论史/)
  assert.equal(view(103,{tab:1,group:1,organ:i}).quiz[2],i)
 }
 for(let form=0;form<4;form++)assert.equal(view(103,{tab:1,form}).quiz[2],form)
})

test('V5.104 命门四说四问分开核，只有穴名能留下督脉标记',()=>{
 for(let school=0;school<4;school++)for(let role=0;role<4;role++){
  const x=view(104,{school,role})
  assert(!x.scene)
  assert.equal(x.quiz[2],[[0,1],[1,2],[3],[1]][school].includes(role)?0:1)
  assert(x.teachers.every(r=>r.label.startsWith('旁读')))
  assert.equal(play(104,{school,role},['proof',0]).quiz[2],1)
  const y=play(104,{tab:1,school},['merge',0])
  assert(!y.scene&&y.plot.includes('肾间动气')&&!y.plot.includes('坎中一阳'))
 }
 const start=into(35,{layer:1},104)
 const marked=view(104,start)
 assert.deepEqual(marked.scene.mark,view(35,{layer:1}).scene.mark)
 for(const i of [0,1,3])assert(!play(104,start,['meaning',i]).scene)
 assert(!play(104,start,['tab',0],['school',3]).scene)
 assert.equal(view(104,into(35,{school:3},104)).quiz[2],0)
})

test('V5.105 剥复与否泰独立换图，画面、守位、交通和火的分类分开',()=>{
 for(let position=0;position<2;position++)for(let exchange=0;exchange<2;exchange++)for(let mask=0;mask<4;mask++){
  const s={position,exchange,mask}
  const a=view(105,s),b=play(105,s,['ask',1])
  assert(a.plot.includes(position?'复':'剥')&&a.plot.includes(exchange?'泰':'否'))
  assert.equal(a.quiz[2],mask&1?1-position:2)
  assert.equal(b.quiz[2],mask&2?exchange:2)
  assert.equal(view(105,{tab:2,mask}).quiz[2],mask)
  assert(!a.scene&&a.teachers.every(t=>t.label.startsWith('旁读')))
 }
 assert.match(play(105,{tab:1},['sort',0],['term',1]).title,/待配/)
 assert.equal(view(105,into(35,{tab:1,fire:2},105)).quiz[2],2)
})

test('V5.106 三图按同名节点回到旧课，分说或合读独立撤据',()=>{
 for(let formula=0;formula<3;formula++)for(let material=0;material<2;material++){
  const part=[[0,3],[1,2],[4,2]][formula][material]
  const s=into(42,{tab:1,fragment:5+formula,part},106)
  assert.deepEqual(s,{formula,material})
  const x=play(106,s,['uncover',1])
  assert(x.teachers.every(t=>t.label.startsWith('旁读')))
  assert.equal(x.links[0].selection.part,part)
  assert.equal(x.quiz[2],formula===2?2:1)
  assert.equal(play(106,{...s,uncover:1},['formula',(formula+1)%3]).quiz[2],0)
  for(let mask=0;mask<4;mask++)for(let ask=0;ask<2;ask++){
   const z=view(106,{tab:1,mask,ask,material})
   assert.equal(z.quiz[2],mask&(1<<ask)?0:2)
  }
  const t=play(106,{tab:2,material},['joint',1])
  assert(t.bids.includes('BR7V9R8Z')&&t.plot.includes(material?'交会':'内纳'))
  assert(!view(106,{tab:2,material}).bids.includes('BR7V9R8Z'))
 }
})

test('V5.107 同一个动词换对象或换材料会断线，贮与泄分开，旧课六项另问分类、形与用',()=>{
 const x=play(107,{},['verb',1],['obj',1],['frame',1])
 assert.equal(x.quiz[2],0)
 for(const j of [0,2,3])assert.equal(play(107,{verb:1,obj:1,frame:1},['obj',j]).quiz[2],1)
 for(const k of [0,1,2])for(const d of [0,1,2,3]){
  const page=play(107,into(85,{tab:2,kind:k},107),['duty',d])
  assert.equal(page.quiz[2],k===1&&d!==1?4:d)
  assert(!page.scene)
 }
 for(let i=0;i<6;i++)for(let l=0;l<3;l++){
  const y=play(85,{tab:1},['item',i],['lens',l],['check',l])
  assert(y.plot.includes('对应 · '))
  assert.match(y.quiz[0],/奇恒之脉/)
 }
 assert.equal(play(107,{verb:1,obj:1,frame:1},['show',0]).quiz[2],1)
})

test('V5.108 十五段与三套刻度可以分别移动，空位不赋值，显用另核',()=>{
 for(let k=0;k<2;k++)for(let i=0;i<7+k;i++){
  const a=into(35,{tab:3,sequence:k,passage:i},108)
  const x=play(108,a,['spoke',1]),y=play(108,a,['scale',2])
  assert.equal(x.quiz[2],0)
  assert.equal(y.quiz[2],2)
  assert.equal(x.title.split(' · ')[0],y.title.split(' · ')[0])
  assert.equal(play(108,a,['tab',1]).quiz[2],i===1?0:2)
 }
 for(let spoke=0;spoke<12;spoke++){
  const h=ctx.hours[ctx.yi.hourAt(spoke)]
  const y=view(108,{tab:2,spoke,scale:1})
  assert(y.plot.includes(h.label)&&!y.plot.includes(h.name))
  assert(view(108,{spoke,scale:1}).plot.includes(h.label))
 }
 const p=into(32,{spoke:11,scale:0},108)
 assert.match(view(108,p).plot,/新一周/)
 for(const m of [1,2])assert.doesNotMatch(play(108,p,['scale',m]).plot,/新一周|人生/)
 assert.equal(play(108,{tab:1},['gloss',0]).quiz[2],2)
})

test('V5.109 肺的两行配属不靠宣发，九路可逐条返回，重述次数不作独立观察',()=>{
 for(let basis=0;basis<3;basis++){
  const entry=into(26,{tab:1,basis},109)
  assert.equal(view(109,entry).quiz[2],basis<2?basis:3)
  const x=play(109,entry,['openSide',0])
  assert.equal(x.quiz[2],basis<2?basis:4)
  assert(!x.bids.includes('ARZPZQEQ')&&x.plot.includes('古文一行')&&x.plot.includes('今文一行'))
 }
 for(let i=0;i<9;i++){
  const s=into(26,{clue:i},109)
  assert.equal(s.clue,i)
  assert.equal(view(109,s).links[0].selection.clue,i)
 }
 for(let mask=0;mask<8;mask++)for(let aim=0;aim<4;aim++){
  const x=play(109,{tab:2,mask,aim},['times',1])
  assert.equal(x.quiz[2],mask&(1<<aim)?aim:3)
  assert.match(x.plot,/零次/)
 }
 for(const i of [0,1,2]){
  const x=play(84,{tab:1},['probe',i],['need',i])
  assert.match(x.plot,/符合此问/)
  assert.equal(x.quiz[2],1)
 }
 for(let water=0;water<4;water++){
  const x=play(109,{tab:3},['water',water])
  assert.equal(x.quiz[2],water)
  assert(x.cards.includes(['W01','W02','W10','W12'][water]))
 }
})

test('V5.110 五轮局部与整目三路分读，收起经脉不抹去涵养，泪与实测分开',()=>{
 for(let i=0;i<5;i++){
  const e=into(30,{tab:2,part:i},110)
  assert.equal(e.part,i)
  assert.equal(view(110,e).quiz[2],0)
  assert.equal(play(110,e,['whole',1]).quiz[2],1)
  assert(!play(110,e,['tab',2],['tear',0]).bids.includes('BRQDEPRC'))
  for(const k of [0,1])assert.match(play(74,{sector:i},['whole',k],['bounds',k]).plot,/对应 · /)
 }
 const x=play(110,{tab:1},['mask',6])
 assert(!x.bids.includes('BRMNH5CB')&&x.bids.includes('BRLS3B9T')&&!x.scene)
 assert.equal(x.quiz[2],1)
 assert.equal(play(110,{tab:1,mask:6},['reason',1]).quiz[2],0)
 assert.equal(x.links[0].selection.channel,11)
})

test('V5.111 拟议、裁决与统摄按职官查，六十四卦逐位换一画，得中不随阴阳改变',()=>{
 for(let p=0;p<64;p++)for(let i=0;i<6;i++){
  const s=into(31,{at:i,pattern:p},111)
  const bit=p>>(5-i)&1
  const x=view(111,s),y=play(111,s,['bit',1-bit])
  assert.equal(x.quiz[2]^y.quiz[2],2)
  assert.equal(y.quiz[2],Number(i===1||i===4)+2*Number(bit!==(i%2)))
  assert.equal(y.links[0].selection.pattern,p^(1<<(5-i)))
  assert(!x.scene)
 }
 for(let person=0;person<3;person++)assert.equal(play(111,{person},['tab',1],['bit',0],['tab',0]).quiz[2],person)
})

test('V5.112 保留上一个心字问题，换到脑论或职官撤去定位，仅穴名恢复现有点',()=>{
 assert(view(112).scene.lights.length)
 for(let meaning=0;meaning<3;meaning++){
  const h=play(112,{meaning},['tab',1],['source',1])
  assert(!h.scene&&h.plot.includes(view(112,{meaning}).title.split(' · ')[1]))
  if(meaning)assert(!view(112,{meaning}).scene)
 }
 const x=play(112,into(17,{tab:2,officer:4},112),['term',2])
 assert.equal(x.scene.mark.name,'膻中')
 assert.equal(x.scene.mark.id,'CV17')
 for(const term of [0,1,3])assert(!play(112,{tab:2,term:2},['term',term]).scene)
 assert.equal(view(112,into(16,{tab:0,form:2},112)).quiz[2],1)
 assert(!goDeeper(16,{...lesson(16).initial}).some(x=>x.version===112))
})

test('V5.113 撤掉血的涵养不撤分类，记存各说能并读，拟读不能覆盖用字',()=>{
 for(let mask=0;mask<4;mask++)for(let i=0;i<2;i++){
  const s={mask,target:i}
  const x=view(113,s),y=play(113,s,['question',1])
  assert.equal(x.quiz[2],i)
  assert.equal(y.quiz[2],mask&(1<<i)?i+2:4)
  assert(!x.scene)
  assert.equal(view(113,{tab:1,caseNo:2,pair:mask}).quiz[2],mask)
 }
 const z=play(113,into(77,{tab:1,kind:2},113),['alternative',0])
 assert(z.plot.includes('魂')&&!z.plot.includes('魄'))
 assert.equal(z.quiz[2],0)
})

test('V5.114 五列四项逐一对教师行，亲闻与转述只写声音，志的几种问法分列',()=>{
 for(let organ=0;organ<5;organ++)for(let slot=0;slot<4;slot++){
  const axis=[1,14,15,12][slot]
  const a=into(20,{tab:2,organ,axis},114)
  const x=play(114,a,['show',1])
  const r=ctx.bookLessons.get('D'+(axis+1)).rows[organ]
  assert(x.title.includes(r.to))
  assert.equal(x.quiz[2],slot)
  for(let via=0;via<3;via++){
   const y=play(114,a,['tab',1],['via',via])
   assert.equal(y.quiz[2],via)
   assert.equal(y.plot.match(/记录未知/g).length,via===2?4:3)
  }
 }
 for(let mask=0;mask<4;mask++)assert.equal(view(114,{tab:2,mask}).quiz[2],mask)
})

test('V5.115 撤天气不改六淫交集，增加限定才缩小范围，用字相似不能作跨体系证明',()=>{
 for(let limit=0;limit<5;limit++){
  const x=view(115,{limit}),y=play(115,{limit},['weather',0])
  assert.equal(x.title,y.title)
  assert.equal(x.quiz[2],[2,1,0,0,0][limit])
  assert(!y.bids.includes('BR48S869')&&x.bids.includes('BR48S869'))
  for(let ask=0;ask<3;ask++)assert.equal(view(115,{tab:1,weather:0,ask,limit}).quiz[2],ask===1?1:2)
 }
 assert.equal(view(115,into(57,{tab:3,word:0},115)).quiz[2],1)
 assert.equal(view(115,into(87,{tab:2,feature:0,weather:0},115)).quiz[2],1)
 for(let word=0;word<3;word++)assert.equal(play(115,{tab:2,word},['context',0]).quiz[2],0)
})

test('V5.116 背景不能补齐当次，减缓与改变方向分开，补记撤掉后恢复两支',()=>{
 for(let setting=0;setting<3;setting++)for(let current=0;current<3;current++){
  const x=view(116,{current,setting})
  assert.equal(x.quiz[2],current)
  assert.match(x.plot,/甲说平日/)
 }
 for(let i=0;i<4;i++){
  assert.equal(view(116,into(56,{tab:2,tendency:i},116)).quiz[2],i)
  const y=play(116,{tab:2},['later',i])
  assert.equal(y.quiz[2],[0,1,2,0][i])
  assert.equal(play(116,{tab:2,later:i},['later',0]).quiz[2],0)
 }
})

test('V5.117 成对词片反放九栏，补回深浅才排除另一名，相兼不补观察，四诊可独立撤回',()=>{
 for(let i=0;i<9;i++){
  const blank=i===6||i===7
  const target=blank?9:i
  const v=play(117,{phrase:i},['place',target])
  const next=play(117,{phrase:i},['place',target],['phrase',(i+1)%9])
  assert.match(next.plot,/还没选/)
  assert.doesNotMatch(next.plot,/复查/)
  assert.equal(v.quiz[2],Number(blank))
  assert.match(v.plot,/对应/)
 }
 for(let depth=0;depth<3;depth++){
  const s=into(58,{depthWord:depth},117)
  assert.equal(view(117,s).quiz[2],depth)
  assert.equal(play(117,s,['depth',0]).quiz[2],0)
  for(const mask of [0,1,2]){
   const start=mask===0?[['details',1],['details',0]]:[['details',mask]]
   const missing=play(117,s,...start)
   assert.equal(missing.quiz[2],3)
   assert.equal(missing.plot.match(/待补/g).length,2)
   assert(!missing.plot.includes('<path'))
   const restored=play(117,s,...start,...(mask===0?[['details',2]]:[]),['details',3])
   assert.equal(restored.quiz[2],depth)
   assert.equal(restored.plot.match(/<path/g).length,depth?1:2)
  }
 }
 for(let mask=0;mask<16;mask++)for(let depend=0;depend<4;depend++){
  assert.equal(view(89,{tab:2,mask,depend}).quiz[2],mask&(1<<depend)?0:1)
  if(mask<8)assert.equal(view(117,{tab:2,mask}).plot.match(/未知/g).length,2)
 }
})

test('原有脉例保留查词入口，问深浅或记录方法时进入联读',()=>{
 for(const [word,question,tab] of [['濡与弱','濡与弱的深浅',1],['相兼脉','相兼脉怎样记',2]]){
  assert.equal(studyTopic(word).version,38)
  assert.equal(studyTopic(question).version,117)
  assert.equal(studyTopic(question).selection.tab,tab)
  assert.equal(exactStudy(question).version,117)
 }
})

test('V5.118 两次固定记录换时间不换主次，撤去时序只撤先后，四来源各有缺项',()=>{
 for(let m=0;m<3;m++)for(let p=0;p<3;p++){
  assert.equal(play(118,{moment:m,priority:p},['copy',1]).quiz[2],m)
  assert.equal(play(118,{moment:m,priority:p},['tab',1],['analogy',1]).quiz[2],p)
 }
 for(let mask=0;mask<16;mask++)for(let keyNo=0;keyNo<4;keyNo++){
  assert.equal(view(118,{...into(89,{tab:2,mask},118),keyNo}).quiz[2],Number(!!(mask&(1<<keyNo))))
 }
 for(let order=1;order<3;order++){
  assert.equal(play(88,{mask:3},['order',order]).quiz[2],order)
  assert.equal(play(88,{mask:3,order},['mask',1],['mask',3]).quiz[2],0)
 }
 const s={tab:3,meaning:1}
 assert.equal(play(90,s,['time',1]).quiz[2],1)
 assert.equal(play(90,s,['time',1],['time',0]).quiz[2],0)
})

test('V5.119 合并时点只撤先后，内外仍可独读，正反和反佐不推处置',()=>{
 for(let inside=0;inside<2;inside++){
  const s=into(81,{tab:2,inside},119)
  assert.equal(view(119,s).quiz[2],3)
  assert.equal(play(119,s,['ask',0]).quiz[2],0)
  assert.equal(play(119,s,['merged',0],['reverse',1],['ask',0]).quiz[2],2)
  assert.equal(play(119,s,['visible',0]).quiz[2],0)
  assert.equal(view(81,{tab:2,inside}).quiz[2],0)
 }
 for(let term=0;term<3;term++)for(let scale=0;scale<3;scale++)assert.equal(view(119,{tab:1,term,scale}).quiz[2],Number(term!==scale))
 for(let example=0;example<2;example++)assert.equal(view(119,{tab:2,example,hint:1}).quiz[2],0)
 assert.equal(studyTopic('阴阳格拒').version,21)
 assert.equal(studyTopic('格拒的内外与先后').version,119)
 assert.equal(exactStudy('格拒的内外与先后').version,119)

 assert.equal(studyTopic('正治与反治').version,40)
 assert.equal(studyTopic('正治与反治的区别').version,119)
 assert.equal(exactStudy('正治与反治的区别').version,119)
})

test('V5.120 首次记录不被复核改写，时点与兼项独立核对，同一采集和多因假说均不算验证',()=>{
 for(let rule=0;rule<3;rule++)for(let also=0;also<3;also++)for(let clock=0;clock<3;clock++){
  const x=view(120,{rule,also,clock})
  assert.match(x.plot,/甲组 · 原标准 · 有乙项/)
  assert.equal(x.quiz[2]===0,!rule&&!also&&!clock)
 }
 for(const sample of [0,1])for(const report of [0,1]){
  const e=into(60,{sample,report,observe:1},120)
  const x=play(120,e,['report',1-report])
  assert.equal(x.quiz[2],sample)
  assert.equal(x.plot,view(60,{sample,report:1-report,observe:1}).plot)
 }
 for(let mask=0;mask<8;mask++)assert.equal(view(120,{tab:2,mask}).quiz[2],Number(!!mask))
 for(let topic=0;topic<2;topic++){
  const x=play(84,{tab:2,topic},['claim',topic+1],['progressCheck',1])
  assert.match(x.plot,/尚未做验证/)
  assert.equal(x.quiz[2],1)
 }
})

test('课内选项与讲堂导航使用不同的操作名',()=>{
 const keys=new Set(['back','step','answer','jump','teacher','deeper','retry','shelf','related','lesson'])
 for(const m of seminars){
  const state=Object.keys(m.initial)
  assert.deepEqual(state.filter(key=>keys.has(key)),[],'V5.'+m.version)
 }
 for(const topic of [0,1]){
  const s={tab:2,topic,claim:topic+1}
  for(const n of [0,1,2]){
   const x=play(84,s,['progressCheck',n])
   assert.match(x.plot,/核对进度/)
   assert.doesNotMatch(x.controls,/data-study="step"/)
   const reset=play(84,s,['progressCheck',n],['topic',1-topic])
   assert.doesNotMatch(reset.plot,/核对进度/)
  }
 }
})

test('V5.121 两点复用图谱且无路线，撤一处只留另一点，换层清掉假设线，十五络穴逐项核号',()=>{
 for(let channel=0;channel<12;channel++)for(let side=0;side<2;side++){
  const s={channel,side}
  const a=view(121,s),p=ctx.shuRows[channel].points
  assert.equal(a.scene.mark.id,p[1].code)
  assert.equal(a.scene.mark.peer.id,p[4].code)
  assert.equal(a.scene.excerpt,'point')
  const x=play(121,s,['sketch',1])
  assert.deepEqual(x.scene,a.scene)
  assert.match(x.plot,/stroke-dasharray/)
  const y=play(121,s,['mask',14])
  assert.equal(y.scene.mark.id,p[4].code);assert(!y.scene.mark.peer)
  const z=play(121,s,['mask',14],['mask',12])
  assert(!z.scene&&z.plot.includes(p[1].name))
  for(let layer=0;layer<4;layer++){
   const v=play(121,s,['tab',1],['layer',layer])
   assert.equal(v.quiz[2],[2,0,1,1][layer])
   assert.equal(!!v.scene,layer===1)
  }
 }
 for(let luo=0;luo<15;luo++)assert.equal(view(121,into(18,{tab:3,luo},121)).scene.mark.id,ctx.network.collaterals[luo])
 assert.equal(studyTopic('点线相合').version,36)
 assert.equal(studyTopic('点线相合的依据').version,121)
 assert.equal(exactStudy('点线相合的依据').version,121)
})

test('V5.122 省称按证据排除，撤关键条件恢复歧义，六十格逐一复核且换经撤标',()=>{
 for(let duet=0;duet<2;duet++)for(let mask=0;mask<16;mask++){
  const x=view(122,{duet,mask})
  assert.equal(!!x.scene,(mask&7)===7)
  assert.equal(x.title.includes('仍有两项'),!(mask&6||!duet&&mask&1))
  assert.equal(view(122,{duet,mask,next:3}).quiz[2],1)
 }
 for(let channel=0;channel<12;channel++)for(let shu=0;shu<5;shu++){
  const e=into(19,{tab:1,channel,shu},122)
  const x=play(122,e,['checked',1]),p=ctx.shuRows[channel].points[shu]
  assert.equal(x.scene.mark.id,p.code)
  assert(x.title.includes(p.role+p.phase))
  assert(!play(122,{...e,checked:1},['channel',channel^1]).scene)
 }
 for(let i=0;i<3;i++)assert.match(play(86,{tab:2},['compareNo',i],['sourceType',i]).plot,/对应 · /)
 assert(!play(122,{mask:7},['duet',1]).scene)
})

test('V5.123 先选关系再连线，翻转一画只改相应与得比，转到医理清除卦位',()=>{
 for(let caseNo=0;caseNo<6;caseNo++){
  const key=view(123,{caseNo}).quiz[2]
  const x=play(123,{caseNo},['choice',key])
  assert(x.title.includes(key===3?'保留空线':'可以连线'))
  assert.match(play(123,{caseNo,choice:key},['caseNo',(caseNo+1)%6]).title,/先选规则/)
 }
 for(let pattern=0;pattern<64;pattern++)for(let at=0;at<6;at++){
  const a=into(31,{at,pattern},123),b=view(123,a),bit=1-((pattern>>(5-at))&1)
  const x=play(123,a,['bit',bit])
  assert.notEqual(x.title.endsWith('无应'),b.title.endsWith('无应'))
  assert.equal(x.plot.match(/邻位/g).length,b.plot.match(/邻位/g).length)
 }
 for(let why=0;why<4;why++)assert.doesNotMatch(view(123,{tab:2,why}).plot,/<svg/)
 assert.equal(view(123,into(31,{tab:2,choice:1},123)).quiz[2],1)
})

test('V5.124 四正展开二十四节气，月内撤去月份，简计与含余分不混用',()=>{
 const terms=new Set()
 for(let dir=0;dir<8;dir++){
  const x=view(124,{dir})
  assert.equal(x.quiz[2],dir%2)
  if(!(dir%2))assert(x.bids.includes(['ARW2QYPT', 'ARWH2NDF', 'AR9NQYPQ', 'ARU2P3VM'][dir/2]))
  if(dir%2)assert(!x.controls.includes('data-study="place"'))
  else for(let place=0;place<6;place++)terms.add(play(124,{dir},['place',place]).title.split(' · ').at(-1))
 }
 assert.deepEqual([...terms].sort(),ctx.calendar.terms.map(x=>x.name).sort())
 const before=JSON.stringify(ctx.clock)
 for(let spoke=0;spoke<12;spoke++){
  const s=into(32,{spoke,scale:2},124)
  assert(view(124,s).title.includes(ctx.yi.months[spoke]+'月'))
  const v=play(124,s,['scale',1])
  assert(v.title.startsWith(ctx.yi.cycle[spoke]))
  assert.doesNotMatch(v.title,/([正一二三四五六七八九十])月/)
  assert.match(play(124,s,['units',0]).title,/只看次序/)
 }
 assert.equal(JSON.stringify(ctx.clock),before)
 assert.match(view(124,{tab:2,plan:1}).plot,/八十分之七/)
 assert.doesNotMatch(view(124,{tab:2,plan:1,units:0}).plot,/八十分之七/)
})

test('V5.125 中土注记不增加方向，艮位的两种说明都不改五行底表',()=>{
 const before=ctx.yi.element.join('')
 for(let dir=0;dir<8;dir++){
  const s=into(124,{dir},125)
  const a=view(125,s),b=play(125,s,['centre',1],['split',1])
  assert.match(b.plot,/隐坤/)
  assert.equal(b.plot.match(/<rect/g).length,8)
  assert.equal(a.quiz[2],b.quiz[2])
  assert(b.title.includes(ctx.yi.direction[dir]+ctx.yi.later[dir]))
 }
 for(let stance=0;stance<3;stance++){
  const x=play(125,{tab:1},['stance',stance])
  assert(x.title.startsWith('艮属土'))
  assert.equal(x.quiz[2],2)
 }
 assert.equal(ctx.yi.element.join(''),before)
 for(let earth=0;earth<3;earth++)assert.equal(play(125,{tab:2,question:1},['earth',earth]).links[0].selection.earth,earth+1)
})

test('V5.126 交换主体重辨相生两向，原表留空，三例不互推，固定夏季也可重选前提',()=>{
 for(let organ=0;organ<5;organ++)for(let season=0;season<5;season++){
  const s={organ,season},d=(season-organ+5)%5
  assert.equal(view(126,s).quiz[2],d===1?0:d===4?1:2)
  const x=play(126,{...s,first:0},['organ',(organ+1)%5])
  assert(x.plot.includes('把其中一向'))
  const a=view(126,{tab:1,...s})
  if(organ)assert.match(a.plot,/未另列/)
  for(let caseNo=0;caseNo<3;caseNo++){
   const b=view(126,{...s,tab:2,caseNo})
   assert.equal(b.quiz[2],Number(organ!==0||season===2))
   if(organ)assert.doesNotMatch(b.plot,/肝气郁结|肝火上炎|寒凝肝脉/)
   assert.equal(view(126,{...s,tab:1,caseNo}).plot,a.plot)
  }
 }
 for(let caseNo=0;caseNo<3;caseNo++){
  assert.match(play(79,{tab:2,caseNo},['premise',caseNo]).plot,/已核/)
  assert.match(play(79,{tab:2,caseNo,premise:caseNo},['caseNo',(caseNo+1)%3]).plot,/先选一项/)
  assert.equal(into(79,{tab:2,caseNo},126).caseNo,caseNo)
 }
 assert.equal(studyTopic('法时与休王').version,27)
 assert.equal(studyTopic('法时与休王怎样比').version,126)
 assert.equal(exactStudy('法时与休王怎样比').version,126)
})

test('V5.127 颜色必须跟部位，换部位撤回两项，未知与排除分栏，撤卦后可核所见',()=>{
 const start=view(127)
 assert.match(start.title,/符合2 · 排除4 · 待核1/)
 assert.equal(start.quiz[2],4)
 const hidden=play(127,{},['feel',2],['part',0])
 assert.match(hidden.title,/待核7/)
 assert(!hidden.controls.includes('data-study="hue"'))
 assert.match(play(127,{},['part',2],['hue',4]).title,/符合1 · 排除0 · 待核6/)
 assert.match(play(127,{},['hue',3],['feel',3]).title,/符合1 · 排除5 · 待核1/)
 for(let i=0;i<5;i++)assert(view(127,{tab:1,organ:i}).title.includes(ctx.bookLessons.get('D4').rows[i].to))
 for(let mask=0;mask<4;mask++)assert.equal(view(127,{tab:2,mask}).quiz[2],mask&1?0:2)
 assert.match(view(93,{tab:1}).quiz[3],/检验实际效果/)
 assert.match(play(93,{tab:2},['show',1],['show',0],['remains',0]).plot,/已核/)
})

test('V5.128 根段、皮心与方向独立，五子换项撤依据，旧课逐部位追问',()=>{
 for(let segment=0;segment<5;segment++){
  assert.equal(view(128,{segment}).quiz[2],0)
  assert.equal(view(128,{segment,read:1}).quiz[2],segment<3?1:2)
 }
 const reasons=new Set()
 for(let seed=0;seed<5;seed++){
  const x=view(128,{tab:1,seed,verify:1})
  reasons.add(x.bodyText)
  const y=play(128,{tab:1,seed,verify:1},['seed',(seed+1)%5])
  assert.equal(y.quiz[2],1)
  assert(!y.plot.includes(x.bodyText))
 }
 assert.equal(reasons.size,5)
 for(let plant=0;plant<2;plant++)for(let part=0;part<10;part++){
  const a=view(62,{plant,part})
  const b=view(92,{tab:2,plant,part})
  assert.equal(b.quiz[1][1].startsWith('名称和方向'),!!a.quiz[2])
 }
})

test('V5.129 环境与性味各自撤换，名称异读不合并，同地换物另问未载的状态',()=>{
 for(let mask=0;mask<8;mask++)for(let question=0;question<3;question++){
  const t=view(129,{mask,question})
  assert.equal(t.quiz[2],mask&(1<<question)?Number(question!==0):2)
  assert.equal(t.plot.includes('兼甘'),!!(mask&2))
 }
 for(let kind=0;kind<3;kind++){
  const x=play(129,{tab:1,kind},['tagNo',kind],['member',1])
  assert.match(x.plot,/茵陈.*青蒿.*等待标记.*身份尚待核实/)
  assert.equal(x.quiz[2],kind)
 }
 const errors=[0,1,2].map(sense=>view(91,{tab:2,sense}).wrong[0])
 assert.equal(new Set(errors).size,3)
 assert.match(play(93,{stateNo:2},['other',1]).quiz[3],/缺少山药/)
 assert.match(view(93,{stateNo:0}).quiz[0],/撤去状态/)
})

test('V5.130 二十五格同名回查独立于图位，换金类规则只换例，和字四义可切换',()=>{
 const before=JSON.stringify(ctx.herbs)
 for(let chartNo=0;chartNo<5;chartNo++)for(let organ=0;organ<5;organ++){
  const s=into(41,{chartNo,organ},130)
  const x=play(130,s,['check',2])
  const name=x.title.split(' · ')[0]
  assert.equal(x.quiz[2],Object.values(ctx.herbs).some(t=>t.name===name)?0:1)
  assert.deepEqual(x.links[0].selection,{chartNo,organ})
  assert.notEqual(view(130,{organ,tab:1}).title.split(' · ')[0],view(130,{organ,tab:1,viewpoint:1}).title.split(' · ')[0])
 }
 assert.equal(JSON.stringify(ctx.herbs),before)
 assert.match(view(130,{check:2}).plot,/脾肺肾.*同名未收/)
 assert.equal(new Set([0,1,2,3].map(meaning=>view(130,{tab:2,method:2,meaning}).plot)).size,4)
 for(let taste=0;taste<5;taste++)assert.equal(view(130,{tab:2,taste}).quiz[2],taste===2?0:1)
})

test('V5.131 质疑只落在制约解释，首条关系不变，未决不能作反证，沿革另问',()=>{
 const x=view(131,{tab:1}),y=play(131,{tab:1},['pin',2],['challenge',1])
 assert(y.plot.includes('理由待核')&&!x.plot.includes('理由待核'))
 assert.deepEqual(y.bids.slice(0,3),x.bids)
 assert.match(y.plot,/温脾与统血.*兼有反向/)
 assert.deepEqual(play(131,{tab:1,challenge:1},['challenge',0]).bids,x.bids)
 for(const challenge of [0,1])for(let ask=0;ask<3;ask++)
  assert.equal(view(131,{tab:2,challenge,ask}).quiz[2],Number(!challenge||ask!==0))
 assert.equal(new Set([0,1,2,3].map(question=>view(95,{tab:1,question}).quiz[0])).size,4)
 assert.match(view(95,{tab:1,question:3,chronicle:0}).quiz[3],/解释对象/)
})

test('V5.132 时点决定可读理由，撤时点双双待核，切到另一张图清角色并保留回程',()=>{
 for(let moment=0;moment<3;moment++){
  const a=play(132,{},['moment',moment])
  assert.equal(a.quiz[2],moment)
  assert(a.title.includes('防风'))
  assert.equal((a.plot.match(/待核前提/g)||[]).length,moment===2?2:1)
  assert.equal(a.links[0].selection.part,1)
  const b=play(132,{moment},['note',2],['moment',2])
  assert.equal(b.quiz[2],2)
 }
 for(let mask=0;mask<8;mask++)for(let question=0;question<3;question++)
  assert.equal(view(132,{tab:1,mask,question}).quiz[2],mask&(1<<question)?question:3)
 const x=play(132,{tab:2,check:1},['other',1])
 assert.match(x.plot,/不带入.*待核/)
 assert.doesNotMatch(x.plot,/收与散|防风/)
 assert.deepEqual(x.links[0].selection,{tab:2})
})

test('三位课号按整数递增，旧题名、研读搜索和换课入口仍各归原课',()=>{
 assert.deepEqual(shelves.slice(73,77).map(x=>x.version),[98,99,100,101])
 for(const n of [99,100,101,132]){
  const card=shelves[n-25]
  assert.equal(studyTopic(card.name).version,n)
  assert.equal(exactStudy(card.name).version,n)
  assert.equal(exactStudy(card.name).name,card.name)
  const parent=card.from[0]
  assert([0,1,2,3,4].some(tab=>into(parent,{tab},n)))
 }
})
