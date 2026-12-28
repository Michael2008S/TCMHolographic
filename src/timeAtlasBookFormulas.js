import {row,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'

// A witness is keyed by volume and figure. The three shared diagrams keep
// their topology when the paragraph or the question changes.
export const shared=[
 ['麻黄附子细辛汤',48,137,45,191,'里外与相应','太阳与少阴',[
   ['麻黄','上方写攘外','先看外与内的相应。','从太阳一端说起。'],
   ['细辛','中间作桥梁','从少阴通向太阳，居中联系两端。','转问表里怎样相接，正文补入层次。'],
   ['制附子','下方写安内','以安内对读上方攘外。','本章从少阴一端回望太阳。']]],
 ['太极丸',49,138,72,398,'上下内外相应','协同与分工',[
   ['蝉蜕、僵蚕','左侧取升','从上升一边读上下通和。','方论另分担任的角色，图上先画方向。'],
   ['姜黄、大黄','右侧取降','以降对读左边的升。','同向仍有不同分工，方向无法代替角色。'],
   ['升降合读','中间写通和','把一升一降合并读。','第二册回指前图，改问各部分如何配合。']]],
 ['桂枝汤',50,139,66,310,'多层的应','换以风解',[
   ['桂枝、白芍','上排左右相对','以散与收、外与内相应。','从风在表读到开与合。'],
   ['炙甘草','图中央多向联系','从中央与四周的关系看应。','换了论题，仍可在图上核对同一中心。'],
   ['生姜、大枣','下排左右相对','姜与枣另成一组。','保留图上这一对，章首先从桂芍讲起。'],
   ['稀热粥','另列图下','只读其在图外缘的位置。','两图都有这一行，勿把它当作新增药位。']]]
]
export function common(pair,i){
 const rows=shared[pair][7]
 const xy=[[[160,35],[160,125],[160,215]],[[77,63],[243,63],[160,202]],[[160,32],[160,108],[160,180],[160,250]]][pair]
 const lines=[path('M160 52V194M153 73l7 -9 7 9M153 162l7 9 7-9',mint),
  path('M77 190Q12 145 64 84l-14 4M64 84l-1 14 M256 84Q309 150 243 191l2-13M243 191l14-3',mint),
  path('M95 32H38V180H222M225 32H282V180H222M38 32L282 180M282 32L38 180M160 201V229',mint)][pair]
 return figure(shared[pair][0]+' · 两册共同关系',pair===2?285:250,lines,xy.map(([x,y],k)=>[x,y,'part',k,rows[k][0],i===k,136]))
}
function parallel({pair,part,wordsOn}){
 const [name,a,pageA,b,pageB,l,r,entries]=shared[pair]
 const [label,link,before,after]=entries[part]
 const left='Ⅰ 图 '+a+' · '+pageA,right='Ⅱ 图 '+b+' · '+pageB
 return {title:name+' · '+label,
  plot:row('保留同方，换章核对','pair',shared.map(t=>t[0]),pair,1)+common(pair,part)+
   row('哪些关系出现在图上','wordsOn',['只看两图','叠加两章解释'],wordsOn,2)+
   compare(left,wordsOn?l+'。'+before:link,right,wordsOn?r+'。'+after:link),
  caption:'共见 · '+link+'。同形图保留一套可点击的位置，下方按册分读。',bodyText:wordsOn?l+' ／ '+r+'。同方、同一图位，段落可以提出不同问题。':'暂时撤下两章的文字解释。两图的对应位置仍可核对，不能据此补出每个角色。',
  contrast:pair===2?'第二册图 50 另讲水液，查同方应转图 66。':'只取作者关系图中的位置与方向。图解无个体解释或使用指引。',
  refs:'Ⅰ '+pageA+' · 图 '+a+'　Ⅱ '+pageB+' · 图 '+b,teachers:pair===2?[original('R05',0,'另例 · 卦爻相应')]:[],
  quiz:['固定这张图的相同位置，换册时还要检查什么？',['两章的论题','只看图号'],0,'必须同时标册次、图号和这段解释的上下文。'],
  ...across([pair===2&&reading('同号另题 · Ⅱ 图 50',25,{tab:2,volume:1}),
   pair===1?reading('图 72 的原课节选',42,{tab:2,chart:0,spot:part}):reading('图 '+b+' 在第二册的章节',42,{tab:1,fragment:pair===0?3:8,part}),
   reading('另问爻位相应',31,{rule:1})])}
}
const parts=[
 [36,146,'交泰丸加味','方意','中间的升降与上下联系分开看。',[
   ['黄连','上方左支向下'],['龙骨、牡蛎','上方右支另列'],['白术','中部取升'],['茯苓','中部取降'],['肉桂','下方另有引归的说法']]],
 [41,157,'玉屏风散','方意','原图把佐列在中间，防风两线分别连向君、臣。',[
   ['黄芪','君 · 上排'],['防风','佐 · 向两行分支'],['白术','臣 · 下排']]],
 [42,161,'三仁汤','组成与方意','三仁分列上中下，另一侧的材料共同联系到中间的解释。',[
   ['杏仁','右列上位 · 宣开'],['白蔻仁','右列中位 · 行化'],['薏苡仁','右列下位 · 淡渗'],['滑石、通草、竹叶','左上组 · 分读渗与宣'],['厚朴、半夏','左下组 · 行气与散结']]],
 [45,191,shared[0][0],'方意','太阳少阴的两端，另有居中联系。',shared[0][7],0],
 [52,228,'金匮肾气丸','组成','图列君、臣、佐。图后另问方名中的“气”字。',[
   ['君栏','干地黄 · 单列'],['臣栏','山茱萸、山药 · 并排'],['佐栏','分三行，茯苓与丹皮同排，原图未另标使栏']]],
 [56,246,'潜阳丹','组成','按图上四层核字。砂仁与下一图的角色不同。',[
   ['砂仁','君栏'],['附子','臣栏'],['龟板','佐栏'],['甘草','使栏']]],
 [57,247,'封髓丹','组成','只保留图上三层。砂仁在第二行。',[
   ['黄柏','君栏'],['砂仁','臣栏'],['甘草','佐栏']]],
 [58,248,'潜阳封髓丹','方意','图 56、57 分栏记组成，此图改用五个说理位置，未列君臣。',[
   ['龟板','左上 · 封潜'],['黄柏','右上 · 清降'],['甘草','中心 · 交会'],['附子','左下 · 补火'],['砂仁','右下 · 内纳']]],
 [66,310,shared[2][0],'方意','先定位图上的关系，再查以风为题的解释。',shared[2][7],2]
]
const plans={
 36:[[[70,35],[248,35],[81,133],[240,133],[160,222]],'M81 114V61l-6 10m6-10 6 10M240 56V111l-6-10m6 10 6-10M160 163V200'],
 41:[[[226,36],[78,125],[226,214]],'M78 125L226 36M78 125L226 214'],
 42:[[[245,42],[245,138],[245,234],[85,85],[85,188]],'M245 62V213M162 85L182 138L162 188M182 138V68M182 138V207'],
 58:[[[74,41],[246,41],[160,125],[74,209],[246,209]],'M74 41L246 209M246 41L74 209']
}
export function fragmentPlate(fragment,part){
 const [fig,,name,,,entries,pair]=parts[fragment]
 const [label,link]=entries[part],title='Ⅱ 图 '+fig+' · '+name
 const [coords,d]=plans[fig]||[entries.map((_,i)=>[160,34+62*i]),'']
 const art=pair!=null?common(pair,part):figure(title,fig===42?278:264,d?path(d,ink,2):entries.map((e,k)=>text(66,34+62*k,'第'+(k+1)+'栏',blue)).join(''),
  coords.map(([x,y],k)=>[x,y,'part',k,entries[k][0],part===k,fig===42&&k>=3?156:115]))
 return {title,art,label,link,d}
}
function fragmentView({fragment,part,wordsOn}){
 const [fig,page,,type,focus,,pair]=parts[fragment]
 const {title,art,label,link,d}=fragmentPlate(fragment,part)
 return {title:title+' · '+type,
  plot:row('散在各章的九图 · 点图号','fragment',parts.map(t=>'图 '+t[0]),fragment,3)+art+
   row('保留图名与位置','wordsOn',['只看图位','加读说明'],wordsOn,2)+compare(label,link,'图题 · '+type,wordsOn?focus:'暂时收起课文说明'),
  caption:'节选重排 · '+(d||pair!=null?'线表分组与图意。':'按原图由上向下查列名。')+' 不补原图没有的层次。',
  bodyText:wordsOn?focus:'此处只查图中文字及相对位置。课文另有问题，点“加读说明”再读。',contrast:'图中未标君臣的地方照原样保留。省略剂量、用法及操作，不能拿图补方。',
  refs:'Ⅱ '+page+' · 图 '+fig+'，'+type+'节选',
  quiz:['图 '+fig+' 的题名写的是什么？',['组成','方意','组成与方意'],['组成','方意','组成与方意'].indexOf(type),'见本图图题。名称相似，图的任务仍可能不同。'],
  ...across([pair!=null&&reading('同一位置 · 另查第一册',42,{pair,part,wordsOn}),
   fig===42&&reading('另看表 4 · 肺与津液',29,{tab:1,object:1,direction:1}),
   fig===52&&reading('同名山药 · 甘平七例',41,{tab:1}),
   fig>=56&&fig<=58&&reading('同看砂仁 · 图 '+(fig===58?56:fig+1),42,{tab:1,fragment:fig===58?5:fragment+1,part:({56:1,57:4,58:0})[fig]}),
   reading('回看八图的体例',42,{tab:2})])}
}

const excerpts=[
 ['升与降两组及通和','君臣等解释另见段落，不在左右箭头上。'],
 ['内层、过渡、外层及另列的甘草','同层的原文分工在示意图中合并。'],
 ['上端、中段、下端','原段另用滚石喻势，线长不代表速度。'],
 ['一条主线与两处配合','石膏与知母在本课合读，只突出清与护。'],
 ['下方主位、上方两味与两侧','原段的制与渗分别解释，图上合为一项。'],
 ['中间、左轮、右轮','中间一组只画轴位，逐味解释回查图 77。'],
 ['轴、上方、下降一侧','中间一组未逐味拆出，勿把下行一支当作全部方义。'],
 ['中间、柴胡、黄芩、生姜与半夏','两个降字一路说胆，一路说胃，切换两支辨对象。']
]
export function excerptPlate(chart,spot,c){
 const [,title,,,nodes,d]=c.layouts[chart]
 return figure(title+'节选',244,path(d,mint,1.8),nodes.map(([x,y,k,v],i)=>[x,y,'spot',i,k+'<strong>'+v+'</strong>',i===spot,113,gold]))
}
function gallery({chart,spot},c){
 const [name,,page,base,nodes]=c.layouts[chart]
 const [,,label,role,meaning]=nodes[spot]
 const [keep,limit]=excerpts[chart],fig=72+chart
 return {title:'Ⅱ 图 '+fig+' · '+name+' · 节选',
  plot:row('八幅节选 · 沿用原课位置','chart',c.layouts.map((t,i)=>(72+i)+' '+t[0]),chart,2)+
   excerptPlate(chart,spot,c)+
   compare('节选 · '+nodes.length+' 处',keep,'回原文核对',limit),
  caption:base,bodyText:'<b>'+label+' · '+role+'</b>　'+meaning,
  contrast:'图形来自原研习课，只保留方意节选。没有画出的关系须查原段。',refs:'Ⅱ '+page+' · 图 '+fig+'，参 395–408',
  quiz:[chart===7?'图 79 的两处降字同指一支吗？':'可以把节选当作完整组成吗？',['可以','不能'],1,limit],
  ...across([reading('回原课 · 同图同处',24,{tab:3,chart,spot}),
    chart===0&&reading('同一关系 · 跨册查图 49',42,{pair:1,part:spot}),
    chart===7&&reading('同图 · 另一处降',42,{tab:2,chart,spot:spot===2?3:2}),
    chart>=5&&reading('三种轴轮对读',42,{tab:3,lens:3,example:chart-5,chart,spot})])}
}
const views=['角色','药对','方向','轴轮','象会','运方']
const books=['sjzt','xys','jgt']
const mappings=[
 ['图 72','上下','在一组升与一组降之间读通和。',0,1],
 ['图 79 · 胆','黄芩','与柴胡的升对照，读左边。',7,2],
 ['图 79 · 胃','生姜、半夏','同为降，换到另一支看所指。',7,3]
]
export const analogies=[
 ['苇茎汤 · 苇茎','形与节','中空、有节','借形态想到通行。',408],
 ['苇茎汤 · 薏苡仁','色与味','色白、味淡','引文把分散的物象合在秋金这个说法里。',408],
 ['寿胎丸 · 桑寄生','生长位置','寄生于树','方论借依附关系来比类。',409],
 ['寿胎丸 · 川续断','断处相连','节断而丝相连','由相连的形态引出维系的意思。',409]
]
const meaning=[
 ['留下原词','组成与解释','逍遥散的两份材料分别列甘草与炙甘草。先分清栏目。'],
 ['改变问题','守与变','作者讨论古今环境和问题的差别。这里只问比较时应保留哪些条件。'],
 ['再查关系','单项与整体','书末追问一味一味分开讨论时，原来配合的关系是否还在。']
]
function readings({lens,example,groupNo,chart:origin,spot:place},c){
 let names,title,bodyText,contrast,refs,plot,link,quiz
 const q=(what,explain)=>[what,['能','不能'],1,explain]
 if(lens<2){
   const f=c.formulas[books[example]],g=f.groups[groupNo]
   names=books.map(key=>c.formulas[key].name)
   const ids=Object.keys(f.roles)
   const hasRole=example===0
   const details=ids.map(id=>{
    const entry=c.herbs[id],name=entry?.name||id
    const ref=entry?entry.source+' · '+entry.codes.join('、'):'原表未列同名'
    return [name,f.roles[id],ref]
   })
   title=f.name+' · '+(lens?g.title:'甘草的原词')
   plot=lens?row('在本方的资料组间切换','groupNo',f.groups.map(t=>t.title),groupNo,2)+
     compare('本组共读',g.ids.map(id=>c.herbs[id]?.name||id).join('、'),'原资料编号',[f.source,...f.notes].join('、')):
     compare('甘草',f.roles.gc,'栏目',hasRole?'原资料对照角色':example===2?'药对，未另分君臣':'组成与方论分读')
   plot+=details.filter((_,i)=>!lens||g.ids.includes(ids[i])).map(([name,role,ref])=>compare(name,role,'归经另表',ref)).join('')
   bodyText=lens?g.text:f.edition
   contrast=(lens?f.edition+' ':'')+'旧课原表依据单列。分组只复述原资料的关系，不能自动补写君臣。'
   refs='Ⅱ 395–398 · 比较配合的思路　观络三方 '+[f.source,...f.notes].join('、')
   link=reading('回到协同阵象',24,{tab:4,reading:0})
   quiz=q('可把四君子汤的甘草角色直接移入桔梗汤吗？','原资料以药对讲桔梗汤。')
 }else if(lens<=3){
   const wheel=lens===3
   names=wheel?c.layouts.slice(5).map(t=>t[0]):mappings.map(t=>t[0])
   const [,label,what,chart,spot]=wheel?[null,c.layouts[5+example][1],c.layouts[5+example][3],5+example,origin===5+example?place:-1]:mappings[example]
   const [name,,page,,nodes]=c.layouts[chart]
   title=names[example]+' · '+label
   plot=(wheel?excerptPlate(chart,spot,c):figure(title,176,circle(160,89,41,ink)+path('M87 146Q7 86 86 27l-16 2M86 27l-3 16',mint)+
     path('M233 27Q313 86 234 146l16-3M234 146l3-16',gold)+text(160,89,'比较',blue,16)+
     text(80,90,'升',mint)+text(240,90,'降',gold)))+
     compare('抽象读法',wheel?'轴与两轮':'相反方向',name,spot<0?'先在本图选位':nodes[spot][2]+' · '+nodes[spot][3])
   bodyText=what;contrast=wheel?'三幅节选沿用本方的方向和位置。换到另一方须先选所指，再查图。':'先问何物在图的哪一侧、向哪里。两个降字可指不同对象。'
   refs='Ⅱ '+page+'、408 · 图 '+(72+chart)
   link=spot>=0&&reading('查图 '+(72+chart)+' · '+nodes[spot][2],42,{tab:2,chart,spot})
   quiz=q('同一个“降”字能确定所指吗？','胆与胃两支要分别读图。')
 }else if(lens===4){
   names=analogies.map(t=>t[0])
   const [name,kind,seen,idea,page]=analogies[example]
   title=name+' · '+kind
   plot=compare('原文所述',seen,'比类一步',idea)
   bodyText='把形、色、生境等逐条摆出来，再看作者如何将不同取象放进同一方论。'
   contrast='此列只拆读文献，形似、色同与寄生的比喻不能证明功效，不能据此判断个人适用性。'
   refs='Ⅱ '+page+' · 象会阵象';link=reading('检验取象条件',26,{tab:3,order:2})
   quiz=q('能由外形相似直接推出实际效果吗？','所见和引申各要注明依据。')
 }else{
   names=meaning.map(t=>t[0])
   const [name,topic,idea]=meaning[example]
   title=name+' · '+topic;plot=compare('比较起点',topic,'回到文字',idea)
   bodyText=example===0?c.formulas.xys.edition:'换了比较的问题，就重新标明材料、出处和范围。只读作者的研究提问。'
   refs='Ⅱ 409–411 · 运方活象，另参观络 '+c.formulas.xys.source
   contrast='此处止于比较原文及版本差异，未开放加减、组方与剂量。'
   link=reading('查逍遥散的两份资料',42,{tab:3,lens:0,example:1})
   quiz=q('名称或语境不同，能略去原始记载吗？','原记录是比较变化的起点。')
 }
 return {title,plot:row('先定问题','lens',views,lens)+row('在本组内选择','example',names,example,2)+plot,bodyText,
  caption:'本页读'+views[lens]+'。各例沿用自己的原词与出处。',contrast,refs,quiz,...across([link])}
}

const itinerary=[
 ['取象','先区分看见的形和据形提出的比喻。','Ⅱ 43–44',26,{clue:0,stage:1},'重看形象'],
 ['定所指','固定肺，读表 4。此处“降”的对象是精微与津液。','Ⅱ 156–157',29,{tab:1,object:1,direction:1},'表 4 同一行'],
 ['查解释','另取咳嗽甲支的解释。全程没有记录，撤下线索后更不能选一路。','Ⅰ 210–215',40,{tab:2,passage:2,scope:0},'练习撤去依据'],
 ['读药象','换回形态。中空的比喻是一个线索，这一步尚未进入方论。','Ⅱ 364–367',41,{tab:3,trial:1,facet:6},'重看形状与取象'],
 ['对读方意','在苇茎汤的方论中，将苇茎之形与薏苡仁的色味分读。','Ⅱ 408',42,{tab:3,lens:4},'进入象会阵象']
]
function itineraryView({stopNo}){
 const [name,what,refs,v,state,entry]=itinerary[stopNo]
 const last=stopNo===itinerary.length-1
 return {title:'串读 '+(stopNo+1)+' · '+name,
  plot:figure('五个阅读问题',311,line(65,32,65,274,ink,2)+line(65,32,65,32+60*stopNo,mint,3)+
    itinerary.map((t,i)=>circle(65,32+i*60,16,i===stopNo?gold:ink)+text(65,32+i*60,i+1,i===stopNo?gold:mint)).join(''),
    itinerary.map((t,i)=>[190,32+60*i,'stopNo',i,t[0],i===stopNo,151])),
  caption:'点图可跳读。使用下方“接读”逐步留下返回点，点“返回”逐步恢复原位置和作答。',
  bodyText:what,contrast:'这里依次比较五段预编材料。各段独立，只串起阅读问题。不可将中间的记录接成病案或从中推出后面的方。',refs,
  quiz:['串读中的咳嗽材料能为后面的方提供使用依据吗？',['能','不能'],1,'各例分属不同材料，保留出处和断点。'],
  ...across([last?reading('接读 · '+entry,v,state):reading('接读 · '+itinerary[stopNo+1][0],42,{tab:4,stopNo:stopNo+1}),
   !last&&reading(entry,v,state)])}
}
export const formulaLesson={
 version:42,initial:{tab:0,pair:2,part:0,wordsOn:1,fragment:0,chart:0,spot:0,lens:0,example:0,groupNo:0,stopNo:0},
 change(s,k,n){
  if(k==='tab'||k==='pair'||k==='fragment')s.part=0
  if(k==='chart')s.spot=0
  if(k==='lens')s.example=n===3&&s.chart>=5?s.chart-5:0
  if(k==='spot'&&s.tab===3&&s.lens===3)s.chart=5+s.example
  if(k==='lens'||k==='example')s.groupNo=0
  s[k]=n
 },
 render(s,c){
   const names=['跨册同方','九幅散图','八图节选','六种读法','从取象到方解']
   return {controls:tabs(names,s.tab),subject:names[s.tab],...[parallel,fragmentView,gallery,readings,itineraryView][s.tab](s,c)}
 }
}
