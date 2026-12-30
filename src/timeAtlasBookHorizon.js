import {row,figure,text,line,circle,compare,body} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const directions=['北','东北','东','东南','南','西南','西','西北']
const marks=[
 // East, north, height. Sign labels express an analogy, never anatomy.
 ['肝签',1,0,0,'东 · 肝升','以面南者为准，东在其左。'],
 ['肺签',-1,0,0,'西 · 肺降','以面南者为准，西在其右。'],
 ['晨',1,0,0,'东 · 地平线上','晨标放在东边，取初升作比。'],
 ['昼',0,-.6,.8,'南 · 高于地平线','人为设置的白昼示意点。'],
 ['暮',-1,0,0,'西 · 地平线上','暮标放在西边，取日落作比。'],
 ['夜',0,.6,-.8,'北 · 低于地平线','为演示而设在地平线下。']
]
const clean=x=>Math.abs(x)<1e-8?0:x
const number=x=>clean(x).toFixed(2)
const side=x=>x<0?0:x>0?1:2
const labels=['画面左','画面右','在中线']
const kinds=['背面遮挡','正面可见','在轮廓','深度未记']

// Orthographic view from the opposite of the horizontal heading.
// Right and depth form an orthonormal basis, even at the eight turns.
export function projectMark(markNo,yaw){
 const [,e,n,y]=marks[markNo],angle=yaw*Math.PI/4
 const a=clean(Math.sin(angle)),b=clean(Math.cos(angle))
 return {e,n,y,a,b,x:clean(e*b-n*a),d:clean(-e*a-n*b)}
}
function view({top,table,depth,markNo,yaw},p,done){
 const {a,b,e,n,x,d,y}=p
 const seen='朝'+directions[yaw],map=top?'南在上':'北在上'
 const axis='纸面'+map+'。观察人站在'+directions[(yaw+4)%8]+'，'+seen+'。'
 const values='横位 '+number(x)+'，高度 '+number(y)+'。深度 '+(depth?number(d):'未保留')
 const notes=compare('俯视 · '+map,axis,'投影 · '+seen,values)
 if(table)return compare('方位签或时标',marks[markNo][4]+'。东向 '+number(e)+'，北向 '+number(n)+'。','画面右方向','东向 '+number(b)+'，北向 '+number(-a)+'。')+notes
 const sign=top?-1:1
 const at=(east,north)=>[79+sign*east,99-sign*north]
 const dot=at(42*e,42*n)
 const foot=at(42*b*x,-42*a*x)
 const eye=at(-57*a,-57*b)
 const q=[240+56*x,99-56*y]
 let art=text(79,12,'俯视 · '+map,mint)+text(240,12,'投影 · '+seen,blue)+
   circle(79,99,42,ink)+line(...at(-58*b,58*a),...at(58*b,-58*a),mint)+
   line(...eye,...at(51*a,51*b),ink,2)+circle(...eye,5,blue,blue)+
   line(...dot,...foot,gold,2,'stroke-dasharray="3 3"')+circle(...foot,4,gold)+circle(...dot,3,gold,gold)
 for(const [j,dir]of ['北','东','南','西'].entries()){
   const angle=j*Math.PI/2
   art+=text(...at(71*Math.sin(angle),71*Math.cos(angle)),dir,blue,13)
 }
 art+=circle(240,99,56,blue)+line(177,99,303,99,ink)+line(240,36,240,162,ink,1,'stroke-dasharray="3 3"')
 if(depth&&done&&d<0)art+=circle(...q,6,gold,'none',2)+line(q[0]-5,q[1]-5,q[0]+5,q[1]+5,gold,2)
 else art+=circle(...q,5,gold,depth&&done?gold:'#0c2729',2)
 art+=text(79,193,'蓝点 · 观察人',blue,13)+text(240,193,'横线 · 地平线',blue,13)
 return figure(axis+values+'。金点为目标的投影。',209,art)+notes
}
function problem(s){
 const {markNo:i,yaw,depth}=s,p=projectMark(i,yaw)
 const [name,,,,info,why]=marks[i]
 const pos=side(p.x),face=depth?side(p.d):3
 const way=j=>[labels[j],['横位为负才落在左半边。','横位为正才落在右半边。','横位等于零，投影才在中线上。'][j]]
 const reason=['深度为负，球体会挡住它。叉号标的是投影，不能当成看到了实物。','有正的深度，目标在球体的近侧。','深度为零，点落在轮廓上。','虽然可以另作推算，深度这一栏仍为空白。']
 const need=['需要深度为负的记录。','需要深度为正的记录。','要看到零深度记录。','这一栏明明有深度数值。']
 const first=ask('面朝圆心，目标的投影落在何处？',i+yaw,way(pos),way((pos+1)%3),way((pos+2)%3))
 const wrong=j=>[kinds[j],need[j]]
 const second=ask('只核深度记录，能登记哪项？',2*i+yaw+depth,[kinds[face],reason[face]],wrong(face===3?0:3),wrong(face===0?1:face===1?2:face===2?0:1))
 const sky=i>=2
 return {focus:name+' · 朝'+directions[yaw],subject:'纸面与视野',questions:[first,second],
   controls:row('固定一签或一个时点','markNo',marks.map(t=>t[0]),i,3)+row('观察人朝向圆心 · 选面朝方向','yaw',directions,yaw,4)+
     row('只转俯视盘','top',['北在上','南在上'],s.top,2)+row('投影深度','depth',['撤去','保留'],depth,2)+row('同一题的两种呈现','table',['圆盘','文字表'],s.table,2),
   diagram:done=>view(s,p,done)+compare(name,info+'。'+why,'固定参照','地平线高度为零。横位向右为正，深度向观察人一侧为正。'),
   before:'正投影的横位由朝向决定。图面旋转只改变俯视盘。下题只许查看深度这一项，不能把空白当零。',
   instruction:'课堂用不透明的单位球，做水平正投影。金色标记表示投影点，核对后用叉号指出背面点。可换文字表按数值完成同一题。',
   after:sky?'日内四个位置为观络示例，日升日落只作比方，不推算真实天体。':'方位签解释传统升降说法。参照人体只示脏名，盘上的东西不代表器官实际位于哪边。',
   witnesses:sky?['Q27.2 另读时令','R07.2 另读四时']:['Q27.3 时与位','R28.1 站位条件'],
   sources:[sky?'PARRYD8SE':['M04','ARN2ZQFF'],'PAR5A35MM',depth?['PAR4Y3G88','ARHHUG33']:'PAR4Y3G88',sky?['PARRCTDAM','AR5UK9WB']:['PARRCTDAM','AR4CAV3Z']],
   scene:sky?undefined:body(i?3:0),
   links:[reading('换读总图的两处视野',55,{tab:0,viewpoint:yaw===7?1:yaw===3?2:0}),
    sky?reading('日内与一年另比',32,{tab:0,scale:3,spoke:[3,6,9,0][i-2]}):
      reading('把左右带回面部两颊',30,{tab:0,plane:1,sector:i?3:0,viewpoint:1}),
    reading('比较对面站位',179,{markNo:i,yaw:(yaw+4)%8,top:s.top,table:s.table,depth})],
   quiz:sky?['只转俯视盘，时标会从晨变暮吗？',['会','不会','按盘面定'],1,'改变时点要重新选择时标。']:
    ['观察人改到对面，肝签和肺签要交换名字吗？',['要','不要','看投影'],1,'改变的是观看方向，签的名称和方位仍保留。']}
}

export const horizon=evidenceLesson(179,{markNo:0,yaw:0,top:0,depth:1,table:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.markNo=(s.markNo+1)%6;s.yaw=(s.yaw+1)%8;return}
 if(!['markNo','yaw','top','depth','table'].includes(k))return false
 s[k]=n
 if(k==='table'||k==='top')return false
 if(k==='depth')return 'second'
},'五行时位',[
 '方位签只是传统解释的参照。观察人、球和时标的坐标由观络设定。',
 '俯视盘表示站位。另一幅只显示横位和高度。深度记录另列。',
 '球面上向观察人一侧为正。金色落点指投影，背面点以核对后的叉号示意。',
 '深度空白不能登记为零。此处只问记录，不要求用球面约束反推。'
])
