import test from 'node:test'
import assert from 'node:assert/strict'
import {shelves,goDeeper,bookSeminars} from '../src/timeAtlasLibrary.js'
import {lessons,studyTopic} from '../src/timeAtlasStudy.js'
import {seminars} from '../src/timeAtlasSeminars.js'
import {materialIndex} from '../src/timeAtlasStudyContext.js'
import {studyPages} from '../src/teacherStudy.js'
import {at,read} from '../src/timeAtlasCycles.js'

const ctx={...materialIndex,clock:read(at('2026-09-25','04:00'))}
const moduleFor=v=>[...lessons,...seminars].find(m=>m.version===v)
const view=(v,s={})=>{
 const m=moduleFor(v)
 assert(m,'课次 '+v)
 return m.render({...m.initial,...s},ctx)
}
function check(v,s){
 const x=view(v,s)
 for(const k of ['title','plot','bodyText','contrast','refs','caption','controls']){
  assert.equal(typeof x[k],'string',k+' '+v)
  assert(x[k].length>1,k+' '+v)
  assert.doesNotMatch(x[k],/\b(?:undefined|NaN|Infinity|null)\b|<script|javascript:/i)
 }
 assert(studyPages(x.refs).length,x.title+' 材料号')
 const [q,choices,correct,a]=x.quiz
 assert(q&&a&&choices[correct],x.title)
 assert.equal(new Set(choices).size,choices.length)
 const teacherNames=(x.teachers||[]).map(t=>t.label||ctx.bookLessons.get(t.id)?.title)
 assert.equal(new Set(teacherNames).size,teacherNames.length,'教师入口重名 '+x.title)
 for(const {id,index} of x.teachers||[]){
   const item=ctx.bookLessons.get(id)
   assert(item,id)
   if(index!==undefined)assert(item.rows[index],id+' '+index)
 }
 for(const link of x.links||[]){
  const dest=view(link.version,link.selection)
  assert(dest.title&&!dest.title.includes('undefined'),x.title)
 }
 return x
}
test('联读目录、精确问法、教师依据和旧课入口逐项对齐',()=>{
 assert.deepEqual(shelves.map(t=>t.version),seminars.map((m,i)=>i+25))
 assert.deepEqual(seminars.map(m=>m.version),shelves.map(m=>m.version))
 for(const {name,version,words} of shelves){
   for(const [word,selection] of [[name,{}],...Object.entries(words)]){
     assert.deepEqual(studyTopic('请问什么是'+word+'？'),{mode:7,version,selection},word)
     check(version,selection)
   }
 }
 for(const shelf of shelves)for(const id of Object.keys(shelf.teachers)){
   assert(ctx.bookLessons.has(id),id)
   const t=bookSeminars(id).find(t=>t.version===shelf.version)
   assert.equal(t.name,shelf.name)
   check(t.version,t.selection)
 }
 for(const l of lessons)for(const patch of [{},...Object.values(l.words)]){
   const s={...l.initial,...patch}
   for(const link of goDeeper(l.version,s))check(link.version,link.selection)
 }
 for(const q of ['我该服什么药','我的脉象正常吗','两册联读给我推荐穴位','constructor','<script>'])assert.equal(studyTopic(q),undefined)
})
test('V5.25 全部五输穴左右侧带入，腑经不直连同名五脏，心包三焦保留选择',()=>{
 let n=0
 for(const [channel,r] of ctx.shuRows.entries())for(const [shu,q] of r.points.entries())for(const side of [0,1]){
  const source={channel,shu,side,tab:1}
  const dest=goDeeper(19,source)[0]
  const {scene,teachers,links}=check(25,dest.selection)
  assert.deepEqual([scene.mark.id,scene.mark.side,teachers[0].id],[q.code,side,q.code])
  assert.deepEqual(links[0].selection,source)
  const comparison=check(25,{...dest.selection,layer:2})
  if(!r.yin||r.id==='PC')assert(!comparison.scene)
  if(['TE','PC'].includes(r.id))assert.equal(comparison.links.length,2)
  assert.equal(view(19,links[0].selection).scene.mark.id,q.code)
  n++
 }
 assert.equal(n,120)
 for(let organ=0;organ<5;organ++)for(let inner=0;inner<5;inner++){
   const x=check(25,{tab:1,organ,inner}),target=view(20,{organ,inner}).links[0]
   assert.deepEqual(x.links[0].selection,target.selection)
   if(organ===3&&inner===4)assert.equal(view(13,target.selection).title,'肺行水')
 }
 assert.match(check(25,{tab:2,volume:0}).title,/桂枝汤/)
 assert.match(check(25,{tab:2,volume:1}).title,/水液/)
})

test('V5.26　T54 九线索按步回查，古今表、互藏和五输相互独立',()=>{
 const bids=['BRX4HVY8','BR76A9WB','BRR3DCEQ','BR2CPRJ6','BRYUTBB5','BRUFJKH6','BRYZCMJQ','BR3D3FVN','BRFLZUUG']
 const limits=new Set()
 for(const [clue,bid] of bids.entries())for(let stage=0;stage<5;stage++){
   const x=check(26,{clue,stage})
   assert(x.refs.includes(bid))
   if(stage===4)limits.add(x.bodyText)
 }
 assert.equal(limits.size,9)
 for(let basis=0;basis<3;basis++){
   const x=check(26,{tab:1,basis})
   assert(x.title.includes(['古文配火','今文配金','金中之火'][basis]))
   assert.equal(x.teachers[0].index,[1,0,2][basis])
   assert.match(view(25,x.links.at(-1).selection).title,/LU10/)
 }
 for(let trait=0;trait<3;trait++)assert.equal(check(26,{tab:2,trait}).title.includes('撤回'),trait===1)
 for(let order=0;order<3;order++)for(let limit=0;limit<3;limit++)check(26,{tab:3,order,limit})
 assert.deepEqual(goDeeper(20,{organ:3,inner:1})[1].selection,{tab:1,basis:2})
})

test('V5.27　表 448 与续表对齐，转引缺项不跨行补齐，另四脏不套用三例',()=>{
 const m=moduleFor(27)
 const clocks=['2026-04-20','2026-12-18'].map(d=>read(at(d)))
 const s={...m.initial}
 for(const [i,expected] of [0,4].entries()){
   m.change(s,'useTime',i,{clocks})
   assert.equal(s.season,expected)
 }
 const classic=['起','愈','缺项','甚','持'],states=['旺','休','囚','死','相']
 for(let season=0;season<5;season++){
   for(const source of [0,1]){
     const x=check(27,{season,source})
     assert(x.title.includes(classic[season]+' / 休王 '+states[season]))
     assert.equal(x.teachers[0].index,source)
     assert.equal(x.links[0].selection.season,season)
     assert(x.refs.includes(source?'AK3G4PCC':'AKZTVHJ2'))
   }
   for(let caseNo=0;caseNo<3;caseNo++){
     const trial=check(27,{tab:1,season,caseNo})
     assert.equal(trial.teachers[0].index,caseNo+1)
     if(season===2)assert.match(trial.plot,/未单列/)
   }
   for(let other=0;other<4;other++)assert.doesNotMatch(check(27,{tab:2,season,other}).plot,/上炎|郁结|寒凝/)
 }
 check(27,{tab:3})
})

test('V5.28　四格、四气三问与四组对读分别接教师原行',()=>{
 for(let term=0;term<6;term++)check(28,{term})
 for(const [form,label] of ['气化形','形化气','形化形','气化气'].entries()){
   const x=check(28,{tab:1,form})
   assert(x.title.startsWith(label))
   assert(x.refs.includes('AKX4ZC6R')&&x.contrast.includes('编者'))
 }
 for(let kind=0;kind<4;kind++)for(let ask=0;ask<3;ask++){
   const x=check(28,{tab:2,kind,ask})
   assert.equal(x.links[0].selection.qi,kind+10)
   if(ask===1&&kind>=2)assert(x.title.includes(kind===2?'脉内':'脉外'))
 }
 for(const [pair,n] of [3,4,2,2].entries())for(let readingNo=0;readingNo<n;readingNo++){
   const v=check(28,{tab:3,pair,readingNo})
   if(pair===1&&[0,2].includes(readingNo)){
     assert.equal(v.links[0].selection.job,readingNo===0?4:2)
     assert.equal(v.links[1].selection.role,readingNo===0?0:1)
   }
 }
})

