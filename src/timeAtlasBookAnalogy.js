import {body,figure,text,line,circle,path,compare,row} from './timeAtlasStudyKit.js'
import {gold,mint,rose,ink,blue,across,reading,original,tabs,evidence,cite} from './timeAtlasSeminarKit.js'

// 研读库路径 T54。段号对应本版，右侧的编者追问不是书中原句。
export const clues=[
 ['形象','BRX4HVY8','可见的形态','位置与大小','形体记录','本书引《灵枢·经水》谈古人怎样接触、辨认并记录形体。','看见轮廓，不能据此读出全部藏象功能。'],
 ['外象','BR76A9WB','外在表现','变化的组合','由外揣内','先列所见的生理、病理表现，再说明如何由它们推想内在的作用。','观察与解释需要分栏。同一个表现可以有多种解释。'],
 ['反证之象','BRR3DCEQ BRUEANJL','书中脾胃例','前后变化','回看旧说','作者把饮食和肢体表现放在前后两次记录中，回头讨论脾与四肢、肌肉的关系。','此处的反证指经验回看。仍需排除其他解释，不能据个例证明因果。'],
 ['天人应象','BR2CPRJ6 BRFSP84G','春发与人身','时序相似','比类生发','书中把自然变化与人身并察，借阴阳、五行等概念说明怎样联起两边。','相似的节奏只能提供比较角度。春天的日期无法给个人下结论。'],
 ['五行象','BRYUTBB5 BR29RBWA BRPN7D7R','同一脏名','形位或功能','两行配属','表 430 把两套次序分列。读到肺配火，先查是哪一行。','同一个火字还会出现在互藏与五输。先问正在分什么。'],
 ['阴阳象','BRVBXVNW BRUFJKH6 BR6KW64D BR6XXYNF','肺的两种读法','引文与按语','保留异文','该处引文和该处写阳中之太阴。该处夹注另取少阴，后文和图 386 再用少阴。','保留文字所处的位置。不能把不同读法批量改成同一个词。'],
 ['易象','BRYZCMJQ BRKZY76Q','既济与未济','水火上下','借卦言关系','图 447、406 用不同的上下位置，讨论如何借卦象组织水火关系。','不能把卦画当作心肾的解剖结构。'],
 ['政官象','BR3D3FVN','职官分工','职掌与协作','借官说脏','本书引《灵兰秘典论》。把心比作君主，所取的是职掌。','比喻能组织分工，无法据此指定器官的空间高低。'],
 ['内证之象','BRFLZUUG BRB3TJJP','亲身体察','经验的来源','内在记录','作者把亲身体验单列。内视只是讨论的一部分，还要问记录如何交流和复核。','个人体验不自动成为独立测量。']
]
function source({clue:i,stage:k},c,controls){
 const [kind,bids,watch,feature,meaning,explain,limit]=clues[i]
 const detail=['先核对材料的来源。'+explain,'从材料中选出「'+feature+'」这一面。留意换个角度会舍去什么。',explain,'按本版文字稿查 '+bids.replaceAll(' ','、')+'。作者在 BRQ4G3E4 还指出其他来源。',limit]
 const captions=['材料','取特征','解释','核对','边界']
 const values=[watch,feature,meaning,bids.split(' ')[0],'可推多远']
 const pins=values.map((v,j)=>[197,31+j*57,'stage',j,v,j===k,196,j===4?rose:mint])
 const track=captions.map((t,j)=>{
   const y=31+j*57
   return (j?line(17,y-52,17,y-5,j<=k?gold:ink):'')+circle(17,y,5,ink,j===k?gold:ink)+text(59,y,t,j===k?gold:mint)
 }).join('')
 const special={4:'R19',5:'R20',6:'R23'}[i]
 return {title:kind+' · '+captions[k],controls:controls+row('T54 · 九种观察与解释线索','clue',clues.map(x=>x[0]),i,3),
   plot:figure(kind+'从材料到解释的五个问题',290,track,pins),
   caption:'点图上任一步。连线表示读书顺序，九种线索可以交叉。',
   bodyText:detail[k],contrast:k===4?'编者追问 · 如果把解释移去，手上还剩下什么记录？':limit,
   refs:cite(bids.split(' '))+'　BKBGNX3E · T54 · '+bids,teachers:[original(special||'methods'),original('R32',3)],
   ...across([reading('固定肺 · 比较前提',26,{tab:1}),reading('换材料 · 肝与木',26,{tab:2})]),
   quiz:['「'+feature+'」属于图上的哪一步？',['选取角度','直接定论'],0,'先看「'+watch+'」，再依所选的角度说明「'+meaning+'」。'+limit]}
}
export const assignments=['脾肺心肝肾','肝心脾肺肾']
function lung({basis:b},c,controls){
 const example=c.bookLessons.get('R19'),r=[1,0,2][b]
 const y=b===0?66:112
 const inner=b===2
 const col=b===0?1:3
 let chart=text(36,24,'表 430',blue)
 for(let j=0;j<5;j++){
   const x=99+j*48
   chart+=text(x,24,'木火土金水'[j],j===col?gold:mint,16)
   assignments.forEach((a,i)=>{
    const spot=i*46+66,active=spot===y&&j===col
    if(j===0)chart+=text(36,spot,['古文','今文'][i],y===spot?gold:mint)
    chart+=circle(x,spot,18,active?gold:ink,active?'#594424':'#102d30')+text(x,spot,a[j],active?gold:'#d1e7e6',16)
   })
 }
 chart+=line(12,146,308,146)+text(49,184,'互藏',blue)+text(159,184,'肺金',inner?gold:mint,16)+text(263,184,'宣发之火',inner?gold:mint)
 if(inner)chart+=path('M243 130 Q243 157 159 162 L159 169 M188 184 L222 184 M215 179 L222 184 L215 189',gold)
 else chart+=line(83+col*48,38,115+col*48,38,gold,2)
 const refs=['BKTBWV2Z、BKFY2FDJ · 表 430 古文行','BKNMU9CC、BKTBWV2Z、BKFY2FDJ · 表 344、430 今文行','AK5ZP7UZ · 肺金兼火，BKTBWV2Z · 本配对照'][b]
 return {title:'肺 · '+['古文配火','今文配金','金中之火'][b],scene:body(3),
  controls:controls+row('固定肺，变更所问','basis',['古文形位','今文功能','本脏兼性'],b,3),
  plot:figure('同一肺字在两行中的列位置与另读互藏',217,chart)+evidence(example,r),
  caption:inner?c.inside[3][1].replace('|',' · '):'金色标出当前所问的格子。上下两行依书中表题保留。',
  bodyText:['按作者的讲法，旧配偏重形位。木火土金水的第二列是火，古文一行在这里填肺。','此处按作者对医学功能的解释读表。今文一行在第四列填肺。','先用今文主配，再单取宣发向外的一面。表 430 的今文行没有移动。'][b],
  contrast:'鱼际为荥火又是另一题。它要查阴经五输排列，不能替代上面的三种依据。',
  refs,teachers:[original('R19',r),original('methods',3),original('R26')],
  ...across([reading('对读肺宣发',13,{organ:3,role:1,breath:2}),reading('互藏 · 肺金兼火',20,{organ:3,inner:1}),
    reading('换到鱼际 · 荥火',25,{channel:0,shu:1,side:0,layer:1})]),
  quiz:['哪一种读法保持肺的本配，再从宣发取火？',['古文形位','今文行本身','互藏'],2,'先定位金列，再另问功能。']}
}
export function treeDrawing(color){
 return path('M64 113 V34 M64 72 L35 46 M64 84 L93 59 M35 46 V35 M93 59 L97 41 M64 113 L42 120 M64 113 L82 119',gold,3)+
  [[62,32],[35,34],[97,39]].map(([x,y])=>circle(x,y,13,color,'#1d554c')).join('')
}
function transfer({trait:i},c,controls){
 const candidate=['舒展生发','树皮粗糙','向外展开'][i],hit=i!==1
 const color=hit?mint:rose,tree=treeDrawing(color)
 const direction=hit?path('M108 75 H207 L200 69 M207 75 L200 81',color):path('M107 75 H147 M173 75 H207 M155 69 L166 81 M166 69 L155 81',color)
 return {title:'木与肝 · '+(hit?'保留比较':'撤回比类'),scene:body(0),
  controls:controls+row('编者迁移题 · 选取树的一个特征','trait',['抽枝上伸','粗糙外皮','枝条开展'],i,3),
  plot:figure('同一棵树，改变比较角度后保留或断开比类线',187,tree+direction+text(157,45,candidate,color)+
   circle(254,75,38,color)+text(254,75,'肝疏泄',color,16)+text(64,151,'所见 · 枝干')+text(253,151,hit?'可作比类':'缺少依据',color))+
   evidence(c.bookLessons.get('R09'),i===0?0:2),
  caption:'线只连接可比较的特征。树与肝仍是两个对象。',
  bodyText:hit?'编者练习 · 从「'+candidate+'」回到书中条达的讨论。方向相似，最多支持这一层类比。':'换成表皮质地，右边的疏泄失去相同的比较尺度。撤回连线，同时保留原观察。',
  contrast:'若已有相似点，后来又添了相反的条件，作者会如何取舍？继续看条件检验。',
  teachers:[original('R09',hit?2:0),original('R33',1)],refs:'BKES843K、BK6BK4LT、BKNMU9CC、BK6CD5DD、BKSGF6XK、BKPWHA62 · R09　AK8R6V2T · R33，枝干取舍为编者练习',
  ...across([reading('查肝疏泄',13,{organ:0,part:0,role:0}),reading('加入反例',26,{tab:3,order:1,limit:1})]),
  quiz:['观察到树皮粗糙，可以依此推得疏泄吗？',['可以','先撤回'],1,'判别标准是所选特征能否接上所讨论的功能。']}
}
function orderView({order:i,limit:k},c,controls){
 const methods=c.bookLessons.get('R32'),reject=c.bookLessons.get('R33')
 const labels=[['观察','解释','另核'],['设想','求证','校正'],['已知','解释','再推']][i]
 const color=k?rose:mint
 return {title:'观察与解释 · '+['提出候选','加入条件','停止外推'][k],
  controls:controls+row('R32 · 比较先后','order',['先见后解','先想后验','由已知推新'],i,3)+row('R33 · 再检验“静”的例子','limit',['取静','查寒热','问证据'],k,3),
  plot:figure('上排是研究次序，下排是独立的取舍例子',165,line(48,39,272,39)+labels.map((l,j)=>circle(48+j*112,39,29,ink)+text(48+j*112,39,(j+1)+' '+l,gold)).join('')+
   line(19,85,301,85,ink,1,'stroke-dasharray="4 6"')+text(58,122,'相似点')+line(96,122,144,122,color)+
   text(180,122,k?'不相合':'静',color)+(k?path('M214 116 L226 128 M214 128 L226 116',rose):line(210,122,235,122,mint))+
   text(271,122,k?'撤回':'候选',color))+evidence(methods,i)+evidence(reject,k),
  caption:'上下各问一件事。更换上方的次序，不能替下方的候选补证据。',
  refs:'BKEM8K3J、BKC6ZFKL · R32　AK8R6V2T · R33',teachers:[original('R32',i),original('R33',k)],
  bodyText:['作者先把若干相似点归在“静”下。它们可能反复描述同一方面。','原例再核对寒热，先前仅凭“静”提出的候选被作者撤下。','个案能说明怎样取舍。要说明效果或推广到别处，还需独立的材料。'][k],
  contrast:'此处只练习读论证。两条线代表不同问题，没有对应的用药建议。',
  ...across([reading('回到树的例子',26,{tab:2,trait:k?1:0})]),
  quiz:['多处材料都说“静”，便可跳过寒热条件吗？',['可以','不可以'],1,'多次描写同一面，无法替代核对另一项条件。']}
}
export const analogy={
 version:26,initial:{tab:0,clue:0,stage:0,basis:0,trait:0,order:0,limit:0},
 render(s,c){return [source,lung,transfer,orderView][s.tab](s,c,tabs(['九种线索','肺的三读','木与肝','条件检验'],s.tab))}
}
