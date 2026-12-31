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
function recheck(t,key,label){
 choose(t,key,label)
 const result=t.pick('grade')
 assert.match(result.title,/两处都对/)
 return result
}
function kept(t,k,n){
 const old=t.read()
 assert(!old.waiting)
 const next=t.pick(k,n)
 assert(!next.waiting)
 assert.deepEqual(labels(next,'first'),labels(old,'first'))
 assert.deepEqual(labels(next,'second'),labels(old,'second'))
 assert.deepEqual(next.quiz,old.quiz)
 assert.match(next.title,/两处都对/)
 return next
}

test('每条教师行回到已登记的问题，所有入口从未作答开始，回看不丢当前选择',()=>{
 for(const m of shelves.filter(t=>t.version>=187)){
   const v=m.version
   for(const id of m.rows){
     const [key,index]=id.split('.')
     const patch=atRow(key,+index,v)
     assert(patch&&c.bookLessons.get(key).rows[+index],id)
     const t=open(v,patch)
     assert(t.read().waiting)
     assert(t.read().teachers.some(r=>r.id===key&&r.index===+index),v+' '+id)
   }
   for(const patch of [{},...Object.values(m.words)]){
     const t=open(v,patch)
     assert.equal(t.s.first+t.s.second,-2)
     assert.deepEqual(Object.keys(t.s).sort(),Object.keys(course(v).initial).sort())
     const x=t.read()
     assert(!x.related.includes('说法归属'))
     assert(!x.scene?.routes?.length)
     for(const key of ['first','second'])assert.equal(new Set(labels(x,key)).size,3)
     t.pick('first',0)
     assert(!t.s.checked)
     t.pick('second',1)
     const a=t.pick('grade')
     assert.match(a.related,/依据类型.*成立条件.*缺项处理/s)
     assert.deepEqual(a.cards,x.cards)
     assert.deepEqual(a.basis,x.basis)
     assert.doesNotMatch(JSON.stringify(a),/file:\/\/|(?:Users|private)\/|\b(?:M\d{4}|G\d{3})\b|[?&]page=|(?:\.jpe?g|\.png|\.pdf)\b/i)
     assert(t.pick('nextPair').waiting)
     assert.deepEqual([t.s.first,t.s.second,t.s.checked],[-1,-1,0])
   }
 }
})

test('V5.187 分开登记、转抄、同刻另记和没写时间，改题只清受影响的一问',()=>{
 const t=open(187)
 const initial=solve(t,'职分签','两个时点')
 kept(t,'swap',1)
 kept(t,'note',0)
 assert.equal(t.read().cards.length+1,initial.cards.length)
 kept(t,'note',1)
 t.pick('sheet',1);retained(t,'first')
 assert.match(recheck(t,'second','一个时点').plot,/同源/)
 for(const [i,b] of [[2,'一个时点'],[3,'一个时点'],[4,'都未标时'],[0,'两个时点']]){
   t.pick('sheet',i);retained(t,'first')
   recheck(t,'second',b)
 }
 t.pick('duty',0);retained(t,'second')
 recheck(t,'first','还缺原说明')
 t.pick('aim',1)
 recheck(t,'second','可比先后')
 t.pick('note',0)
 recheck(t,'second','暂缓比较')
 t.pick('aim',2)
 const view=recheck(t,'second','另需实据')
 assert.deepEqual(Object.keys(view.scene),['lights'])
 assert.equal(view.scene.lights.length,1)
 assert.doesNotMatch(view.plot,/气体交换|跟练|<image|<img|href=/)
 t.pick('aim',3)
 recheck(t,'second','周期待查')
 const next=t.pick('nextPair')
 assert.match(next.plot,/胃肠活动/)
 assert.equal(t.s.duty,0)
 solve(t,'还缺原说明','一个时点')
 for(let frame=0;frame<4;frame++){
   assert.deepEqual(into(72,{tab:2,frame},187),{frame})
   assert.equal(open(187,{frame}).read().links[0].selection.frame,frame)
 }
 assert.deepEqual(atRow('F13',1,187),{frame:1})
 assert.deepEqual(atRow('F13',2,187),{frame:1,aim:1})
})

test('V5.188 从外候查多条边，倒读不倒因果，收起一条只撤它的判断',()=>{
 const t=open(188)
 solve(t,'肾系','肾·所华')
 kept(t,'reverse',1)
 t.pick('edge',1);retained(t,'first')
 recheck(t,'second','血·濡养')
 t.pick('hide',1);retained(t,'first')
 const missing=recheck(t,'second','这条待查')
 assert.doesNotMatch(missing.plot,/血是这条解释/)
 t.pick('edge',2)
 const root=recheck(t,'second','肾精·所本')
 assert.deepEqual(root.links[1].selection,{tab:1,site:0,mask:2,word:2})
 kept(t,'hide',0)
 t.pick('ask',1)
 assert(!solve(t,'可以并列','依据不足').scene)
 t.pick('hide',2);retained(t,'second')
 recheck(t,'first','先留第一线')
 const u=open(188,atRow('fluids',8,188))
 solve(u,'两项并留','肾·在液')
 u.pick('clue',2);retained(u,'second')
 recheck(u,'first','唾')
 u.pick('clue',1);recheck(u,'first','涎')
 for(const [id,i,site]of [['pair',5,3],['pair',6,4],['fluids',4,1],['fluids',8,2]]){
   assert.equal(atRow(id,i,188).site,site)
 }
 const eye=open(188,{site:1,edge:2})
 assert.equal(solve(eye,'肝系','肺与大肠·气轮').links[1].selection.whole,0)
 assert.deepEqual(into(70,{tab:1,clue:3},188),{site:2,clue:0,edge:0})
})

test('V5.189 班展的行动与职官要配对，春生不能代替取舍，名单和画位各自复核',()=>{
 assert(!bookSeminars('R22').some(t=>t.version===189))
 for(let j=0;j<3;j++)assert(atRow('R22',j,189))
 const t=open(189)
 solve(t,'胆 · 决断','两说可参')
 t.pick('slip',1);retained(t,'second')
 recheck(t,'first','还差一签')
 t.pick('time',0);retained(t,'first')
 recheck(t,'second','缺时序签')
 t.pick('board',1);recheck(t,'second','12 项')
 kept(t,'time',1)
 t.pick('merge',1);recheck(t,'second','11 项')
 t.pick('slip',0);recheck(t,'first','胆 · 决断')
 for(const [i,name]of [[0,'肝 · 谋虑'],[2,'心 · 统摄']]){
   t.pick('person',i);retained(t,'second')
   recheck(t,'first',name)
 }
 t.pick('board',2)
 const current=recheck(t,'second','当位')
 assert.match(current.plot,/在中位/)
 t.pick('bit',0);retained(t,'first')
 assert.match(recheck(t,'second','不当位').plot,/在中位/)
 assert.equal(t.s.pattern,40)
 kept(t,'bit',0)
 kept(t,'time',0)
 for(let pattern=0;pattern<64;pattern++)for(let at=0;at<6;at++){
   const preset=into(111,{tab:1,pattern,at},189)
   assert.deepEqual(preset,{board:2,pattern,at})
   const item=open(189,preset),bit=(pattern>>(5-at))&1
   const correct=bit!==at%2
   const view=solve(item,'胆 · 决断',correct?'当位':'不当位')
   assert.deepEqual(view.links[1].selection,{tab:1,at,pattern})
   item.pick('bit',1-bit)
   assert.equal(item.s.pattern^pattern,1<<(5-at))
   retained(item,'first')
 }
})

test('V5.189 含顿号和不含顿号的完整提问都能回同一课堂',()=>{
 for(const q of ['肝胆的谋虑、决断与生发','肝胆的谋虑决断与生发']){
   assert.deepEqual(resolveReading('查书 '+q).targets.find(t=>t.version===189).selection,{})
 }
})

