import {names,row,group,pick,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,cite,gold,rose,ink,mint,blue} from './timeAtlasSeminarKit.js'

const phases='木火土金水',problems=['本脏兼性','所受影响','影响他脏']
const indexes=[0,1,2,3,4]
const phaseOf=(a,b)=>phases[a]+'中之'+phases[b]
// M1–M5 already contain the vetted row order, bids and authorship. The
// last question always points at a single collective statement per organ.
export function factFor(c,a,b,lens){
 if(a===b)return
 const item=c.bookLessons.get('M'+(a+1))
 const index=item.rows.findIndex(r=>r.group===problems[lens]&&[
   r.from===names[a]&&r.to===phaseOf(a,b),
   r.from===names[b]&&r.to===names[a],
   r.kind==='合述'&&r.from===names[a]&&r.to.split('、').includes(names[b])][lens])
 if(index<0)throw Error('互藏原行未定位 '+[a,b,lens])
 return {item,index,r:item.rows[index]}
}
function grid(a,b,pair,lens){
 const pins=[]
 let art=''
 for(const i of indexes){
   const y=58+56*i
   art+=text(18,y,names[i],i===a?gold:mint,15)+text(65+55*i,15,pair?names[i]:phases[i],i===b?gold:mint,15)
   for(const j of indexes){
    const x=65+55*j,on=a===i&&b===j
    if(i===j&&pair){art+=text(x,y,'—',ink);continue}
    const desc=pair?names[i]+names[j]:names[i]+phases[j]
    pins.push([x,y,'cell',5*i+j,desc,on,50,i===j?blue:gold])
   }
 }
 if(pair){
   const left=names[a],right=names[b],color=[gold,mint,blue][lens]
   art+=text(54,352,left,color,19)+text(265,352,[phases[b],right,'另四脏'][lens],color,16)
   art+=text(155,339,['兼有','作用于','合述一次'][lens],color,14)
   art+=path(['M83 357 H220','M224 357H83l10 -6','M83 357H220l-10 -6'][lens],color,2)
 }
 return figure(pair?'行是立足点，列是对读脏。横线表示本脏不与自己配对':'五脏为行，五行为列。对角线为各自的本行',pair?383:319,art,pins)
}
function square({organ:a,inner:b},c,controls){
 const home=a===b,t=c.roleFor(a,b),[quality,why]=c.inside[a][b].split('|')
 const f=factFor(c,a,b,0),item=f?.item||c.bookLessons.get('mutual'),i=f?.index??a
 return {title:names[a]+' · '+phaseOf(a,b)+' · '+quality,controls,
  plot:grid(a,b,false,0)+compare(home?'本行':'兼性',quality,'所取的一面',why),
  caption:'横读同一脏的五种特征，纵读同一行在五脏中的取法。五个本行与二十个兼性合为二十五格。',
  bodyText:home?'这里是本行，换看本脏主职。切入脏对表后只列另外四脏。':f.r.kind+'。'+f.r.note+'。兼性只说本脏的一个侧面。',
  contrast:'按本书再分类。不能从这层直接画出一条脏间作用线。',
  refs:'AKWF35UE、AKXXSRRT、AKQLZ2EW、AKGQVXY2、AK5ZP7UZ、AKGH9A8M　'+(home?'主配 · '+item.id:cite(f.r.bids)+' · '+f.r.bids.join('、')),
  teachers:[original(item.id,i),original('R40',1)],
  ...across([!home&&reading('固定'+names[a]+'，与'+names[b]+'对读',33,{tab:1,organ:a,inner:b}),
    reading('返回五行互藏同一格',20,{organ:a,inner:b}),reading(t.label,13,t.selection)]),
  quiz:['对角线五格要再加五组脏对吗？',['要','不加'],1,'对角线是本行。脏对只列不同的两脏。']}
}
function pairs({organ:a,inner:b,lens:k},c,controls){
 const {item,index,r}=factFor(c,a,b,k),one=names[a],two=names[b]
 const label=[phaseOf(a,b),two+' → '+one,one+' → 其余四脏'][k]
 controls+=row('同一组，换问题','lens',problems,k,3)+group('改换立足点',pick('swapPair',0,'改从'+two+'看'+one))
 return {title:one+' / '+two+' · '+label,controls,
   plot:grid(a,b,true,k)+evidence(item,index),
   caption:'先选行代表本脏，再选列代表另一脏。两字是查表顺序，作用方向看下方图和原行。',
   bodyText:['在'+one+'的功能中取'+phases[b]+'的特征，只谈本脏。','这次读'+two+'怎样影响'+one+'。交换主次会转到另一条原行。','这次只见'+one+'对'+r.to+'的一条合述。指定'+two+'方便查找，未拆出一条专论。'][k],
   contrast:'二十个有序脏对分别回到二十项兼性、二十项所受影响和五条合述。每条合述在同一行四格复用。',
   refs:cite(r.bids)+' · '+item.id+' / '+r.bids.join('、')+'　AKWF35UE、AKXXSRRT',
   teachers:[original(item.id,index),original('mutual',a),original('R40',2)],
   ...across([reading('返回本脏兼性',33,{organ:a,inner:b}),reading('换例 · 升降三对',29,{tab:4})]),
   quiz:['固定本脏后，另外四格的向外作用有几条独立合述？',['一条','四条'],0,'合述只给出共同范围。']}
}
// Table 11, including its continuation. Keep the printed column order.
const columns='水木金土火',lines=['子丑','寅卯','辰巳','午未','申酉','戌亥']
const pairsByStem=['丙丁 壬癸 甲乙 庚辛 戊己','甲乙 庚辛 壬癸 戊己 丙丁','壬癸 戊己 庚辛 丙丁 甲乙',
 '丙丁 壬癸 甲乙 庚辛 戊己','甲乙 庚辛 壬癸 戊己 丙丁','壬癸 戊己 庚辛 丙丁 甲乙']
