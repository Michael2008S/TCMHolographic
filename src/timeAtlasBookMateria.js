import {numberedTerm,names,row,figure,line,text,circle,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,cite,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'

// The five positions in the seminar. A chart cell has no
// channel, dosage or efficacy fields. A same-name record is a second source.
const phases='木火土金水'
export const charts=[
 [2,'AKGH9A8M','土寄四时','《本草思辨录》举例，作者分条试释',[
  ['薏苡仁','AREJL2JD','图题与引句“薏苡”分记'],['莲子','ARRB4YY2','引句称莲实，释文称莲子'],['白术','ARNSX9UV','引文以本宫起笔'],['山药','ARJCS7ZE','色与味在这里一并讨论'],['芡实','ARH68HWW','引句称鸡头实，作者另作说明']]],
 [4,'AKTJX7ER','滋润','仿土例扩展，作者以水论润',[
  ['白芍','ARB4TDB7','从敛津一面归类'],['麦冬','ARWR8X7T','引述色、味、脉理等不同线索'],['黄精','AR6C3V9D','对读引书与作者归类'],['沙参','ARQ49MLS','合看后面的讲解，合读甘与微苦'],['熟地','AR6RZ65R','作者另辨方中君药的说法']]],
 [1,'AKW3BL6K','温煦','作者并论温煦与散寒，另有题解',[
  ['吴茱萸','ARFTXTWS','对照作者选取的藏象角度'],['桂枝','ARLH7TB9','释文在图的前页'],['干姜','ARM4WSFM','与右下生姜分居两格'],['生姜','ARUS7N2L','名称相近，图中位置有别'],['附子','ARK954JL','合看后面的讲解，勿据图选药']]],
 [0,'AKWCLULG','疏达','作者从各脏的舒展立论',[
  ['柴胡','ARH2MMEV','另列香附作比较'],['薤白','AR56XE2Y','从通这一角度引述'],['陈皮','AR7LXNKN','释文跨页，与木香比较'],['紫苏','ARX2DRKP','释文限定全紫苏，须分开检索紫苏叶'],['沉香','ARHJ2JWB','作者同时权衡疏与藏']]],
 [3,'AKDPEX5V','敛降','作者取敛降，另有以石色分类的假说',[
  ['山茱萸','ARCBTVJH','书中从酸与色泽讲起'],['酸枣仁','ARJS85LD','原段另引本草之说'],['益智仁','ARSKHS85','兼读辛热与敛藏的描述'],['五味子','AR4M2SW5','五味俱全又偏重酸收'],['桑螵蛸','AREB4TB8','再看候选的取舍']]]
]
const positions=[[54,114],[160,38],[266,114],[236,236],[84,236]]
export const alternate=['礞石','朱砂','禹余粮','石膏','磁石']
function register(c,name){
 const t=Object.values(c.herbs).find(h=>h.name===name)
 return t?'观络 '+t.source+' · '+t.name+'　'+t.codes.join('、'):'观络原归经表未收此同名条。此处留空。'
}
function chartView({chartNo,organ},c){
 const [inner,page,theme,method,rows]=charts[chartNo]
 const [name,bid,note]=rows[organ],title=names[organ]+'中之'+phases[inner]
 const [label,why]=c.inside[organ][inner].split('|')
 const art=circle(160,135,96,ink,'none')+positions.map(([x,y],i)=>line(160,135,x,y,i===organ?gold:ink,i===organ?3:1)).join('')+
   circle(160,135,46,mint)+text(160,122,'图 '+[355,416,450,418,318][chartNo],mint)+text(160,148,theme,gold,16)
 const pins=positions.map(([x,y],i)=>[x,y,'organ',i,names[i]+'<strong>'+rows[i][0]+'</strong>',organ===i,92])
 const link=name==='紫苏'?reading('紫苏的名称范围',41,{tab:2}):name==='山药'?reading('固定山药 · 跨册核对',41,{tab:1,material:1}):null
 return {title:'图 '+[355,416,450,418,318][chartNo]+' · '+title+' · '+name,
  plot:row('换一组药象，保留当前脏位','chartNo',charts.map(([i])=>phases[i]),chartNo,3)+
   figure(title+'的作者配属',282,art,pins)+compare('图位 · Ⅰ '+page,method,'释文 · '+bid,note),
  caption:'图中'+name+'列在'+names[organ]+'位。'+(organ===inner?'此格称本宫。':'本宫在'+names[inner]+'位。')+' 五格是书中的分类，连线只表归类。',
  bodyText:'<b>同一格换读功能</b>　'+label+'。'+why+'<br><b>独立查归经</b>　'+register(c,name)+
    (chartNo===4?'<br><b>另说 · ARCZ7EUH</b>　若改按石色，此位举'+alternate[organ]+'。保留图 318 原格。':''),
  contrast:'物象、归经文献、作者的图位分别取证。图位不能改写归经，也不提供用药依据。',refs:'Ⅰ '+page+'、'+bid,
  quiz:['“'+name+'”在这里对应什么？',['本图分类位置','全部归经'],0,'看图题和释文。另一资料里的归经另有来源。'],
  ...across([link,reading('回到同格的功能取象',20,{organ,inner}),reading('互藏三问 · 保留脏位',33,{organ,inner})])}
}
const dimensions=['性味','所用部位','质地形色','传统归经','取象说明']
function sweetView({material,dimension},c){
 const list=c.sweet,anchor=list[1],other=list[material]
 const value=a=>['甘 · 平',a[2],a[3],a[1],a[4]][dimension]
 const item=c.bookLessons.get('R18'),r=[0,2,2,1,2][dimension]
 const labels=list.map(([name],i)=>numberedTerm(name,i)),shared=dimension===3
 const art=list.map((a,i)=>{
  const on=i===material,yes=shared&&a[1].includes('脾'),y=23+29*i
  const tone=on?gold:yes?mint:blue
  return text(58,y,a[0],tone)+line(101,y,154,y,ink)+circle(154,y,on?5:3,tone,tone)+
   text(232,y,shared?(yes?'列脾':'未列脾'):dimension===0?'甘 · 平':dimension===4?'读下方解说':value(a),tone,13)
 }).join('')
 return {title:'山药 · '+(material===1?'两册合读':other[0])+' · '+dimensions[dimension],
  plot:row('右侧换例，左侧固定山药','material',labels,material,2)+row('同时换观察维度','dimension',dimensions,dimension)+
   figure('七例同看'+dimensions[dimension],223,art)+compare('山药 · BK2ZYCU2',value(anchor),other[0]+' · Ⅱ '+other[5],value(other))+evidence(item,r),
  caption:shared?'这一列只比原文是否列脾。前三例列脾，后四例未列。':'固定甘平再看其他维度。换例与换列互不改变。',
  bodyText:'山药的肉质、白色与生长地并列在第二册，归经另列脾肺肾。第一册图 355 又把它列在肺中之土，三个问题要分别记录。'+
   (material===0?'<br>'+register(c,'甘草'):''),
  contrast:'第二册的产地文字、形色比类和个人适用性之间没有可直接换算的关系。',refs:'AKGH9A8M、AK7PBHMZ　BKV7ERTK、BKMDKKL9、BK7LZUR7、BK2ZYCU2、'+other[5],
  teachers:[original('R18',r,'教师 · '+item.rows[r].from)],
  quiz:['固定甘平时，能据这一列断定七例都列脾吗？',['能','还需查归经'],1,'性味相同，书中所列归经仍有差异。'],
  ...across([reading('定位山药 · 图 355',41,{chartNo:0,organ:3}),reading('回到两两比较',24,{tab:1,left:1,right:material===1?0:material,reveal:shared?2:1})])}
}
const namesInText=[
 ['紫苏','图 418 只列紫苏。释文指向全紫苏，先留图名。','AKWCLULG、AKTR3M7D'],
 ['全紫苏','同时取茎和叶，才是这里所说的全紫苏。若只取叶，应另查相应记录。','AKTR3M7D'],
 ['紫苏叶','原归经表明确指叶。第二册另称苏叶，提到叶的升散取象。','AKTR3M7D　BKJ6AQ2X'],
 ['苏梗','茎枝另称苏梗。原归经表的叶条不可移入。','AKTR3M7D　BKJ6AQ2X'],
 ['苏子','第二册另论子实，与叶所取方向不同。','BKJ6AQ2X']
]
function nameView({candidate},c){
 const [name,note,where]=namesInText[candidate],record=c.herbs.紫苏叶
 const xy=[[160,32],[160,114],[55,211],[160,211],[265,211]]
 const art=line(160,51,160,94,gold)+text(215,73,'释文限定',gold,13)+line(160,133,55,188,mint)+line(160,133,160,188,mint)+
  text(256,157,'另读子实',blue,13)
 return {title:'名称候选 · '+name,
  plot:figure('分清全紫苏、叶、梗和子',254,art,xy.map(([x,y],i)=>[x,y,'candidate',i,namesInText[i][0],candidate===i,95]))+
    compare(where,note,'原归经表 · '+record.source,candidate===2?register(c,name):'保留紫苏叶条。此候选不继承其归经。'),
  caption:'连线区分图名、释文和部位。苏子另列，未列入茎叶组合。',
  bodyText:c.herbSources[record.source].locator+'。点选名称，只改变对读位置。原资料的名称和归经一直保留。',
  contrast:'名称相似时先列候选，连线不表示替换关系。',refs:'AKWCLULG、AKTR3M7D　BKJ6AQ2X、BK2PUKP7、BKDB5K8U、BK33KLPV、BKYQ47JT',
  quiz:['图名“紫苏”可自动接入紫苏叶的原表编号吗？',['直接接入','先核对范围'],1,'作者限定全紫苏，原表说明为叶。'],
  ...across([reading('回图 418 的肺位',41,{chartNo:3,organ:3}),reading('部位取象',24,{facet:5})])}
}
const trails=['R17','R32','R33']
function counter({trial,argumentNo,facet},c){
 const t=c.bookLessons.get(trails[trial]),r=t.rows[argumentNo]
 const [name,kind,story,bound,page]=c.facets[facet]
 const x=i=>160+(i-(t.rows.length-1)/2)*77
 return {title:t.title+' · '+r.from,
  plot:row('教师材料','trial',['皆与多','观察与设想','舍去候选'],trial)+
   figure('选一行论证',103,line(x(0),40,x(t.rows.length-1),40,ink)+text(160,82,r.kind,mint),
    t.rows.map((_,i)=>[x(i),39,'argumentNo',i,'第'+(i+1)+'行',i===argumentNo,71]))+evidence(t,argumentNo)+
   row('另外挑一个观察维度对照','facet',c.facets.map(a=>a[0]),facet,4)+compare(name,kind,'另例',story),
  caption:['对读轻重与实际质地。概括从“皆”缩到“多”。','读清解释在观察之前还是之后，个例还需另查。','寒热条件一变，作者舍去了原候选。'][trial],
  bodyText:r.from+' · '+r.verb+' · '+r.to+'。'+bound,
  contrast:'教师材料和下方的维度例子各有出处。取象提供解释或疑问，无从单凭它推出疗效。',refs:cite(r.bids)+'　Ⅱ '+page,
  teachers:[original(t.id,argumentNo,'教师 · '+r.from)],quiz:['作者为何把“皆”缩到“多”？',['概括存在例外','所有花都相同'],0,'轻重、部位、气味等条件还要合读。'],
  ...across([reading('同一维度 · '+name,24,{facet}),reading('重新检验取象条件',26,{tab:3})])}
}
export const medicineLesson={
 version:41,initial:{tab:0,chartNo:0,organ:3,material:1,dimension:0,candidate:0,trial:0,argumentNo:0,facet:3},
 change(s,k,n){if(k==='trial')s.argumentNo=0;s[k]=n},
 render(s,c){
  const labels=['五脏药象组','甘平七例','名称候选','反例与合参']
  return {controls:tabs(labels,s.tab),subject:labels[s.tab],...[chartView,sweetView,nameView,counter][s.tab](s,c)}
 }
}