test('V5.29　三条出路按四项回查，切回原图撤心，所有旧课步次保留节点',()=>{
 const m=moduleFor(29)
 for(const [route,[,path]] of ctx.waterPaths.entries())for(const [at,node] of path.entries()){
  const t=goDeeper(15,{route,at}).find(x=>x.version===29)
  const x=check(29,t.selection),back=x.links[0].selection
  assert.equal(ctx.waterPaths[back.route][1][back.at],node)
 }
 for(const [route,at,index] of [[0,5,6],[1,4,4],[2,7,15],[3,5,8],[4,1,12],[5,1,9],[6,1,13]]){
  const x=check(29,{route,at})
  assert.equal(x.teachers[0].index,index)
  if([8,13].includes(index))assert.match(x.title,/无字/)
 }
 assert.equal(check(29,{outlet:1}).teachers[0].index,7)
 const s={...m.initial,route:7,notes:1,at:0}
 assert.match(check(29,s).title,/心阳/)
 m.change(s,'notes',0)
 assert.doesNotMatch(check(29,s).plot,/心阳|正文补读/)
 for(let node=0;node<=14;node++){
   m.change(s,'notes',1);m.change(s,'waterPoint',node)
   const b=check(29,s).links[0].selection
   assert.equal(ctx.waterPaths[b.route][1][b.at],node)
 }
 for(let object=0;object<3;object++)for(let direction=0;direction<2;direction++)check(29,{tab:1,object,direction})
 for(let meaning=0;meaning<7;meaning++)assert.equal(!!check(29,{tab:2,meaning}).scene,meaning<3)
 for(let pair=0;pair<6;pair++)for(let way=0;way<2;way++)check(29,{tab:3,pair,way})
 for(let mode=0;mode<3;mode++)check(29,{tab:4,mode})
})

test('V5.30　面舌同部位换册，眼掌按卦换侧，重叠文字与图注可独立回查',()=>{
 for(let sector=0;sector<5;sector++)for(const fromBook of [0,1])for(const viewpoint of [0,1])check(30,{sector,fromBook,viewpoint})
 for(let tongueZone=0;tongueZone<4;tongueZone++)for(const fromBook of [0,1]){
   const whole=check(30,{tab:1,whole:1,tongueZone,fromBook})
   assert.doesNotMatch(whole.plot,/data-study="tongueZone"/)
   assert(check(30,{tab:1,tongueZone,fromBook}).title.includes(fromBook?'图 319':'图 340'))
 }
 for(let part=0;part<5;part++)check(30,{tab:2,part})
 for(const tab of [3,4])for(let pos=0;pos<(tab===3?8:9);pos++)for(const gloss of [0,1]){
   const key=tab===3?'eye':'hand',patch={tab,gloss,[key+'Cell']:pos}
   const left=check(30,{...patch,[key]:0}),right=check(30,{...patch,[key]:1})
   assert(left.scene.spot[0][0]>0&&right.scene.spot[0][0]<0)
   assert.equal(left.title.split(' · ')[2],right.title.split(' · ')[2])
   assert.match((tab===3?left:right).plot,/推演/)
   assert(!check(30,{...patch,plane:1}).scene)
 }
 for(const [gloss,word] of ['脾','胃'].entries())assert(check(30,{tab:4,palmCell:7,gloss}).plot.includes('</b>'+word+'</div>'))
})

test('V5.31　六十四卦可以固定爻位换分组、查邻与应。相应数不决定当位数',async()=>{
 const {relations}=await import('../src/timeAtlasBookLines.js')
 const m=moduleFor(31),s={...m.initial}
 for(let low=0;low<8;low++)for(let high=0;high<8;high++){
   m.change(s,'low',low,ctx);m.change(s,'high',high,ctx)
   for(let i=0;i<6;i++)for(const g of [0,1]){
    const t=relations(s.pattern,i,g,ctx)
    assert.deepEqual([t.info.low,t.info.high],[ctx.lab.gua[low],ctx.lab.gua[high]])
    assert.equal(t.group[i],(g?'地人天地人天':'地地人人天天')[i])
    assert.equal(t.near.length,i===0||i===5?1:2)
    assert.equal(t.far,t.seq[i]===t.seq[t.peer]?'无应':'相应')
    assert.equal(t.correct,t.seq[i]===(i%2?'0':'1'))
   }
 }
 for(const [pattern,n] of [[42,6],[21,0]]){
   const view=check(31,{pattern,rule:3})
   assert(view.plot.includes('当位 '+n+' / 6')&&view.plot.includes('相应 3 / 3'))
 }
 for(const [lessonCase,n] of [3,3,2,6,4].entries())for(let detail=0;detail<n;detail++){
   const v=check(31,{tab:1,lessonCase,detail})
   if(lessonCase===3)for(const dest of [['谦'],['节'],['益'],['大过'],['泰'],['蒙','解']][detail])assert(v.plot.includes('>'+dest+'<'))
 }
 for(const example of [0,1])for(let choice=0;choice<3;choice++)check(31,{tab:2,example,choice})
 for(let essay=0;essay<4;essay++)check(31,{tab:3,essay})
})

test('V5.32　十二位五种尺度保留同一径线，人生只标五处，分读地支和时辰',()=>{
 const m=moduleFor(32),s={...m.initial}
 let written=0
 for(let spoke=0;spoke<12;spoke++){
  m.change(s,'spoke',spoke,ctx)
  for(let scale=0;scale<5;scale++){
   m.change(s,'scale',scale,ctx)
   const v=check(32,s)
   assert.equal(s.spoke,spoke)
   assert(v.title.includes(ctx.yi.branches[spoke]+' · '+ctx.yi.cycle[spoke]))
   if(scale===0&&!v.title.includes('未标'))written++
   if(scale===4)assert(v.plot.includes(ctx.hours[ctx.yi.hourAt(spoke)].name))
   assert.equal(ctx.yi.count(ctx.yi.stamp(spoke))+ctx.yi.count(ctx.yi.stamp(ctx.yi.opposite(spoke))),6)
  }
 }
 assert.equal(written,5)
 m.change(s,'byHour',0,ctx);assert.equal(s.spoke,2)
 m.change(s,'byHour',1,{...ctx,clocks:[ctx.clock,read(at('2026-01-01','23:30'))]});assert.equal(s.spoke,0)
 for(let earth=0;earth<4;earth++)check(32,{tab:1,earth})
 for(let context=0;context<3;context++)assert.equal(check(32,{tab:2,context}).plot.match(/20 °C/g).length,2)
 for(const [timing,kind] of [3,5,2].entries())for(const side of [0,1]){
  const v=check(32,{tab:3,timing,side})
  assert.deepEqual(v.links[0].selection,{tab:2,kind,side})
 }
})

test('V5.33　二十五格与二十个有序脏对分表，五条合述不扩写，表444覆盖六十组',async()=>{
 const {factFor,sound}=await import('../src/timeAtlasBookConditions.js')
 const groups=[new Set(),new Set(),new Set()],codes=new Set(),materials=new Set()
 for(let organ=0;organ<5;organ++)for(let inner=0;inner<5;inner++){
  const home=check(33,{organ,inner})
  assert.equal((home.plot.match(/data-study="cell"/g)||[]).length,25)
  if(organ===inner){assert.equal(factFor(ctx,organ,inner,0),undefined);continue}
  for(let lens=0;lens<3;lens++){
   const v=check(33,{tab:1,organ,inner,lens})
   assert.equal((v.plot.match(/data-study="cell"/g)||[]).length,20)
   const {item,index,r}=factFor(ctx,organ,inner,lens)
   if(lens===2){assert.equal(r.kind,'合述');assert.equal(r.to.split('、').length,4)}
   assert.equal(r.from,'肝心脾肺肾'[lens===1?inner:organ])
   assert.equal(v.teachers[0].index,index)
   groups[lens].add(item.id+'/'+index)
  }
 }
 assert.deepEqual(groups.map(g=>g.size),[20,20,5])
 for(let stemPair=0;stemPair<6;stemPair++)for(let col=0;col<5;col++){
   const a=sound(stemPair,col)
   materials.add(a.name);a.codes.forEach(x=>codes.add(x))
   assert(check(33,{tab:3,stemPair,col}).title.includes(a.name))
 }
 assert.equal(codes.size,60);assert.equal(materials.size,30)
 for(let i=0;i<60;i++)assert(codes.has('甲乙丙丁戊己庚辛壬癸'[i%10]+ctx.yi.branches[i%12]))
 for(const [trial,n] of [4,4,4,3,3].entries())for(let sample=0;sample<n;sample++)check(33,{tab:2,trial,sample})
})

