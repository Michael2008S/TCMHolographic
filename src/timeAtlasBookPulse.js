import {row,pick,group,figure,text,line,circle,path,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,blue,mint,ink} from './timeAtlasSeminarKit.js'
import {mix,multiple} from './timeAtlasBookSigns.js'
import {stroke} from './timeAtlasBookLines.js'

// 原句的浮、沉是词片。腕部用另一组键记录所问部位，不可用来补词。
const depth=['深浅未记','原句加浮','原句加沉']
const answer=['濡、弱都保留','符合濡例','符合弱例']
function soft({depthWord:d}){
 const drawing=text(160,25,'细 · 软',gold,19)+text(160,66,depth[d],mint,15)+
  [0,1].map(i=>{
   const x=80+i*160,possible=!d||d===i+1
   return (possible?path('M160 86 V102 H'+x+' V122',d?gold:ink,2,d?'':'stroke-dasharray="4 5"'):'')+
    circle(x,160,32,possible?mint:ink)+text(x,160,mix[i][0],possible?gold:ink,20)+
    text(x,219,d===0?'均待深浅':possible?'此例相符':'与原词不同',possible?blue:ink)
  }).join('')
 return {title:'二难 · '+answer[d],controls:row('固定细软 · 只换原文词片','depthWord',depth,d,3),
  plot:figure('只读濡、弱二例，虚线表示候选。深浅未知时不择其一',248,drawing)+
    compare('气势 · 成对例','原段未列','来去 · 成对例','原段未列'),
  caption:'软，原文释为无力。腕部的条件索引不会自动写入这一栏。',
  bodyText:d?mix[d-1][3]+' 本次词片只针对书中这两个例子。':'濡与弱在这两句中同有细软。深浅没有写出时，两者都是候选。另读洪例才会谈气势和来去。',
  contrast:'只对照文字，不凭形容词给人定脉或推断脏病。',bids:'BRXS5L88 BRF9AKHZ',teachers:[original('Q11',4)],
  links:[reading('回看九方面 · 脉位',38,{tab:2,dimension:0}),reading('复核气势缺项',38,{tab:2,dimension:6}),reading('复核来去缺项',38,{tab:2,dimension:7})],
  quiz:['只据当前词片，哪项符合书中这两例？',answer,d,'浮而细软为濡，沉而细软为弱。未给深浅应保留两项。']}
}
const examples=[
 ['弦','琴弦','一难 · 触觉借喻','原句借按弦描写端直而长。“如”提示相似，不能从中读出精确刻度。'],
 ['滑','盘中走珠','一难 · 触觉借喻','作者借走珠表达流利。只拆修辞，不模拟触感。'],
 ['紧','牵绳转索','一难 · 触觉借喻','书中借绳索比喻绷紧。不能仅凭比喻规定力度。']
]
function language({phrase:i,degree},c){
 const simple=i<3,[label,object,heading,desc]=simple?examples[i]:mix[i-1]
 const name=i===5&&!degree?'细□滑':label
 const one=i<=3
 const terms=simple?[label,'如',object]:i===3?['形体大','借波涛','来强去弱']:i===4?['弦','细','数']:['细',degree?'略':'□','滑']
 const plot=terms.map((t,k)=>{
   const x=52+108*k
   return circle(x,67,42,k===1?gold:ink)+text(x,67,t,k===1?gold:mint,15)+
    text(x,143,(simple?['名称','比拟','喻体']:i===3?['形态','气势','来去的强弱']:i===4?['比喻','形态','至数']:['主词','程度','所限词'])[k],blue)
 }).join('')
 return {title:name+' · '+(simple?heading:i===3?'二难 · 一名多征':'三难 · 数名相兼'),
  controls:row('拆开比喻、特征、兼词','phrase',[...examples,...mix.slice(2)].map(t=>t[0]),i,3)+
   (i===5?group('只动程度词',pick('degree',1-degree,degree?'遮住程度词':'补回“略”',!!degree)):''),
  plot:figure('三格用于拆字，不是并列测量值',178,plot),
  caption:'圆的大小不表示指力。洪是一个名称，弦细数是数名相兼。',
  bodyText:i===5&&!degree?'中间一字遮住。可读细和滑，程度保留未知。':desc,
  contrast:'先看“如”字是否借喻，再查一个名带几个特征。“略”是程度词，不增添一种脉名。',
  bids:'BRXS5L88 '+(simple?'BRFGHYEG':one?'BRF9AKHZ':'BRDYMGUQ'),teachers:[original('Q11',5)],
  links:[simple?reading('回到切诊的材料',23,{method:3,clue:7}):reading('原例 · '+label,38,{tab:3,mixed:i-1})],
  quiz:[name+'在这里怎样拆？',['一名借喻','一名多征','多名相兼'],simple?0:one?1:2,'本题只检验原段所举的这一层。']}
}
export const arms=['未记','左','右'],positions=['未记','寸','关','尺'],levels=['未记','浮','中','沉']
export function pulseGrid(j,k){
 const dots=[1,2,3].map(a=>text(37,25+a*55,levels[a],a===k?gold:mint)+text(44+a*76,23,positions[a],a===j?gold:mint)+
  [1,2,3].map(b=>{
    const chosen=a===k&&b===j,x=44+76*b,y=25+55*a
    return circle(x,y,18,chosen?gold:a===k||b===j?mint:ink)+(chosen?text(x,y,'查',gold):'')
  }).join('')).join('')
 return figure('三列部位、三行层次。只指索引，不标身体上的点',232,dots)
}
function locations({arm:i,place:j,level:k,depthWord:d},c){
 const scene=i?multiple({mixed:0,wrist:1,arm:i-1},c,'').scene:undefined
 return {title:'四难 · 部位与层次 · '+(i?arms[i]+'腕':'侧别未记'),
  controls:row('只标腕区','arm',arms,i,3)+row('列 · 部位','place',positions,j,4)+row('行 · 层次','level',levels,k,4),
  scene,plot:pulseGrid(j,k)+
   compare('索引 · '+arms[i],positions[j]+' / '+levels[k],'原句仍为',depth[d]+' · '+answer[d]),
  caption:'腕区沿用原课。若未选侧别，收起腕图。格子可查不表示已取得观察记录。',
  bodyText:'改动左、右、寸、关、尺、浮、中、沉的索引，原句的深浅词不变。只有回到细软页增撤词片，才改变候选。',
  contrast:'九格没有指力、脉值或脏腑标记，不能把一格推及其他部位。',bids:'BRF9AKHZ BRYFRT79',
  teachers:[original('Q11',4)],links:[reading('另读原课腕区说明',38,{tab:3,mixed:2,wrist:Number(!!i),arm:i?i-1:0})],
  quiz:['点选“沉”这一格，能给原句加“沉”字吗？',['可以','不可以'],1,'观察索引和句中的词片分别记录。']}
}
const context=[
 ['季节','weather',['未记','春','夏','秋','冬']],
 ['昼夜','hourBand',['未记','昼','夜','晨','昏']],
 ['饮食','meal',['未记','饱','空腹']]
]
function background(s,c){
 const count=context.filter(([,k])=>s[k]).length
 return {title:'五难 · 观察背景 · '+(3-count)+' 项未记',
  controls:context.map(([label,key,options])=>row(label,key,options,s[key],options.length)).join(''),
  plot:figure('分别补条件。没有记录的背景继续留空',176,context.map(([label,key,options],j)=>{
   const y=32+55*j,i=s[key]
   return text(57,y,label,blue)+(i?line(104,y,193,y,mint):'')+text(247,y,options[i],i?gold:ink,16)
  }).join(''))+evidence(c.bookLessons.get('stomach'),4),
  caption:'上图是书中提到的三个背景问题。下方另读“胃气”一词的脉象义，不能从饱与空腹推得。',
  bodyText:'这是课堂设置的条件。原词仍是“细软”，'+depth[s.depthWord]+'。这些条件均不从时序页或个人资料自动取得。',
  contrast:'补齐背景不能据以还原一次触诊。没有测量曲线、按压强度或诊断。',bids:'BRREVCAB BRV3HWXD',
  teachers:[original('stomach',4),original('Q11',5)],links:[reading('胃气七义 · 脉象',29,{tab:2,meaning:4}),reading('分开时标和节律',54,{cycle:1})],
  quiz:['没写饮食情况，应怎样保留？',['自动判空腹','记作未知'],1,'没有这一项材料。']}
}
const five=[['浮','乾','秋','肺'],['沉','坎','冬','肾'],['洪','离','夏','心'],['缓','坤','四季','脾'],['弦','震','春','肝']]
function pairings({metaphor:i},c){
 const [name,gua,season,organ]=five[i]
 const art=five.map(([,g,t,o],j)=>{
  const y=36+57*j,v=j===i?gold:blue
  return Array.from(c.yi.bits[g],(bit,n)=>stroke(87,y+10-10*n,43,bit,v,4)).join('')+
   text(159,y,g,v)+text(220,y,t,v)+text(281,y,o,v)
 }).join('')
 return {title:'第一册五例 · '+name+'脉',plot:figure('照原列五行，右读卦、时、人',303,art,
   five.map(([word],j)=>[38,36+j*57,'metaphor',j,word+'脉',j===i,66])),
  caption:'沿用图谱卦画。只列本页转引的五例。',bodyText:'在第一册这段比类中，'+name+'脉列'+gua+'、'+season+'、'+organ+'。原次序和字面分别保留。',
  contrast:'引文的类比与第二册的脉象描述分读。不能由卦、季节或脉名判断脏病。',bids:'ARU9N9W6',teachers:[original('Q11',4,'另读切诊范围')],
  links:[reading('换题 · 局部与次序',52)],quiz:['这一行可以推出某脏有病吗？',['可以','仅作比类'],1,'只核对原列材料。']}
}
export const pulseWorkshop=workshop(58,{depthWord:0,phrase:0,degree:1,arm:0,place:0,level:0,weather:0,hourBand:0,meal:0,metaphor:0},
 'PARU9N9W6 PBR6BZ4FT PBRF9AKHZ PBRYFRT79 PBRCXUXAP',[['细软两例',soft],['比喻与相兼',language],['部位与层次',locations],['观察背景',background],['五脉比类',pairings]])
