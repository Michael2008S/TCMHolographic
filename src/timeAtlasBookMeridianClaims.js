import {row,figure,text,line,path,circle,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,gold,mint,blue,ink,rose} from './timeAtlasSeminarKit.js'
import {lineEvidence} from './timeAtlasBookEvidence.js'

const accounts=[
 ['经文定位','经文课整理者','体表节选','《灵枢·经脉》摘句与观络已有节选位置可同时核对。','BRFSEW6C'],
 ['感乃谓之象','感受者','感传描述','作者归纳局部感受与循行感。讲述者可以说出所感，不能直接给出一组形体坐标。','BRQ2A6Y2 BRWP6F5D'],
 ['见乃谓之象','观察者','体表表征','作者另列红线、白线等可见描述。描述一种表征仍需另问记录范围和定位依据。','BRMKT7VV BR7USK2G'],
 ['调节应象','书中分层','三层调节','书中按自身自然调节、医调节、主动自调节分三层。这是作者的分类，不提供操作。','BRNATRU4 BRF8QRJP BRNUUP7F BRZAXW7A BRFE88WU'],
 ['功能应象','书中归纳','联络与沟通','图 420 在这里列系统分类。书中从联络、沟通等作用解释各部分的联系。','BRE8GMNV BRFSEW6C BRNN7S2K']
]
function sources({source:i,side,inSpan},c){
 const [label,who,what,bodyText,bids]=accounts[i],selection={tab:1,channel:0,side,excerpt:0,inSpan}
 const v=i?null:lineEvidence.render({...lineEvidence.initial,...selection},c)
 const kind=i?['感','见','调节','功能']:['原句','节选']
 const x=k=>i?40+80*k:76+168*k
 const strip=kind.map((name,k)=>{
  const on=!i||i===k+1,tint=on?gold:ink
  return circle(x(k),42,29,tint)+text(x(k),42,name,on?gold:blue,15)
 }).join('')
 return {title:'肺经对读 · '+label,controls:row('换材料 · 后四项均撤下定位','source',['经文定位','感','见','调节','功能'],i,3)+
   (!i?row('只换节选一侧','side',c.network.sideLabels,side,2):''),
  plot:figure('材料类型与能否显示体表段分开。圆圈只作目录',151,strip+
     (!i?line(109,42,211,42,mint,2):'')+text(160,111,i?'没有经文定位 · 不绘线':'经文与局部位置俱在',i?rose:mint,15))+
    compare('材料来自',who,'最多读到',what)+(v?v.plot:''),
  scene:v?.scene,refs:v?.refs,caption:'只用肺经作固定参照。四类本象为书中通论，未给这段肺经的观察数据。',
  bodyText:bodyText+(v?' '+v.bodyText:' 现已撤去原课的体表段及参照点。'),
  contrast:'感受与可见表征分列。屏幕上的金线仅为经文教学节选，与人体实测分开。',bids:'BRRPCL9Z '+bids,
  teachers:[original('methods',4),original('R38',1)],links:[reading('同侧肺经 · 核原文',36,selection),
    reading('另查分类层次',36,{tab:2,channel:0,side}),reading('手太阴 · 图 305',52,{at:5,side})],
  quiz:['只保留'+label+'，能调用经文课的节选吗？',['能','撤下节选'],i?1:0,'只在经文定位与原课已有位置同时可查时显示。']}
}
const notes=[
 ['研究所述现象','检测与记录','书中转述示踪轨迹及声、光、电、热等观察。这里没有原始测量，未复评这些研究。','BRP5GS3T BRV8H2EV BR7D7R67'],
 ['研究假说','机制仍需另证','作者把可继续提出的假说与是否已确定经络实质分开，承认仍有问题。','BRV8H2EV BRCYRA7P'],
 ['经气解释','作者的概念','在这一解释中，经气既涉及沿经运行的气，也涉及它所起的作用。作者没有确认相应的实体结构。','BR5USZYC BRS49X4E BR3EDHEZ']
]
function research({record:i}){
 const [name,scope,bodyText,bids]=notes[i]
 return {title:'经络真象 · '+name,plot:figure('三种语句分列，不连成一条证明链',214,
  notes.map(([,t],k)=>text(228,38+69*k,t,k===i?gold:blue)).join(''),
  notes.map(([n],k)=>[75,38+69*k,'record',k,n,k===i,136])),
  caption:'只读作者所述。三行之间没有自动推导关系。',bodyText,
  contrast:'“真象”是原书节名。所转述研究有其时代背景，本课不提供刺激实验或模拟测量结果，也不据此添加人体结构。',
  bids:'BR74BJWW '+bids,teachers:[original('methods',4),original('R38',1)],
  links:[reading('另问取象的条件',44),reading('另读气的状态',45)],
  quiz:['有一条描线，足以确认特定机制吗？',['足以','仍须另证'],1,'记录、推论和形质依据分别检查。']}
}
const questions=[
 ['起源','发现说','点和线何者在先？','BRATEAXF BRM4W59G BRNRPCCZ'],
 ['感受','感传叙述','当事人说感到什么？','BRWP6F5D'],
 ['分类','图 420','系统怎么分层？','BRFSEW6C'],
 ['机制','研究讨论','现象如何解释，仍缺什么？','BRV8H2EV BRCYRA7P']
]
function sort({kind:i,material:j}){
 const [title,,prompt,bid]=questions[i],match=i===j
 return {title:title+' · '+(match?'材料对题':'换一份材料'),controls:row('要问什么','kind',questions.map(q=>q[0]),i,4),
  plot:figure('固定上方问题，点下方材料。对题才连线',201,text(160,23,prompt,gold,15)+
    (match?path('M160 46 V'+(j<2?62:140)+' H'+(80+160*(j%2))+' v13',mint,2):'')+
    (match?'':text(160,64,'暂不相连',rose)),questions.map((q,k)=>[80+160*(k%2),109+61*Math.floor(k/2),'material',k,q[1],j===k,136])),
  caption:'连线只表示材料对题，不证明答案已经成立。',
  bodyText:questions[j][1]+'主要用来问'+questions[j][0]+'。'+(match?'可以开始核对。':'要回答“'+title+'”，请另找材料。'),
  contrast:'起源说属于历史解释，研究讨论仍待核实，两者都不能自行生成路线。',
  bids:bid+' '+questions[j][3],teachers:[original('methods',6),original('R38',1)],
  links:[reading('回读四种溯源说',36,{tab:0}),reading('图 420 · 按层看',36,{tab:2,channel:0})],
  quiz:[prompt,questions.map(q=>q[1]),i,'每次只换一个问题。'+questions[i][1]+'与本题相合。']}
}
export const meridianClaims=workshop(53,{source:0,side:0,inSpan:-1,record:0,kind:0,material:1},
 'PBRRPCL9Z PBRMKT7VV PBRNATRU4 PBRE8GMNV PBR74BJWW PBR5USZYC',[['四类本象',sources],['研究与解释',research],['四问配对',sort]])