test('V5.34　听钟六步沿用原故事，异说两栏独立，心脑和神名没有解剖标记',()=>{
 const m=moduleFor(34),s={...m.initial}
 for(let moment=0;moment<6;moment++){
  m.change(s,'moment',moment)
  const v=check(34,s)
  assert(v.plot.includes(ctx.thinking[moment][3]))
  assert.equal(v.teachers[0].index,moment)
  assert.equal(v.links.at(-1).selection.stepIndex,moment)
  assert.notEqual(s.firstIssue,s.otherIssue)
 }
 for(let a=0;a<6;a++)for(let b=0;b<6;b++)if(a!==b){
  const t={...s,tab:1,firstIssue:a,otherIssue:b}
  const v=check(34,t)
  assert.equal(v.teachers.length,2)
  assert(!v.scene)
  m.change(t,'firstIssue',b)
  assert.deepEqual([t.firstIssue,t.otherIssue],[b,a])
 }
 for(let organ=0;organ<5;organ++){
   const v=check(34,{tab:2,organ})
   assert(v.title.includes(ctx.bookLessons.get('D13').rows[organ].to+' · 气'+'上缓结消下'[organ]))
   assert(!v.scene)
 }
 for(let reference=0;reference<4;reference++)assert(!check(34,{tab:3,reference}).scene)
 assert.match(check(34,{tab:3,reference:3}).plot,/心神丹元字守靈/)
})

test('V5.35　图308、图345、内景命门只有穴名显示中线 GV4，古籍分期和形体六课独立',()=>{
 for(let school=0;school<6;school++)for(let layer=0;layer<3;layer++){
   const v=check(35,{school,layer})
   if(layer===1){
    assert.equal(v.scene.mark.name,'命门')
    assert.equal(v.scene.mark.id,'GV4')
    assert.equal(v.scene.mark.side,0)
   }else{
    assert(!v.scene);assert.doesNotMatch(JSON.stringify(v),/GV4/)
   }
 }
 for(let j=0;j<5;j++){
   assert(!check(35,{tab:1,fire:j}).scene)
   for(let nodeNo=0;nodeNo<3;nodeNo++)assert(!check(35,{tab:2,branch:j,nodeNo}).scene)
 }
 const m=moduleFor(35),s={...m.initial,tab:3,sequence:1,passage:7}
 m.change(s,'sequence',0);assert.equal(s.passage,6)
 for(const [sequence,n] of [7,8,6].entries())for(let i=0;i<n;i++){
  const v=check(35,{tab:3,sequence,[sequence===2?'modern':'passage']:i})
  assert(!v.scene)
  if(sequence===2)assert(v.title.includes(ctx.life[i].topic))
 }
})

test('V5.36　逐句校核十二经节选范围、属络、七层、奇经。别络只标点，不借正经线',()=>{
 const net=ctx.network
 for(let channel=0;channel<12;channel++)for(const side of [0,1]){
   const patch={channel,side},q=ctx.readings[channel]
   const v=check(36,{tab:1,...patch})
   assert.equal(v.scene.mark.side,side)
   assert.deepEqual(v.scene.excerpt,q.span)
   assert.equal(v.scene.mark.index,q.point)
   assert(v.plot.includes(q.line)&&v.plot.includes(q.start+' 字'))
   const route=ctx.channels[q.id],track=route.sides?.[side]
   const points=track?track.marks.map(m=>m.position):route.points.map((_,j)=>[j,side,0])
   const parts=net.readingSlice(channel,side,q.span,{points,lines:[track?track.line:points]})
   assert.equal(parts.lines.length,1)
   assert.deepEqual(parts.points,points.slice(q.span[0],q.span[1]+1))
   assert(parts.lines[0].length>=2&&parts.lines[0].length<(track?.line||points).length)
   for(let layer=0;layer<7;layer++)for(let section=0;section<4;section++){
    const x=check(36,{tab:2,layer,section,...patch})
    if(layer===3){
     assert.equal(x.scene.mark.id,net.collaterals[channel])
     assert.equal(x.scene.excerpt,'point')
    }else assert(!x.scene)
   }
 }
 for(let account=0;account<4;account++)check(36,{account})
 for(const excerpt of [1,2])assert(!check(36,{tab:1,excerpt}).scene)
 for(let pathNo=0;pathNo<8;pathNo++)for(let focus=0;focus<ctx.vessels[pathNo][2].length;focus++){
  const v=check(36,{tab:3,pathNo,focus})
  assert(!v.scene)
  assert(v.title.includes(pathNo<2?'体表线':'文字分布'))
 }
})

test('V5.37　六十穴反查与十二经水往返，摘句不补序号，省称按原表候选',async()=>{
 const {lookup,samples}=await import('../src/timeAtlasBookOrders.js')
 const m=moduleFor(37),s={...m.initial,side:1}
 assert.equal((check(37,{catalog:1}).controls.match(/data-study="locate"/g)||[]).length,60)
 for(const [channel,r] of ctx.shuRows.entries())for(const [shu,q] of r.points.entries()){
  m.change(s,'catalog',1);m.change(s,'locate',5*channel+shu)
  assert.deepEqual(lookup(ctx,q.code),{channel,shu});assert.equal(s.catalog,0)
  const v=check(37,s)
  assert.equal(v.scene.mark.id,q.code)
  assert(v.title.includes(q.role+q.phase)&&v.title.includes(r.element))
  assert(v.plot.includes('循行逐穴序号 · —'))
  const water=check(37,v.links[0].selection)
  assert(!water.scene&&water.plot.includes(r.river))
  assert.equal(view(37,water.links[0].selection).scene.mark.id,q.code)
  m.change(s,'riverIndex',(channel+1)%12)
  assert.equal(s.shu,shu);assert.equal(s.side,1)
 }
 for(const [kind,ids] of samples.entries())for(const [example,id] of ids.entries()){
   const v=check(37,{tab:2,kind,example,side:1})
   assert.equal(v.scene.mark.id,id)
 }
 for(const [duet,ids] of [['BL66','KI20'],['GB44','GB11'],['KI5','KI1'],['SP10',undefined],['GB21','KI1']].entries()){
  for(const [member,id] of ids.entries())assert.equal(check(37,{tab:3,duet,member}).scene?.mark.id,id)
 }
})

test('V5.38　八条记录可换来源，九方面中七组有图，气势与来去保留空位',()=>{
 const m=moduleFor(38),s={...m.initial}
 for(const [clue,[statement,method]] of ctx.clues.entries()){
  m.change(s,'clue',clue)
  const v=check(38,s)
  assert(v.plot.includes(statement))
  assert.equal(v.quiz[2],method)
 }
 for(let subjectMatter=0;subjectMatter<4;subjectMatter++){
  assert.equal(check(38,{tab:1,subjectMatter,sourceMode:2}).plot.match(/未知/g).length>=4,true)
  assert.match(check(38,{tab:1,subjectMatter,sourceMode:1}).bodyText,/问诊/)
 }
 for(let dimension=0;dimension<9;dimension++){
  const v=check(38,{tab:2,dimension,motion:1}),ok=![6,7].includes(dimension)
  assert.equal(v.play,ok);assert.equal(v.plot.includes('studyScan'),ok)
  const a=check(38,{tab:2,dimension,motion:0})
  assert.equal(v.plot,a.plot);assert(!a.play)
  const t=check(38,{tab:2,dimension,format:1,motion:1})
  assert(!t.play&&!t.plot.includes('<svg'))
 }
 for(let mixed=0;mixed<5;mixed++){
  const a=check(38,{tab:3,mixed,wrist:1}),b=check(38,{tab:3,mixed,wrist:1,arm:1})
  assert(!a.scene.mark&&a.scene.spot[0][0]===-b.scene.spot[0][0])
 }
})

