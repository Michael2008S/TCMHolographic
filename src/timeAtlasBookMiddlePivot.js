import {figure,row,text,line,circle,body,partner} from './timeAtlasStudyKit.js'
import {mint,blue,gold,rose,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger,sources,on} from './timeAtlasSeminarInquiry.js'

const motions=['照常下行','下行较弱','明确向上','只记失常','没有记录']
const status=['方向未改','力度变小','方向反转','方向未记','无从比较']
const detail=[
 '沿原向走完整段。长度只为比较这两幅示意图。',
 '下行的线仍在，箭尖到中轴的距离变短。要改指向，还缺相反方向的记录。',
 '这次明写向上，才把胃侧箭尖移到中轴上方。脾侧的线没有改。',
 '能说有变化。记录没给方向，也没有说明是强是弱。',
 '空白没有告诉我们是否发生变化。不能借脾侧补出胃侧。'
]
const pair=()=>({lights:[...body(2).lights,partner(2)]})
function axis({motion:m}){
 const unknown=m>=3,y=[171,136,43][m]
 const fixed=tag(79,106,'脾',gold,76)+arrow(79,86,79,39,gold)+text(79,20,'升清',gold)
 const stomach=tag(240,106,'胃',mint,76)+(unknown?circle(240,143,6,blue):
   arrow(240,m===2?86:126,240,y,m===2?rose:mint))
 const tone=unknown?blue:m===2?rose:mint
 return {title:'中焦 · '+status[m],controls:row('课堂假例 · 固定脾侧与受纳，只换胃侧','motion',motions,m,2),
  plot:figure('脾侧始终向上。胃侧'+motions[m]+'，'+status[m],218,
   line(14,106,134,106,ink)+line(186,106,306,106,ink)+fixed+stomach+text(160,106,'中轴',blue)+
   text(79,194,'原向不动',gold)+text(240,194,status[m],tone)+
   (m===2?text(240,20,'反向',rose):m===3?text(240,168,'仅知有变',blue):'')),
  bodyText:detail[m],scene:pair(),caption:'传统升降示意。长短只分两档，空圈表示方向无据，不能当作零。',
  contrast:'脾升不足只谈脾侧力度。胃的方向需另查，受纳本身也不提供方向。',
  bids:'BRRMZU49 BRESR44M AREVH5E8',links:[reading('回看中焦和外侧的分工',46,{tab:1})],
  quiz:['这一笔应怎样画？',['原向保留','缩短仍向下','改为向上','方向留空'],Math.min(m,3),detail[m]],
  wrong:{1:'短箭仍然断言向下，需要有下行的记录。',2:'要核对有没有相反的方向词。',3:'先找记录中有没有明确的方向。'}}
}

function separate({records:r,motion:m,ask:a}){
 const terms=['受纳','转运','脾与燥','胃与润']
 const meanings=['胃接收饮食','脾转送所化','借燥说明脾的偏好','借润说明胃的偏好']
 const ok=on(r,a)
 return {title:terms[a]+' · '+(ok?'本栏有据':'还缺本栏'),scene:pair(),
  controls:sources('分开取舍四条材料',r,terms,'records')+row('要核对哪项','ask',terms,a,2),
  plot:ledger(terms.map((t,i)=>[t,on(r,i)?meanings[i]:'待补',i===a?'正在核对':'',on(r,i)]))+
   figure('保留上页两条记录',58,tag(78,29,'脾 · 升清',gold,126)+tag(238,29,'胃 · '+motions[m],mint,143)),
  bids:'AREVH5E8'+(r&3?' BRBAFZM9':'')+(r&12?' BRWBNRPX':''),
  bodyText:'纳和运分属接收与转送。燥与润在这里描述不同的偏好。两组问题都不能改写已选的升降记录。',
  caption:'保留的一项不会替另一项作答。',contrast:'传统配对用来分清职分，不能由偏好判断一个人的状态。',
  quiz:['能否只凭当前材料说明“'+terms[a]+'”？',['能读本栏','由方向推出','还要补材料'],ok?0:2,ok?meanings[a]+'，直接看这一栏。':'恢复“'+terms[a]+'”再看。'],
  wrong:{1:'方向回答往哪里走。这里要另找职分或偏好的材料。'}}
}

const terms=['纳与降','上逆','几处合称','泛指诸气','脉中之气','与苔有关','正气']
function scope({meaning:i},c){
 const r=c.bookLessons.get('stomach').rows[i]
 const note=i===1?'明示向上':i===0?'通常职分':'换了所指'
 return {title:'胃气 · '+note,controls:row('把同一个词放回不同语境','meaning',terms,i,2),
  plot:figure('本例'+note,148,tag(82,33,terms[i],gold,128)+tag(238,33,note,mint,124)+
   (i===1?arrow(82,128,82,65,rose):circle(82,96,8,blue))+text(232,96,i===1?'这次写明上逆':'未记本次方向',i===1?rose:blue)),
  bids:[...r.bids,'BRRMZU49'].join(' '),bodyText:'教师的词义提示为“'+r.to+'”。'+(i===0?'谈通常职分，仍要另查这一次的方向。':i===1?'题面给出了方向。':'这个用法没有交代胃气的实际走向。'),
  contrast:'换语境只改释义，不回填第一页的假例。',caption:'只为本句画线。空圈保留疑问。',
  quiz:['本句足够把中轴上的胃箭头翻转吗？',['够','还不够'],i===1?0:1,i===1?'向上的信息就在本句。':'同名不保证回答了同一问题。'],
  links:[reading('核查七种用法',71,{meaning:i})]}
}
export const middlePivot=studio(97,{motion:1,records:15,ask:0,meaning:1},'PBRRMZU49 PBRESR44M PAREVH5E8 PBR253PUC PBRBAFZM9 PBRWBNRPX PBR59HGDQ PBREHNMLS',
 'pair.2 Q13.0 Q13.1 R27.0 F01.3',[
 ['中轴',axis],['纳运燥湿',separate],['胃气所指',scope]
])