test('V5.190 肺内例、术语、职分各自成立，金中之火不自添心至肺之线',()=>{
 const t=open(190)
 let a=solve(t,'可读兼性','不添外线')
 assert.doesNotMatch(a.plot,/<path d="M106 142/)
 kept(t,'term',0)
 t.pick('ask',2);recheck(t,'second','未给名称')
 t.pick('record',3);recheck(t,'first','本例待补')
 t.pick('term',1);recheck(t,'second','名称已见')
 t.pick('ask',1);recheck(t,'second','另查沿革')
 t.pick('record',0);recheck(t,'first','可读兼性')
 t.pick('test',1);recheck(t,'first','可以查到')
 kept(t,'record',1)
 t.pick('record',2);recheck(t,'first','缺职分签')
 t.pick('ask',0);recheck(t,'second','不添外线')
 t.pick('edge',1)
 a=recheck(t,'second','心至肺')
 assert.match(a.plot,/<path d="M106 142/)
 for(const cell of [0,1,2,3,4]){
   if(t.s.cell!==cell){
     t.pick('cell',cell);retained(t,'second')
     recheck(t,'first','缺职分签')
   }
   assert.equal(t.s.peer,1)
   assert.deepEqual(into(176,t.read().links[0].selection,190),{cell})
 }
 t.pick('edge',2)
 assert.match(recheck(t,'second','只留合述').plot,/其余四脏/)
 t.pick('edge',3)
 recheck(t,'second','暂缺一端')
 for(const [peer,organ] of [0,1,2,4].entries()){
   const sel=atRow('M4',2*peer+2,190)
   const x=open(190,sel)
   assert.equal(x.s.peer,peer)
   assert.equal(x.read().links[3].selection.inner,organ)
 }
})

test('V5.191 角色和状态各持一签，上下只读位置，两图换座仍各认原图',()=>{
 const t=open(191)
 solve(t,'按主辅分','有两态对照')
 kept(t,'position',1)
 t.pick('strength',2);retained(t,'first')
 recheck(t,'second','仍缺比较')
 t.pick('board',1)
 assert.equal(t.s.position,1)
 solve(t,'最下','不相交')
 kept(t,'swap',1)
 t.pick('exchange',1);recheck(t,'second','上下交')
 t.pick('board',0)
 assert.equal(t.s.strength,2)
 solve(t,'按主辅分','仍缺比较')
 t.pick('role',2);recheck(t,'first','借物取象')
 t.pick('board',1)
 assert.equal(t.s.exchange,1)
 solve(t,'最下','上下交')
 t.pick('position',2);recheck(t,'first','位置待补')
 t.pick('exchange',2)
 const empty=recheck(t,'second','交通待补')
 assert.equal(empty.links[0].selection.mask,0)
 assert(!empty.scene)
 for(let school=0;school<4;school++){
   const u=open(191,{board:2,school})
   const v=solve(u,school===3?'从动气说':'从位置称谓说','不能定位')
   assert(!v.scene)
   assert.equal(v.links[0].selection.school,school)
   assert.deepEqual(into(104,v.links[0].selection,191),{board:2,school})
 }
})

test('V5.192 汗尿恰共用四段，撤段不删另一支。反向查图不改关系箭头',()=>{
 const t=open(192)
 const view=solve(t,'两路共用','方向如常')
 const svg=v=>v.plot.match(/<svg.*?>(.*?)<\/svg>/s)[1]
 assert.equal(svg(kept(t,'trace',0)),svg(view))
 kept(t,'branch',1)
 t.pick('walk',0);retained(t,'second')
 assert.equal(t.s.edge,10)
 recheck(t,'first','尿支独用')
 t.pick('gap',10)
 recheck(t,'first','本段待核')
 t.pick('edge',6);recheck(t,'first','汗支独用')
 assert.equal(t.s.gap,10)
 t.pick('motion',1);recheck(t,'second','减弱未反向')
 t.pick('motion',2);recheck(t,'second','转为相反')
 t.pick('angle',7);recheck(t,'second','下焦病证')
 assert.deepEqual([t.s.edge,t.s.gap],[6,10])
 const back=open(192,{edge:13})
 const seen=[]
 for(const edge of [13,12,10,5,4,1,0]){
   seen.push(back.s.edge)
   assert.equal(back.s.edge,edge)
   const v=solve(back,edge>=10?'尿支独用':'两路共用','方向如常')
   assert.equal(v.links[0].selection.column,1)
   assert.equal(v.links[1].selection.edge,edge)
   back.pick('walk',0)
 }
 assert.deepEqual(seen.slice(-4),[5,4,1,0])
 for(const [id,index,angle]of [['jiao',6,4],['jiao',8,5],['jiao',12,6],['R11',2,8],['R27',0,9],['R35',3,2],['R36',0,1],
   ['R39',0,10],['R39',1,11],['R39',2,12]]){
   assert.equal(atRow(id,index,192).angle,angle)
 }
})

test('V5.193 四类气化逐端遮掉，只见运动方向时不填变化关系',async()=>{
 const {how,usage,forms}=await import('../src/timeAtlasBookQi.js')
 for(const [form,[a,b]]of forms.entries()){
   const t=open(193,{form,kind:form})
   solve(t,how[form],a+'化'+b)
   t.pick('lens',1);retained(t,'second')
   recheck(t,'first',usage[form])
   for(const n of [1,2,3,4]){
     t.pick('middle',n);retained(t,'first')
     recheck(t,'second','只有方向')
   }
   t.pick('middle',5);recheck(t,'second','还缺关系')
   for(const n of [1,2]){
     t.pick('endpoints',n)
     const v=recheck(t,'second',n===1?'缺终点':'缺起点')
     assert.match(v.plot,/？/)
     assert(!v.scene)
   }
 }
 const t=open(193,atRow('jing',7,193))
 solve(t,'此项有据','气化形')
 t.pick('given',0)
 const v=recheck(t,'first','只知来路')
 assert.equal(v.links[1].selection.axis,1)
 t.pick('lens',3);recheck(t,'first','此项有据')
 t.pick('lens',4);recheck(t,'first','分类依据')
 t.pick('lens',5);recheck(t,'first','先分用途')
 t.pick('sense',1);recheck(t,'first','本段合称')
 t.pick('sense',2);recheck(t,'first','多义待辨')
 t.pick('sense',3);recheck(t,'first','先辨语境')
 assert.deepEqual(into(78,{tab:0,axis:2},193),{lens:3,given:1})
})

test('V5.194 血的职分可分读，撤一路保留另一路，性状不推去向',()=>{
 const t=open(194,atRow('blood',7,194))
 solve(t,'协助','各有一条')
 t.pick('mask',1);retained(t,'first')
 const x=recheck(t,'second','只留来路')
 assert.deepEqual(x.links[0].selection,{tab:0,job:3,mask:23})
 t.pick('job',2);retained(t,'second')
 recheck(t,'first','约束')
 assert.deepEqual(into(47,{tab:0,job:2,mask:23},194),{job:2,mask:1})
 t.pick('panel',1)
 const v=solve(t,'气生血','血养气')
 assert.deepEqual(v.teachers.filter(r=>r.id==='blood').map(r=>r.index),[5,6])
 t.pick('mask',2);retained(t,'second')
 assert.doesNotMatch(recheck(t,'first','保留空位').plot,/化生/)
 t.pick('mask',0);retained(t,'first')
 recheck(t,'second','保留空位')
 t.pick('mask',1);recheck(t,'first','气生血')
 t.pick('panel',2)
 solve(t,'津','髓')
 t.pick('alternative',1);retained(t,'second');recheck(t,'first','津液')
 t.pick('mask',1);retained(t,'first');recheck(t,'second','保留空位')
 t.pick('panel',3)
 solve(t,'津','只填用途')
 t.pick('alternative',1);retained(t,'second');recheck(t,'first','液')
 t.pick('mask',1);retained(t,'first');recheck(t,'second','保留空位')
 t.pick('panel',4)
 solve(t,'血的颜色','助脾运化')
 t.pick('alternative',1);retained(t,'first');recheck(t,'second','行与生新')
 assert.deepEqual(atRow('R39',3,194),{})
})

test('V5.195 换记录者不换配属，撤下词义保留记录，异说不裁定',()=>{
 const t=open(195)
 solve(t,'本人自记','心')
 t.pick('index',2);retained(t,'first');recheck(t,'second','志')
 t.pick('narrator',1);retained(t,'second');recheck(t,'first','询问所得')
 t.pick('narrator',2);retained(t,'second');recheck(t,'first','转抄访谈')
 t.pick('layer',1);retained(t,'first');recheck(t,'second','肝')
 t.pick('index',3);recheck(t,'second','肺')
 t.pick('narrator',3);retained(t,'second');recheck(t,'first','来源待查')
 t.pick('layer',2);recheck(t,'second','肝')
 t.pick('index',2);recheck(t,'second','脾')
 t.pick('layer',6);retained(t,'first')
 assert(!recheck(t,'second','只留记录').scene)
 assert(!t.read().plot.includes('五志表'))
 t.pick('layer',3);recheck(t,'second','可合看异义')
 assert.deepEqual(atRow('mind',12,195),{layer:3})
 t.pick('index',1);recheck(t,'second','各有侧重')
 t.pick('index',2);recheck(t,'second','保留两读')
 for(const [row,values]of [[4,['方法借喻','自发一面','经验思量','统摄职分']],[5,['只记声音','只记字样','表内归类','借情志说理']]]){
   t.pick('layer',row)
   for(const [i,answer]of values.entries()){
     if(i)t.pick('index',i)
     retained(t,'first');recheck(t,'second',answer)
   }
 }
 for(const cell of Array.from({length:10},(_,j)=>j)){
   const e=open(195,into(16,{tab:2,cell},195))
   assert.equal(e.read().links[0].selection.cell,cell)
 }
})

test('V5.196 名单计数、关系说明、已有参照各有开关，同源不补深部线',()=>{
 const t=open(196)
 assert(!solve(t,'仅在奇恒','有功能联系').scene)
 t.pick('given',0);retained(t,'first');recheck(t,'second','待补联系')
 t.pick('count',1);retained(t,'second');recheck(t,'first','12 项')
 t.pick('count',2);retained(t,'second');recheck(t,'first','11 项')
 t.pick('basis',1);retained(t,'first')
 assert.deepEqual(recheck(t,'second','限体表线').scene,c.vesselScene(0))
 assert(kept(t,'given',1).scene)
 t.pick('vessel',1);assert.deepEqual(recheck(t,'second','限体表线').scene,c.vesselScene(1))
 t.pick('paint',0);assert(!recheck(t,'second','关闭参照').scene)
 t.pick('vessel',2);assert(!recheck(t,'second','关闭参照').scene)
 t.pick('paint',1);assert(!recheck(t,'second','只查文字').scene)
 t.pick('basis',0);recheck(t,'second','有功能联系')
 t.pick('subject',1);retained(t,'first');recheck(t,'second','当前未说明')
 t.pick('count',0);recheck(t,'first','两表未列')
 t.pick('kind',1);retained(t,'first');recheck(t,'second','仅是引申')
 t.pick('given',0);retained(t,'first');recheck(t,'second','待补联系')
 const u=open(196,{subject:3,vessel:1})
 solve(u,'仅在奇恒','有文字联系')
 u.pick('subject',2)
 const x=solve(u,'两表都有','当前未说明')
 assert.deepEqual(into(145,x.links[0].selection,196),{subject:2,count:2})
})

test('V5.197 两个点也不补中段。十二经两侧独立选点，换层与撤回立即清场',()=>{
 for(let channel=0;channel<12;channel++)for(const side of [0,1]){
   const t=open(197,{channel,side})
   assert(!t.read().scene)
   const a=solve(t,'现有点位','先有局部').scene
   assert.equal(a.excerpt,'point')
   assert.equal(a.mark.id,c.shuRows[channel].points[1].code)
   assert.equal(a.mark.side,side)
   t.pick('file',5);retained(t,'second')
   assert.deepEqual(recheck(t,'first','现有点位').scene,a)
   t.pick('file',7)
   const b=recheck(t,'first','现有点位').scene
   assert.equal(b.excerpt,'point')
   assert.equal(b.mark.peer.id,c.shuRows[channel].points[4].code)
   assert.equal(b.mark.peer.side,side)
   t.pick('account',1);retained(t,'first')
   assert.deepEqual(recheck(t,'second','先谈走向').scene,b)
   assert(!t.pick('atlas',1).scene)
   const full=recheck(t,'first','既有表线').scene
   assert.deepEqual(full.routes,[channel])
   assert(!full.mark)
   t.pick('atlas',0);assert.deepEqual(recheck(t,'first','现有点位').scene,b)
   t.pick('atlas',1);recheck(t,'first','既有表线')
   for(let layer=1;layer<=12;layer++){
     assert(!t.pick('layer',layer).scene)
     retained(t,'second')
     const line=layer>=5&&c.vessels[layer-5][4]
     const scene=recheck(t,'first',layer===2?'现有点位':line?'既有表线':'只读文字').scene
     if(layer===2)assert.equal(scene.mark.id,c.network.collaterals[channel])
     else if(line)assert.deepEqual(scene,c.vesselScene(layer-5))
     else assert(!scene)
   }
 }
 const x=open(197,atRow('R33',2,197))
 assert(!solve(x,'只读文字','先有局部').scene)
 x.pick('file',4);assert(!recheck(x,'first','只读文字').scene)
 assert.deepEqual(into(121,{tab:0,mask:15,channel:2,side:1},197),{channel:2,side:1,file:7})
})

test('V5.198 六十格均可锁列换经。只换侧别不换题，不用经水或名称补走向',async()=>{
 const {cardPractices}=await import('../src/timeAtlasCardPractices.js')
 const opening=cardPractices('W12').find(q=>q.version===198)
 assert.deepEqual(opening.selection,atRow('Q08',0,198))
 const t=open(198,opening.selection),seen=new Set()
 const pair=(r,j)=>r.element+' · '+r.points[j].phase
 for(let k=0;k<60;k++){
   const {channel:i,shu:j}=t.s
   const r=c.shuRows[i],p=r.points[j]
   const x=solve(t,pair(r,j),r.river)
   assert.equal(p.phase,r.sequence[j])
   assert(x.cards.includes('W12')&&x.teachers.some(t=>t.id==='Q08'&&t.index===0))
   assert(x.plot.includes(p.name)&&x.plot.includes(r.river))
   assert.equal(x.scene.mark.id,p.code)
   assert.equal(x.scene.excerpt,'point')
   assert.equal(kept(t,'side',1-t.s.side).scene.mark.side,t.s.side)
   assert(!kept(t,'atlas',0).scene)
   kept(t,'atlas',1)
   t.pick('topic',1);retained(t,'first')
   recheck(t,'second',c.channels[r.id].direction)
   t.pick('given',0);retained(t,'first')
   const missing=recheck(t,'second','方向待查')
   assert(!missing.plot.includes(c.channels[r.id].direction))
   t.pick('topic',0);recheck(t,'second',r.river)
   t.pick('channel',i^1)
   assert.equal(t.s.shu,j)
   assert.deepEqual([t.s.first,t.s.second],[-1,-1])
   solve(t,pair(c.shuRows[i^1],j),c.shuRows[i^1].river)
   t.pick('channel',i);solve(t,pair(r,j),r.river)
   seen.add(p.code)
   t.pick('nextPair')
   t.pick('topic',0)
 }
 assert.equal(seen.size,60)
 assert.deepEqual([t.s.channel,t.s.shu],[0,1])
 solve(t,'金 · 火','河水')
 t.pick('given',0);retained(t,'first');recheck(t,'second','外合待查')
 t.pick('topic',2);recheck(t,'second','借名说上下')
 t.pick('pair',1);recheck(t,'second','只后者为井')
 t.pick('topic',3);retained(t,'first');assert(!recheck(t,'second','并留候选').scene)
 t.pick('pair',1);assert(!recheck(t,'second','并留候选').scene)
 t.pick('topic',4);recheck(t,'second','看部位')
 t.pick('mode',1);recheck(t,'second','借功用')
 t.pick('mode',2);recheck(t,'second','两面合参')
})

test('V5.199 腕格不能补一条记录。复述不新增观察，漏记、相反与另察分开',()=>{
 const t=open(199)
 const v=solve(t,'形态','同源抄件')
 const stamp=x=>x.plot.match(/早 · 左关 · 中层 · 写作偏细/)[0]
 assert.equal(stamp(v),stamp(kept(t,'level',3)))
 kept(t,'arm',2)
 kept(t,'place',0)
 const comparisons=['同源抄件','同源转述','同刻同格同象','异时另察','先补深浅','先补左右','先补时点','先补来路','只有甲卡','同格有分歧','换侧分记']
 for(const [i,label]of comparisons.entries()){
   if(!i)continue
   t.pick('copy',i);retained(t,'first')
   const out=recheck(t,'second',label)
   assert(!out.scene)
   assert.equal(stamp(v),stamp(out))
   assert.match(out.contrast,i===1?/可核一次/:[7,8].includes(i)?/只能确认甲/:/两次独立观察/)
 }
 t.pick('term',8);retained(t,'second')
 recheck(t,'first','节律')
 t.pick('term',12);recheck(t,'first','问')
 const x=into(58,{tab:2,arm:1,level:0,place:2},199)
 assert.equal(x.copy,4)
 const n=open(199,x)
 solve(n,'形态','先补深浅')
 assert.equal(kept(n,'level',2).links[0].selection.level,2)
 assert.equal(n.s.copy,4)
})

test('V5.200 换人撤平素，抄件和新时点只改变受影响的计数。反向未给强弱须分支',()=>{
 const t=open(200)
 solve(t,'1人，范围有限','同向相参')
 kept(t,'third',2)
 t.pick('count',1);retained(t,'second');recheck(t,'first','3次观察')
 kept(t,'third',1)
 t.pick('count',0);recheck(t,'first','2人，范围有限')
 t.pick('person',1);retained(t,'first')
 assert.equal(t.s.prior,0)
 assert.match(recheck(t,'second','平素待补').plot,/同一换季情境/)
 t.pick('prior',1);recheck(t,'second','同向相参')
 t.pick('trend',4);recheck(t,'second','强弱待补')
 t.pick('trend',2)
 const out=recheck(t,'second','两路待核')
 assert.match(out.plot,/减缓.*从化/)
 t.pick('window',1);retained(t,'first')
 assert.doesNotMatch(recheck(t,'second','平素待补').plot,/减缓.*从化/)
 kept(t,'window',2)
 t.pick('today',1);recheck(t,'second','当次缺记')
 t.pick('today',2);recheck(t,'second','已记未显')
 t.pick('person',0);recheck(t,'second','已记未显')
 kept(t,'window',0)
 t.pick('today',0);recheck(t,'second','平素待补')
 t.pick('third',0);recheck(t,'first','1人，范围有限')
 t.pick('count',1);recheck(t,'first','2次观察')
})

test('V5.201 时位不是天气。移位、未见、空缺分读，共有词能留多个候选',()=>{
 const t=open(201)
 solve(t,'甲站有雨','甲到乙')
 const seen=new Set()
 for(let j=0;j<6;j++)for(let i=0;i<4;i++){
   kept(t,'phaseNo',j);const x=kept(t,'part',i)
   seen.add(t.s.solar)
   assert(x.plot.includes(c.climate[c.calendar.qBase[j]]))
   assert.equal(x.links[1].selection.solar,t.s.solar)
 }
 assert.equal(seen.size,24)
 t.pick('reverse',1);retained(t,'first');recheck(t,'second','乙到甲')
 t.pick('pattern',2);recheck(t,'second','从未见到显')
 t.pick('pattern',4);recheck(t,'second','有一格空')
 kept(t,'reverse',0)
 t.pick('pattern',5);recheck(t,'second','两次未见')
 for(const [i,label]of [[0,'未登记'],[2,'甲站无雨'],[3,'地点不同'],[4,'只是预想']]){
   t.pick('weather',i);retained(t,'second');recheck(t,'first',label)
 }
 const panel=t.pick('panel',1);retained(t,'first')
 assert.equal(panel.plot.match(/<circle [^>]+fill="#0c2729"/g)?.length,6)
 const listed=recheck(t,'second','暑、燥、火')
 assert.equal(listed.plot.match(/<circle [^>]+stroke-width="2.8"/g)?.length,3)
 assert.equal(listed.plot.match(/>保留<\/text>/g)?.length,3)
 t.pick('feature',1);recheck(t,'second','暑、火')
 t.pick('panel',2);recheck(t,'second','暑、火')
 for(const i of [5,6]){
   t.pick('feature',i);recheck(t,'second','仍缺语境')
 }
})

test('V5.202 从饮的两层名称到回环。日期只管先后，收起材料分开撤',()=>{
 const t=open(202)
 solve(t,'合用两名','只有解释')
 t.pick('sense',1);retained(t,'second');recheck(t,'first','饮的分名')
 t.pick('sense',2);recheck(t,'first','范围待查')
 t.pick('topic',1)
 solve(t,'两说分列','只有解释')
 t.pick('seen',0);retained(t,'second');recheck(t,'first','仅有解释')
 t.pick('seen',4);recheck(t,'first','未见也另记')
 t.pick('effect',0);recheck(t,'first','明确未见')
 t.pick('seen',0);recheck(t,'first','无观察记录')
 t.pick('edge',2);retained(t,'first');recheck(t,'second','只有解释')
 const loop=v=>v.plot.match(/<svg[^>]*>(.*?M10 151 L310 151)/)?.[1]
 t.pick('dates',1)
 const x=recheck(t,'second','甲先乙后')
 assert(loop(x))
 t.pick('dates',0)
 const undated=recheck(t,'second','只有解释')
 assert.equal(loop(x),loop(undated))
 assert.match(x.plot,/甲早乙晚/)
 assert.match(undated.plot,/两签无日期.*先后待查/)
 t.pick('dates',2);recheck(t,'second','只有解释')
 t.pick('dates',3);recheck(t,'second','乙先甲后')
 assert.match(x.plot,/M258 70L217 102M[^"]+L217 102L/)
 assert.doesNotMatch(kept(t,'mask',5).plot,/L217 102M/)
 kept(t,'mask',7)
 kept(t,'mask',6)
 t.pick('mask',2);recheck(t,'second','关系待查')
 t.pick('topic',2);solve(t,'两说分列','只有解释')
 t.pick('edge',2);assert(!recheck(t,'second','关系待查').scene)
 t.pick('topic',3);solve(t,'变化的解释','只有解释')
 t.pick('organ',3);retained(t,'second');recheck(t,'first','另说根本')
})

test('先圈范围，换理由或移走中段不重写所问，同名材料可以两说都待查',()=>{
 const t=open(203)
 assert.deepEqual(into(23,{tab:2,layer:3},203),{asked:0,scope:0})
 assert.deepEqual(atRow('R15',1,203),{scope:1})
 solve(t,'症 · 一项','症机')
 kept(t,'material',1)
 t.pick('scope',2)
 const wide=solve(t,'病 · 全程','理由错层')
 assert.match(wide.plot,/所问　起讫变化/)
 t.pick('reason',2);retained(t,'first');recheck(t,'second','缺记录')
 t.pick('material',3);retained(t,'first');recheck(t,'second','病机')
 t.pick('scope',1);solve(t,'证 · 一段','理由错层')
 t.pick('reason',1);retained(t,'first');recheck(t,'second','证机')
 kept(t,'material',2)
 t.pick('reason',3);recheck(t,'second','没有理由')
 t.pick('asked',0);solve(t,'补问范围','未指定范围')
 kept(t,'reason',0)
 t.pick('mode',1);recheck(t,'second','保留分歧')
 t.pick('claim',1);retained(t,'first');recheck(t,'second','两说待查')
 t.pick('asked',1);retained(t,'second');recheck(t,'first','证 · 一段')
 t.pick('claim',2);recheck(t,'second','一份材料')
})


test('V5.203 缺项仍需读得清，时间签与范围签统一用亮色字',()=>{
 const stamps=open(187,{sheet:4}).read()
 const scope=open(203,{material:1}).read()
 assert.match(stamps.plot,/未记时/)
 assert.match(scope.plot,/暂缺/)
 for(const v of [stamps,scope])assert.doesNotMatch(v.plot,/<text [^>]*fill="#50877f"/)
})

test('V5.204 换分层词表不改登记，两份记录的字面差异与独立时点各自查',()=>{
 const t=open(204)
 assert.deepEqual(into(40,{tab:0,site:1,nature:1},204),{pattern:3})
 const basic=solve(t,'仅位置异','甲先中间有热')
 const top=v=>v.plot.match(/<svg[^>]*>(.*?M183 162 L206 162)/)?.[1]
 assert(top(basic))
 assert.match(top(basic),/M114 162 L137 162/)
 assert.doesNotMatch(top(basic),/M15 162 L305 162/)
 kept(t,'frame',1);kept(t,'note',1);kept(t,'frame',2);kept(t,'note',2)
 t.pick('mid',0);retained(t,'first');recheck(t,'second','甲先只知两端')
 t.pick('mid',2);recheck(t,'second','甲先中间同前')
 for(const [i,label]of ['','次序未知','只可并列','乙先中间同前','先核原件','时点待核'].entries()){
   if(!i)continue
   t.pick('dates',i);retained(t,'first')
   const out=recheck(t,'second',label)
   assert.equal(top(out),top(basic))
   assert.equal(out.controls.includes('中间一天'),i===3)
 }
 for(const [p,label]of ['两项相同','仅位置异','仅性质异','两项有别','性质异缺位','位置异缺性','两项不明'].entries()){
   t.pick('pattern',p);retained(t,'second');recheck(t,'first',label)
 }
 assert(!t.read().scene)
})

test('V5.205 一表按人、活动和测次各自归并，讨论用语、转抄和换序不加人',()=>{
 const t=open(205)
 assert.deepEqual(into(167,{display:1,study:4},205),{ask:1,flip:1,sample:2})
 solve(t,'① · 1人','复述自记')
 kept(t,'copy',1);kept(t,'flip',1)
 t.pick('unit',2);retained(t,'second');recheck(t,'first','①② · 2测')
 t.pick('sample',4);retained(t,'second');recheck(t,'first','①②③ · 3测')
 t.pick('unit',1);recheck(t,'first','①③ · 2件')
 t.pick('unit',0);recheck(t,'first','① · 1人')
 t.pick('ask',1);retained(t,'first');recheck(t,'second','仍是一组')
 t.pick('sample',1);solve(t,'①③ · 2人','限表内并读')
 t.pick('sample',2);retained(t,'first');recheck(t,'second','标准不同')
 t.pick('sample',3);recheck(t,'second','补分组标准')
 for(let i=1;i<=5;i++)assert.match(kept(t,'talk',i).plot,/开放问题/)
 t.pick('ask',2);recheck(t,'second','同次并列')
 t.pick('stamp',1);retained(t,'first');recheck(t,'second','分时登记')
 t.pick('stamp',2);recheck(t,'second','缺名称')
})

test('V5.206 同一刻换表、改设例与前后跨界各有自己的依据',()=>{
 const t=open(206)
 assert.deepEqual(atRow('R12',0,206),{trial:0})
 assert.deepEqual(into(178,{year:2,solar:7,edge:0,scale:1},206),{solar:7,edge:0,lens:2})
 const v=solve(t,'愈','再问开散')
 t.pick('trial',2);retained(t,'first')
 const x=recheck(t,'second','火势再问')
 const date=y=>y.plot.match(/2026-\d\d-\d\d \d\d:\d\d/)[0]
 assert.equal(date(x),date(v))
 t.pick('lens',1);retained(t,'second');recheck(t,'first','休')
 kept(t,'edge',2);kept(t,'slot',1)
 t.pick('lens',2);recheck(t,'first','三气')
 t.pick('edge',0);retained(t,'second');recheck(t,'first','二气')
 t.pick('slot',0);retained(t,'first');recheck(t,'second','升势再问')
 t.pick('edge',1);retained(t,'first');recheck(t,'second','火势再问')
 t.pick('quarter',3);solve(t,'五气','看寒藏')
 t.pick('trial',3);recheck(t,'second','再遇寒意')
 t.pick('lens',1);recheck(t,'first','相')
 kept(t,'aside',2);kept(t,'aside',3)
 t.pick('organ',1)
 assert.equal(t.s.trial,0)
 solve(t,'未列','不移用')
 kept(t,'quarter',2)
 for(let z=0;z<24;z++){
   const cal=c.calendar
   const at=cal.atTerm(2026,z,0)
   const before=cal.atTerm(2026,z,-60000)
   assert.equal(at.season!==before.season,z%6===0)
   assert.equal(at.k!==before.k,(z+1)%4===0)
   const view=open(206,{solar:z}).read()
   assert.match(view.plot,new RegExp(cal.dateOf(at.ms)+' '+cal.clock(at.ms)))
   assert.match(view.plot,new RegExp('第'+(z+1)+'格'))
   // Both rails must land in the same term, even on the narrow last segment.
   const ticks=[...view.plot.matchAll(/<circle cx="([^"]+)"/g)].map(a=>Number(a[1]))
   assert.deepEqual(ticks,[0,1].map(()=>10+(z+.5)*12.5))
   const ys=[...view.plot.matchAll(/<circle cx="[^"]+" cy="([^"]+)"/g)].map(a=>Number(a[1]))
   const titles=[...view.plot.matchAll(/<text x="160" y="([^"]+)"[^>]*>(?:四时|主气)</g)].map(a=>Number(a[1]))
   assert.equal(titles.length,2)
   assert.ok(ys.every((y,i)=>y-titles[i]>=12))
   const hidden=open(206,{solar:z,lens:2}).read().plot
   assert.equal((hidden.match(/>？</g)||[]).length,at.k===0?2:1)
   assert.doesNotMatch(hidden,/同属初气/)
 }
})

test('V5.207 换观点不改量，缺端、缺参照、缺时点与另画两点分别判断',()=>{
 const t=open(207)
 assert.deepEqual(atRow('R30',1,207),{time:1,stance:2})
 const a=solve(t,'一上一下','并列内外')
 const lengths=v=>v.plot.match(/<svg[^>]*>.*?<\/svg>/)?.[0]
 assert.match(lengths(a),/aria-label="[^"]*阳端 · 6格，阴端 · 3格/)
 for(let i=1;i<4;i++)assert.equal(lengths(kept(t,'stance',i)),lengths(a))
 assert.match(lengths(kept(t,'flip',1)),/aria-label="[^"]*阴端 · 3格，阳端 · 6格/)
 t.pick('time',1);retained(t,'first');recheck(t,'second','可谈转变')
 t.pick('time',2);retained(t,'first');recheck(t,'second','先补时间')
 t.pick('mask',1);retained(t,'second');recheck(t,'first','只见阳端')
 kept(t,'stance',2)
 const masked=lengths(kept(t,'equal',1))
 assert.match(masked,/aria-label="[^"]*阴端 · 未列，阳端 · 6格/)
 assert.doesNotMatch(masked,/阴端 · [36]格/)
 t.pick('mask',3);recheck(t,'first','都高于线')
 t.pick('base',1);recheck(t,'first','都在线下')
 t.pick('base',2);recheck(t,'first','缺参照线')
 t.pick('panel',1);retained(t,'first');recheck(t,'second','有两点')
 t.pick('eyes',0);recheck(t,'second','未标两点')
 t.pick('panel',2);recheck(t,'second','仅寒热')
 t.pick('panel',3);recheck(t,'second','方向待核')
 t.pick('panel',4);recheck(t,'second','润养一面')
})

test('V5.208 只有同类不画作用方向，三角形仅改有新条件的边',()=>{
 const t=open(208)
 const before=t.read().plot
 assert.match(before,/aria-label="三条关系[^"]*水木 · 待选/)
 assert.doesNotMatch(before,/aria-label="三条关系[^"]*水木 · 用相生/)
 const v=solve(t,'同列无向','用相生')
 assert.match(v.plot,/aria-label="三条关系[^"]*水木 · 用相生/)
 assert.match(v.plot,/三条关系/)
 t.pick('probe',1);retained(t,'second');recheck(t,'first','另有方向')
 t.pick('probe',2);recheck(t,'first','材料缺乙')
 t.pick('probe',3);recheck(t,'first','医理待查')
 kept(t,'phase',1)
 t.pick('limit',1);retained(t,'first');recheck(t,'second','暂不接')
 t.pick('edge',2);recheck(t,'second','用制约')
 kept(t,'limit',2)
 t.pick('edge',1);recheck(t,'second','暂不接')
 t.pick('fuel',1);recheck(t,'second','用相生')
 kept(t,'model',1)
 t.pick('edge',0);recheck(t,'second','用制约')
 t.pick('limit',1);recheck(t,'second','暂不接')
 t.pick('edge',2);recheck(t,'second','暂不接')
 t.pick('phase',1);recheck(t,'second','用制约')
 t.pick('phase',2);recheck(t,'second','暂不接')
 t.pick('phase',3);recheck(t,'second','暂不接')
 kept(t,'limit',3)
})