test('V5.39　三时点五组故事撤去材料后停止归纳，图339、兼夹、痰瘀、表447与比喻分开',()=>{
 for(let story=0;story<5;story++)for(const prior of [0,1])for(const later of [0,1])for(let visit=0;visit<3;visit++){
   const v=check(39,{story,prior,later,visit})
   assert.equal(v.bodyText.includes('停止归纳'),!prior||!later)
   if(!prior||!later)assert(!v.links.some(t=>t.version===23||t.version===22))
   if(!later&&story>=2)assert(!v.plot.includes('后来补入解释材料'))
 }
 for(let diagram=0;diagram<3;diagram++)for(const showBand of [0,1]){
  const v=check(39,{tab:1,diagram,showBand})
  assert.equal(v.teachers[0].index,diagram);assert(!v.scene)
 }
 for(let i=0;i<4;i++){
  check(39,{tab:2,tendency:i})
  check(39,{tab:3,causeMode:1,mixture:i})
  const w=check(39,{tab:4,criterion:i})
  assert(w.plot.includes('阳水')&&w.plot.includes('阴水'))
 }
 for(let product=0;product<ctx.traces.length;product++)for(let causeStep=0;causeStep<3;causeStep++){
   const v=check(39,{tab:3,causeMode:2,product,causeStep})
   assert(v.title.startsWith(ctx.traces[product][0]))
 }
 for(let teapot=0;teapot<3;teapot++)check(39,{tab:4,waterMode:1,teapot})
})

test('V5.40　传变独立，三栏留缺，双路径撤证，七例镜头和六组治则',()=>{
 for(const site of [0,1])for(const nature of [0,1]){
  const v=check(40,{site,nature})
  assert.equal(v.title.includes('传'),!!site);assert.equal(v.title.includes('变'),!!nature)
 }
 for(let frame=0;frame<3;frame++)for(let readingMode=0;readingMode<3;readingMode++){
   const v=check(40,{tab:1,frame,readingMode});if(frame===2&&readingMode===2)assert.match(v.caption,/留空/)
 }
 const seen=new Set()
 for(let story=0;story<3;story++)for(let scope=0;scope<4;scope++)for(const passage of [2,3]){
  const s={tab:2,story,scope,passage},v=check(40,s),t=v.links.find(t=>t.version===40)
  seen.add(t.selection.caseNo)
  assert(v.plot.includes(Object.values(ctx.pathways)[story].branches[passage-2].cue))
  moduleFor(40).change(s,'rewind',1,ctx)
  const w=check(40,s)
  assert(w.bodyText.includes('停止推演'));assert(!w.links.some(t=>t.version===40||t.version===39))
  assert(!Object.values(ctx.pathways)[story].branches.some(t=>w.plot.includes(t.cue)))
 }
 assert.equal(seen.size,6)
 for(let caseNo=0;caseNo<7;caseNo++)for(let moment=0;moment<3;moment++){
   assert.equal(check(40,{tab:3,caseNo,moment}).bodyText,Object.values(ctx.cases)[caseNo].steps[moment][1])
 }
 for(let rule=0;rule<6;rule++)for(let pairing=0;pairing<3;pairing++)assert(check(40,{tab:4,rule,pairing}).plot.includes('停步'))
})

test('V5.41　五图二十五位置逐格追释文，紫苏不混记，反例与原十四维对照',()=>{
 const order=[[0,2,'薏苡仁 莲子 白术 山药 芡实'],[1,4,'白芍 麦冬 黄精 沙参 熟地'],[2,1,'吴茱萸 桂枝 干姜 生姜 附子'],[3,0,'柴胡 薤白 陈皮 紫苏 沉香'],[4,3,'山茱萸 酸枣仁 益智仁 五味子 桑螵蛸']]
 for(const [chartNo,inner,items] of order)items.split(' ').forEach((name,organ)=>{
  const v=check(41,{chartNo,organ})
  assert(v.title.endsWith(name));assert.match(v.plot,/释文 · AR[A-HJ-NP-Z2-9]{6}/)
  assert.equal(v.links.find(t=>t.version===20).selection.inner,inner)
  assert.equal(goDeeper(20,{tab:0,inner,organ}).find(t=>t.version===41).selection.chartNo,chartNo)
  assert.equal(v.bodyText.includes('另说'),chartNo===4)
 })
 for(let candidate=0;candidate<5;candidate++)assert.equal(check(41,{tab:2,candidate}).plot.includes(ctx.herbs.紫苏叶.codes.join('、')),candidate===2)
 for(let material=0;material<7;material++)for(let dimension=0;dimension<5;dimension++){
  const t=check(41,{tab:1,material,dimension})
  if(dimension===3)assert.equal(t.plot.split('>未列脾<').length,5)
 }
 for(let trial=0;trial<3;trial++)for(let argumentNo=0;argumentNo<[3,4,3][trial];argumentNo++)for(let facet=0;facet<14;facet++){
  const v=check(41,{tab:3,trial,argumentNo,facet});assert.equal(v.teachers[0].index,argumentNo)
 }
})

test('V5.42　同方双页、九幅散图、八图原位、三方和串读可查证',()=>{
 for(let pair=0;pair<3;pair++)for(let part=0;part<[3,3,4][pair];part++)for(const wordsOn of [0,1]){
  const v=check(42,{pair,part,wordsOn})
  assert.deepEqual(studyPages(v.refs),[['AK42EETQ','BKLZBPDV'],['AK8KP29S','BKX8YN84'],['AKAQQU6Q','BKPRW8J6']][pair])
  assert(v.plot.includes('图 '+[362,433,338][pair])&&v.plot.includes('图 '+[428,358,405][pair]))
 }
 for(let fragment=0;fragment<9;fragment++)for(let part=0;part<[5,3,5,3,3,4,3,5,4][fragment];part++){
  const v=check(42,{tab:1,fragment,part})
  assert(v.title.includes('图 '+[375,321,432,428,426,441,379,350,405][fragment]+' ·'))
  assert.doesNotMatch(v.plot,/克|剂量|煎服/)
 }
 for(const [fragment,part,stamp] of [[5,0,'君栏'],[6,1,'臣栏'],[7,4,'内纳']]){
  const v=check(42,{tab:1,fragment,part});assert(v.plot.includes(stamp))
  const t=v.links[0];assert.match(view(t.version,t.selection).plot,/<b>砂仁<\/b>/)
 }
 let total=0
 ctx.layouts.forEach((t,chart)=>t[4].forEach((a,spot)=>{
  const v=check(42,{tab:2,chart,spot}),link=v.links[0]
  assert(v.title.endsWith('节选'));assert.equal(link.version,24)
  assert.equal(v.bodyText,view(24,link.selection).bodyText);total++
 }))
 assert.equal(total,27)
 for(let lens=0;lens<6;lens++)for(let example=0;example<(lens===4?4:3);example++)
  for(let groupNo=0;groupNo<(lens===1?[3,4,1][example]:1);groupNo++)check(42,{tab:3,lens,example,groupNo})
 for(let stopNo=0;stopNo<5;stopNo++){
  const v=check(42,{tab:4,stopNo})
  assert.equal(v.links.at(-1).version,[26,29,40,41,42][stopNo])
  if(stopNo<4)assert.equal(v.links[0].selection.stopNo,stopNo+1)
  else assert.equal(v.links[0].selection.lens,4)
 }
})

