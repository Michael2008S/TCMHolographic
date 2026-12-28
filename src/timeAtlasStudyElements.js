import {names,body,row,group,linked,figure,text,line,circle,polar,compare,color} from './timeAtlasStudyKit.js'
import {phases,stems} from './timeAtlasCycles.js'
import {organs} from './relations.js'

import {roleFor} from './timeAtlasStudyRelations.js'

// Five different readings of one organ. The outer index stays fixed when
// changing the analogy. These are the author's examples, never new graph edges.
export const inside=[
 ['疏泄升发|以条达、疏畅为肝木的基调。','刚与动|从肝的刚性和易动处读火。','升与运|肝升与脾胃运转互助，从生化一面取土。','下行|同说疏泄，取向下的方向时又可类金。','藏血藏魂|藏应冬，取水的封藏之性。'],
 ['血脉通畅|由畅达想到疏泄，从通行一面借木。','搏动|由心的节律与血色取火。','思与生化|识神有思虑，心血又赖生化，从这两点取土。','内敛|书中用元神的清静内守取金。','清静与血|就元神之静、血之属阴再取水象。'],
 ['升清|从升的方向联系肝木。','喜暖|从运化等活动对阳气的依赖取火。','运化|土有生化和承载之意，书中以土说明运与化。','统摄|就统血中收摄的一面取金。','液与藏|从血为液、意有藏的含义取水。'],
 ['宣发向上|从宣发之升，想到木的升扬。','宣发向外|从宣发之散、气的温煦，再取火象。','治节|节律如四季轮转，书中借土载四行来读。','肃降|肃降带有收敛之意，这是书中说的肺金基调。','行水|由通调水道与行水再取水象。'],
 ['生长|从生长发育中的生发取木。','水中寓阳|作者借坎卦中间的阳爻解释肾阳。','生化|同说生长发育，改从生化的一面取土。','纳气|由下纳、收摄的方向取金。','封藏|藏精、藏志、纳气从藏来读，另有主水之义。']
]
const others=['肺降与肝升相配','肺朝百脉，可与心行血合读','肝升可以助脾升','脾土生肺金','后天与先天相养']
const pages=['AKXXSRRT、AKQLZ2EW','AKQLZ2EW、AKGQVXY2','AKGQVXY2、AK5ZP7UZ','AK5ZP7UZ','AK5ZP7UZ、AKGH9A8M']
export const axes=[
 ['五性','曲直 炎上 稼穑 从革 润下','木有屈伸，火向上，土可耕获，金可随加工改形，水润而下。“从革”讲可变形，“收”另属五化。'],
 ['五音','角 徵 宫 商 羽','此栏列传统音名，读“徵”为 zhǐ。表达方式另看五声。'],
 ['五味','酸 苦 甘 辛 咸','此处只作五行归类。药书讲味时还有由作用推求的说法。'],
 ['五色','青 赤 黄 白 黑','传统色名与屏幕配色分开，不能据此判断人的状态。'],
 ['五化','生 长 化 收 藏','在生长收藏之间单列化，由土来讲转化。'],
 ['五气','风 暑 湿 燥 寒','五栏表里用暑。时序的六气还分君火、相火，不能逐栏替换。'],
 ['五方','东 南 中 西 北','四方加中央。图上点位便于选择，不标方位和身体左右。'],
 ['五季','春 夏 长夏 秋 冬','表中单列长夏。另有土寄于四季之末的说法，分法不同。'],
 ['五脏','肝 心 脾 肺 肾','这里只读五脏常配的五行。各脏功能还可再分。'],
 ['五腑','胆 小肠 胃 大肠 膀胱','按五栏列举。讲六腑时另有三焦。'],
 ['五体','筋 脉 肉 皮毛 骨','肉在藏象课中也称肌肉。另两条线索是在窍和其华。'],
 ['五官','目 舌 口 鼻 耳','从在窍读，和五体分列。'],
 ['五志','怒 喜 思 悲 恐','这是情志的配列。五神中的志另有所指。'],
 ['五液','泪 汗 涎 涕 唾','涎、唾在这张表分列于脾与肾。'],
 ['五声','呼 笑 歌 哭 呻','这里列声音表达，和宫商角徵羽分开。'],
 ['五变','握 忧 哕 咳 栗','握指握持，忧指忧虑，哕为呃逆一类的古称，咳指咳嗽，栗指战栗。仅供读表，不能反查诊断。']
].map(([key,value,note])=>[key,value.split(' '),note])
const byName=names.map((k,i)=>k+phases[i])
const modes=['五脏互藏','生克制化','十六类象','十干两读']
const ties=['相生','相克','相乘','相侮','制化']
const lessons=[
 '相生从资助和生发读，顺外圈一位。生也有条件，书中借木生火、火盛反耗木，提醒留意双方怎样变化。',
 '相克说制约，跨过一位。书中用金削繁枝说明，制约有时恰能助长成材。',
 '相乘沿相克的方向读，强调一方过强或另一方过弱，原来的制约过了度。书中举木乘土。',
 '相侮沿通常相克的反方向读。比如金本克木，木反侮金。乘与侮要先辨方向。',
 '制化合看生与克。沿两段相生看资助，再跨一步看制约。生中可以有限制，克也能成全变化。'
]
const cautions=[
 '取某一功能再分类。没有引入另一脏来制约它。',
 '书中另借纳音举例。剑锋金可削木，换作金箔则未必。这是作者解释条件的比喻，不能用生年推断个体健康。',
 '选择任一行名，再点图中的五项。这里按传统类比归类，同列不代表两者互为因果。',
 '前者每两干同配一行，后者隔五干同运。按语境查表，研习不改变时序所选的年。'
]
const quizzes=[
 ['说肺行水是“金中之水”，这里变了什么？',['肺的归类','观察的功能'],1,'肺仍属金。再就行水取水象，讲的是同一脏。'],
 ['木乘土与木克土相比，方向怎样？',['相同','相反'],0,'相乘取制约过度。相侮才逆着原本的相克方向。'],
 ['“商”和“哭”依次归入哪两栏？',['声、音','音、声'],1,'金这一列的五音为商，五声为哭。'],
 ['甲用于年干定运时取哪一行？',['木','土'],1,'甲己同属土运。甲配胆木见另一张表。']
]
const loc=i=>polar(i,5,115,160,143)
function wheel(key,selected,labels,center,detail,edges=[]){
 let svg=circle(160,143,115,'#477a76','none')
 for(let i=0;i<5;i++)svg+=line(...loc(i),...loc(i+2),'#386665',1,'stroke-dasharray="3 4"')
 for(const [i,j,c] of edges){
  const [x,y]=loc(i),[a,b]=loc(j),dx=a-x,dy=b-y
  const len=Math.hypot(dx,dy),u=dx/len,v=dy/len
  const X=a-48*u,Y=b-48*v
  svg+=line(x,y,X,Y,c,3)
  for(const d of [-6,6])svg+=line(X,Y,X-8*u+d*v,Y-8*v-d*u,c,3)
 }
 svg+=circle(160,143,44,'#518c84')+text(160,131,center,'#f5cc88',16)+text(160,156,detail,'#ddf1e6',14)
 return figure(center+' · '+detail,270,svg,labels.map((v,i)=>[...loc(i),key,i,phases[i]+'<strong>'+v+'</strong>',i===selected,88,color(i)]))
}
function render({tab,organ:i,inner:j,tie,axis,stem}){
 let controls=row('选择问题','tab',modes,tab,2)
 const base={quiz:quizzes[tab],contrast:cautions[tab],subject:modes[tab]}
 if(tab===0){
  const items=inside[i].map(k=>k.split('|'))
  const label=phases[i]+'中之'+phases[j]
  return {...base,controls:controls+row('先固定一脏','organ',byName,i,5),
   scene:body(i),title:names[i]+' · '+label,subject:byName[i],
   plot:wheel('inner',j,items.map(k=>k[0]),byName[i],label),
   caption:'点外圈，看同一脏的不同功能怎样取象。虚线仅作索引。',
   bodyText:items[j][1]+' '+(i===j?'这一项讲本行的基调。':base.contrast),
   contrast:'换一个问题，若谈他脏影响，可读作“'+others[i]+'”。这里才涉及脏与脏的联系。',
   related:group('换一层读',linked(0,roleFor(i,j).label)+linked(1,'固定例 · 鱼际的两层配属')),
   links:[{version:13,selection:roleFor(i,j).selection,why:'从兼性回读相关主职'},{version:19,selection:{},why:'另看鱼际的经与穴配属'}],
   refs:'AKWF35UE、AKXXSRRT、'+pages[i]+' · 五脏互藏为作者的探讨'}
 }
 if(tab===1){
  const k=(i+1)%5,m=(i+2)%5,to=tie===0?k:tie===3?(i+3)%5:m
  const green='#91e3bc',gold='#fdc17e',triple=tie===4
  const label=phases[i]+['生','克','乘','侮','制'][tie]+phases[to]
  const edges=triple?[[i,k,green],[k,m,green],[i,m,gold]]:[[i,to,tie?gold:green]]
  return {...base,controls:controls+row('关系与条件','tie',ties,tie,5),
   plot:wheel('organ',i,names,phases[i]+'起',label,edges),
   caption:triple?'青色两段相生，金色一段相克。点一行换起点。':'点一行换起点，亮箭头表示所选的关系。',
   scene:body(i,to),title:label+' · '+ties[tie],
   bodyText:(triple?phases[i]+'生'+phases[k]+'，'+phases[k]+'生'+phases[m]+'，'+phases[i]+'又克'+phases[m]+'。':'')+lessons[tie],
   refs:'AK5UAKDA、AKTZJLG9、AK7VTN4W、AK3WHVGL、AKWJM47E、AKFV9H9N、AKERZUC5、AKDPW79T、AKZV855X、AKSCNXU4、AKXGX6YP · 正五行与纳音举例'}
 }
 if(tab===2){
  const [name,values,note]=axes[axis]
  return {...base,controls:controls+row('换行时保留所选的五行','axis',axes.map(a=>a[0]),axis,4),
   plot:wheel('organ',i,values,name,phases[i]+' · '+values[i]),
   caption:'从图上选一行，可把同列的十六项串起来读。',
   title:name+' · '+phases[i]+'配'+values[i],bodyText:note,
   contrast:base.contrast+'<br>'+axes.map(([k,v])=>k+' · '+v[i]).join('　'),
   refs:'BKNMU9CC · 表 344'}
 }
 const a=Math.floor(stem/2),z=organs[a][stem%2?0:2],g=stems[stem],annual=phases[(stem+2)%5]
 const pair=stems[stem%5]+stems[stem%5+5]
 return {...base,controls:controls+row('同一个天干，换两种问法','stem',[...stems],stem,5),
   plot:figure(g+'配'+z+'，年干属'+annual+'运',190,
    line(160,47,75,131)+line(160,47,245,131)+circle(160,40,32,'#a8e8db')+text(160,40,g,'#edd7ac',23)+
    [[75,'脏腑',z+' · '+phases[a]],[245,'岁运',pair+' · '+annual]].map(([x,k,v])=>
     circle(x,131,52,'#427677')+text(x,114,k)+text(x,144,v,'#f5cc88',17)).join(''))+
     compare('脏腑配干',stems[2*a]+'配'+organs[a][2]+'，'+stems[2*a+1]+'配'+names[a],'岁运配干',pair+'年属'+annual+'运'),
   caption:'先看枝条上的问法，再读配属。',title:g+' · '+z+phases[a]+'与'+annual+'运',
   bodyText:g+'配'+z+'，按'+(stem%2?'阴干配脏':'阳干配腑')+'来读。若用年干求岁运，取'+pair+'这组。即便两边偶有相同的字，依据仍各自独立。',
   refs:'BKCS2LMV · 表 313，AKK4EX7F、AKRC69VR、AKWC9U8X、AK7D4GVD、AKHQQZLL、AKATUKXN、AKSLA629、AK6J6XN6、AK4WK5SJ、AK7CQFU4、AKXZKLKC、AKBBZSSK'}
}
const words={'五脏互藏':{},'生克制化':{tab:1,tie:4},'五行生克制化':{tab:1,tie:4},'五行乘侮':{tab:1,tie:2},'五行归类':{tab:2},'十干配脏腑':{tab:3},'甲为什么属土':{tab:3}}
axes.forEach(([k],axis)=>{if(!['五脏','五志'].includes(k))words[k]={tab:2,axis}})
inside.forEach((items,organ)=>items.forEach((_,inner)=>words[phases[organ]+'中之'+phases[inner]]={organ,inner}))
export const elements={name:'五行互藏',version:20,initial:{tab:0,organ:3,inner:4,axis:0,stem:0,tie:4},words,render}