test('V5.209 同一枝的两种画法共用一份观察，换对象重问相似点，邻接不生作用力',()=>{
 const t=open(209)
 solve(t,'只借分叉','一份')
 kept(t,'look',1);kept(t,'look',2)
 t.pick('aim',1);retained(t,'second');recheck(t,'first','暂不借')
 t.pick('extra',1);recheck(t,'first','都向上')
 t.pick('pair',2);solve(t,'方向相反','两份')
 t.pick('aim',0);recheck(t,'first','分叉不符')
 const covered=kept(t,'look',0)
 assert.match(covered.plot,/乙不分叉/)
 t.pick('seen',0)
 const hidden=recheck(t,'first','留名称与来路')
 assert.doesNotMatch(hidden.plot,/直枝|不分叉|主干没有分开/)
 assert.match(hidden.plot,/另一棵树/)
 t.pick('seen',1)
 t.pick('pair',3);solve(t,'只借分叉','两份')
 t.pick('aim',2);recheck(t,'first','同处坡面')
 assert.match(kept(t,'note',6).plot,/河道分支/)
 t.pick('seen',0);recheck(t,'first','留名称与来路')
 t.pick('mode',1);assert.match(solve(t,'待补登记','仅作比方').plot,/关系的形成/)
 t.pick('seen',1);retained(t,'second');recheck(t,'first','相邻')
 kept(t,'look',0)
 for(let n=0;n<6;n++)kept(t,'note',n)
 t.pick('claim',0);retained(t,'first');assert(!recheck(t,'second','没有这条说明').scene)
})

test('V5.210 同一图框不换，六张解释签按目标和方向保存，回读不补史证',()=>{
 const t=open(210)
 const a=solve(t,'借分层','一次，来路待查')
 const frame=v=>v.plot.match(/<svg[^>]*>.*?<\/svg>/)?.[0]
 assert(frame(a))
 t.pick('direction',1);retained(t,'second')
 const rev=recheck(t,'first','本向待补')
 assert.notEqual(frame(rev),frame(a))
 t.pick('mask',3);recheck(t,'first','回读层次')
 kept(t,'mask',2)
 t.pick('target',1);retained(t,'second')
 assert.equal(frame(recheck(t,'first','本向待补')),frame(rev))
 t.pick('mask',10);recheck(t,'first','回读张势')
 kept(t,'mask',14)
 t.pick('direction',0);recheck(t,'first','借展开')
 t.pick('target',2);recheck(t,'first','本向待补')
 t.pick('mask',30);recheck(t,'first','借并列')
 kept(t,'mask',62)
 t.pick('direction',1);recheck(t,'first','回读双栏')
 t.pick('record',1);retained(t,'first');recheck(t,'second','未换，例内曾用')
 for(let i=1;i<=6;i++)kept(t,'note',i)
 t.pick('layer',0);const no=recheck(t,'first','题内描述')
 assert.match(no.plot,/样片/);assert.doesNotMatch(no.plot,/金色箭头/)
 t.pick('record',2);recheck(t,'second','两次，来路待查')
 t.pick('layer',1);recheck(t,'first','回读双栏')
 t.pick('target',0);recheck(t,'first','回读层次')
 t.pick('direction',0);recheck(t,'first','本向待补')
})

test('V5.211 七例的二十一对逐项比来源，增同值丙例和未知色签只重问范围',()=>{
 const t=open(211)
 for(const group of ['left','right','third']){
   const controls=t.read().controls
   for(const [i,[name]]of c.sweet.entries()){
     const label=controls.match(new RegExp('data-study="'+group+'" data-value="'+i+'"[^>]*>([^<]+)'))?.[1]
     assert.equal(label,'一二三四五六七'[i]+'号 · '+name)
   }
 }
 solve(t,'主栏可分','甲可单列')
 t.pick('addLike',1);retained(t,'first')
 assert.match(recheck(t,'second','仍有同值').plot,/山药/)
 t.pick('more',1);retained(t,'first');recheck(t,'second','甲可单列')
 const u=open(211,{third:3,field:3})
 assert.match(solve(u,'主栏可分','还缺材料').plot,/待核/)
 u.pick('more',1);retained(u,'first');recheck(u,'second','甲可单列')
 u.pick('hide',1);solve(u,'主栏待核','甲可单列')
 u.pick('more',0);recheck(u,'second','还缺材料')
 const universe=new Set()
 for(let i=0;i<7;i++){
   solve(open(211,{left:i,right:i,third:i}),'同一例','只有甲')
   for(let j=0;j<i;j++){
     universe.add([i,j].join('/'))
     solve(open(211,{left:i,right:j,field:4}),'主栏可分','甲可单列')
     solve(open(211,{left:j,right:i,field:0}),'主栏同值','仍有同值')
   }
 }
 assert.equal(universe.size,21)
})


test('V5.211 七例从归经和整张色签另核。乙的抄件不补遮住的主栏',async()=>{
 const {colourCases}=await import('../src/timeAtlasBookDistinguishColours.js')
 const palette=new Map(colourCases(c))
 const hues=c.sweet.map(([word,,,look])=>palette.get(word)?.[1]?.[0]??(look.includes('表黑')?'黑':null))
 assert.equal(hues.filter(Boolean).length,5)
 for(let right=1;right<7;right++){
   for(let left=0;left<right;left++){
     for(const [field,word] of [[1,'肺'],[2,'肾']]){
       const has=i=>c.sweet[i][1].includes(word)
       const same=has(left)===has(right)
       solve(open(211,{left,right,field,third:right}),same?'主栏同值':'主栏可分',same?'仍有同值':'甲可单列')
     }
     const empty=!hues[left]||!hues[right],equal=hues[left]===hues[right]
     solve(open(211,{left,right,field:3}),empty?'主栏待核':equal?'主栏同值':'主栏可分',
       empty?'还缺材料':equal?'仍有同值':'甲可单列')
     const repeated=open(211,{left,right,third:right,field:4,hide:1,more:1})
     const hidden=solve(repeated,'主栏待核','还缺材料')
     assert.doesNotMatch(hidden.plot,new RegExp('>'+c.sweet[right][2]+'<'))
   }
 }
})

test('V5.212 长势、部位、借义分问，切换根段与类别反例不按票数定向',()=>{
 const t=open(212)
 solve(t,'长势观察','另待说明')
 kept(t,'part',1)
 t.pick('direct',1);retained(t,'first');recheck(t,'second','照记趋下')
 kept(t,'mass',1)
 t.pick('axis',2);retained(t,'second');recheck(t,'first','另述方向')
 t.pick('direct',2);solve(t,'解释主次','质重取降')
 t.pick('mass',2);retained(t,'first');recheck(t,'second','先补轻重')
 t.pick('axis',1);recheck(t,'first','取材部位')
 t.pick('module',1);retained(t,'first');recheck(t,'second','另选根样')
 for(const [i,x]of ['近端比升','中段比守','根梢比降'].entries()){
   t.pick('part',5+i);solve(t,'取材部位',x)
 }
 t.pick('module',2);recheck(t,'second','并列例外')
 t.pick('module',3);recheck(t,'second','并列例外')
 t.pick('proof',2);recheck(t,'second','限于另例')
 t.pick('proof',3);recheck(t,'second','两项暂撤')
 t.pick('module',4);recheck(t,'second','另查性质')
 t.pick('context',3);recheck(t,'second','分状态')
})