test('V5.43　原话固定，历注、天气、物候、平素各自撤回，盲比保留记录来源',()=>{
 for(const date of [0,1])for(const weather of [0,1])for(const prior of [0,1])for(const leaf of [0,1,2]){
  const x=check(43,{date,weather,prior,leaf})
  assert.equal((x.plot.match(/studyTrace/g)||[]).length,date+weather+Number(!!leaf))
  assert.match(x.plot,/昨晚怕冷/)
  assert.equal(x.plot.includes('入秋'),!!date)
  assert.equal(x.plot.includes('有雨'),!!weather)
  assert.equal(x.plot.includes('仅昨晚如此'),!!prior)
  assert.equal(x.plot.includes('已记落叶'),leaf===2)
  if(!leaf){assert.match(x.quiz[3],/没填/);assert(!x.bids.includes('ARGS3S42'))}
  for(const angle of [0,1,2])check(43,{tab:1,date,weather,prior,leaf,angle})
 }
 for(const flip of [0,1])for(const sample of [0,1])assert.equal(check(43,{tab:2,flip,sample}).quiz[2],sample?flip:1-flip)
 for(const [id,v,p] of [['Q21',29,{tab:3,pair:3}],['Q27',31,{rule:1}],['jingx3',35,{tab:2,branch:0,nodeNo:0}],['jingx4',35,{tab:2,branch:0,nodeNo:2}]]){
  assert.deepEqual(bookSeminars(id).find(r=>r.version===v).selection,p)
 }
 for(const [duet,id] of ['BL66','GB44'].entries()){
  const choices=bookSeminars(id)
  assert.deepEqual(choices.map(row=>row.version),[37,86])
  assert.deepEqual(choices[0].selection,{tab:3,duet,member:2})
  for(const row of choices){
   const screen=view(row.version,row.selection)
   assert(!screen.scene,'简称未消歧时不应预选点位')
   assert.match(screen.plot,duet?/头窍阴.*GB11/:/腹通谷.*KI20/)
  }
 }
})

test('V5.44　保留形貌，撤掉没有相似点的引申。艮为山、为手与取止分题回查',()=>{
 for(const material of [0,1,2])for(const question of [0,1,2,3])for(const ground of [0,1]){
   const x=check(44,{material,question,ground})
   assert.equal(x.plot.includes('所据不足'),!!question&&(!ground||material===2))
 }
 assert.match(check(44,{question:2,bark:1}).plot,/所据不足/)
 for(let mountain=0;mountain<4;mountain++){
   const x=check(44,{tab:1,mountain})
   assert.equal(x.teachers[1].index,mountain)
   assert.equal(x.links[0].selection.pattern,parseInt('001001',2))
 }
 for(const argument of [0,1])assert.equal(check(44,{tab:2,argument,detail:1}).plot.split('studyWitness').length,3)
})

test('V5.45　所指撤掉后保留描述，两种陷的方向不同，内部校读逆，肝郁例按句撤回',()=>{
 for(const object of [0,1])for(const amount of [0,1]){
   const full=check(45,{tab:1,object,amount}),missing=check(45,{tab:1,object,amount,present:0})
   assert.match(full.plot,/studyTrace/);assert.doesNotMatch(missing.plot,/studyTrace/)
   assert.match(missing.plot,/缺据/);assert.match(missing.plot,amount?/不足/:object?/内停/:/不畅/)
 }
 const list=Array.from({length:6},(_,word)=>check(45,{tab:2,word}))
 assert.deepEqual(list.map(x=>x.title[0]),[...'滞逆陷陷脱闭'])
 assert.notEqual(list[2].plot,list[3].plot)
 assert.match(list[1].contrast,/内部校读.*逆.*BR9EQQ5D.*ARZETA2R/)
 assert.doesNotMatch(list[1].contrast,/原页|识别稿/)
 for(const pass of [0,1,2])assert.equal(check(45,{tab:3,pass}).plot.includes('又及血瘀'),pass===2)
})

test('V5.46　升卡互换不改箭头，升清和升举对象不同，湿土双向逐行保持',()=>{
 for(const subject of [0,1])for(const task of [0,1]){
   const x=check(46,{subject,task}),y=check(46,{subject,task,swap:1,locate:1})
   assert.deepEqual(x.plot.match(/<path[^>]+>/g),y.plot.match(/<path[^>]+>/g))
   assert.equal(y.scene.lights[0][2],subject?'脾':'肝')
   assert.match(y.bodyText,/所指错/)
   if(subject)assert.match(x.bodyText,task?/承载/:/津液/)
 }
 for(const mode of [0,1,2])assert.equal(check(46,{tab:1,mode}).links[0].selection.mode,mode)
 for(const first of [0,1]){
   const x=check(46,{tab:2,first})
   assert.equal(x.teachers[1].index,first)
   assert.match(x.plot,/脾虚生湿/);assert.match(x.plot,/湿困脾土/)
   assert.equal(check(46,{tab:2,first,keep:0}).plot.split('studyWitness').length,2)
 }
 assert.equal(studyTopic('脾升胃降').mode,3)
})

test('V5.47　五条分工的每种子集、心的三条件与肺脾换问相互独立',()=>{
 for(let mask=0;mask<32;mask++)for(let job=0;job<5;job++){
  const v=check(47,{mask,job})
  assert.equal(v.plot.includes('材料未记'),!(mask&1<<job))
  assert.equal(v.plot.split('<path').length-1,[...mask.toString(2)].filter(b=>b==='1').length)
  assert.equal(v.links[0].selection.job,job)
 }
 const m=moduleFor(47),s={...m.initial,tab:1}
 for(const full of [0,1])for(const open of [0,1])for(const mask of [30,31])
  assert.equal(check(47,{tab:1,mask,full,open}).quiz[2],full&&open&&mask===31?0:1)
 m.change(s,'condition',1);assert.equal(s.mask,31);assert.match(check(47,s).bodyText,/血量充足/)
 m.change(s,'condition',0);m.change(s,'heart',1);assert.match(check(47,s).plot,/材料未记/)
 m.change(s,'spleen',0);assert.equal(s.job,4);m.change(s,'spleen',1);assert.equal(s.job,2)
 assert.match(check(47,{job:3}).bodyText,/上奉/);assert.match(check(47,{job:3,lung:1}).bodyText,/宗气/)
})

test('V5.48　与水路同一数据，切问撤去三焦、膀胱，图 332 不映射人体',()=>{
 const m=moduleFor(48),s={...m.initial,tab:1}
 for(let route=0;route<8;route++){
  s.notes=1;m.change(s,'route',route)
  assert.equal(check(48,s).plot,check(29,{...s,tab:0}).plot)
 }
 for(const breath of [0,1,2,3])for(const root of [0,1,2]){
   const v=check(48,{breath,root})
   assert.doesNotMatch(v.plot,/三焦|膀胱|waterPoint/)
   assert.deepEqual(v.scene.lights.map(t=>t[2]),['肺','双肾'])
   if(breath===3)assert.doesNotMatch(v.plot,/<path/)
 }
 assert.match(check(48,{tab:2}).plot,/贯通/)
 for(let source=0;source<4;source++)assert(!check(48,{tab:3,source}).scene)
 assert.equal(bookSeminars('Q25')[0].version,48)
})

test('V5.49　取决于胆两路可分别遮挡。干支、三画与六画不是一条证据',()=>{
 const a=check(49,{timing:0})
 assert.match(a.plot,/肝 · 谋虑/);assert.doesNotMatch(a.plot,/子时|甲为|少阳/)
 assert(!a.bids.includes('BR5C4FSA'))
 assert.doesNotMatch(check(49,{office:0}).plot,/肝 · 谋虑/)
 assert.deepEqual(check(49,{office:0,timing:0}).bids,['BRQ5LWRA'])
 const [stem,hour,gua]=[0,1,2].map(period=>check(49,{tab:1,period}))
 assert.match(stem.plot,/阳木/);assert.doesNotMatch(hour.plot,/阳木/)
 assert.match(hour.plot,/足少阳胆经/);assert.notEqual(hour.plot,stem.plot)
 assert.equal(gua.links[0].selection.pattern,32)
 assert(!gua.scene)
})

test('V5.50　遮下与换卦都不能推出分支，观络病例只对第二路',()=>{
 const start=check(50,{})
 assert.doesNotMatch(start.plot,/aria-pressed="true"|<path/)
 for(const [i,bid] of ['ARBXEZC9','AR9F5A6W','ARFQL2GX','AR9F5A6W'].entries()){
  const x=check(50,{below:i+1})
  assert.deepEqual(x.bids,[bid])
  assert.equal(x.plot.match(/aria-pressed="true"/g).length,1)
 }
 assert.match(check(50,{below:4}).plot,/以肾阴不足/)
 assert.deepEqual(goDeeper(40,{tab:3,caseNo:3}).find(t=>t.version===50).selection,{below:4})
 for(const order of [0,1])for(const choice of [0,1,2]){
  const x=check(50,{tab:1,order,choice})
  assert.equal(x.links[0].selection.pattern,order?21:42)
  assert.equal(x.teachers[0].index,choice)
  assert.deepEqual(x.scene,start.scene)
  assert.deepEqual(check(50,{below:4,order,choice}),check(50,{below:4}))
 }
 for(const scope of [0,1,2])assert.deepEqual(check(50,{tab:2,scope}).bids,['ARU29DQ3','ARRNF6NP'])
})

