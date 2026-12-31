import {row,pick,group,figure,path,text,circle,line,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,mint,ink,rose,blue} from './timeAtlasSeminarKit.js'
import {treeDrawing} from './timeAtlasBookAnalogy.js'

const questions=['形象','征象','意象','法象']
const examples=[
 ['枝条上伸','抽芽见生长','取舒展之意','借木的条达讲肝','看树干与枝梢的相对位置。','抽芽可以作为正在生长的线索。','读者从伸展会意，再引出条达。','据此选择解释疏泄的角度。比类只说明这一点。'],
 ['眼前有山','去路被挡','取止之意','借止说明止步','先看峰顶与山脚。','有路受阻的记录，才谈它提示什么。','由不动、阻挡取止。换问仰慕时可另取高。','按停止的意象安排故事中人物的动作，是编者另举的效法例。'],
 ['卵石有斑','待补情境','联想待证','不能效法','编者只给一块带斑点的卵石，斑点仍然可见。']
]
function image(i){
 if(!i)return treeDrawing(mint)
 if(i===1)return path('M7 106 L42 47 L54 65 L78 25 L122 106 Z',mint,2)+path('M62 51 L78 25 L91 49',gold,3)
 return path('M15 86 Q11 39 73 30 C120 28 133 103 72 109 Q18 113 15 86Z',mint,2)+
   [[45,68],[77,52],[87,84]].map(([x,y])=>circle(x,y,5,gold)).join('')
}
function use({question:q,material:i,ground,bark},c){
 const e=examples[i],rough=!i&&bark,ok=!q||ground&&i!==2&&!rough
 const what=rough?'树皮粗糙':e[0],meaning=ok?(q?e[q]:what):'所据不足'
 const id=i===1?'R08':i?'R33':'R09',j=i===1?0:i?2:q>=2?2:0
 return {title:what+' · '+questions[q],
  controls:row('同一材料','material',['树木','山','陌生材料'],i)+row('这次在问什么','question',questions.map((name,j)=>name+' · '+['看形貌','找提示','会其意','取其法'][j]),q,2)+
   (i===2?'':group('改变依据',(!i?pick('bark',1-bark,rough?'改看树枝':'只看树皮',!!rough):'')+
    pick('ground',1-ground,ground?'只留外形':'补回情境',!!ground))),
  plot:figure('左边是材料，右边是本次所问。缺少依据时去掉引申线',156,image(i)+
   (ok?line(125,73,169,73,mint,2,'class="studyTrace"'):text(146,73,'？',rose,19))+
   text(238,49,questions[q],gold,16)+text(238,81,meaning,ok?mint:rose)+text(65,139,what,blue,13))+
   compare('九线索问取材','观察从何而来？','四种用法问所指',questions[q]+' · '+['看形貌','看所提示','看如何会意','看据何效法'][q]),
  caption:'编者练习。可自由换问，不要求每件事都经过四步。所见不随解释撤去。',
  bodyText:ok?(rough?'表皮的触感和外形仍可描述。':e[4+q]):'目前只够描述外形。'+(rough?'粗糙和疏泄缺少可比的共同点。':'未提供足以支持引申的情境或相似点。'),
  contrast:'书中另述由感知到推理的过程。这里区分词在句中的用法，拟象单看如何仿造。取类不能证明临床效果。',
  bids:'AR7ETN6U BR5273HK BRDV49EQ BRS42QVF '+['','BRU3GEGE','BR6PPZKT','BRMC2Y22 BRQEKBDP'][q]+(ok&&q?' '+c.bookLessons.get(id).rows[j].bids.join(' '):''),
  teachers:[original(id,j),original('methods',[1,0,5][i])],
  links:[reading('另问取材 · 九种线索',26),!i&&reading('按此特征重看树木',26,{tab:2,trait:rough?1:0}),reading('试着撤去物候',43,{leaf:0})],
  quiz:ok?['问怎样据象行事，在问哪一项？',['法象','形象','拟象'],0,'法在这里指效法。画图仿形还不能回答如何用。']:
   ['只给外形，还能留什么？',['引申出的规律','可见的特征'],1,'先留下可见形貌。再比较之前，要补足相似之处。']}
}
const formats=['卦画符号','分类体系','文字书画']
function model({medium:i,mountain:j},c){
 const bits=c.yi.bits.艮,trial=c.bookLessons.get('R08')
 const glyph=[...bits].map((b,k)=>b==='1'?line(185,100-k*24,291,100-k*24,gold,10):
   line(185,100-k*24,229,100-k*24,gold,10)+line(247,100-k*24,291,100-k*24,gold,10)).join('')
 const mark=i===0?glyph:i===1?['木','火','土','金','水'].map((t,k)=>text(235+54*Math.sin(k*2*Math.PI/5),75-48*Math.cos(k*2*Math.PI/5),t,k?blue:gold,17)).join(''):text(237,71,'木',gold,54)
 return {title:'拟象 · '+formats[i],controls:row('作者举的三种拟象','medium',formats,i)+
    (!i?row('问艮的哪一层','mountain',['移动','仰慕','所感','形体'],j,4):''),
  plot:figure('左为编者示物，右为仿造或归类示意',169,image(i?0:1)+text(63,145,i?'枝干':c.yi.natural.艮,blue)+
   mark+text(238,145,['艮 · 初爻在下','取木归类','文字表意'][i],gold))+
   (!i?evidence(trial,j):compare('拟象',i===1?'把五行用作归类框架。':'用字形和书画传达意思。','法象','还要另说据什么去做。')),
  caption:'自然之象与人为仿拟并看。拟象可以成为会意或效法的材料。',bodyText:['借三画比拟山。再问为什么取止、取高，或如何引出手，依据各异。','五行是书中所举的体系性拟象。图示分类，不画生克。','文字与书画可用来表意。写出一个“木”字，并未指定怎样效法。'][i],
  contrast:'拟象说明人如何造象。法象说明怎样据象而行。两问可重叠，不能把拟象排成第五步。',
  bids:'BRPEY96R BRFTRC94 BR6PPZKT BRMC2Y22 '+(!i?trial.rows[j].bids.join(' '):'AR7ETN6U'),
  teachers:[original('methods',i?1:0),original('R08',j)],links:[!i&&reading('原有六画 · 内外皆艮',31,{pattern:parseInt(bits+bits,2)}),reading('文字到名称 · 穴名',37,{tab:2})],
  quiz:['模拟山画出卦符，首先问的是？',['效法','人为拟象'],1,'符号如何被造出来，与据以行事的问题分开。']}
}
function reasons({argument:i,detail},c){
 const t=c.bookLessons.get(i?'R38':'R09'),list=i?[0,1]:[0,2]
 const title=i?'同序是否同构':'借木讲条达'
 return {title:'道简理详 · '+title,controls:row('换一句总说','argument',['树与肝','次序和结构'],i,2)+
   row('按层核对','detail',['只读总说','展开两据','反问'],detail),
  plot:figure('从一句总说分出两项分别核对的依据',139,text(160,24,title,gold,17)+
    (detail?path('M160 46 V65 H79 V87 M160 65 H241 V87',mint)+list.map((j,k)=>text(79+162*k,108,t.rows[j].from,blue)).join(''):text(160,93,'还没给出根据',blue)))+
    (detail?list.map(j=>evidence(t,j)).join(''):''),
  caption:'把“道简理详”用作读法。展开两处材料，检验概括可以走多远。',bodyText:detail===2?i?'同有先后，能担保结构逐项相配吗？次序只支持次序。':'有方向相似，能推到所有特性相同吗？树皮便是一个反例。':'作者用道讲贯通，用理作具体说明。这里借两道教师题练习如何把概括拆开。',
  contrast:'解释有先后。已有记录后的解释和先作设想再核验，证明力不同。',bids:'AR7FZMNG ARHXCLBY BRS42QVF '+(detail?list.flatMap(j=>t.rows[j].bids).join(' '):''),
  teachers:[original(t.id,list[1]),original('R32',0),original('R33',1)],
  links:[reading('设想和记录的顺序',26,{tab:3}),reading('多项线索的取舍',41,{tab:3,trial:2})],
  quiz:['两件事都有先后，已经证明结构相同吗？',['已证明','需逐项比较'],1,'次序和结构要分别举证。']}
}
export const imageReadings=workshop(44,{material:0,question:0,bark:0,ground:1,medium:0,mountain:0,argument:0,detail:0},
 'PAR7FZMNG PBR9EWKCQ PBRPEY96R PBR83HBWD PBRXMBD4Z PBR4NA2HS',[['四种用法',use],['谁在拟象',model],['道简理详',reasons]])