test('V5.212 中间的部位签和回查位置共用旧课的列名',async()=>{
 const {plantPartNames,plantExamples}=await import('../src/timeAtlasBookPlantParts.js')
 const {rootParts}=await import('../src/timeAtlasBookRootsAndSeeds.js')
 for(let part=0;part<8;part++){
   const view=open(212,{part}).read()
   const {version,selection}=view.links[0]
   if(part<5){
     assert.equal(version,62)
     const {plant,part:key}=selection
     assert(view.plot.includes('>'+plantPartNames[key]+'<'))
     assert(view.plot.includes(plantExamples[plant][key][0]+' · '+plantPartNames[key]))
   }else{
     assert.equal(version,128)
     assert.equal(selection.segment,part-5)
     assert(view.plot.includes('>'+rootParts[selection.segment]+'<'))
   }
 }
})

test('V5.213 五味同列也要重核配法。各脏保留原格来路，金石说不借用邻格',async()=>{
 const {charts}=await import('../src/timeAtlasBookMateria.js')
 const t=open(213)
 const desc=card=>card.plot.match(/aria-label="五味两种读法[^"]+"/)[0]
 assert.match(desc(t.read()),/上？、下木，换列/)
 assert.match(desc(solve(t,'金','味中举例')),/上金、下木，换列/)
 assert.match(desc(t.pick('rule',1)),/上金、下？，换列/)
 retained(t,'second');recheck(t,'first','木')
 t.pick('taste',2);solve(t,'土','味中举例')
 t.pick('rule',0);retained(t,'second');recheck(t,'first','土')
 t.pick('kind',2);retained(t,'first')
 assert.match(recheck(t,'second','材料取象').plot,/山药/)
 t.pick('taste',4);retained(t,'second')
 assert.match(recheck(t,'first','火').plot,/山药/)
 t.pick('kind',3);recheck(t,'second','原说未列')
 t.pick('inner',3);recheck(t,'second','另按石色')
 t.pick('shown',0);recheck(t,'second','仅有格位')
 for(const chart of charts)for(const [i,[name,bid]]of chart[4].entries()){
   const u=open(213,{kind:2,inner:chart[0],organ:i})
   const v=solve(u,'金','材料取象')
   assert(v.plot.includes(name)&&v.basis.includes(bid))
   u.pick('shown',0)
   const hidden=recheck(u,'second','仅有格位')
   assert(!hidden.plot.includes(name)&&!hidden.basis.includes(bid))
 }
})

test('V5.214 八图各取原位和旁说，撤名不灭位置，换稿不复制解释，只改日期不动线',async()=>{
 const {maps}=await import('../src/timeAtlasBookFigurePractice.js')
 const graph=v=>v.plot.match(/<svg[^>]*>.*?<\/svg>/)?.[0]
 assert.equal(maps.length,8)
 for(const [i,m]of maps.entries()){
   for(const [j,p]of m.pins.entries()){
     const t=open(214,{chart:i,spot:j})
     const v=solve(t,p[3],'本稿旁说')
     const raw=graph(v)
     assert(raw)
     assert(!kept(t,'mask',6).plot.includes(c.layouts[i][0]))
     t.pick('edition',1);retained(t,'first')
     assert.equal(graph(recheck(t,'second','不能照搬')),raw)
     const edited=t.pick('edition',2)
     assert(edited.plot.includes('改稿另注「'+p[2]+'」一格，余格未写'))
     assert(!edited.plot.split('旁说</b>').at(-1).split('</span>')[0].includes(p[3]))
     recheck(t,'second','限本格新注')
     t.pick('edition',3);recheck(t,'second','另例另放')
     kept(t,'neighbor',1)
     t.pick('clock',1);recheck(t,'second','先后待核')
     t.pick('clock',2);recheck(t,'second','同次登记')
     t.pick('clock',3);assert.equal(graph(recheck(t,'second','说明在后')),raw)
     t.pick('mask',2);recheck(t,'second','缺比较项')
   }
 }
})

test('V5.215 双图仅撤一边的理由，角色和另一边留在原处。换时点、异议和换位各自核',async()=>{
 const t=open(215)
 const outline=x=>x.plot.match(/aria-label="甲乙独立[^"]+"/)[0]
 assert.match(outline(solve(t,'君栏','臣栏')),/甲.*实线至君栏.*乙.*实线至臣栏/)
 assert.match(outline(kept(t,'swap',1)),/乙.*实线至臣栏.*甲.*实线至君栏/)
 t.pick('mode',1);retained(t,'first');recheck(t,'second','内纳')
 t.pick('material',1);solve(t,'使栏','交会')
 const missing=t.pick('mask',1);retained(t,'first')
 assert.match(outline(missing),/乙.*虚线至待查.*甲.*实线至/)
 assert.doesNotMatch(outline(missing),/交会/)
 assert.match(recheck(t,'second','本线待查').plot,/甘草/)
 t.pick('mask',0);retained(t,'second');recheck(t,'first','本线待查')
 t.pick('mask',2);recheck(t,'second','交会')
 t.pick('mask',3);recheck(t,'first','使栏')
 t.pick('mode',2);solve(t,'趋下','向内收')
 kept(t,'other',1)
 t.pick('mode',3);solve(t,'佐栏','先补时点')
 t.pick('moment',0);retained(t,'first');recheck(t,'second','从疏散读')
 t.pick('moment',1);recheck(t,'second','从卫外读')
 t.pick('mode',4);solve(t,'主旨仍在','有此解释')
 t.pick('challenge',1);retained(t,'first');recheck(t,'second','理由待核')
 const {maps}=await import('../src/timeAtlasBookFigurePractice.js')
 for(const [chart,m]of maps.entries()){
   const x=open(215,{mode:5,chart})
   solve(x,m.pins[0][3],'只属旁注')
   kept(x,'swap',1)
   x.pick('mask',1);retained(x,'first');recheck(x,'second','本线待查')
 }
})

test('V5.216 药象两条观察留着，撤丙、换例、改问效果和倒换先后各查一次',()=>{
 for(const axis of [0,1]){
   const t=open(216,{axis})
   const sequence=x=>[...x.plot.matchAll(/>(甲记录|乙记录|拟概括)<\/text>/g)].map(m=>m[1])
   assert.doesNotMatch(t.read().plot,/止线|丙与概括不合/)
   const view=solve(t,'事后说明','收窄概括')
   assert.deepEqual(sequence(view),['甲记录','乙记录','拟概括'])
   assert.match(view.plot,/止线/)
   const pair=axis?['枸杞子','黑芝麻']:['甘草','山药']
   for(const name of pair)assert(view.plot.includes(name))
   assert.equal(view.links[0].selection.third,axis?0:5)
   for(const talk of [1,2,3,4,5,6])kept(t,'talk',talk)
   t.pick('third',0);retained(t,'first')
   const u=recheck(t,'second','仍缺丙例')
   for(const name of pair)assert(u.plot.includes(name))
   assert.equal(u.links[0].selection.third,7)
   t.pick('third',1);recheck(t,'second','只是转述')
   t.pick('third',2);recheck(t,'second','未见反例')
   t.pick('goal',2);retained(t,'first');recheck(t,'second','这一例合')
   t.pick('order',1);retained(t,'second')
   const early=recheck(t,'first','在先试拟')
   assert.deepEqual(sequence(early),['拟概括','甲记录','乙记录'])
   assert.doesNotMatch(early.plot,/止线/)
   t.pick('order',2);retained(t,'second')
   const middle=recheck(t,'first','解释兼试拟')
   assert.deepEqual(sequence(middle),['甲记录','拟概括','乙记录'])
   t.pick('third',3);recheck(t,'second','此例不合')
   t.pick('goal',0);recheck(t,'second','两条都合')
   t.pick('goal',3);retained(t,'first')
   const effect=recheck(t,'second','独立的实测与比较')
   assert.match(effect.plot,/指标、对照/)
   assert(!effect.controls.includes('data-study="third"'))
   assert(!effect.plot.includes(axis?'甘草':'枸杞子'))
 }
})

test('V5.217 收起局部签仍可数画，移焦点不翻画，全翻和只翻一部分独立复算',()=>{
 const t=open(217)
 const start=t.read().plot
 assert.equal((start.match(/data-study="at"/g)||[]).length,6)
 assert.match(start,/五位横贯一段/)
 assert.match(start,/>？<\/text>/)
 assert.doesNotMatch(start,/见6画连/)
 const up=t.pick('at',5)
 assert.equal(t.s.pattern,63)
 assert.match(up.plot,/金点在上位/)
 t.pick('at',4)
 assert.doesNotMatch(solve(t,'连','核本位签').plot,/>？<\/text>/)
 t.pick('mask',1);retained(t,'first')
 const hidden=recheck(t,'second','相应签待补')
 assert.doesNotMatch(hidden.plot,/高处说处境/)
 assert.doesNotMatch(t.pick('lens',1).plot,/见6画连|相比有0处不同/)
 solve(t,'6画连','核全图签')
 kept(t,'act',0)
 assert.equal(t.s.at,1)
 kept(t,'mask',3)
 t.pick('act',4)
 assert.equal(t.s.pattern,16)
 assert.match(solve(t,'1画连','核全图签').plot,/有5处不同/)
 t.pick('act',3)
 assert.equal(t.s.pattern,47)
 solve(t,'5画连','核全图签')
 t.pick('sample',0);t.pick('act',3)
 assert.match(solve(t,'0画连','核全图签').plot,/有6处不同/)
 t.pick('sample',1);t.pick('at',4);t.pick('lens',0)
 assert.match(solve(t,'连','核本位签').plot,/甘愿接受/)
 t.pick('sample',2);retained(t,'first')
 assert.match(recheck(t,'second','核本位签').plot,/老树/)
 t.pick('lens',8);solve(t,'既济','画位相配')
 t.pick('lens',9);retained(t,'second');recheck(t,'first','未济')
 assert.equal(into(31,{tab:1,lessonCase:1,detail:2},217).pattern,30)
})
test('V5.217 六十四图各位置按原画位变动，不把整组读法加进单画',()=>{
 for(let n=0;n<64;n++)for(let at=0;at<6;at++){
   const t=open(217,{lens:11,at,pattern:n}),bit=2**(5-at)
   const current=t.s.pattern
   const changed=t.pick('act',1)
   assert.equal(t.s.at,at)
   assert.equal(t.s.pattern,n^bit)
   assert.equal(changed.links[0].selection.pattern,t.s.pattern)
   t.pick('act',1)
   assert.equal(t.s.pattern,current)
   t.pick('act',0)
   assert.equal(t.s.at,(at+3)%6)
   assert.equal(t.s.pattern,n)
 }
})

test('V5.217 选中一画之后其余位次仍用亮色文字',()=>{
 for(const v of [open(189,{board:2}).read(),open(217,{pattern:2}).read()]){
   assert.doesNotMatch(v.plot,/<text [^>]*fill="#50877f"/)
 }
})

test('V5.218 既有九组的词义不漂移，四个目录词各有四个原题入口，候选与真题分别核',async()=>{
 const {deskPaths,deskPractice,readingPaths,readingKinds,wordPath,studyIntent}=await import('../src/timeAtlasReadingPaths.js')
 assert.deepEqual(deskPaths.slice(0,9),readingPaths)
 assert.equal(deskPaths.length,11)
 const words=new Set()
 for(const [index,x]of deskPaths.entries())for(const word of x.words){
   assert(!words.has(word))
   words.add(word)
   assert.equal(wordPath(word),index)
 }
 assert.deepEqual(deskPractice.map(j=>deskPaths[j].words[0]),['肺','证','气','经水'])
 const {lessons}=await import('../src/timeAtlasStudy.js')
 for(const [term,q]of deskPractice.entries())for(let intent=0;intent<4;intent++){
   const entry=studyIntent(q,intent),t=open(218,{term,intent})
   const hint=out=>out.plot.match(/<svg[^>]*aria-label="([^"]*)"/)[1]
   assert(hint(t.read()).includes(readingKinds.join('、')))
   assert.doesNotMatch(hint(t.read()),/本题核对/)
   const v=solve(t,readingKinds[intent],'并列查读')
   assert(hint(v).includes('本题核对的是'+readingKinds[intent]))
   assert.equal(v.links[0].version,entry.version)
   assert.deepEqual(v.links[0].selection,entry.selection)
   assert.match(v.plot,new RegExp(entry.prompt))
   const l=course(entry.version)||lessons.find(x=>x.version===entry.version)
   for(const k of Object.keys(entry.selection))assert(Object.hasOwn(l.initial,k)&&!['first','second','checked'].includes(k),k)
   const dst=l.render({...l.initial,...entry.selection},c)
   if(entry.version>=133)assert(dst.waiting)
   t.pick('request',1);retained(t,'first');recheck(t,'second','暂列候选')
   const r=kept(t,'term',(term+1)%4)
   assert.notDeepEqual(v.links[0],r.links[0])
   for(const guide of [1,2,3,4,5,6])kept(t,'guide',guide)
   t.pick('intent',(intent+1)%4);retained(t,'second')
   assert.match(hint(t.read()),/图名为艮。先核名/)
   const byShape=t.pick('guide',5)
   assert.match(hint(byShape),/先看画/)
   assert.doesNotMatch(hint(byShape),/图名为/)
   recheck(t,'first',readingKinds[(intent+1)%4])
   t.pick('request',2);recheck(t,'second','仍可读内置')
   t.pick('request',3);recheck(t,'second','停在解释')
 }
})

test('V5.219 原行、另问与只讲解分清，回到治与相傅的两格，外合保留经和列',()=>{
 const t=open(219)
 for(let caseNo=0;caseNo<10;caseNo++){
   const {basis,teachers}=open(219,{caseNo}).read()
   const r=teachers[0],row=c.bookLessons.get(r.id).rows[r.index]
   assert(row.bids.some(b=>basis.includes(b)),r.id+'.'+r.index)
 }
 const one=solve(t,'原位回看','第二行')
 assert.deepEqual(one.links[0].selection,{tab:1,role:1})
 assert(one.plot.includes('来时的行问治的含义。V5.'+one.links[0].version+'，解释治字。'))
 t.pick('other',1);retained(t,'second')
 assert.equal(recheck(t,'first','换题对照').links[0].selection.role,2)
 t.pick('caseNo',1);retained(t,'second')
 assert.equal(recheck(t,'first','原位回看').links[0].selection.role,2)
 t.pick('backTo',1);retained(t,'first');recheck(t,'second','后一个入口')
 for(const [i,v,key,n]of [[2,28,'readingNo',1],[3,47,'job',3],[4,47,'job',4],[5,51,'context',0],[6,51,'context',1],[7,51,'gate',2]]){
   t.pick('caseNo',i);retained(t,'second')
   const first=recheck(t,'first','原位回看').links[0]
   assert.equal(first.version,v)
   assert.equal(first.selection[key],n)
 }
 t.pick('caseNo',8)
 assert.equal(recheck(t,'first','换题对照').links[0].version,133)
 t.pick('caseNo',9)
 assert.match(t.read().plot,/未指定课，这里只给讲解/)
 assert.equal(recheck(t,'first','停在讲解').links.length,1)
 t.pick('caseNo',10);recheck(t,'first','原位回看')
 t.pick('channel',11)
 const book=recheck(t,'first','原位回看')
 assert.deepEqual(book.links[0].selection,{tab:1,channel:11,shu:1,readRing:1})
})
test('V5.219 教师行逐一检查场景与条件，同文不增加独立讲解，经水同经不同列仍各自可还原',async()=>{
 const {rowAddress,routeKind}=await import('../src/timeAtlasReadingRows.js')
 const counts={same:0,other:0,explain:0},groups=new Set()
 for(const [id,item]of c.bookLessons)for(const [index,r]of item.rows.entries()){
   const place=rowAddress(id,index,c.shuRows)
   if(!place)continue
   groups.add(JSON.stringify([r.from,r.verb,r.to,r.note,r.bids]))
   const {kind,note,target}=place
   counts[kind]++
   assert(note&&['same','other','explain'].includes(kind))
   if(kind==='explain'){assert.equal(target,null);continue}
   const lesson=course(target.version),s=target.selection
   for(const key of Object.keys(s))assert(Object.hasOwn(lesson.initial,key))
   const rendered=lesson.render({...lesson.initial,...s},c)
   assert(rendered.title)
   if(kind==='same')assert(rendered.teachers.some(t=>{
     const row=c.bookLessons.get(t.id).rows[t.index]
     return ['from','verb','to','note'].every(k=>r[k]===row[k])&&r.bids.join()===row.bids.join()
   }),id+' '+index)
 }
 assert.deepEqual(counts,{same:135,other:9,explain:3})
 assert.equal(groups.size,81)
 assert.equal(routeKind('Q08',0,133),'换题对照')
 assert.equal(routeKind('qi',3,186),'从此行读')
 assert.equal(rowAddress('qi',2),rowAddress('qix4',2))
 assert.equal(rowAddress('jing',3),rowAddress('jingx4',3))
 for(const [channel,r]of c.shuRows.entries())for(const [shu,q]of r.points.entries()){
   const dest=rowAddress(q.code,5,c.shuRows).target
   assert.equal(dest.version,37)
   assert.deepEqual(dest.selection,{channel,shu,tab:1,readRing:1})
 }
})