test('V5.51　收起该处同时撤下三条补述，原图和肝位不随之变',()=>{
 for(let mask=0;mask<8;mask++){
  const x=check(51,{mask}),y=check(51,{mask,passage:1})
  assert.equal(x.plot,y.plot)
  assert.doesNotMatch(x.bodyText+x.refs,/上归|明火|枢转|BRFTK7TK|BRDJ3W2F|BRK2AX9V/)
  assert.equal(y.bids.includes('BRFTK7TK'),!!(mask&2))
  assert.equal(y.bids.includes('BRDJ3W2F'),!!(mask&1))
  assert.equal(y.bids.includes('BRK2AX9V'),(mask&3)===3)
 }
 for(let waterPoint=0;waterPoint<14;waterPoint++){
  const t=check(51,{waterPoint}).links[0]
  assert(view(t.version,t.selection).title.includes(ctx.waterNodes[waterPoint][0]))
 }
 assert.match(check(51,{tab:1,candidate:2}).title,/未述/)
 assert.match(check(51,{tab:1,candidate:1}).title,/提出疑问/)
 assert.match(check(51,{tab:2,passage:1,gate:1}).title,/阳明 · 合/)
 assert.doesNotMatch(check(51,{tab:2}).plot,/枢转|>枢</)
 assert.deepEqual(check(51,{tab:3}).scene,check(51,{tab:3,context:1}).scene)
})

test('V5.52　六阴经两侧逐位核原段，排行和表里仅两项重合，异文不判错',()=>{
 const expected=['KI','LR','SP','HT','PC','LU']
 for(const [at,id] of expected.entries()){
  const name=ctx.network.main[ctx.channels[id].index]
  for(const side of [0,1]){
   const x=check(52,{at,side}),y=check(52,{at,side,show:1})
   assert.equal(x.title,view(52,{at,side:1-side}).title)
   assert(x.title.startsWith('初二三四五上'[at]+'爻 · '+name))
   assert(x.bids.includes(['ART3XGZ4','ARKQMYSM','ARAA4NHL','ARUY6TNM','ARGS6BRP','ARUTMF6H'][at]))
   assert(!x.scene)
   assert.equal(y.scene.mark.side,side)
   assert.deepEqual(y.scene.excerpt,ctx.readings.find(t=>t.id===id).span)
   for(const tab of [1,2]){
    const z=check(52,{tab,at,side,show:1})
    assert(!z.scene)
    assert.doesNotMatch(z.plot,/>[初二三四五上]</)
    assert.equal(z.quiz[2],at%3===1?0:1)
   }
  }
 }
 assert.match(view(52,{tab:1,at:5}).plot,/手太阳小肠经/)
 assert.match(view(52,{tab:2,at:5}).plot,/手阳明大肠经/)
 for(const mark of [0,1])assert.match(check(52,{tab:3,mark}).plot,/厥阴 · 计三.*厥阴 · 计一/)
})

test('V5.53　经文才有真实节选索引，四类本象与研究解释都无路线',()=>{
 for(const side of [0,1]){
  const x=check(53,{side})
  assert.deepEqual(x.scene,view(36,{tab:1,channel:0,side}).scene)
  for(const inSpan of x.scene.excerpt)assert.equal(view(53,{side,inSpan}).scene.mark.index,inSpan)
  for(const source of [1,2,3,4])assert(!check(53,{source,side}).scene)
  for(const record of [0,1,2])assert(!check(53,{tab:1,record,side}).scene)
 }
 for(let kind=0;kind<4;kind++)for(let material=0;material<4;material++){
  const x=check(53,{tab:2,kind,material})
  assert.equal(x.title.includes('材料对题'),kind===material)
  assert.equal(x.quiz[2],kind)
  assert(!x.scene)
 }
})

test('V5.54　图399按二十四节气分序，换刻度不改身体节律，冬末跨年不串周期',()=>{
 for(let solar=0;solar<24;solar++)for(let cycle=0;cycle<3;cycle++){
  const samples=[0,1,2].map(scale=>check(54,{solar,scale,cycle}))
  assert.equal(new Set(samples.map(v=>v.plot)).size,1)
  assert(samples[0].plot.startsWith('<div class="studyFig">'))
  assert(!samples.some(v=>v.scene))
  assert.match(samples[1].bodyText,/北京时间约 \d{4}-\d\d-\d\d/)
  assert(!samples[2].bodyText.includes('北京时间'))
  assert(samples.every(v=>ctx.calendar.terms.every(t=>v.plot.includes(t.name))))
  const id=ctx.calendar.qBase[Math.floor(((solar+1)%24)/4)]
  assert.equal(samples[0].plot.split(ctx.climate[id]).length,3)
 }
 const jan=read(at('2027-01-25','14:00'))
 assert.equal(jan.i,23)
 assert.match(ctx.calendar.boundary(jan,0),/^2026-02/)
 assert.match(ctx.calendar.boundary(jan,23),/^2027-01/)
 assert.equal(bookSeminars('R07').find(t=>t.version===32).selection.tab,2)
 for(let role=0;role<4;role++)check(54,{tab:1,role})
})

test('V5.55　同季换视野不补温度，撤地域撤引申，图339保留自问',()=>{
 for(let season=0;season<4;season++){
  const one=new Set()
  for(const viewpoint of [0,1,2]){
   const v=check(55,{season,viewpoint,lock:1,region:0}),w=check(55,{season,viewpoint,lock:1,region:1})
   assert(!v.bids.includes('ARB9NFKL')&&w.bids.includes('ARB9NFKL'))
   assert.doesNotMatch(v.bodyText,/气候类比/)
   assert.match(v.plot,/没有温度记录/)
   one.add(v.plot.match(/<div class="studyPair">.*?<\/b>[^<]+/)[0])
  }
  assert.equal(one.size,1)
  for(let caseNo=0;caseNo<3;caseNo++)assert.equal(view(55,{tab:1,caseNo,season}).links[0].selection.season,[0,1,3,4][season])
 }
 for(let organ=0;organ<5;organ++)assert.equal(check(55,{tab:2,organ}).links[0].selection.organ,organ)
 for(let mask=0;mask<16;mask++){
  const v=check(55,{tab:3,mask})
  assert.equal(v.title.endsWith('试比同位'),(mask&7)===7)
  assert.equal(v.plot.includes('三项齐备'),(mask&7)===7)
  assert(v.bids.includes('ARS3EPSA')&&v.plot.includes('保留意见'))
 }
 assert.equal(studyTopic('升降法时').selection.tab,3)
})

test('V5.56　拿掉当次不吞平素，易感不能倒填事件，病势另据',()=>{
 for(let meaning=0;meaning<5;meaning++)assert(check(56,{meaning}).bids.includes('ARS2R2PT'))
 for(const person of [0,1])for(const story of [0,1])for(const later of [0,1]){
  const v=check(56,{tab:1,person,story,event:0,later,susceptible:1})
  const y=check(56,{tab:1,person,story,event:1,later,susceptible:1})
  assert.match(v.bodyText,/当次未知.*平素资料仍在/)
  assert(!v.plot.includes(ctx.stories[story][1]))
  assert.doesNotMatch(v.plot,/昨晚|当晚/)
  assert(y.plot.includes(ctx.stories[story][1]))
  assert(!v.links.some(t=>t.version===43||t.version===39&&!t.selection.tab))
  assert.equal(v.plot.split('设 · 另给')[0].split('· 平素</b>').at(-1),y.plot.split('设 · 另给')[0].split('· 平素</b>').at(-1))
 }
 for(let tendency=0;tendency<4;tendency++)assert.equal(check(56,{tab:2,tendency}).plot,view(39,{tab:2,tendency}).plot)
})

