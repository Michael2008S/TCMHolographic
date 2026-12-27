import {channels,routes} from './routes.js'

// Always resolve the site's own point ID. Neither role nor number within a
// didactic sequence identifies the point's index in the geometry.
export function markedPoint(id,side=0,label='络穴'){
 const key=id.match(/^[A-Z]+/)?.[0],r=channels[key]
 const index=r?.points.findIndex(p=>p.id===id)??-1
 if(index<0||![0,1].includes(side))throw Error('无法对应经穴 '+id)
 const name=r.points[index].name
 const s=r.midline?0:side
 return {lights:[],routes:[r.index],mark:{id,index,name,side:s,label:(r.midline?'正中':s?'右侧':'左侧')+' · '+label},
   legend:'青点 · 选穴示意　金线 · 所属经脉'}
}
export const short=routes.slice(0,12).map(r=>r.name.slice(3))
export const main=routes.slice(0,12).map(r=>r.name)
export const sideLabels=['人体左侧','人体右侧']
export const collaterals=['LU7','LI6','ST40','SP4','HT5','SI7','BL58','KI4','PC6','TE5','GB37','LR5','CV15','GV1','SP21']
// A small set of landmarks for comparative reading. Omissions and branches
// are intentional. Do not feed these strings to the geometric route layer.
export const vessels=[
 ['任脉','阴脉之海',['下腹','腹部正中','胸前正中','颏部'],'借前正中与诸阴的联系读任。任、督另有独立经穴，和十二正经一并看时合称十四经。','CV'],
 ['督脉','阳脉之海',['下部','脊背正中','头顶','面部'],'借后正中和诸阳的联系读督。图谱只标已建体表线，书中论督脉入脑需另按文义阅读。','GV'],
 ['冲脉','十二经之海',['下腹','夹脐上行','胸中','口唇'],'借涵蓄、调节来读，又有血海之名。这里只列上行的一支，不要与脾经血海穴混用。'],
 ['带脉','横向约束',['季胁下','腰腹侧面','环腰一周'],'纵向诸经之间另取环腰之象。GB26 是足少阳胆经的一穴，同名不等于整条带脉。'],
 ['阴跷脉','内侧与跷动',['足跟内侧','内踝','下肢内侧','目内眦'],'阴阳跷相参，传统上借两侧的活动和眼睑开合讲动静。阴跷取下肢内侧为线索。'],
 ['阳跷脉','外侧与跷动',['足跟外侧','外踝','下肢外侧','肩面','目内眦'],'与阴跷对读，由外侧上行至目一带。图示节选方向，省略沿途交会。'],
 ['阴维脉','维系诸阴',['小腿内侧','股内侧','腹胸','咽喉会任'],'“维”取联系之意，阴维联系阴经。比较阴跷的目与阴维的咽喉。'],
 ['阳维脉','维系诸阳',['足外侧','下肢外侧','肩与头侧','项部会督'],'阳维联系阳经。与带脉的横向约束、阳跷从足跟上行的讲法分开。']
]
// 本经索引严格沿用观络 LU 至 LR 的顺序。六合次序则从足太阳、少阴开始。
export const unions=[5,5,2,2,3,3,0,0,4,4,1,1]
export const divergences=[
 ['腋旁','入肺','缺盆与咽喉','合手阳明'],
 ['肩部','下联大肠与肺','循咽喉','缺盆复合'],
 ['髀部','入腹联胃脾','咽与口面','目系复合'],
 ['髀部','合足阳明','上至咽','贯舌中'],
 ['腋下','内属心','咽喉与面','目内眦'],
 ['肩关节','入腋','联系心','系小肠'],
 ['腘中','联膀胱与肾','循脊旁','项部复合'],
 ['腘中','上至肾','系舌根','项合太阳'],
 ['腋下','入胸联三焦','咽喉与耳后','合手少阳'],
 ['头顶','入缺盆','下走三焦','散于胸中'],
 ['髀部','胁胸联胆肝','咽颌与面','目外眦'],
 ['足背','上至毛际','合足少阳','与其偕行']
]
export const sinews=[
 ['拇指','鱼际后','肘中','肩前与胸'],
 ['食指','腕','肘外','肩部'],
 ['足中三趾','足背','膝外','髋与胁'],
 ['足大趾内侧','内踝','膝内','腹与胸'],
 ['小指内侧','腕部','肘内','腋与胸'],
 ['小指','腕','肘内后侧','腋下'],
 ['足小趾','踝部','膝后','背与项'],
 ['足小趾下','内踝与足跟','股内','脊与项'],
 ['中指','肘内','腋下','胁部'],
 ['无名指','腕与肘','肩','颈'],
 ['足第四趾','外踝','膝外','髀部'],
 ['足大趾','内踝前','膝内','股内']
]
// 皮部仅以手足和三阴三阳分区。手足同名经的索引与表里成对是两种分法。
export const surfacePair=i=>main.findIndex((name,k)=>k!==i&&name.slice(1,3)===main[i].slice(1,3))
export const skinHint=['上肢内侧前缘','上肢外侧前缘','下肢前外侧','下肢内侧，足部与厥阴相参','上肢内侧后缘','上肢外侧后缘','下肢后面','下肢内侧后缘','上肢内侧中部','上肢外侧中部','下肢外侧','下肢内侧，小腿与太阴相参']

// Resolve the exact samples already used by the quote viewer. The GLB lung
// track carries its points as keyframes. Other routes store the sample index.
export function readingSlice(index,side,span,sample){
 const [first,last]=span,{lines:[line],points}=sample
 const at=i=>{
   if(index!==0)return routes[index].sides[side].marks[i].at
   const [x,y,z]=points[i]
   return line.findIndex(([a,b,c])=>Math.hypot(x-a,y-b,z-c)<.0001)
 }
 const start=at(first),end=at(last)
 if(!(start>=0&&end>start&&end<line.length))throw Error('经文区段与原路线不符')
 return {lines:[line.slice(start,end+1)],points:points.slice(first,last+1)}
}