test('V5.220 关系换焦、收起旁读不重判，同一叙述不能加一次，只有转述不补原件',async()=>{
 const {sourceKind}=await import('../src/timeAtlasReadingEvidence.js')
 const t=open(220)
 const x=solve(t,'贮调','2份')
 assert.equal(x.locator.direct.length,2)
 assert.equal(sourceKind(x,x.locator.record),'所选关系直接使用')
 const b=kept(t,'edge',1)
 assert.equal(sourceKind(b,x.locator.record),'另一条关系使用')
 assert.notEqual(b.locator.record,x.locator.record)
 kept(t,'show',1)
 for(let j=0;j<16;j++){
   const alt=kept(t,'margin',j)
   assert.deepEqual(alt.basis,x.basis)
   assert.deepEqual(alt.locator,b.locator)
 }
 kept(t,'show',0)
 t.pick('copy',1);retained(t,'first')
 const y=recheck(t,'second','1份')
 assert.deepEqual(y.locator.direct,[x.locator.record])
 assert.equal(sourceKind(y,y.locator.record),'所选关系转述此件')
 t.pick('mask',2)
 const z=solve(t,'甲件待补','0份')
 assert.equal(z.locator.record,null)
 assert.deepEqual(z.locator.direct,[])
 t.pick('mask',3);solve(t,'贮调','1份')
 t.pick('topic',1);retained(t,'second');recheck(t,'first','上下位置')
 t.pick('topic',2);recheck(t,'first','阶段')
 t.pick('topic',3);recheck(t,'first','读序')
 t.pick('topic',4);recheck(t,'first','方法')
 const liver=open(194,{job:1}).read()
 assert(c.bookLessons.get('blood').rows[1].bids.includes(liver.basis[0]))
})
test('V5.220 十四种扩读和两处随段旁读，都不会升为本题凭据',async()=>{
 const {marginAt,studyMargins}=await import('../src/timeAtlasReadingEvidence.js')
 const {cardPractices,comparePractices}=await import('../src/timeAtlasCardPractices.js')
 assert.equal(studyMargins.filter(x=>!x.shared).length,14)
 assert.equal(studyMargins.filter(x=>x.shared).length,2)
 for(const [j,note]of studyMargins.entries()){
   const {id,use,limit,version:v,shared}=note
   assert(use&&limit)
   const t=open(220,{margin:j,show:1})
   const view=t.read()
   assert(!view.cards.includes(id))
   assert(view.plot.includes(limit))
   const l=course(v)
   const here=l.render({...l.initial,...view.links[1].selection,checked:1,first:1,second:1},c)
   assert(view.links[1].version===v)
   if(shared){
     assert(here.basis.includes(shared))
     assert(!here.cards.includes(id))
     assert.deepEqual(marginAt(v,'',here.cards),[])
   }else{
     assert(here.cards.includes(id))
     assert(comparePractices(id).some(p=>p.version===220&&p.selection.margin===j))
   }
   assert(marginAt(v,shared||here.bids[0],here.cards).includes(note))
   assert(!cardPractices(id).some(x=>x.version===220))
 }
})

test('V5.221 原题的理由按含义带到新图，原结论和判定均收起',()=>{
 const t=open(221)
 const alt=out=>out.plot.match(/<svg[^>]*aria-label="([^"]*)"/)[1]
 assert.match(alt(t.read()),/从左向右。甲签，脾，上输，肺。乙签，肺，宣发，汗与呼气。/)
 assert.doesNotMatch(t.read().plot,/data-study="transfer"/)
 solve(t,'看甲的关系词','甲从脾输向肺')
 assert.match(alt(kept(t,'reverse',1)),/从右向左。甲签，脾，上输，肺。/)
 const y=t.pick('transfer',1)
 assert.match(alt(y),/从右向左。甲签，甘草，归经栏，/)
 assert.doesNotMatch(alt(y),/脾，上输/)
 assert.match(y.plot,/带来的理由 · 看甲的关系词/)
 assert.doesNotMatch(y.plot,/甲从脾输向肺|data-verdict/)
 assert.deepEqual([t.s.first,t.s.second],[-1,-1])
 solve(t,'可沿用','甲的归类含肺')
 const turned=kept(t,'reverse',2)
 assert.match(turned.plot,/甲签<\/text>/)
 assert.match(alt(turned),/从上往下。甲签，甘草，归经栏，/)
 kept(t,'reverse',0);kept(t,'slip',1)
 t.pick('aim',1)
 solve(t,'需换前提','同出一份')
 t.pick('slip',0);retained(t,'first');recheck(t,'second','原件共两份')
 t.pick('slip',2);solve(t,'仍缺资料','合计待核')
 const blank=t.pick('aim',0)
 assert.match(alt(blank),/甲签，甘草，中词未给，/)
 assert.doesNotMatch(alt(blank),/甲签，甘草，归经栏/)
 solve(t,'仍缺资料','甲的关系待查')
 const earlier=t.read().links.find(x=>x.version===221)
 const origin=open(221,earlier.selection)
 assert(origin.read().waiting)
 assert.equal(origin.s.reverse,1)
 solve(origin,'看甲的关系词','甲从脾输向肺')
})
test('V5.221 带着自己选错的理由重读。认出职分不能抵消方法选错',()=>{
 const t=open(221,{aim:1,target:2,slip:1})
 choose(t,'first','按左右猜');choose(t,'second','同出一份')
 t.pick('grade')
 const x=t.pick('nextPair')
 assert.match(x.plot,/带来的理由 · 按左右猜/)
 t.pick('aim',0)
 choose(t,'first','可沿用');choose(t,'second','甲列肝的疏泄')
 const y=t.pick('grade')
 assert.match(y.title,/一处选对/)
 assert.equal(y.links[0].version,203)
 assert.deepEqual(y.links[1].selection,{aim:1,slip:1,target:2,reverse:0,review:0})
 solve(t,'需换前提','甲列肝的疏泄')
 const b=open(221,{target:2,aim:1,slip:1})
 solve(b,'逐份查来路','同出一份');b.pick('transfer',2)
 solve(b,'可沿用','同出一份')
 kept(b,'review',3)
 b.pick('slip',0)
 recheck(b,'second','原件共两份')
})