test('V5.57　共同结果不独定因缘，撤效应不补实体，水液不生新增病程',()=>{
 const x=check(57,{})
 assert.equal(x.plot.match(/待查/g).length,2)
 assert(!x.plot.includes('<path'))
 for(const clue of [0,1,2,3])for(const reason of [0,1]){
   const v=check(57,{clue,reason})
   assert.equal(v.title.endsWith('可对读'),!!(clue&(1<<reason)))
   assert.equal(v.bids.includes('BRT53VTE'),!!(clue&2))
 }
 for(let sense=0;sense<=3;sense++){
  const x=check(57,{tab:1,sense}),y=check(57,{tab:1,sense,effect:1})
  assert.equal(x.plot.includes('目前没有'),!sense)
  assert.equal(y.plot.includes('目前没有'),!sense)
  assert(!x.bids.includes('BRZ8DPWK')&&y.bids.includes('BRZ8DPWK'))
 }
 for(let teapot=0;teapot<3;teapot++)assert.equal(check(57,{tab:2,comparison:2,teapot}).plot,view(39,{tab:4,waterMode:1,teapot}).plot)
})

test('V5.58　九格不补词，细软缺项保留两个候选。五例用原列的卦时人',()=>{
 assert.equal(studyTopic('濡与弱').version,38)
 for(const depthWord of [0,1,2]){
  const v=check(58,{depthWord})
  assert.equal(v.quiz[2],depthWord)
  assert.equal(v.plot.match(/成对例/g).length,2)
  if(!depthWord)assert.equal(v.plot.match(/均待深浅/g).length,2)
  for(let arm=0;arm<=2;arm++)for(let place=0;place<4;place++)for(let level=0;level<4;level++){
    const x=check(58,{tab:2,depthWord,arm,place,level})
    assert(x.plot.includes(v.quiz[1][depthWord]))
    assert.equal(!!x.scene,!!arm)
    if(arm)assert.deepEqual(x.scene,view(38,{tab:3,wrist:1,arm:arm-1}).scene)
  }
 }
 for(let phrase=0;phrase<6;phrase++)assert.equal(check(58,{tab:1,phrase}).quiz[2],phrase<3?0:phrase===3?1:2)
 assert.match(check(58,{tab:1,phrase:5,degree:0}).title,/细□滑/)
 assert.match(check(58,{tab:3}).title,/3 项未记/)
 for(const [metaphor,word] of ['浮乾秋肺','沉坎冬肾','洪离夏心','缓坤四季脾','弦震春肝'].entries()){
   const v=check(58,{tab:4,metaphor})
   assert(v.bodyText.includes(word[0]+'脉列'+word[1]+'、'+word.slice(2,-1)+'、'+word.at(-1)+'。'))
 }
})

test('V5.59　换手足不选病机，六类各查一段，撤时序不留跨步与并见',()=>{
 for(let termNo=0;termNo<6;termNo++){
  const x=check(59,{tab:1,termNo}),y=check(59,{tab:1,termNo,show:1})
  assert.match(x.plot,/病机未定/)
  assert.deepEqual(x,view(59,{tab:1,termNo,limb:1}))
  assert(y.bids.includes(['AR8L65DX','ARXA2YFV','ARUTHS5T','ARQ3ZJL6','AR7AACXU','ARW2L9D6'][termNo]))
  assert.doesNotMatch(y.bodyText,/汤|方剂|法治|丸/)
  const patch={termNo,show:1}
  moduleFor(59).change(patch,'termNo',(termNo+1)%6)
  assert.equal(patch.show,0)
  for(let limb=0;limb<2;limb++){
   const slot=check(59,{termNo,limb})
   const dest=goDeeper(36,slot.links[0].selection).find(t=>t.version===59)
   assert.deepEqual(dest.selection,{termNo,limb})
  }
  assert.equal(view(59,{tab:3,termNo}).bids.includes('ARFPF2HH'),!termNo)
 }
 for(let frame=0;frame<3;frame++)for(let readingMode=0;readingMode<3;readingMode++){
  const x=check(59,{tab:2,frame,readingMode})
  assert.equal(x.plot,view(59,{tab:2,frame}).plot)
  assert.doesNotMatch(x.plot,/<path|跳步/)
  assert.equal(check(59,{tab:2,frame,readingMode,timing:1}).plot,view(40,{tab:1,frame,readingMode}).plot)
 }
})

test('V5.60　只改变回报不动采样和观察，同次与另采可检验三问边界',()=>{
 for(const sample of [0,1])for(const observe of [0,1]){
  const early=check(60,{sample,observe}),late=check(60,{sample,observe,report:1})
  assert.equal(early.bodyText,late.bodyText)
  assert.match(early.plot,/已知乙报告/)
  assert.match(late.plot,/尚未知乙报告/)
  const sampleLabel=sample?'二日晨采样乙':'一日晨采样甲'
  for(const x of [early,late]){
    assert(x.plot.includes('记录乙 · '+sampleLabel))
    assert.equal(x.plot.includes('晨间另记'),!!observe)
    assert(!x.scene)
  }
  for(const question of [0,1,2]){
   const a=check(60,{tab:1,sample,observe,question})
   assert.match(a.bodyText,/仍未知/)
   assert.equal(a.bodyText===view(60,{tab:1,sample,observe,question,report:1}).bodyText,question!==2)
  }
 }
 for(const method of [0,1])check(60,{tab:2,method})
})

test('V5.61　同味换依据，25 个引文格与常配、脏中功能和图位隔离',()=>{
 const before=JSON.stringify([ctx.inside,ctx.axes,ctx.bookLessons.get('D3')])
 const prior=Array.from({length:25},(_,i)=>view(41,{chartNo:~~(i/5),organ:i%5}).title)
 const table=['桂 椒 姜 细辛 附子','大黄 旋覆［花］ 泽泻 厚朴 硝石','甘草 大枣 人参 麦冬 茯苓','枳实 豉 芍药 五味［子］ 薯蓣','黄芩 黄连 白术 竹叶 地黄']
 const phases='木火土金水'
 for(const [taste,t] of [...'辛咸甘酸苦'].entries()){
  const v=check(61,{taste}),a=v.teachers[0].index
  assert.equal(ctx.bookLessons.get('D3').rows[a].to,t)
  assert.equal(a===taste,t==='甘')
  assert.equal(goDeeper(20,v.links[0].selection).find(x=>x.version===61).selection.taste,taste)
  assert.equal(v.title,t+' · 常配'+'金水土木火'[taste]+'，引书配'+phases[taste])
  for(const [sub,name] of table[taste].split(' ').entries()){
   const x=check(61,{taste,tab:1,sub})
   assert.equal(x.title,t+' · '+phases[taste]+'中之'+phases[sub]+' · '+name)
   assert.equal(x.quiz[2],sub)
   assert(x.bids.includes('ARWLCM3Q'))
   assert.equal(x.caption.includes('校读'),['大黄','黄芩'].includes(name))
   assert.doesNotMatch(x.caption,/原页|识别稿/)
  }
 }
 for(const kind of [0,1])check(61,{tab:2,kind})
 assert.equal(JSON.stringify([ctx.inside,ctx.axes,ctx.bookLessons.get('D3')]),before)
 assert.deepEqual(prior,prior.map((_,i)=>view(41,{chartNo:~~(i/5),organ:i%5}).title))
})

test('V5.62　图 356、六爻和名称分别留空，图 412 不增正文的质',()=>{
 for(const [plant,names] of [{2:'苏梗',3:'苏梗',4:'苏叶',6:'苏子'},{3:'桂枝',7:'肉桂'}].entries()){
  for(let part=0;part<10;part++){
   const x=check(62,{plant,part}),name=names[part]
   assert.match(x.plot,/五阶段.*六爻/)
   assert.match(x.plot,/生.*芽.*长.*干、枝、叶.*化.*花.*收.*子.*藏.*根/)
   assert(x.title.endsWith(' · '+(name||'未列')))
   assert.equal(x.links.some(t=>t.version===41),!!name&&!plant)
   if(!name)assert.doesNotMatch(x.plot,/苏梗|苏叶|苏子|桂枝|肉桂/)
   assert.equal(x.links.find(t=>t.version===31)?.selection.at,part<7?Math.min(part,5):undefined)
  }
 }
 for(let aspect=0;aspect<4;aspect++){
  const x=check(62,{tab:1,aspect})
  assert.match(x.plot,/按属性读/)
  assert.equal(x.plot.includes('图心未列'),aspect===3)
 }
 for(const exception of [0,1])for(const detail of [0,1]){
  const x=check(62,{tab:2,exception,detail})
  assert.equal(x.bids.includes('BRURCMGP'),!!detail)
 }
})

