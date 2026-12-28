import {row,figure,text,line,circle,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,mint,blue,ink,gold} from './timeAtlasSeminarKit.js'
import {disc} from './timeAtlasBookScales.js'

// 轨号按课堂三问，材料按原书叙述排序。空白只指当前材料未交代。
const tracks=['生成','采集','用时说']
const records=[
 ['生成一例',0,'冬末、春、夏','引《本草问答》以夏枯草的生、长、枯举例，论生成之时。','BRA364WF BRJSVRB7 BRZHZCSR'],
 ['两图的引文',2,'四时两读','BRH567NQ 借时令谈顺与逆。两图分别标方向词与寒温词。','BRW8NYWZ BRH567NQ BR22NPEY BRUWY29N'],
 ['五味一段',2,'另列长夏','BR6349NC 是五味与季节的另一段转引，分栏数也变了。','BR6349NC'],
 ['采药一节',1,'论时未定季','题名下的引文提到产地、部位和时候，没有给本题某一株的采集日期。','BRL7XLHK BR3EXNZ8'],
 ['沈括辨例',1,'以物候辨','作者引沈括讨论辨识与物候，质疑用固定月份概括不同材料。','BR96BZHP'],
 ['另册辨句',2,'引申另标','ARFPF2HH、ARZW6EHN 都转述欲解时。由此再讲时机是作者引申，应与引句分列。','ARFPF2HH AR96VMDJ ARZW6EHN']
]
const choose=i=>row('选一段，检查它能回答什么','sourceNo',records.map(a=>a[0]),i,2)
function ledger(index,arrange){
 const [,,value]=records[index]
 return figure('三轨中只亮当前段所谈的一轨。横杠表示未载',202,
  (arrange?[0,2,1]:[0,1,2]).map((k,j)=>{
   const y=36+j*64,on=records[index][1]===k,tone=on?gold:ink
   return text(43,y,tracks[k],on?gold:blue,16)+line(84,y,140,y,tone,2)+circle(140,y,5,tone,on?tone:undefined)+text(232,y,on?value:'—',on?gold:blue,15)
  }).join(''))
}
function classify({sourceNo:i,arrange},c){
 const [label,track,,note,bids]=records[i]
 return {title:label+' · '+tracks[track],controls:choose(i)+row('只换轨道次序','arrange',['课堂三问','书中次序'],arrange,2),
  plot:ledger(i,arrange)+compare('本段所问',note,'未载',tracks.filter((_,k)=>k!==track).join('、')+'的具体记录留空。'),
  caption:'第二册先讲生成，再讲用药法时，最后讲采药法时。最后一题另引第一册。横线只表示本段没给出该项。',
  bodyText:note+' '+c.facets[9][2],contrast:'不同引文彼此独立。只作传统文献分类，不提供采收方法、饮食禁宜或用药时点。',
  bids:'BRENYP7V BRL9GE6N '+bids,teachers:[original('Q12',0),original('R32',3)],
  links:[track===2?(i===5?reading('核对引号内外',59,{tab:3}):reading('同季节换图',63,{tab:1,sourceNo:i,arrange})):reading('另问草木的部位',62),reading('回药象时间维度',24,{facet:9})],
  quiz:['“'+label+'”在这里归哪一轨？',tracks,track,note]}
}
const seasons='春夏秋冬',positions=[[43,135],[160,35],[277,135],[160,235]]
function dual({season:j,graph:i}){
 const season=seasons[j],move='升浮降沉'[j],temperature='温热凉寒'[j]+'与'+'凉寒温热'[j]
 const pins=positions.map(([x,y],k)=>[x,y,'season',k,seasons[k]+'<strong>'+(i?'温热凉寒'[k]+'／'+'凉寒温热'[k]:'升浮降沉'[k])+'</strong>',j===k,79])
 return {title:season+' · 图 '+[434,320][i]+(i?' · 寒温对举':' · 升降浮沉'),
  controls:row('锁定季节，交换关系','graph',['图 434 · 顺','图 320 · 逆'],i,2),
  plot:figure('两幅古籍引文图的方位，左春上夏右秋下冬。仅作字词对照',270,disc(160,135,61,7),pins)+
   compare('图 434 · '+season,move+'，方向词','图 320 · '+season,temperature+'，一对寒温词'),
  caption:'保留两图的原方位。顺、逆据 BRH567NQ 引文。图 320 的图题写“通”，释读另列。',
  bodyText:i?'季节气候词和相对的寒温词成对出现。题名和引文分别核查。':'此图以四个方向词分列四季。对读图 320 时只保留季节，不保留解释。',
  contrast:'两图只供读字辨义，未加载当前节气、位置或实际天气。另读 R12 时已经换了问题。',
  bids:'BRH567NQ BR22NPEY BRUWY29N',teachers:[original('Q12',i?1:0),original('R12',0)],
  links:[reading('四象与四时 · '+season,32,{scale:3,spoke:[3,6,9,0][j]}),reading('另一张图 · 保留'+season,55,{season:j})],
  quiz:['换到另一幅图后，本题保留什么？',['季节','同一解释'],0,'同一季节有两套关系词，不能跨图照搬。']}
}
const contexts=[
 ['地候','地域、土壤与水分等是另一组问题。','BR4BQQ66 BRS7WQ5E BRA2V8WQ'],
 ['加工','炮制作为另一维度。这里只辨标题和所问。','BRXKZQ2X BRPF3PBC'],
 ['配伍','写到配伍，论述对象从一物移到配合。','BRVJ87CM BRJQY88M']
]
function separate({sourceNo:i,arrange,dimension:j,expand},c){
 const [name,note,bids]=contexts[j],facet=c.facets[10+j]
 const [label,track,,,ids]=records[i]
 return {title:label+' · 旁读'+name,controls:choose(i)+row('固定所选段，单独换题','dimension',contexts.map(x=>x[0]),j,3)+
  row('切换旁证','expand',['只读选段','加读另段'],expand,2),
  plot:ledger(i,arrange)+compare('原轨保留',tracks[track]+' · '+label,expand?'另段 · '+name:'旁证未展开',expand?note:'—')+
   (expand?evidence(c.bookLessons.get('Q12'),0):''),
  caption:'换地候、加工或配伍只改变下方的对照。三条时间记录仍只据原段。',
  bodyText:(expand?facet[0]+' · '+facet[1]+'。'+facet[3]:'未展开的旁证不参与解释。')+' 当前仍在'+tracks[track]+'轨。',
  contrast:'另段给出的是另一种观察角度，不能给当前例子添产地、工序、时间或配伍记录。',
  bids:ids+(expand?' '+bids:''),teachers:[original('R17',2),original('R33',2),original('Q12',0)],
  links:[reading('查原药象维度',24,{facet:10+j}),reading('诸象合参 · '+name,41,{tab:3,facet:10+j})],
  quiz:['另段说到地候能填上本段缺的时点吗？',['可以','不能'],1,'异段不自动补值。']}
}
export const materiaTime=workshop(63,{sourceNo:0,arrange:0,season:0,graph:0,dimension:0,expand:0},
 'PBRENYP7V PBRW8NYWZ PBRL7XLHK PBR4BQQ66 PBRXKZQ2X',[['三条轨道',classify],['两图对读',dual],['单换条件',separate]])