test('V5.222 六个主题逐一核对本题、缺项与反例，改排布不改判断',()=>{
 const titles=['起讫两端','整经外合','登记时点','划组口径','同一归经栏','各自的原件']
 const answers=[['起讫相合','缺转送签','起讫相反'],['整经登记相符','外合未列','另有其名'],
   ['甲早乙晚','时间待补','乙早甲晚'],['仅表内并读','分法待补','划分不同'],
   ['该栏可分','缺一格','该栏同值'],['各有一份','来路待核','同出一份']]
 for(const [topic,name]of titles.entries()){
   for(let item=0;item<3;item++){
     const seen=new Set()
     for(let card=0;card<3;card++){
       const t=open(222,{topic,item,card})
       const ans=answers[topic][(topic+card+2*item)%3]
       const a=solve(t,name,ans)
       seen.add(ans)
       const b=kept(t,'flip',1)
       assert.deepEqual(a.basis,b.basis)
       const cells=x=>x.plot.match(/<svg[^>]*aria-label="[^"]*两栏从左到右。([^"]+)。"/)[1].split('。')
       const given=cells(a)
       assert.equal(given.length,2)
       assert.deepEqual(cells(b),[given[1],given[0]])
       assert.equal(given.filter(x=>x.endsWith('，未给')).length,(topic+card+2*item)%3===1?topic===0?2:1:0)
       const link=a.links[0],home=open(link.version,link.selection)
       assert(home.read().waiting)
       assert.deepEqual([home.s.first,home.s.second],[-1,-1])
       kept(t,'hint',1)
     }
     assert.equal(seen.size,3)
   }
 }
})
test('V5.222 分记提示、独立作答、回放与未见例，清空只影响本次复盘',async()=>{
 const {reviewSession,reviewVersions}=await import('../src/timeAtlasReviewLog.js')
 const book=reviewSession(course),other=reviewSession(course),lesson=course(222)
 const kit={...c,reviews:book},s={...lesson.initial}
 const render=()=>lesson.render(Object.freeze({...s}),kit)
 const press=(key,n=0)=>lesson.change(s,key,n,kit)
 function answer(a,b){
   for(const [key,value]of [['first',a],['second',b]]){
     const i=labels(render(),key).indexOf(value)
     assert(i>=0)
     press(key,i)
   }
   press('grade')
 }
 for(const v of reviewVersions){
   const earlier=open(v)
   earlier.pick('first',1)
   earlier.pick('second',0)
   const old=earlier.pick('grade')
   book.remember(v,{...earlier.s,accidental:'额外字段'})
   const first=book.source(reviewVersions.indexOf(v),kit).first
   assert.equal(first.version,v)
   assert.deepEqual(first.labels,[labels(old,'first')[1],labels(old,'second')[0]])
   assert(!Object.keys(first.selection).some(k=>['accidental','first','second','checked'].includes(k)))
   earlier.pick('first',2);earlier.pick('grade')
   book.remember(v,earlier.s)
   const source=book.source(reviewVersions.indexOf(v),kit)
   assert.deepEqual(source.first,first)
   assert.notDeepEqual(source.last.labels,source.first.labels)
 }
 book.visit(s)
 press('grade')
 assert.equal(book.summary(0).attempted,0)
 answer('左右位置','缺转送签')
 const before={...book.get(s).first}
 assert.deepEqual(before.errors,[1,4])
 assert.match(render().plot,/原课初判/)
 assert(render().links.some(t=>t.label.includes('方向')))
 assert(render().links.some(t=>t.label.includes('缺项')))
 press('hint',1);press('retryPair');press('hint',0)
 answer('起讫两端','起讫相合')
 assert.deepEqual(book.get(s).first,before)
 assert(book.get(s).last.hint)
 assert.equal(book.summary(0).hinted,1)
 assert.equal(book.summary(0).independent,0)
 assert(render().plot.includes('data-study="deal"'))
 press('deal',0);assert.equal(s.item,0)
 press('deal',1)
 assert(book.offered(s))
 assert(!render().plot.includes('data-study="deal"'))
 assert.equal(book.summary(0).fresh,0)
 assert(!render().plot.includes('本题初判'))
 press('flip',1)
 answer('起讫两端','起讫相反')
 assert.equal(book.summary(0).freshAlone,1)
 press('revisit',0)
 assert.equal(s.checked,1)
 assert.equal(book.summary(0).retries,1)
 assert.deepEqual(book.get(s).first,before)
 press('deal',2)
 press('hint',1)
 answer('起讫两端','缺转送签')
 const vals=book.summary(0)
 assert.deepEqual([vals.fresh,vals.freshAlone,vals.freshHint,vals.hinted,vals.retries],[2,1,1,2,1])
 assert.equal(book.available(s),undefined)
 assert.match(render().controls,/已无未看过/)
 assert(!render().plot.includes('data-study="deal"'))
 assert.equal(other.summary(0).attempted,0)
 press('restart')
 assert.deepEqual(book.summary(0),vals)
 press('clearReview')
 assert.deepEqual(s,lesson.initial)
 assert.equal(book.source(0,kit),undefined)
 assert.equal(book.summary(0).attempted,0)
 assert.match(render().controls,/未测/)
 book.visit(s)
 answer('起讫两端','起讫相合')
 press('deal',1)
 press('card',2)
 press('card',0)
 answer('起讫两端','起讫相反')
 assert.equal(book.summary(0).fresh,0)
 assert.equal(book.available(s),2)
})

test('V5.223 载入和材料用途分开判断，旧包和移除后都不沿相似线索恢复正文',()=>{
 for(let pack=0;pack<4;pack++)for(let slip=0;slip<4;slip++)for(let tie=0;tie<3;tie++){
   const t=open(223,{pack,slip,tie})
   const ready=pack===1&&slip!==3
   solve(t,ready?slip===1?'只读背景':'本机可查':'暂不提供',
     !ready?'还需核对':slip>0||tie===1?'另作参考':tie===2?'还需核对':'支持本题')
   if(slip!==0)kept(t,'tie',(tie+1)%3)
 }
 const t=open(223)
 solve(t,'本机可查','支持本题')
 t.pick('tie',1);retained(t,'first')
})

import {readingUses,relatedUses,activeUse} from '../src/timeAtlasReadingUses.js'

test('V5.224 24 项按课核对，14 处可另查，十项不借用邻题补证',()=>{
 assert.equal(readingUses.length,24)
 assert.equal(new Set(readingUses.map(t=>t.id)).size,24)
 assert.equal(readingUses.filter(t=>t.kind===1).length,14)
 for(const t of readingUses){
  const same={version:t.version,cards:[t.id],bids:['甲','乙'],basis:['甲']}
  assert.deepEqual(relatedUses(same),[t])
  assert.deepEqual(relatedUses({...same,version:224}),[])
  assert.equal(activeUse(same,'甲'),0)
  assert.equal(activeUse(same,'乙'),2)
  assert.equal(activeUse(same,'丙'),3)
  if(t.kind!==1){assert(!t.target);continue}
  const x=t.target
  if(x.id)assert(c.bookLessons.get(x.id).rows[x.index].bids.includes(x.record))
  else{
    const l=course(x.version)
    const a=l.render({...l.initial,...x.selection,first:0,second:1,checked:1},c)
    assert(a.bids.includes(x.record))
  }
 }
})
test('V5.224 转述变多不改变两问，增加独立来路只重答计数',()=>{
 for(let edge=0;edge<4;edge++)for(let added=0;added<3;added++){
  const t=open(224,{edge,added})
  solve(t,['一份','两份','三份'][added],['本题使用','另处可核','只供比较','尚待核对'][edge])
  kept(t,'copies',0)
  t.pick('added',(added+1)%3);retained(t,'second')
 }
})

test('V5.225 六十个入口只取核过的同一问，匹配两端、关系、注释和材料，五味总序另问',async()=>{
 const {sameRow,rowAddress,routeKind}=await import('../src/timeAtlasReadingRows.js')
 const groups=new Set(),totals=[0,0,0]
 const fields=r=>[r.from,r.verb,r.to,r.note,r.bids]
 for(const [id,t]of c.bookLessons)for(const [i,r]of t.rows.entries()){
  const item=sameRow(id,i)
  if(!item)continue
  groups.add(item.base)
  totals[id==='waterJiao'?0:id.startsWith('qi')?1:2]++
  const [base,n]=item.base.split('.')
  assert.deepEqual(fields(r),fields(c.bookLessons.get(base).rows[+n]))
  for(const v of item.lessons){
   const s=atRow(id,i,v)
   assert(s)
   assert.deepEqual(s,atRow(base,+n,v))
   const l=course(v),view=l.render({...l.initial,...s,first:0,second:1,checked:1},c)
   assert(view.teachers.some(x=>JSON.stringify(fields(c.bookLessons.get(x.id).rows[x.index]))===JSON.stringify(fields(r))))
  }
 }
 assert.deepEqual(totals,[4,40,16])
 assert.equal(groups.size,24)
 assert.equal(routeKind('matrix',2,135),'换题对照')
 assert.equal(routeKind('D3',0,135),'从此行读')
 for(const [id,n]of [['F15',1],['Q22',1],['variants',0]])assert.equal(rowAddress(id,n).kind,'explain')
 const t=open(225)
 solve(t,'同问再读','元气')
 t.pick('entry',1);retained(t,'first');recheck(t,'second','宗气')
 for(const [i,x,y]of [[2,'同问再读','三焦水液'],[3,'同问再读','先天之精'],[4,'同问再读','后天之精'],[5,'换题对照','五味总表'],[6,'同问再读','五味竖读'],[7,'留在讲解','脾升助力']])solve(open(225,{entry:i}),x,y)
})

test('V5.226 精的三种语境与三种来路独立，双向可分别撤回，藏与泄不作相资的替代',()=>{
 for(let sense=0;sense<3;sense++)for(let origin=0;origin<3;origin++)for(let mask=0;mask<4;mask++){
   const t=open(226,{sense,origin,mask})
   const a=['广义','狭义','范围待查'][sense],b=['两向待查','只能留一向','只能留一向','双向相资'][mask]
   const out=solve(t,a,b)
   assert.equal((out.plot.match(/stroke-dasharray/g)||[]).length,2-(mask&1)-(mask>>1))
   const join=c.bookLessons.get('jing').rows[4].bids
   const both='PBRU55K5T',main=typeof both==='string'?both.slice(1):both[1]
   const extra=['PBRU55K5T','BRBP5MT7']
   assert.equal(out.basis.includes(main),!!mask)
   assert.equal(out.basis.includes(extra[1]),!!(mask&2))
   assert.equal(join.filter(id=>out.basis.includes(id)).length,1+Number(!!mask)+(mask>>1))
   kept(t,'origin',(origin+1)%3);kept(t,'store',2)
   t.pick('mask',mask^1);retained(t,'first')
 }
 const t=open(226,{mask:2})
 solve(t,'广义','只能留一向');t.pick('sense',1);retained(t,'second')
 assert.equal(t.s.origin,0)
})

test('V5.227 六种方向分别试五个名称与四种材料，单独改变方向不补失调结论',()=>{
 for(let term=0;term<5;term++)for(let arrow=0;arrow<6;arrow++)for(let note=0;note<4;note++){
   const t=open(227,{term,arrow,note})
   const x=solve(t,['高低趋向','内外转换','分合变化'][Math.floor(arrow/2)],note===1?term<2?'另有举例':'只认名目':'暂不归名')
   const next=t.pick('arrow',(arrow+1)%6)
   assert.notEqual(next.plot,x.plot);retained(t,'second')
 }
 const t=open(227)
 solve(t,'高低趋向','另有举例')
 t.pick('note',3);retained(t,'first');recheck(t,'second','暂不归名')
})

test('V5.228 从生成追到濡养，推动另留，约束两行共用一份说明，缺项不当零',()=>{
 const t=open(228)
 solve(t,'不止一份','跨层共用')
 t.pick('mask',254);retained(t,'second');recheck(t,'first','不止一份')
 let a=t.pick('trace',8)
 assert.equal(t.s.lane,3);assert.match(a.plot,/记录甲 · 待补/)
 a=t.pick('trace',0);assert.equal(t.s.lane,0)
 t.pick('index',1);t.pick('mask',252)
 solve(t,'一份','同层共用')
 t.pick('index',2);t.pick('mask',248)
 solve(t,'仍缺材料','此行独用')
 t.pick('lane',1);t.pick('index',5);solve(t,'不止一份','此行独用')
 t.pick('lane',2);solve(t,'一份','同层共用')
 a=t.pick('mask',216)
 assert.equal((a.plot.match(/缺据/g)||[]).length,2)
 recheck(t,'first','仍缺材料')
 for(let lane=0;lane<4;lane++)for(let mask=0;mask<256;mask++){
  const start=[0,4,6,8][lane],x=course(228),s={...x.initial,lane,mask,index:start}
  const view=x.render(s,c)
  const seen=[...new Set([ [0,1,2,1],[3,4],[5,5],[0,6,7] ][lane].filter(k=>mask&(1<<k)))]
  assert.equal((view.plot.match(/缺据/g)||[]).length,[ [0,1,2,1],[3,4],[5,5],[0,6,7] ][lane].filter(k=>!seen.includes(k)).length)
 }
})

test('V5.229 四支独立收放，贮排、职官与时位不能补线',()=>{
 for(let focus=0;focus<4;focus++)for(let mask=0;mask<16;mask++)for(let role=0;role<4;role++){
   const time=(mask+role)%4,t=open(229,{focus,role,mask,time})
   const answer=mask&(1<<focus)?'核到联系':focus===2&&[1,2].includes(role)?'单见贮排':'关系待查'
   const scene=solve(t,answer,['两项待查','只据一项','只据一项','各有来路'][time]).scene
   const lit=scene.lights.map(x=>x[0])
   assert.equal(lit.includes('gall'),focus===2&&(!!(mask&4)||[1,2].includes(role)))
   assert.equal(lit.includes('digestive'),focus===1&&!!(mask&2))
   kept(t,'mask',mask^(1<<((focus+1)%4)))
   t.pick('mask',t.s.mask^(1<<focus));retained(t,'second')
 }
 const t=open(229,{mask:0,role:0,time:0})
 solve(t,'关系待查','两项待查');t.pick('role',1);retained(t,'second')
 recheck(t,'first','单见贮排');t.pick('time',2);retained(t,'first')
})

test('V5.230 三项同源但独立，换脾胃参照不能补条件，改问生长保留上下文',()=>{
 for(let mask=0;mask<8;mask++)for(let ask=0;ask<3;ask++)for(let pair=0;pair<3;pair++){
   const t=open(230,{mask,ask,pair})
   const word=!(mask&(1<<ask))?'暂缺本项':ask===2?'排除妨碍':'提供助力'
   solve(t,word,['脾一边','胃一边','两边相济'][pair])
   kept(t,'mask',mask^(1<<((ask+1)%3)))
   t.pick('goal',1);retained(t,'first');recheck(t,'second','要留限度')
   t.pick('goal',2);recheck(t,'second','生长条件');kept(t,'pair',(pair+1)%3)
   t.pick('mask',t.s.mask^(1<<ask));retained(t,'second')
 }
})

test('V5.231 三对表里的三层与反问能独立核查，小肠主液另问',()=>{
 for(let pair=0;pair<3;pair++)for(let mask=0;mask<8;mask++)for(let reverse=0;reverse<2;reverse++){
   const t=open(231,{pair,mask,reverse})
   const a=['两项均缺','仅核一项','仅核一项','两项都在'][mask&3]
   const b=!(mask&4)?'相助暂缺':reverse&&pair!==1?'只留原说':'有说明支持'
   const x=solve(t,a,b)
   assert.equal((x.plot.match(/stroke-dasharray/g)||[]).length,3-Number(!!(mask&1))-Number(!!(mask&2))-Number(!!(mask&4)))
   t.pick('reverse',1-reverse);retained(t,'first')
 }
 const t=open(231)
 solve(t,'两项都在','有说明支持')
 assert.match(t.pick('liquid',1).plot,/讲主液/)
 retained(t,'second');recheck(t,'first','两项都在')
 t.pick('mask',3);retained(t,'first')
})

test('V5.232 三行三列与全局两种职分交叉，撤下解释不删条件',()=>{
 for(let region=0;region<3;region++)for(let column=0;column<3;column++)for(let mask=0;mask<4;mask++){
   const t=open(232,{mask})
   const selected=t.pick('cell',3*region+column)
   assert.deepEqual([t.s.region,t.s.column],[region,column])
   assert.equal((selected.plot.match(/data-study="cell"[^>]*aria-pressed="true"/g)||[]).length,1)
   solve(t,['位置范围','过程作用','比拟形象'][column],['两项都缺','只留一项','只留一项','两项各有'][mask])
   const x=kept(t,'aspect',2)
   assert.match(x.plot,/未给取象/);assert.match(x.plot,/从气液的变化/)
   kept(t,'model',1);kept(t,'model',2)
   t.pick('column',(column+1)%3);retained(t,'second')
 }
})

test('V5.233 穷举八段的缺项，反查只换访问顺序，汗、尿支独立或共缺',()=>{
 const pieces=['水谷至胃','胃至小肠','小肠至脾','脾至肺','肺至汗','肺至肾','肾至膀胱','膀胱至尿']
 const orders=[[0,1,2,3,4],[0,1,2,3,5,6,7]]
 for(let mask=0;mask<256;mask++)for(const branch of [0,1])for(const fromEnd of [0,1]){
   const t=open(233,{mask,branch,fromEnd})
   const list=orders[branch].slice()
   if(fromEnd)list.reverse()
   const hole=k=>mask&(1<<k),hit=list.find(hole)
   const count=orders.filter(order=>!order.some(hole)).length
   const a=t.read()
   assert(labels(a,'first').includes(pieces[hit]||'全程有据'))
   const mod=course(233),s=t.s
   mod.change(s,'first',labels(a,'first').indexOf(pieces[hit]||'全程有据'),c)
   mod.change(s,'second',labels(a,'second').indexOf(['两路都缺','只有一条','两路齐全'][count]),c)
   mod.change(s,'grade',0,c)
   const x=t.read()
   assert.match(x.title,/两处都对/);assert.doesNotMatch(x.plot,/汗与呼气/)
 }
 const t=open(233,{mask:74})
 const before=solve(t,'胃至小肠','两路都缺')
 const after=t.pick('fromEnd',1)
 retained(t,'second');recheck(t,'first','肾至膀胱')
 assert.deepEqual(before.plot.match(/ d="[^"]+"/g),after.plot.match(/ d="[^"]+"/g))
 kept(t,'note',1)
 const sweat=open(233,{branch:0,mask:0})
 const plain=solve(sweat,'全程有据','两路齐全')
 for(const value of [1,2,0]){
   const x=kept(sweat,'surface',value)
   assert.deepEqual(x.scene,plain.scene)
   assert.equal(x.plot.match(/<svg.*?<\/svg>/)?.[0],plain.plot.match(/<svg.*?<\/svg>/)?.[0])
   assert.doesNotMatch(x.plot+x.bodyText+x.caption,/跟练|请吸|换气线|屏住/)
   if(value===2)assert.match(x.plot,/缺联系依据/)
 }
})

test('V5.234 分清髓的部位、叙述者和经历，转述或并列解释不增加事件',()=>{
 for(let place=0;place<3;place++)for(let topic=0;topic<4;topic++)for(let mask=0;mask<4;mask++)for(let separate=0;separate<2;separate++){
   const t=open(234,{place,topic,mask,separate})
   const x=solve(t,['骨髓','脊髓','脑髓'][place],!mask?'缺记录':separate&&mask===3?'两件':'一件')
   assert(!x.scene?.lights);kept(t,'topic',(topic+1)%4)
   t.pick('mask',mask^1);retained(t,'first')
 }
})

test('V5.235 逐经绑定点签。混入别经同列要剔除，换侧不加线，换经重核',()=>{
 for(let channel=0;channel<12;channel++)for(let position=0;position<3;position++)for(const mixed of [0,1]){
   const t=open(235,{source:channel,channel,position,mixed})
   assert(!t.read().scene)
   const a=mixed?'一张相符':'两张相符'
   const {scene}=solve(t,a,'只标核到的点')
   const [x,y]=[[1,4],[0,2],[3,4]][position]
   assert.equal(scene.mark.id,c.shuRows[channel].points[x].code)
   assert.equal(scene.mark.peer?.id,mixed?undefined:c.shuRows[channel].points[y].code)
   if([x,y].slice(0,mixed?1:2).some(k=>c.shuRows[channel].points[k].alias))assert.match(scene.legend,/候选/)
   assert.equal(scene.excerpt,'point');assert.equal(kept(t,'side',1).scene.mark.side,1)
   t.pick('line',1);retained(t,'first')
   assert.deepEqual(recheck(t,'second','可读本经表线').scene.routes,[channel])
   for(let layer=1;layer<4;layer++){
     t.pick('layer',layer);retained(t,'first');assert(!recheck(t,'second','仅看说明').scene)
   }
   t.pick('channel',(channel+1)%12);assert.equal(t.s.source,channel)
   assert.equal(t.s.first,-1);assert.equal(t.s.second,-1)
 }
 const t=open(235,{channel:1,line:2})
 assert(!solve(t,'都非本经','仅看说明').scene)
 t.pick('source',1);assert(solve(t,'两张相符','只标核到的点').scene.mark.peer)
})

import {shuMatches} from '../src/timeAtlasBookShuIndex.js'
test('V5.236 六十格反查逐一对应，错位签先纠，附注和侧别不增加点数',()=>{
 for(let channel=0;channel<12;channel++)for(let shu=0;shu<5;shu++){
   const address={channel,shu},p=c.shuRows[channel].points[shu]
   for(let field=0;field<7;field++)for(let join=0;join<5;join++){
     const {included,cells,error}=shuMatches({...address,field,join},c)
     assert.equal(cells.length,60)
     assert.equal(error,['','','','角色','经名'][join])
     if(join>=3){assert(!included.length);continue}
     assert(included.some(x=>x.point===p))
     if(!join)assert.equal(included.length,[1,12,12,6,5,15,60][field])
     if(join===1&&field<4)assert.deepEqual(included.map(x=>x.point.code),[p.code])
   }
   const t=open(236,{...address,join:1})
   assert.equal(solve(t,'仅一格','没有错接').scene.mark.id,p.code)
   kept(t,'note',1);assert.match(kept(t,'note',2).plot,/60 格 · 附注 2 条/)
   assert.equal(kept(t,'side',1).scene.mark.side,1)
   t.pick('note',3);retained(t,'first');recheck(t,'second','附注错位')
 }
 const t=open(236,{join:3})
 assert(!solve(t,'先纠错','先核行列').scene)
})

test('V5.237 换季不改两次观察。只保留当次与明确反向分别判断，读数不能代体感',()=>{
 for(let mask=0;mask<4;mask++)for(let window=0;window<3;window++)for(let today=0;today<3;today++){
   const t=open(237,{mask,window,today})
   const a=mask!==3||window===2||!window&&today===2?'不足以比':!window&&today===1?'反向':'同向'
   solve(t,a,'只记一项')
   for(let n=1;n<4;n++)kept(t,'season',n)
   t.pick('feel',2);retained(t,'first');recheck(t,'second','两项都有')
   assert.equal(t.s.mask,mask);assert.equal(t.s.today,today)
 }
 for(let weather=0;weather<4;weather++)for(let feel=0;feel<3;feel++){
   solve(open(237,{weather,feel}),'同向',['两项都缺','只记一项','两项都有'][Number(weather<2)+Number(!!feel)])
 }
})

test('V5.238 四种分名只能按明示层级保留，抄件不能定先后，撤掉记录不闭环',()=>{
 for(let scope=0;scope<5;scope++)for(let mask=0;mask<8;mask++)for(let dates=0;dates<3;dates++){
   const t=open(238,{scope,mask,dates,panel:dates%2})
   const closed=mask===7&&dates===2
   const out=solve(t,scope===2?'多项并列':scope===3?'明确一项':'尚不能留',!(mask&1)?'先补见闻':closed?'可回读关系':'有记录未闭合')
   assert.equal(out.plot.includes('有条件可回读'),closed)
   assert(!out.scene?.mark);assert(!out.scene?.routes)
   t.pick('mask',mask^1);retained(t,'first')
 }
 for(let which=0;which<4;which++){
   const x=open(238,{scope:3,which}).read()
   assert(x.plot.includes('中的'+['痰饮','悬饮','支饮','溢饮'][which]))
 }
})

test('V5.239 双腕格逐对校核。漏层、换层和转记分处理。查阅格不改底卡',()=>{
 for(let aW=0;aW<18;aW++)for(let bW=0;bW<18;bW++){
   const t=open(239,{aW,bW})
   assert.equal((t.read().plot.match(/aria-label="给乙定位 · /g)||[]).length,18)
   solve(t,aW===bW?'同位同项':'分开保留','两个时点')
 }
 const blank=open(239,{omit:1,origin:1})
 solve(blank,'还有缺记','同一时点')
 kept(blank,'stamp',2);kept(blank,'bW',7);kept(blank,'b',0)
 blank.pick('bW',16);retained(blank,'second')
 recheck(blank,'first','分开保留')
 const shades=open(239,{omit:1,panel:1})
 solve(shades,'还有缺记','两个时点')
 kept(shades,'b',2)
 shades.pick('omit',0);retained(shades,'second')
 recheck(shades,'first','分开保留')
 const t=open(239)
 solve(t,'同位同项','两个时点')
 kept(t,'peek',1);kept(t,'lookup',15)
 assert.equal(t.s.aW,t.s.bW);assert.equal(t.s.bW,4)
 t.pick('omit',1);retained(t,'second');recheck(t,'first','还有缺记')
 t.pick('omit',0);t.pick('bW',7);recheck(t,'first','分开保留')
 t.pick('stamp',2);retained(t,'first');recheck(t,'second','保留甲待补')
 t.pick('panel',1);retained(t,'second');recheck(t,'first','同位同项')
 t.pick('b',3);retained(t,'second');recheck(t,'first','分开保留')
 t.pick('omit',2);assert.match(solve(t,'还有缺记','保留甲待补').plot,/甲 · 早间/)
})

test('V5.240 单项、阶段和全程两两比较，支持可并存，改主次和抄件不增据',()=>{
 const mark=['支持这一项','未问待补','明确冲突']
 for(let scope=0;scope<3;scope++)for(let a=0;a<3;a++)for(let b=0;b<3;b++){
   const t=open(240,{scope,['a'+scope]:a,['b'+scope]:b})
   const x=solve(t,mark[a],mark[b])
   assert.equal(x.plot.includes('两项可并列'),!a&&!b)
   if(scope===2){assert.match(x.plot,/开头和末尾是否都记有冷感/);assert.match(x.plot,/无法说明中间从未变化/)}
   kept(t,'lead',1)
   const note=kept(t,'copy',1)
   assert.match(note.plot,/来源仍为一/)
   kept(t,'aim',1);assert.match(kept(t,'method',1).plot,/入组条件/)
   t.pick('a'+scope,(a+1)%3);retained(t,'second')
   t.pick('scope',(scope+1)%3);t.pick('scope',scope)
   assert.equal(t.s['a'+scope],(a+1)%3);assert.equal(t.s['b'+scope],b)
 }
})

test('V5.241 五个物件的相对参照、归类特征和图例分别变化，圆点换单位不带走原意',()=>{
 for(let object=0;object<5;object++)for(let base=0;base<3;base++)for(let feature=0;feature<2;feature++){
   const t=open(241,{object,base,feature})
   solve(t,['缺参照','偏暖取阳','偏凉取阴'][base],feature?'木火土金水'[object]+'类':'暂缓归类')
   kept(t,'meaning',1)
   const x=kept(t,'legend',1);assert.equal(t.s.meaning,0)
   assert.match(x.plot,/给这枚点选/)
   assert.match(kept(t,'meaning',2).plot,/一份原件/)
   kept(t,'aside',2)
   t.pick('base',(base+1)%3);retained(t,'second')
   recheck(t,'first',['偏暖取阳','偏凉取阴','缺参照'][base])
   t.pick('feature',1-feature);retained(t,'first')
 }
})

test('V5.242 五组制化各有三边，反制另据，脏内归类不保留外向关系',()=>{
 for(let start=0;start<5;start++)for(let mask=0;mask<8;mask++){
   const sides=['两段都缺','仅有一段','仅有一段','两段齐备'][mask>>1]
   const t=open(242,{start,mask})
   solve(t,mask&1?'相克':'暂缓命名',sides)
   if(mask&1){
     t.pick('degree',1);retained(t,'second');recheck(t,'first','相乘')
     t.pick('degree',2);retained(t,'second');recheck(t,'first','暂缓命名')
     t.pick('reverse',1);recheck(t,'first','相侮');kept(t,'degree',0)
   }else kept(t,'reverse',1)
   const changed=t.pick('layer',1);retained(t,'second')
   assert.match(changed.plot,/aria-label="底栏另查一脏/)
   assert.doesNotMatch(changed.plot,/aria-label="[^"]*反制/)
   recheck(t,'first',mask&1?'只论兼性':'兼性待核')
   t.pick('mask',mask^1);retained(t,'second')
   recheck(t,'first',mask&1?'兼性待核':'只论兼性')
   t.pick('third',0);retained(t,'first');recheck(t,'second','两段都缺')
 }
})

test('V5.243 同指针两条读表过程，夏冬只换次序。锁关系会联动主体，长夏和季末不互填',()=>{
 const a=open(243)
 assert.doesNotMatch(a.read().plot,/从此处分开/)
 assert.match(solve(a,'第四步','夏冬换序').plot,/读法，甲为法时，乙为休王，从此处分开/)
 kept(a,'weather',1)
 a.pick('quarter',3);retained(a,'first');recheck(a,'second','夏冬换序')
 a.pick('mode',2);solve(a,'第一步','须另定分期')
 a.pick('mode',3);solve(a,'第四步','另核条件')
 a.pick('special',1);retained(a,'first');recheck(a,'second','此处缺例')
 a.pick('mode',0);solve(a,'第四步','有格未列')
 const b=open(243,{lock:2})
 for(let quarter=0;quarter<4;quarter++){
  b.pick('quarter',quarter);assert.equal(b.s.organ,[4,0,2,3][quarter])
  assert.match(b.read().plot,/我生/)
 }
 b.pick('quarter',1);b.pick('edge',0);assert.equal(b.s.organ,4)
 b.pick('edge',1);assert.equal(b.s.organ,0)
 for(let organ=1;organ<5;organ++)solve(open(243,{lock:0,organ}),'第四步','有格未列')
})

import {possibleInputs} from '../src/timeAtlasBookShapeLog.js'
test('V5.244 六十四图倒查两步，可逆必还原。取中留四解，隐去步骤也不唯一',()=>{
 for(let n=0;n<64;n++){
   const seq=n.toString(2).padStart(6,'0')
   for(const [i,op]of c.lab.operations.entries()){
     const out=op[2](seq),roots=possibleInputs(out,i,5,1,0,c)
     assert(roots.includes(seq));assert.equal(roots.length,i===3?4:1)
     if(i!==3)assert.deepEqual(possibleInputs(seq,i,i,1,0,c),[seq])
   }
   for(let i=0;i<6;i++)assert.deepEqual(possibleInputs(seq,4,4,i,0,c),[seq])
   assert(possibleInputs(seq,0,1,2,1,c).length>1)
   assert.equal(possibleInputs(seq,2,2,5,2,c).length,[1,6,15,20,15,6,1][c.yi.count(seq)])
 }
 const only=open(244,{pattern:0,clue:2,firstOp:4,lastOp:5,peerOp:4})
 assert.match(solve(only,'逐位相同','只有一种').plot,/仅记起图有 0 条连画/)
 only.pick('firstOp',1);retained(only,'second')
 const t=open(244)
 solve(t,'逐位相同','只有一种')
 kept(t,'stride',1);kept(t,'scope',1)
 t.pick('firstOp',3);solve(t,'逐位相同','正好四种')
 t.pick('clue',2);retained(t,'first');recheck(t,'second','其他多种')
})

test('V5.245 九类取象从三个目标倒查，移除图不动观察，换目标不把材料一并挪走',()=>{
 for(let packet=0;packet<3;packet++)for(let way=0;way<9;way++){
   const t=open(245,{packet,target:packet,way})
   const a=way===1&&packet!==2?'对照观察':[0,6].includes(way)||way===4&&packet!==0||way===3&&packet===2?'借一特征':'另找材料'
   solve(t,'有本项说明',a)
   if(a==='借一特征'){
     t.pick('mask',3);retained(t,'first');recheck(t,'second','另找材料')
   }else kept(t,'mask',3)
   t.pick('target',(packet+1)%3);assert.equal(t.s.packet,packet);solve(t,'两栏不够','另找材料')
 }
 const t=open(245,{target:1,packet:1,way:4})
 solve(t,'有本项说明','借一特征')
 kept(t,'view',1);t.pick('view',2);retained(t,'first');recheck(t,'second','另找材料')
 solve(open(245,{mask:4,way:0}),'两栏不够','借一特征')
 solve(open(245,{mask:1,way:1}),'只留所见','对照观察')
})

import {prompts,afterQuestion} from '../src/timeAtlasFollowUps.js'
test('V5.246 八条追问在指定练习出现，开关不增依据、得分和原件数',()=>{
 assert.equal(prompts.length,8)
 assert.equal(new Set(prompts.map(p=>p[1])).size,8)
 const selected=[164,185,205,209,210,220,222,224,236,239,240,241,245]
 assert.deepEqual(Array.from({length:246},(_,k)=>k+1).filter(v=>afterQuestion(v)),selected)
 for(const v of selected){
   const html=afterQuestion(v)
   assert.match(html,/^<details [^>]*><summary>/)
   assert.doesNotMatch(html,/data-study| open|data-verdict/)
 }
 const t=open(246)
 const a=solve(t,'贮调','1份')
 for(let note=0;note<8;note++){
   kept(t,'note',note)
   const shown=kept(t,'shown',1)
   assert(shown.plot.includes(prompts[note][1]))
   for(const field of ['title','locator','bids','basis','cards','teachers','bodyText','contrast'])assert.deepEqual(shown[field],a[field])
   const off=kept(t,'shown',0);assert.equal(off.plot,a.plot)
 }
 t.pick('copy',0);retained(t,'first');recheck(t,'second','2份')
 t.pick('mask',1);retained(t,'first');recheck(t,'second','1份')
})

test('V5.246 每个挂接点实际核对后才出现追问，重选后收起',()=>{
 for(const v of [164,185,205,209,210,220,222,224,236,239,240,241,245]){
   const l=course(v),s={...l.initial}
   const has=()=>l.render(s,c).controls.includes(afterQuestion(v))
   assert(!has(),String(v))
   l.change(s,'second',0,c);l.change(s,'first',0,c);assert(!has())
   l.change(s,'grade',0,c);assert(has(),String(v))
   l.change(s,'retryPair',0,c);assert(!has(),String(v))
 }
})

import {compareSeven} from '../src/timeAtlasBookSweetKeys.js'
test('V5.247 七例的所有条件组合和并列最短解，时令抄件与未知值不能增加排除项',()=>{
 let ties=0
 for(let target=0;target<7;target++){
  const all=Array.from({length:256},(_,mask)=>compareSeven({target,mask,field:6,blank:0},c))
  const count=n=>n.toString(2).split('1').length-1
  assert.equal(all[0].remaining,7)
  assert.equal(all[128].remaining,7)
  for(const [mask,item]of all.entries()){
   assert.equal(item.delta,item.remaining-all[mask|64].remaining)
   const choices=all.flatMap((r,n)=>r.remaining===1&&(n&mask)===mask?[n^mask]:[])
   const min=Math.min(...choices.map(count))
   const expected=choices.filter(n=>count(n)===min).sort((a,b)=>a-b)
   assert.deepEqual(item.shortest,expected)
   if(item.shortest.length>1)ties++
  }
  const lost=compareSeven({target,mask:255,field:7,blank:1},c)
  assert.deepEqual(lost.shortest,[]);assert.equal(lost.remaining,2)
 }
 assert(ties>0)
 const t=open(247)
 assert.doesNotMatch(t.read().plot,/data-study="addColumn"/)
 assert.match(solve(t,'没有减少','可省这栏').plot,/data-study="addColumn"/)
 kept(t,'repeat',1);t.pick('field',6);solve(t,'再排多例','属于最少')
 t.pick('mask',192);solve(t,'没有减少','已单列')
 t.pick('blank',1);solve(t,'没有减少','仍无解')
})

test('V5.248 同名签六项逐条换，缺项和明确不同共存，观察赋味另读。勾选不增依据',()=>{
 const keys=['origin','part','season','region','stage','reading']
 for(let field=0;field<6;field++){
   const t=open(248,{field})
   const a=solve(t,'两签同记','六项相合')
   const b=kept(t,'marked',1<<field);assert.deepEqual(a.basis,b.basis)
   assert.equal((a.plot.match(/未选 · 勾选/g)||[]).length,6)
   assert.equal((b.plot.match(/已选 · 取消/g)||[]).length,1)
   assert.doesNotMatch(b.plot,/暂藏 · 恢复/)
   t.pick(keys[field],2);solve(t,'暂留空白','仅有缺项')
   t.pick('field',(field+1)%6);retained(t,'second');recheck(t,'first','两签同记')
   t.pick(keys[(field+1)%6],1);solve(t,'分开登记','有已知差别')
   kept(t,'angle',1)
 }
})

test('V5.249 两类说法分别查常例反例，六栏独立。季节和地候不把寒温换掉',()=>{
 for(const kind of [0,1])for(let proof=0;proof<4;proof++)for(let axis=0;axis<6;axis++){
   const a=['暂不能比','只作常说','只记另例','列出例外'][proof]
   const t=open(249,{kind,proof,axis})
   solve(t,a,axis===3||axis===4?'传统解说':'样签记录')
   kept(t,'season',2);kept(t,'place',1);kept(t,'scale',3)
   const x=kept(t,'mask',63^(1<<((axis+1)%6)));if(axis===3)assert.match(x.plot,/偏温/)
   t.pick('mask',t.s.mask^(1<<axis));retained(t,'first')
   recheck(t,'second','本栏未列')
   t.pick('proof',proof^2);retained(t,'second')
 }
})

test('V5.250 四种格图逐格查，转置不移对象，推比不能填进石色未列的二十格',()=>{
 for(let kind=0;kind<4;kind++)for(let n=0;n<25;n++){
   const t=open(250,{kind});t.pick('square',n)
   const i=n%5,k=t.s.taste
   assert.equal(t.s.inner,i);assert.equal(kind?t.s.organ:t.s.taste,Math.floor(n/5))
   const missing=kind===3&&i!==3
   const a=solve(t,['金行','水行','土行','木行','火行'][k],missing?'不补空格':'本格有例')
   assert.equal((a.plot.match(/data-study="square"/g)||[]).length,25)
   const b=kept(t,'flip',1);assert.deepEqual(b.basis,a.basis);assert.equal(b.title,a.title)
   t.pick('rule',1);retained(t,'second');recheck(t,'first','木火土金水'[k]+'行')
   if(missing)kept(t,'mask',6)
   else{t.pick('mask',6);retained(t,'first');recheck(t,'second','只谈解释')}
   if(missing)kept(t,'mask',4)
   else{t.pick('mask',4);retained(t,'first');recheck(t,'second','只可推比')}
 }
})

test('V5.251 六件事的两种视角覆盖七种术语，受制与施制共用一条线。整体任务按时点核',()=>{
 const seen=new Set()
 for(let event=0;event<6;event++)for(const speaker of [0,1]){
   const t=open(251,{event,speaker})
   const name=['单行','相须','相使',speaker?'相杀':'相畏','相恶','相反'][event]
   const first=solve(t,name,'丙主职');seen.add(name)
   if(!event){
     assert.doesNotMatch(first.plot,/<path /)
     assert.match(kept(t,'mark',0).plot,/与本例相合/)
   }
   assert.match(kept(t,'mark',[0,2,1,1,1,2][event]).plot,/与本例相合/)
   if(event===3){
     t.pick('speaker',1-speaker);retained(t,'second')
     const next=recheck(t,'first',speaker?'相畏':'相杀')
     assert.deepEqual(next.plot.match(/<path [^>]+>/g),first.plot.match(/<path [^>]+>/g))
   }
   kept(t,'mark',0);t.pick('time',0);retained(t,'first');recheck(t,'second','角色待核')
   t.pick('time',1);recheck(t,'second','丙主职')
   t.pick('plan',1);recheck(t,'second','甲主职')
   t.pick('mask',2);recheck(t,'second','角色待核')
 }
 assert.equal(seen.size,7)
})

test('V5.252 双稿各时点的八种异议，替代理由、接续前提、原本欠缺和漏框分开',()=>{
 for(const edition of [0,1])for(const time of [0,1])for(let mask=0;mask<8;mask++){
   const a=!!(mask&1),b=time&&!!(mask&2)
   const keep=[a||b&&edition===1,a||b&&edition===0,time&&a&&!!(mask&4)]
   const lost=keep.reduce((x,y,i)=>x+(!y&&(i!==2||time)?1<<i:0),0)
   const t=open(252,{edition,['m'+edition]:mask,['r'+edition]:lost,['t'+edition]:time})
   const firstView=t.read().plot
   assert.match(firstView,time?mask&2?/独立旁注在图中/:/独立旁注已撤下/:/独立旁注尚未补记/)
   assert.doesNotMatch(firstView,/新失据 /)
   const answer=i=>keep[i]?'仍有支持':i===2&&!time?'原就缺项':'新转待核'
   assert.match(solve(t,answer(0),'正好相符').plot,/范围恰好/)
   t.pick('f'+edition,1);retained(t,'second');recheck(t,'first',answer(1))
   t.pick('f'+edition,2);retained(t,'second');recheck(t,'first',answer(2))
   t.pick('r'+edition,lost^2);retained(t,'first');recheck(t,'second','差一处')
   t.pick('r'+edition,lost^3);recheck(t,'second','至少两处')
 }
 const t=open(252)
 t.pick('f0',2);t.pick('m0',6);t.pick('r0',1);t.pick('r0',5)
 solve(t,'新转待核','正好相符')
 const saved={...t.s}
 t.pick('t0',1);assert.deepEqual(t.s,saved)
 t.pick('edition',1);t.pick('t1',0);t.pick('m1',6)
 t.pick('edition',0)
 assert.deepEqual([t.s.f0,t.s.r0,t.s.m0,t.s.t0],[2,5,6,1])
 t.pick('t0',0);assert.deepEqual([t.s.m0,t.s.r0,t.s.f0],[7,0,0])
 t.pick('m0',6);t.pick('r0',2);t.pick('f0',1)
 t.pick('t0',1);assert.deepEqual([t.s.m0,t.s.r0,t.s.f0],[6,5,2])
 t.pick('m0',7);solve(t,'仍有支持','至少两处');assert.equal(t.s.f0,2)
 t.pick('t0',0);assert.deepEqual([t.s.m0,t.s.r0,t.s.f0],[6,2,1])
 t.pick('edition',1);assert.deepEqual([t.s.t1,t.s.m1],[0,6])
})

test('V5.253 七组对象逐一核落点，保留旧目录，回到同词的不同所问',async()=>{
 const {subjectRoutes,whichSubject,pairOfMeanings}=await import('../src/timeAtlasReadingSubjects.js')
 const {deskChoices,deskTerm,deskPaths}=await import('../src/timeAtlasReadingPaths.js')
 assert.equal(subjectRoutes.length,7)
 assert.equal(deskPaths.length,11)
 assert.equal(deskChoices(deskTerm('元神')).label,'元神')
 assert.equal(deskChoices(deskTerm('水')).base,2)
 assert.equal(deskTerm('太阴少阴'),deskTerm('太阴与少阴'))
 assert.equal(deskTerm('太阴和少阴'),deskTerm('太阴与少阴'))
 for(const [term,[name,rows]] of [...subjectRoutes,pairOfMeanings].entries()){
   if(term<7){
     assert.equal(whichSubject(name),term)
     assert.deepEqual(deskChoices(deskTerm(name)).items,rows)
     assert.equal(deskTerm(name+'给我选穴'),undefined)
   }
   for(const [ask,[,,correct,version,selection]]of rows.entries()){
     const t=open(253,{term,ask,aim:ask})
     const v=solve(t,correct,'正对所问')
     assert.deepEqual([v.links[0].version,v.links[0].selection],[version,selection])
     t.pick('aim',(ask+1)%rows.length);retained(t,'first');recheck(t,'second','问题变了')
     t.pick('given',0);solve(t,'先问清楚','未给问题')
   }
 }
})

test('V5.254 准备签可逐项收回，邻签即使齐全也不展开',async()=>{
 const {preparations,preparationAt,preparationPanel}=await import('../src/timeAtlasReadBefore.js')
 assert.equal(preparations.length,34)
 for(const r of preparations){
   const t=open(254,{unit:r.unit,sheet:r.sheet})
   const v=solve(t,'本项暂缺','先补缺项')
   assert.deepEqual(v.links[0].selection,r.selection)
   t.pick('mask',7);solve(t,'能回看','可逐项比')
   t.pick('sample',1)
   const b=solve(t,'不属本题','须换回原签')
   assert(!b.plot.includes(r.lines[1]))
   const [id,k]=r.row.split('.')
   const items={cards:[r.card],basis:[r.bid],rows:[[id,+k]]}
   assert.equal(preparationAt(r.version,r.selection,items),r)
   for(const patch of [{cards:[]},{basis:[]},{rows:[[id,+k+1]]}])assert.equal(preparationAt(r.version,r.selection,{...items,...patch}),undefined)
   assert.equal(preparationPanel(undefined,0),'')
   assert.equal(preparationAt(r.version,{...r.selection,[Object.keys(r.selection)[0]]:997},items),undefined)
 }
})
test('V5.254 每个准备区在原题核对后由实际的材料和教师行共同命中',async()=>{
 const {preparations}=await import('../src/timeAtlasReadBefore.js')
 for(const r of preparations){
   const t=open(r.version,r.selection)
   assert.doesNotMatch(t.read().controls,/data-before-reading/)
   t.pick('first',0);t.pick('second',0)
   const v=t.pick('grade')
   assert(v.controls.includes('回看准备 · '+r.title),r.title)
   assert(!v.controls.includes('data-before-reading open'))
   const jump=v.links.at(-1)
   assert.equal(jump.version,254)
   assert.deepEqual(jump.selection,{unit:r.unit,sheet:r.sheet})
 }
})

test('V5.255 四句可单改、同义可共存，旁读不能代证，缺件与错接分开',()=>{
 for(let topic=0;topic<5;topic++){
   for(const seen of [0,1])for(const relation of [0,1]){
     const t=open(255,{topic,seen,relation,marked:1})
     const good=solve(t,'可以保留','全段相合')
     assert.match(good.plot,/甲 · 本问/)
     assert.match(good.plot,/图上写的是.*所见只指图签上的说法/s)
     assert.doesNotMatch(good.plot,/给出的观察是/)
     kept(t,'edge',1)
     t.pick('seen',2);solve(t,'错接或越界','先纠正错接')
     t.pick('actor',1);retained(t,'first');recheck(t,'second','先纠正错接')
     t.pick('seen',0);solve(t,'可以保留','先纠正错接')
     t.pick('scope',2);t.pick('actor',0);retained(t,'first')
     assert.match(recheck(t,'second','还要补项').plot,/适用范围 · 仍有缺项/)
     t.pick('scope',0);t.pick('mask',2);solve(t,'仍有缺项','还要补项')
     t.pick('marked',2);retained(t,'second');recheck(t,'first','可以保留')
     t.pick('relation',2);solve(t,'错接或越界','先纠正错接')
   }
 }
})

test('V5.256 三组双向在材料齐全、重核和缺项间切换，座次不改变判据',async()=>{
 const {carriedChoices}=await import('../src/timeAtlasTransferMenu.js')
 for(let way=0;way<6;way++)for(let via=0;via<4;via++){
   const t=open(256,{way,via,place:via})
   solve(t,'方法可用','有此依据')
   t.pick('rule',1);retained(t,'second');recheck(t,'first','关系得重查')
   t.pick('claim',1);retained(t,'first');recheck(t,'second','超出本图')
   t.pick('mask',1);solve(t,'新据不足','本图缺项')
   t.pick('mask',0);solve(t,'新据不足','本图缺项')
 }
 const directions=new Set()
 for(const v of [192,198,204,205,211,220,221,228,233,236,237,240,247,255]){
   const s={topic:0,first:2,second:0,checked:1}
   assert.deepEqual(carriedChoices(v,{...s,checked:0}),[])
   const moves=carriedChoices(v,s)
   assert.equal(moves.length,2)
   for(const [k,item]of moves.entries()){
     assert.deepEqual(Object.keys(item.selection).sort(),['place','via','way'])
     assert.equal(item.selection.place,k?1:3)
     const t=open(item.version,item.selection)
     assert.equal(t.s.first,-1);assert.equal(t.s.second,-1)
     assert.deepEqual(t.read().basis,open(256,{way:t.s.way}).read().basis)
     directions.add(t.s.way)
   }
 }
 assert.equal(directions.size,6)
})
test('V5.256 只有真实提交后才可带两问之一去换图',()=>{
 for(const v of [192,198,204,205,211,220,221,228,233,236,237,240,247,255]){
   const t=open(v)
   assert.deepEqual(t.read().moves,[])
   t.pick('first',2);t.pick('second',1)
   const moves=t.pick('grade').moves
   assert.deepEqual(moves.map(x=>x.selection.place),[3,2])
   assert(moves.every(x=>x.version===256))
 }
})

test('V5.257 十二组原课首答、错后求助、换位和换材料复测可分开，清除后两处都空',async()=>{
 const {reviewSession,reviewVersions}=await import('../src/timeAtlasReviewLog.js')
 assert.deepEqual(reviewVersions,[192,198,204,205,211,220,226,230,235,239,242,251])
 const book=reviewSession(course),kit={...c,reviews:book},l=course(257)
 for(let topic=0;topic<12;topic++){
   const v=reviewVersions[topic],t=open(v)
   t.pick('first',1);t.pick('second',2);t.pick('grade')
   book.remember(v,{...t.s,untrusted:'外加字段'})
   const current={...l.initial,topic}
   const press=(k,n=0)=>l.change(current,k,n,kit)
   const view=()=>l.render({...current},kit)
   assert.equal(book.source(topic,kit).first.version,v)
   book.visit(current)
   assert.equal(book.summary(topic).unanswered,1)
   let a,b
   for(let j=0;j<3;j++){
     const dummy=open(257,{...current,checked:1,first:0,second:0}).read()
     const pos=kind=>+dummy.plot.match(new RegExp('data-study="'+kind+'" data-value="(\\d+)"[^>]*data-verdict="right"'))?.[1]
     a=pos('first');b=pos('second');assert(Number.isInteger(a)&&Number.isInteger(b))
     if(j===0){
       press('first',(a+1)%3);press('second',b);press('grade')
       assert(book.get(current).first.errors.length>0)
       press('hint',1);press('retryPair');press('hint',0);press('flip',1)
       assert.equal(book.summary(topic).unseen,2)
     }
     press('first',a);press('second',b);press('grade')
     assert.match(view().title,/两处都对/)
     assert.equal(book.summary(topic).corrected,1)
     if(j<2)press('deal',book.available(current))
   }
   const stats=book.summary(topic)
   assert.deepEqual([stats.attempted,stats.unseen,stats.unanswered,stats.fresh,stats.freshAlone,stats.retries],[3,0,0,2,2,1])
   assert.match(view().controls,/没有剩余新例/)
   assert.doesNotMatch(view().plot,/data-study="deal"/)
   press('revisit',0);assert.equal(book.summary(topic).retries,1)
 }
 for(let i=0;i<6;i++)assert.equal(book.summary(i).attempted,3)
 l.change({...l.initial},'clearReview',0,kit)
 for(let topic=0;topic<12;topic++){
    assert.equal(book.source(topic,kit),undefined)
    assert.equal(book.summary(topic).attempted,0)
 }
})

test('V5.258 六组各自有保留、改变和停答。换问重用原图，作答之前不揭来课',async()=>{
 const {boardAt}=await import('../src/timeAtlasBlindBoards.js')
 const {reviewSession}=await import('../src/timeAtlasReviewLog.js')
 const l=course(258)
 for(let i=0;i<6;i++){
   const variants=[0,1,2].map(j=>boardAt(i,j))
   assert.deepEqual(variants.map(b=>b.answer[2]).sort(),[0,1,2])
   assert.equal(new Set([...variants,boardAt(i,3)].map(b=>b.claim)).size,4)
   for(let j=0;j<3;j++){
     const a=variants[j],b=boardAt(i,j,1)
     assert.deepEqual(a.edges,b.edges)
     assert.notEqual(a.claim,b.claim)
     assert.notEqual(a.points,b.points)
     for(const q of [a,b]){
       const unknown=q.edges[q.points].value==null
       assert.equal(q.answer[1],unknown?2:q.points)
       assert.equal(q.gaps[q.answer[3]]==='无缺项',!unknown)
       assert.equal(q.answer[2]===2,unknown)
     }
   }
 }
 const book=reviewSession(course),kit={...c,reviews:book},state={...l.initial}
 const read=()=>l.render(Object.freeze({...state}),kit)
 const act=(k,n=0)=>l.change(state,k,n,kit)
 act('startBlind')
 const seen=new Set(),answer=(r,wrong=false)=>{
    act('first',r[0]);act('edge',r[1]);act('gap',r[3]);act('second',(r[2]+Number(wrong))%3);act('grade')
 }
 let last
 for(let m=0;m<3;m++){
   const group=new Set(),verdicts=[]
   for(let n=0;n<6;n++){
     const b=boardAt(state.topic,state.code%3)
     assert(!seen.has(state.code));seen.add(state.code)
     assert.notEqual(last,state.topic);last=state.topic;group.add(last)
     verdicts.push(b.answer[2])
     const pending=read()
     assert(pending.waiting)
     assert.doesNotMatch(pending.plot+pending.controls+pending.title,/data-study="edge"|data-verdict|V5\.|回放/)
     act('edge',2);act('grade');assert.equal(state.edge,-1);assert(!state.checked)
     if(n===0&&m===0){
       act('first',b.answer[0])
       act('first',(b.answer[0]+1)%3)
       assert.equal(state.first,b.answer[0])
       const temp={...l.initial}
       l.change(temp,'startBlind',0,kit)
       assert.equal(temp.first,state.first)
       answer(b.answer,true)
       act('hint',1);assert.equal(state.used,0)
       act('retryBlind');act('hint',1);act('hint',0)
     }
     answer(b.answer)
     assert.match(read().title,/四项全对/)
     assert.equal(read().links[0].version,b.version)
     const target=course(b.version)
     if(target){
       const next=open(b.version,b.home)
       assert.deepEqual(Object.keys(next.s).sort(),Object.keys(target.initial).sort())
       assert(next.read().waiting)
     }
     act('grade')
     act('replay',0)
     assert.match(read().controls,/首答.*讲评/s)
     assert.equal(book.blind.overview().count,m*6+n+1)
     act('switchQuestion')
     const extra=boardAt(state.topic,state.code%3,1)
     assert(read().waiting)
     answer(extra.answer)
     assert.match(read().title,/四项全对/)
     act('switchQuestion')
     assert.equal(state.again,0)
     assert(state.checked)
     act('nextBlind')
   }
   assert.equal(group.size,6)
   assert.deepEqual(verdicts.sort(),[0,0,1,1,2,2])
 }
 const x=book.blind.overview()
 assert.deepEqual([x.count,x.independent,x.withHint,x.corrected,x.fresh,x.freshRight,x.extras,x.remaining],[18,17,0,1,12,12,18,0])
 assert.equal(x.all[0].tries,2)
 assert.match(read().plot,/三轮新图已用尽/)
 assert.doesNotMatch(read().plot,/data-study="nextBlind"/)
 assert.deepEqual(Object.keys(state).sort(),Object.keys(l.initial).sort())
 book.clear()
 assert(!book.blind.active(state))
 assert.equal(book.blind.overview().all.length,0)
 assert(read().waiting)
 act('startBlind');act('hint',1);act('hint',0)
 answer(boardAt(state.topic,state.code%3).answer)
 assert.equal(book.blind.overview().withHint,1)
 act('clearBlind')
 assert.deepEqual(state,l.initial);assert.equal(book.blind.overview().count,0)
})