test('V5.63　原文次序与三问可换序，地候、加工和配伍不改同段三轨',()=>{
 assert.equal(studyTopic('采药法时').selection.sourceNo,3)
 for(const [sourceNo,track] of [0,2,2,1,1,2].entries())for(const arrange of [0,1]){
   const s={sourceNo,arrange},v=check(63,s)
   assert.equal(v.quiz[2],track)
   assert.equal(v.plot.match(/>—</g).length,2)
   if(arrange)assert(v.plot.indexOf('>用时说<')<v.plot.indexOf('>采集<'))
   for(const dimension of [0,1,2])for(const expand of [0,1]){
     const x=check(63,{...s,tab:2,dimension,expand})
     assert.equal(v.plot.split('</svg>')[0],x.plot.split('</svg>')[0])
     assert.equal(x.bids.includes(['BRS7WQ5E','BRPF3PBC','BRJQY88M'][dimension]),!!expand)
   }
 }
 for(const season of [0,1,2,3]){
   const v=[0,1].map(graph=>check(63,{tab:1,graph,season}))
   assert.notEqual(v[0].title,v[1].title)
   assert.equal(v[1].title[0],v[0].title[0])
   assert.equal(goDeeper(32,{tab:0,...v[1].links[0].selection}).find(t=>t.version===63).selection.season,season)
 }
})

test('V5.64　换轴保留鱼眼、撤销解释，组成图与重述分层',()=>{
 for(const eye of [0,1])for(const axis of [0,1,2])for(const level of [0,1,2]){
  const m=moduleFor(64),s={...m.initial,eye,axis,level,reveal:1}
  const x=check(64,s)
  assert.equal(x.quiz[2],Number(axis>0&&level===0))
  for(const k of ['axis','level']){
   const next={...s}
   m.change(next,k,(next[k]+1)%3,ctx)
   assert.equal(next.eye,eye)
   assert.equal(next.reveal,0)
   assert.match(check(64,next).plot,/等待重选解释/)
  }
 }
 for(const part of [0,1,2]){
  const only=check(64,{tab:1,part})
  assert.deepEqual(only.bids,['BRNTWF6J'])
  assert.equal(only.links[0].selection.part,part)
  for(const passage of [1,2])assert.equal(check(64,{tab:1,part,passage}).plot.split('</svg>')[0],only.plot.split('</svg>')[0])
  check(64,{tab:2,retold:part})
  check(64,{tab:3,term:part})
 }
})

test('V5.65　四位与九层可逆查，三组八种组合逐层核段，第二册同号另题',()=>{
 const required=['ARMEWCFY','ARKRE98H','ARF6QEFL AR95KTHK','AR8BTHSJ','ARHZRSJZ','ARMM8VVL','ARAEYLRQ','ARAEYLRQ','ARFPF2HH AR96VMDJ']
 const m=moduleFor(65),state={...m.initial}
 for(let mask=0;mask<8;mask++)for(const [layer,ids] of required.entries()){
   const current=ids.split(' ').filter(b=>mask&(1<<{'ARFPF2HH': 1,'ARMEWCFY': 0,'ARKRE98H': 0,'ARF6QEFL': 0,'AR95KTHK': 1,'AR8BTHSJ': 1,'ARHZRSJZ': 1,'ARMM8VVL': 1,'ARAEYLRQ': 1,'AR96VMDJ': 2,'ARRZ26DD': 0}[b]))
   const v=check(65,{mask,layer})
   assert.deepEqual(v.bids,['ARRZ26DD',...current])
   assert.equal(v.plot.includes('据正文'),current.join(' ')===ids)
   assert.equal(v.plot.includes('<path'),current.join(' ')===ids)
   assert.match(v.plot,/另读 · 不计作药味/)
   assert.equal((v.plot.match(/data-study="point"/g)||[]).length,7)
   if(mask===5)assert.equal(v.quiz[2],[2,2,1,0,0,0,0,0,1][layer])
 }
 m.change(state,'point',2,ctx)
 assert.equal(state.part,1)
 assert.deepEqual([...view(65,state).plot.matchAll(/data-study="trace" data-value="(\d)"/g)].map(t=>+t[1]+1),[5,6,7])
 m.change(state,'trace',6,ctx)
 assert.equal(state.layer,6)
 m.change(state,'point',5,ctx)
 assert.equal(state.layer,7)
 m.change(state,'point',6,ctx)
 assert.equal(state.layer,8)
 for(let part=0;part<4;part++){
   const v=check(65,{tab:1,volume:1,part})
   assert.equal((v.plot.match(/data-study="part"/g)||[]).length,4)
   assert(!v.plot.includes('data-study="layer"'))
   assert(v.bids.every(k=>['BRQFTSD2','BRH5TRGY','BRQA96L4','BR5LUBVT','BRHZ7X4Z','BRTTK6W4','BRSENARZ'].includes(k)))
   assert.match(view(25,v.links[0].selection).title,/水液/)
   const from=goDeeper(42,{tab:1,fragment:8,part,wordsOn:1}).find(t=>t.version===65)
   assert.equal(from.selection.part,part)
   assert.equal(from.selection.volume,1)
 }
})

test('V5.66　三图十位经旧课、轴轮与并读可往返，换方重选，遮图留文，换题撤图',()=>{
 const m=moduleFor(66)
 for(const chart of [5,6,7])for(const [spot,node] of ctx.layouts[chart][4].entries()){
   const v=check(42,{tab:2,chart,spot}),wheel=v.links.at(-1)
   assert.equal(wheel.selection.lens,3)
   const w=check(42,wheel.selection)
   assert.deepEqual(w.links[0].selection,{tab:2,chart,spot})
   for(const [version,s] of [[24,{tab:3,chart,spot}],[42,{tab:2,chart,spot}],[42,wheel.selection]]){
     const link=goDeeper(version,s).find(t=>t.version===66)
     const x=check(66,link.selection)
     assert(x.title.includes(node[2]))
     assert.deepEqual(x.links[0].selection,{tab:2,chart,spot})
   }
   const state={...m.initial,chart,spot}
   m.change(state,'chooseChart',chart===7?5:7,ctx)
   assert.equal(state.pending,1)
   assert(!check(66,state).links.some(t=>t.version===42))
   m.change(state,'spot',1,ctx)
   assert.equal(check(66,state).links[0].selection.spot,1)
   const hidden=7^(1<<(chart-5)),base={chart,spot,source:1}
   const x=check(66,{...base,mask:hidden})
   assert.equal(x.bodyText,view(66,base).bodyText)
   assert(!x.bids.includes(['BRG4DN2G','BRRDJHQE','BRS8SU92'][chart-5]))
   assert(!x.plot.includes('data-study="spot"'))
   assert.equal(x.links[0].selection.spot,spot)
 }
 for(let material=0;material<4;material++)for(const conditions of [0,1]){
   const x=check(66,{tab:2,material,conditions})
   assert.doesNotMatch(x.plot,/轴轮|<svg|data-study="spot"/)
 }
 for(const motion of [0,1]){
   const x=check(66,{tab:1,motion})
   for(const d of ctx.motionRefs[motion].paths)assert(x.plot.includes(d))
 }
})
test('V5.66　两则换题答辩须四项都对，换例重答，不带入旧选择',()=>{
 for(const trial of [0,1]){
  let ok=0
  for(let b=0;b<16;b++){
   const m=moduleFor(66),s={...m.initial,tab:3,trial}
   for(const [i,k] of ['object','proof','missing','limit'].entries())m.change(s,k,1+((b>>i)&1),ctx)
   const v=check(66,s)
   if(v.bodyText.includes('四项均有依据'))ok++
   else assert.match(v.bodyText,/重查/)
   m.change(s,'trial',1-trial,ctx)
   assert.equal(view(66,s).title,'方意答辩 · 0／4')
  }
  assert.equal(ok,1)
 }
})