const labels=[
 '涧下水 桑柘木 海中金 壁上土 霹雳火','大溪水 松柏木 金箔金 城头土 炉中火',
 '长流水 大林木 白蜡金 沙中土 覆灯火','天河水 杨柳木 沙中金 路旁土 天上火',
 '井泉水 石榴木 剑锋金 大驿土 山下火','大海水 平地木 钗钏金 屋上土 山头火'
].map(r=>r.split(' '))
export function sound(r,col){
 const stems=pairsByStem[r].split(' ')[col]
 return {name:labels[r][col],codes:[0,1].map(i=>stems[i]+lines[r][i])}
}
const cases=[
 ['水与木','AK2MSMFH、AKPRRCC7','R14',[
  ['水','滋养','木','常例','先立水生木的一般读法。'],['洪水','冲浮','木','过生','供给一端变成洪水，木被冲起。'],
  ['雨露','难养','朽木','不生','水没有变，受者已朽。'],['湿木','难续','火','再看下一步','从过生转问下一环木与火的关系。']]],
 ['脾与湿','BKGYUUYW、BKHJQ2LH','R35',[
  ['脾','失运','湿','换起点','先问湿从何而来。'],['湿','困','脾','改从湿问','再读湿如何反过来困脾。'],
  ['土','过燥','难生物','反例','“喜燥”不能一直外推。'],['土','温润','生物','换问题','若问土如何生物，才有温润的回答。']]],
 ['火与金','AK3WHVGL、AKWJM47E','',[
  ['火','锻炼','剑锋金','喜克','锻炼成器，作者在受克中看成全。'],['火','易融','白蜡金','乘','同样谈火，换成易融的金，关系便改读。'],
  ['天上火','显耀','钗钏金','喜火','作者改取光照下首饰的显耀。'],['水','淬砺','剑锋金','反生','按金生水原居后一环的水，在这里反过来助金。']]],
 ['金与木','AKWJM47E、AKFV9H9N','',[
  ['剑锋金','成材','松柏木','取其成材','取砍削与成材的关系。'],['剑锋金','易折','杨柳木','乘','所对的木柔弱，作者以易折说明太过。'],
  ['金箔金','难制','木','不克','改看质轻而少锋锐，作者认为不足以制木。']]],
 ['路旁土','AKFV9H9N','',[
  ['火','暖','路旁土','顺生','按火生土的常序读。'],['水','润','路旁土','反克变生','由土克水的关系改问水能否润土。'],
  ['金','锄具','路旁土','反生','以金制农具助土来解释反向资助。']]]
]
function exampleFor(word){
 for(const [trial,t] of cases.entries()){
   if(trial<2)continue
   const sample=t[3].findIndex(x=>x[0]===word||x[2]===word)
   if(sample!==-1)return {tab:2,trial,sample}
 }
}
function conditions({trial:i,sample:j},c,controls){
 const [title,refs,id,list]=cases[i],[a,m,b,q,n]=list[j],r=list[0]
 const item=c.bookLessons.get(id||'R40'),color=j===0?mint:gold
 const next=labels.flatMap((list,r)=>list.map((name,col)=>({name,r,col}))).find(t=>t.name===a||t.name===b)
 const draw=(x,y,z,h,t)=>circle(57,h,39,ink)+circle(263,h,39,ink)+text(57,h,x,t,15)+text(263,h,z,t,15)+
  path('M100 '+(h+7)+'h119l-8 -5',t)+text(160,h-9,y,t,14)
 return {title:title+' · '+q,controls:controls+row('换一组条件','trial',cases.map(t=>t[0]),i,3)+row('保留首项作参照','sample',list.map(t=>t[3]),j,2),
  plot:figure('上方保留起点，下方换条件。横向箭头是本段所问的方向',226,
    text(160,14,'首项',blue,13)+draw(...r.slice(0,3),63,mint)+text(160,120,'选读',gold,13)+draw(a,m,b,169,color))+
    (id?evidence(item,j):compare('本段',n,'解释层次','作者以纳音演示条件变化')),
  caption:'比较是换了作用方、受者、程度，还是换到下一环。',bodyText:(id?n:item.rows[2].to+'。')+' 图中只追这段文字的解释。',
  contrast:'这些是传统取象与作者的尝试，不能从某种木、金或干支推断人的体质、疾病或结局。',
  refs:refs+(id?'':'　AK4DZJTU、AK5BQCCE、AKCM4YSH、AKQSNV2B'),teachers:[original(item.id,id?j:2)],
  ...across([next&&reading('表 444 · '+next.name,33,{tab:3,col:next.col,stemPair:next.r}),
    i===1&&reading('同类与互补',31,{tab:2}),reading('看条件怎样限制比拟',26,{tab:3})]),
  quiz:['换一个取象对象，能照搬先前的结论吗？',['重读条件','直接照搬'],0,'作用方、受者与所问角度都有可能改变。']}
}
function table({stemPair:r,col},c,controls){
 const {name,codes}=sound(r,col),target=exampleFor(name)
 let chart='',pins=[]
 for(const i of indexes){
   const x=34+63*i
   chart+=text(x,17,columns[i]+'行',i===col?gold:mint,14)
   pins.push([x,63,'col',i,labels[r][i],col===i,60])
   chart+=text(x,109,sound(r,i).codes[0],blue,15)+text(x,135,sound(r,i).codes[1],blue,15)
 }
 return {title:'表 444 · '+codes.join('、')+' · '+name,
   controls:controls+row('查地支所在行','stemPair',lines,r,3)+row('查本列的六种取象','also',labels.map(a=>a[col]),r,3),
   plot:figure('按表头从左至右为水木金土火，每格连到两个干支',160,chart,pins)+
    compare('表内行名',lines[r],'原书位置',r<4?'表 444':'下一页续表'),
   caption:'同一地支行横读五类，单列六项可换行。',bodyText:'作者借同一行中的不同物象换条件。这里的干支只用于核对文献。'+(target?'本格有选读例。':'本格只列原表，未由名称推演关系。'),
   contrast:'无出生年换算。纳音引入医学在书中属于试论，不能用于个人判断。',refs:(r<4?'AK7VTN4W':'AK3WHVGL')+'　AKWJM47E、AKFV9H9N、AKERZUC5、AK4DZJTU、AK5BQCCE',
   teachers:[original('R40',2)],...across([target&&reading('按本格看举例',33,target),reading('另看水与木的条件',33,{tab:2})]),
   quiz:['每个表格列了几组干支？',['一组','两组'],1,'六行五列，每格两组，共六十组。']}
}
export const mutualConditions={
 version:33,initial:{tab:0,organ:3,inner:4,lens:0,trial:0,sample:0,stemPair:0,col:2},
 change(s,k,n){
   if(k==='cell'){s.organ=Math.floor(n/5);s.inner=n%5}
   else if(k==='swapPair')[s.organ,s.inner]=[s.inner,s.organ]
   else if(k==='also')s.stemPair=n
   else s[k]=n
   if(k==='trial')s.sample=0
   if(s.tab===1&&s.organ===s.inner)s.inner=(s.organ+1)%5
 },
 render(s,c){return [square,pairs,conditions,table][s.tab](s,c,tabs(['二十五格','二十脏对','换条件','纳音表'],s.tab))}
}
