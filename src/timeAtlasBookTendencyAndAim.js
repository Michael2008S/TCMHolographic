import {figure,row,names,text,circle,line,path,body,compare} from './timeAtlasStudyKit.js'
import {inquiry,fork,ledger} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'

const sets=[
 [['体用','藏与疏','藏血谈所依，疏泄谈作用。体与用各有侧重，不能二选一。','BRRA8NJN AR7J5NVT'],
  ['生升','生机','升着眼方向，生着眼出新。只说向上，少了生发的含义。','BRMTZ69S AR7J5NVT'],
  ['刚柔','有保留','把刚概括为常态是否妥当？作者认为偏态时刚的一面更突出，常态还须考虑柔。','BRW3ZGHA BR2RGE5D BR4HTSUB']],
 [['本性','炎上','从火的取象说趋势。没有问上下如何相济。','BR6TGPEH'],
  ['所宜','宜降','换问高处怎样与低处相交，答案转到宜降。这个条件不能倒推火的本性。','BR6TGPEH BRPT9GMP'],
  ['通明','两层','谈脉，要看能否通行。谈神，重在清明。两者不以一条升降线概括。','BRDWXWV4']],
 [['相对脾胃','喜燥','与胃相比较，给脾胃分别说燥、润。相对的偏好还要有条件。','BRWBNRPX'],
  ['推到极端','反例','若由喜燥推出越干越好，土地干到不能生长便成了反例。','BR8TVDYY'],
  ['所宜','温润','问题变为怎样利于生长，作者选温润。不能据此抹去脾胃相对喜恶的讨论。','BRRXHS4P BR8TVDYY']],
 [['看位置','华盖','取覆盖在上之意，讨论的是位置及从上向下的分布。','BRM28Y62 ARU6WAHY'],
  ['看易受','娇脏','从门户与外界相接的条件，作者解释为什么易受影响。','BRJ3MK3D'],
  ['看职责','卫外','需要防守与容易受扰可以并存。职责、处境和位置分属三个问题。','BRHW4XMB BRJ3MK3D']],
 [['总称','闭藏','先从收藏和固密来理解，再问具体指什么。','BRK7LXK7'],
  ['展开职分','有度','作者还举纳气、主水与有节制的开放为例。闭藏不能理解成一概不出。','BR45977H'],
  ['所宜','守位','从闭藏里单取命火一层，问它如何发挥作用。作者在这里强调潜守。','BR5LBMW5']]
]
function compareAims({organ:i,ask:k}){
 const [q,word,why,ids]=sets[i][k]
 const pins=[[52,121],[160,35],[160,121],[268,121],[160,207]]
 const fixed=figure('五脏按五行位置选择，连线仅标相对位置',243,circle(160,121,86,ink)+line(160,60,160,185,ink)+line(85,121,234,121,ink),
  pins.map(([x,y],j)=>[x,y,'organ',j,names[j],j===i,68]))
 const links=[reading('本脏生理特性',13,{organ:i,part:1}),reading('同一脏再分五行',33,{organ:i,inner:i})]
 if(i===4)links.push(reading('肾侧的限定',50,{tab:2}))
 if(i===2)links.push(reading('转输与生化',68,{water:1}))
 else links.push(reading('同一脏换外应',55,{tab:2,organ:i}))
 return {title:names[i]+' · '+q+' · '+word,scene:body(i),
  controls:row('在圆图上选脏，再换所问','ask',sets[i].map(x=>x[0]),k),
  plot:fixed+compare('所问',q,'这一问可说',word),
  caption:'只换问题，圆图位置不换。点击另一脏从它的第一问开始。',
  bodyText:why,contrast:'本性、所宜和带有条件的解释不能互相顶替。形体仅作位置参照。',
  bids:ids,rows:i===2?[0,1]:i===1?[2,3]:i===0?[4]:[5],
  more:['F01 F02 R11','','','Z4','Z5'][i],links,
  quiz:['若保留“'+word+'”，应把哪一问一起带回去？',sets[i].map(x=>x[0]),k,why]}
}
function shape({curve:k}){
 const labels=['只知升','作者所说的圆升','作者讨论的直升']
 const trace=['','M160 177 Q56 106 160 44l-12 0m12 0l-4 11','M160 177V44l-7 9m7 -9l7 9'][k]
 const why=['尚未给出怎样升，不能在两种走势中替它选一条。','作者借弧线谈生机，把伸展与回转放在一起。','作者把径直上冲的一端放在偏态中讨论。不能由一个升字推出偏态。'][k]
 return {title:'肝 · '+labels[k],controls:row('固定起点和终点','curve',labels,k,1),
  plot:figure('只在讨论肝的曲直时画解释线',213,circle(160,177,6,mint)+circle(160,44,6,gold)+
   text(160,18,'上方',mint)+text(160,199,'同一起点',mint)+(trace?path(trace,gold,2):text(160,104,'走法待查',blue))),
  caption:'线条是解释性比喻。起点、终点不对应人体内的位置。',
  bodyText:why,contrast:'刚柔只作定性对照。回到五脏圆图，其他脏不沿用这条曲线。',
  bids:'BRMTZ69S'+(k?' BRDWGK9J BR4HTSUB':''),rows:[4],more:'R11 F01',
  links:[reading('另读肝升与脾升',46,{subject:0})],
  quiz:['所留材料支持哪种读法？',['走法未定','伸展中有回转','作者论偏态'],k,why]}
}
function pairs({axis:i}){
 const [title,left,l,right,r,why,bids]=[
  ['肝肺外翼','肝','左升','肺','右降','先看两翼如何配合，别把左升直接改写成脾的职分。','AR5TPMYK ARQMUWWT AR7J5NVT ARU6WAHY'],
  ['心肾相交','心','在上','肾','在下','高低是所处，如何相济是另一问。不能把宜降当作火的本性。','AR5TPMYK BR6TGPEH'],
  ['脾胃中部','脾','升清','胃','通降','中央这一对要放在转输语境中，和外围肝肺另读。','AR5TPMYK BRWBNRPX']
 ][i]
 return {title,controls:row('比较哪一对','axis',['外翼','上下','中部'],i),
  plot:fork('按问题拆开升降关系',title,[[l,left],[r,right]])+ledger([['比较依据',why]]),
  caption:'这里只展开选中的一组。位置不作为气流的实测方向。',bodyText:why,
  contrast:'资料中的方位是取象用的参照，不能拿来判断身体的左右。',
  bids,rows:[4,3,5],links:[reading('中轴与两翼',46,{tab:1}),reading('五脏外应',55,{tab:2,organ:[0,1,2][i]})],
  quiz:['这一对正在讨论什么？',['外围配合','上下相交','中部转输'],i,why]}
}
export const tendencyAndAim=inquiry(75,{organ:1,ask:0,curve:0,axis:0},'PAR7J5NVT PBRBE6UCU PBRDWGK9J PBRQ8JSQ2 PBRAAHAXR PBRNAX435 PBR4HMN7C',
 'R35.2 R35.3 R23.0 circle.0 circle.2 circle.4',
 [['同脏换问题',compareAims],['肝升的曲直',shape],['三对分读',pairs]],
 (s,k,n)=>{s[k]=n;if(k==='organ')s.ask=0})
