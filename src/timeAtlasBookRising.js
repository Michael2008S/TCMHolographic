import {row,pick,group,figure,text,line,path,compare,body} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,blue,mint,rose,ink} from './timeAtlasSeminarKit.js'
import {dynamics} from './timeAtlasBookWater.js'

const cards=[
 ['生散','气机条达','木向上舒展','疏展','肝升在本段取木气条达、生散。疏泄还讨论气机通畅，不能只留下向上。','BRMAXJHZ BRCYJTEA ARJZWWLT'],
 ['升清','精微与津液','地气上为云','上输','清在这里指精微与津液等。升是运的方向，可与肺的布散另作对照。','AREVH5E8 BRWT2T4G BRHAJD5V'],
 ['升举','脏器位置','厚土能载','承托','升举一义着眼于承载。位置相对恒定是本段的解释对象，与转输精微分开。','BRRRUNKV BRCYJTEA']
]
function arrows({subject:i,task:j,swap,locate},c){
 const n=i?1+j:0,shown=swap?(i?0:1+j):n,t=cards[shown],actual=cards[n],id=i?'F06':'F01'
 const drawing=[0,1].map(k=>{
   const x=79+162*k,chosen=k===i,tone=chosen?gold:ink,card=cards[(k^swap)?1+j:0]
   return text(x,25,card[1],swap?rose:mint)+path('M'+x+' 120 V53 l-8 10 M'+x+' 53 l8 10',tone,3)+
    text(x+35,89,'升',tone,16)+text(x,148,card[0]+' · '+card[3],swap?rose:blue,14)
 }).join('')
 return {title:(i?'脾升':'肝升')+' · '+(swap?'卡片错置':actual[0]),
  controls:row('脾升问哪一义','task',['升清','升举'],j,2)+
    group('固定两个主语',pick('swap',1-swap,swap?'换回原卡':'交换两张升卡',!!swap)+pick('locate',1-locate,locate?'收起形体':'看位置参照',!!locate)),
  plot:figure('两支升箭头始终同向。下方点选主语，交换上方卡片检查意义',222,drawing,
    [[79,191,'subject',0,'肝',!i,103],[241,191,'subject',1,'脾',!!i,103]])+
   compare('目前卡片 · '+t[3],t[2],'据原段 · '+actual[3],actual[2])+evidence(c.bookLessons.get('R11'),i),
  scene:locate?body(i?2:0):undefined,
  caption:'图中竖箭头只标方向。木土取象和左右分组不随人体视角改变。',bodyText:(swap?'两张卡的方向都对，所指错了。'+t[1]+'不能在这里替代'+actual[1]+'。':'')+actual[4],
  contrast:'升清和升举都在脾这一栏。肝升助脾升是另一层关系，不能把两种作用互换。',
  bids:actual[5]+' BRCYJTEA '+(swap?t[5]:''),
  teachers:[original('R11',i),original(id,i?3:0)],
  links:[reading('回到本脏主职',13,{organ:i?2:0,role:0}),reading('固定方向看两组',29,{tab:4,mode:1})],
  quiz:swap?['卡片错在何处？',['箭头反了','作用和对象错置','两张都对'],1,'两个方向仍然朝上。要核对谁在升、升的含义和所指。']:
   ['脾气承托位置这层说法是哪一项？',['升清','升举','肝升'],1,'升清讲精微等上输，升举讲承托。']}
}
function axis(s,c){
 const v=dynamics(s,c,''),j=s.mode,k=[1,3,1][j]
 return {title:'中焦 · '+['三对','同向成组','一升一降'][j],controls:v.controls,
  plot:v.plot+compare('中轴 · 脾胃','脾升清，胃降浊。','外翼 · 肝肺','肝升、肺降，各取其向。'),
  caption:v.caption,bodyText:v.bodyText+'作者用车轮打比方，把中气放在轴的位置，四旁随之转动。肝升又可助脾升，另有心肾阳暖、免受湿困两项条件。',
  contrast:'“左肝右肺”、轴轮与力矩都是说理模型。不得当作解剖侧别或实测力矩。',bids:'AREVH5E8 ARJZWWLT AR52MNEZ BRMWJBMV BRBX2Z8L',
  teachers:[original('R27',j),original('circle',k),original('Q13',j===1?1:0),original('R11',2),original('Q22',1)],
  links:[reading('原图 · 保留分组',29,{tab:4,mode:j}),reading('中焦与胃的传化',29,{tab:3,pair:2})],
  quiz:['把肝、脾归在同一组，足够证明所升相同吗？',['方向相同而已','作用相同'],0,'分组只固定了方向。']}
}
function damp({first:i,keep},c){
 const t=c.bookLessons.get('R35'),other=t.rows[1-i],focus=t.rows[i]
 const art=text(56,97,'脾失运',gold,16)+text(264,97,'湿困',blue,16)+
  ((!i||keep)?path('M52 73 C52 23 268 23 268 73 l-7 -8 M268 73 l6 -8',i?ink:mint,i?1.6:3):'')+
  ((i||keep)?path('M268 121 C268 171 52 171 52 121 l-7 8 M52 121 l7 8',i?mint:ink,i?3:1.6):'')+
  text(160,15,!i||keep?'从脾说起':'另向已隐',!i?gold:blue)+text(160,179,i||keep?'从湿说起':'另向已隐',i?gold:blue)
 return {title:'双向读法 · '+focus.to,
  controls:row('改变先述条件','first',['先提失运','先提湿困'],i,2)+group('另一个方向',pick('keep',1-keep,keep?'遮住另向':'补回另向',!!keep)),
  plot:figure('脾与湿保持原位，换起点只改高亮方向',201,art)+evidence(t,i)+(keep?evidence(t,1-i):''),
  caption:'亮线表示当前说法。两条解释各有原行，遮住只影响当前图面。',
  bodyText:focus.from+'，'+focus.verb+'，读作“'+focus.to+'”。'+(keep?'另沿“'+other.from+'”可查“'+other.to+'”。':'另一向暂不展开。'),
  contrast:'先述的是这一句的解释起点，不能按两句话出现的先后推定真实病程。喜燥也不能推出越燥越好。',
  bids:[...focus.bids,...(keep?other.bids:[])].join(' '),teachers:[original('Q22',0),original('R35',i)],
  links:[reading('湿土 · 逐项换条件',33,{tab:2,trial:1,sample:i}),reading('再问过燥',33,{tab:2,trial:1,sample:2})],
  quiz:['换起点可以证明发病先后吗？',['可以','只换解释入口'],1,'先提什么与先发生什么是两个问题。']}
}
export const rising=workshop(46,{subject:0,task:0,swap:0,locate:0,mode:2,first:0,keep:1},
 'PAREVH5E8 PAR52MNEZ PBRCYJTEA PBRHHMEMT',[['两张升卡',arrows],['中轴与外翼',axis],['失运与湿困',damp]])
