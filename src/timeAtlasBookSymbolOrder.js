import {row,group,pick,figure,text,path,line,compare} from './timeAtlasStudyKit.js'
import {inquiry,ledger,arrow,tag} from './timeAtlasSeminarInquiry.js'
import {gold,mint,ink,blue,reading} from './timeAtlasSeminarKit.js'
import {yinBandAt} from './timeAtlasBookSixYin.js'

// The first bit is the lower stroke throughout the Yi lessons.
const names=['太阴','少阳','少阴','太阳']
const organs=[...'肝心脾肺肾']
const targets=[4,0,3,1],moments=['夜','晨','昏','昼']
const stroke=(x,y,n,t)=>path('M'+x+' '+y+(n?'h92':'h36 m20 0 h36'),t,8)
function pair({bits:k,phase:i},c){
 const lo=k>>1,hi=k&1,swap=hi*2+lo
 const count=c.yi.count(String(lo)+hi),mixed=count===1
 const target=targets[k],name=names[k]
 const results=!i&&mixed?'少阳或少阴':name
 const terms=[
  '把两画暂当作两枚筹码。只知道各有一画时，先保留两个名称。',
  '从下往上叠。下画说明从哪一面说起，上画用于讨论接下来的趋向。',
  ['同为阴画，借夜深解释阴盛。','下阴上阳，借天将明说阳渐长。','下阳上阴，借日渐暮说阴渐长。','同为阳画，借白昼解释阳盛。'][k]
 ]
 const counts=tag(77,40,'阴画 '+(2-count),blue,121)+tag(243,40,'阳画 '+count,gold,121)
 const art=i?[lo,hi].map((b,j)=>{
   const y=152-63*j
   return text(32,y,j?'上':'下',blue)+stroke(71,y,b,b?gold:mint)+
     text(236,y,j?(mixed?(b?'阳渐长':'阴渐长'):(b?'同为阳':'同为阴')):b?'起于阳':'起于阴',b?gold:mint)
 }).join(''):text(160,100,mixed?'两个次序都可能':'两画相同，互换无差',mint)
 const graph=figure('构成、起点、趋向分开看',i?200:136,counts+art)
 const links=[reading('同盘换刻度',32,{tab:0}),reading('看四时的图面',55,{tab:0,season:[3,0,2,1][k]})]
 const ids=['AR27FSQA ARN825KH ARKN566L','ARX9635E ARSERXGU ARCZDKQT ARSQYR3N ARR4TLD8',
    'ARH68HFV ARPVFY5W AR3X99N6 AR7KWPDM '+['ARCZDKQT','ARTPTZZ3 AR7J5NVT','ARK56EDQ ARU6WAHY','AR27FSQA'][k]][i]
 return {title:'两画 · '+results,controls:row('分三步读','phase',['只数画','叠两画','看趋向'],i)+
   (i?row('先取下画','lower',['阴','阳'],lo,2)+row('再取上画','upper',['阴','阳'],hi,2)+
      group('保持数量',pick('exchange',swap,'上下互换')):row('只给多少','total',['两阴','各一','两阳'],count)),
  plot:graph+compare('只按数量',mixed?'有两个候选':name,'现在可读',results)+
   (i===2?ledger([['取象',moments[k]+' · '+organs[target],terms[i]],['从四到五','脾另有一问，不靠添一画。']]):''),
  caption:'按观络卦画，先下后上。计数不使用体内单位。',bodyText:i||mixed?terms[i]:'两画相同，只有一种叠法。',
  contrast:'数量与位置只用于解释符号。取象不能测定脏器的状态。',bids:ids,rows:[],more:'Q23 Q24',
  links,quiz:!i?['只看现有计数，可能的叠法有几种？',['一种','两种'],Number(mixed),mixed?'把上下互换，仍各是一画。':'两个符号相同，交换不产生新组合。']:
    ['下画是哪一种？',['阴','阳'],lo,'从下向上读，先看最早安放的一画。']}
}
const analogies=[
 [['震','雷动','以向上发动解释疏泄。'],['巽','风行','从向外铺展看升发。']],
 [['离','火','按此组取象联系心与火。']],
 [['坤','承载','从受纳、运化取土象。另有胃配艮的说法，胃与脾分开读。']],
 [['乾','天高','取高处以及气的统摄。'],['兑','水泽','由泽的水和开口追问宣发与行水。']],
 [['坎','水','从五行配属问肾与水。']]
]
function focus({organ:i,lens:j,layer},c){
 const topics=c.bookLessons.get('variants').rows,which=[2,-1,-1,0,1][i],o=organs[i]
 const options=analogies[i],t=options[j]||options[0],bits=c.yi.bits[t[0]]
 const rows=i===3?[0,1,2,3,6]:i===4?[4,7]:i===0?[5,8]:[]
 let detail=which>=0?compare('转引所用 · '+o,topics[4+which].to,'按语取舍 · '+o,topics[7+which].to):
   i===2?compare('这里的至','理解为两向出入的交接处。','另问太阴','讲阴盛时，作者另用太阴。'):ledger([['两画均阳','从太阳联系心。']])
 const note=['肝的藏血可从体读，疏泄可从用读。换取象时，可问刚与柔如何兼看。','此处借阳盛解释心。','至说的是交接。不能按计数在两画之外再加一阴。','肺的四象归类与经脉的命名各有问题。手太阴肺经仍按原经名查。','把转述与作者的选择分栏，不能用后一栏改写前一栏。'][i]
 let ids='ARPVFY5W AR3X99N6 AR7KWPDM BRVBXVNW '+['AR7J5NVT BR4HTSUB','','ARCS9V3G','ARU6WAHY ARP5A2TV ARD82B78 BR6KW64D',''][i]
 if(which>=0)ids+=' '+topics[7+which].bids.join(' ')
 if(layer){
   ids+=' ARJPYGPR '+['ARYV4B9S BR4HTSUB','','ARZM5W2A',j?'ARFKN274 BRECCYLE BR6KW64D':'ARCX6UMX AR36L8QL BRECCYLE BR6KW64D',''][i]
   const tri=[...bits].map((b,k)=>stroke(35,119-36*k,+b,k===0?gold:mint)).join('')
   detail=figure('一次只取一个理由，右侧始终保留同一脏',157,
    tri+text(81,17,t[0]+' · '+t[1],gold)+arrow(142,83,193,83)+tag(253,83,o,mint,96))+
    ledger([['取义',t[2]],['回到原问题',note]])+detail
 }
 if(i===3){
   ids+=' BRQCWHFL BRE9QGP2 BRECCYLE'
   detail+=compare('题与文待校','一处题名指向脾，邻近行文谈肺。','另据','用谈肺的文字核对乾与兑，不借有疑问的题名表决。')
 }
 return {title:o+' · '+(layer?t[0]+'的取义':'辨用字'),controls:row('固定同一脏','organ',organs,i,5)+row('换一层','layer',['转述与说明','再看配卦'],layer,2)+
    (layer&&options.length>1?row('只换所取的特点','lens',options.map(a=>a[0]+' · '+a[1]),j,2):''),
  plot:detail,bodyText:layer?t[2]+' '+note:note,caption:'四象在前一站用两画。八卦用三画，换一卦不会增加一个脏。',
  contrast:'本课只标示某段采用的归类和理由，异说保留各自的范围。',bids:ids,rows,more:(i===0?'F01 ':i===3?'F10 ':'')+'variants',
  links:[reading('回到本脏的五行兼性',20,{organ:i}),reading('另读手掌八卦',30,{tab:4}),i===3&&reading('太阴作经名',59,{termNo:3,limb:0})],
  quiz:i===2?['至阴的至在这里怎么读？',['交接','多一阴画'],0,note]:
   ['选择不同取象，刚才锁定的脏会变成两个吗？',['会','不会'],1,'换的是观察角度，不是对象数。']}
}
const places=[...'初二三四五上']
const storage=['命门','肾','肝','脾','心','肺'],hollow=['膀胱','大肠','小肠','胆','胃','三焦']
const locations=['ART3XGZ4','ARKQMYSM','ARAA4NHL','ARUY6TNM','ARGS6BRP','ARUTMF6H']
function column({at:i,col:j},c){
 const band=yinBandAt(c,i),v=[storage[i],hollow[i],band.name],labels=['六藏','六腑','六阴经']
 const pins=places.map((k,h)=>[34+h*50,45,'at',h,k,h===i,46])
 const graph=figure('固定一个爻位，分别读列名',263,
  text(160,12,'从初至上',blue,12)+v.map((t,h)=>{
   const y=103+58*h,tone=h===j?gold:mint
   return text(45,y,labels[h],tone)+line(80,y,107,y,ink)+tag(206,y,t,tone,186)
  }).join(''),pins)
 const why=['本列列藏。初位有命门，不得因此改写经脉名。','本列另列六腑。可以比较位置，不能沿用六藏的名字。','上下肢各取三条阴经。经名可返回分带课查侧别，前两栏没有经线。'][j]
 return {title:places[i]+'爻 · '+labels[j]+' · '+v[j],controls:row('只高亮一列','col',labels,j),
  plot:graph+compare('本次所指',v[j],'定位范围',j===2?'经脉可另查局部':'无体表位置'),
  bodyText:why,caption:'三个问题共用一个位置选择器。换爻时三行各按自己的次序更新。',
  contrast:'同位不代表同一种结构，六藏一列也不能补进心包来凑经名。',bids:'ARVT75HU AR3AKFWB '+locations[i]+' AR928Q8E ARP5A2TV ARD82B78',
  rows:[],more:'R38',links:[reading('核对同一爻的局部分带',52,{at:i}),reading('同名再问',59,{termNo:[4,5,3][i%3],limb:band.limb})],
  quiz:['该位的'+labels[j]+'一项是？',v,j,why]}
}
export const symbolOrder=inquiry(80,{bits:1,phase:0,organ:3,lens:0,layer:0,at:0,col:0},'PAR27FSQA PARX9635E PARH68HFV PARCZDKQT PARGMEE7N PARCX6UMX PARVT75HU PARUTMF6H PBRVBXVNW PBRQCWHFL',
 'R20.0 R20.1 R20.2 variants.4 variants.5 variants.6 variants.7 variants.8 variants.9',
 [['两画',pair],['同一脏',focus],['锁定一爻',column]],(s,k,n)=>{
  if(k==='lower')s.bits=n*2+(s.bits&1)
  else if(k==='upper')s.bits=(s.bits&2)+n
  else if(k==='total'||k==='exchange')s.bits=k==='total'?[0,1,3][n]:n
  else{
    if(k==='tab'&&n===1&&s.tab===0&&s.phase===2)s.organ=targets[s.bits]
    if(k==='tab'&&n===1&&s.tab===2&&s.at===5)s.organ=3
    if(k==='organ'||k==='tab')s.lens=0
    s[k]=n
  }
 })
