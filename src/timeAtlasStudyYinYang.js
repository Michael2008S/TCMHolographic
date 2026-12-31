import {numberedTerm,row,group,linked,figure,text,line,path,circle,compare} from './timeAtlasStudyKit.js'

const light='#fae7b3',dark='#102028',jade='#6de5cf',rust='#e27257'
const tabs=['读太极图','关系变化','失调辨义']
const features=[
 ['圆','整体','同一圆内谈双方，先说明比较的是哪个整体。比如先定一天，再把白天和夜晚放到一起。','AKZ5L6UH、AKNS9ZHG、AKAZT5V6、AK67R7QS · 阴阳四图'],
 ['两鱼','相对而分','明暗指向成对的属性。把昼与夜相比，昼属阳。若把白昼再分，上午与下午又可相对而言。','AK67R7QS、AKPYXC9W、AK8R6V2T、AK7EN95G、AKCRGGNF、AK55Q9JV'],
 ['鱼眼','相互寓藏','上眼在浅色里留了深色的一点，下眼恰好相反。借这对小圆看互藏，还能继续问每一面怎样再分。','AK7QJX8M、AK42VZXR · 图 371'],
 ['曲线','动与再分','顺着 S 形边界，一边由窄转宽，另一边由宽转窄。叠加分线，观察同一个圆内怎样再分。','AKFKBU3W、AKPFVK39 · 图 365']
]
const moves=[
 ['对立制约','相反的方向','把寒与热放在同一尺度比较。双方相对，也各自限制对方。','AKPYXC9W、AK8R6V2T'],
 ['互根','互为前提','指认白昼，要有黑夜作为对照。两鱼共处一圆，少了一方，另一方的意义也会改变。','AK352RVZ、AKSPTK64'],
 ['互用','彼此资助','以气血互用为例，先读生血时气的作用，再反过来看血怎样滋养气。两者也可能一同增长或一同减弱。','AK352RVZ、AKSPTK64'],
 ['交感','往来相应','作者用上下交会的意象来读交感。以肝升、肺降为例，重点是相反方向的运动如何相互影响。','AKCDYNU6、AKZUKPR5、AK7QJX8M'],
 ['消长平衡','看一段过程','从冬转向夏，读阳的增长。再走半圈，看阴怎样渐长。阴平阳秘说的是全程的协调，各时段的两面可以有多有少。','AK8R6V2T、AKCB74U2、AKNJE7DK、AK55Q9JV'],
 ['相互转化','看转折条件','书中借夏至一阴生、冬至一阳生讲转折。渐变讲趋势，转化追问何时、在什么条件下性质发生变化。','AKNJE7DK、AK3QW7CL、AKPGPZ2W、AKXZFB9Y']
]
const seasons=['春 · 阳长阴消','夏 · 阳极阴生','秋 · 阴长阳消','冬 · 阴极阳生']
const positions=[[49,144],[160,33],[271,144],[160,255]]
const divisions=[2,4,8,64]
// Draw each guide around the same fixed centre. No session or health data.
function taiji(focus,depth,season,motion){
 const s='M160 53 a45.5 45.5 0 0 1 0 91 a45.5 45.5 0 0 0 0 91'
 let svg=circle(160,144,91,light,dark)+`<path d="${s} A91 91 0 0 1 160 53Z" fill="${light}"/>`
 if(focus===0)svg+=circle(160,144,98,jade,'none',3)
 if(focus===3){
  const count=divisions[depth]
  for(let i=0;i<count;i++){
   svg+=path('M160 53 a45.5 45.5 0 0 1 0 91',i%(count/2)===0?rust:'#62b1a5',i%(count/2)===0?2.4:1,`transform="rotate(${360*i/count} 160 144)"`)
  }
 }
 for(const [y,c] of [[98.5,dark],[189.5,light]]){
  svg+=circle(160,y,12,c,c)
  if(focus===2)svg+=circle(160,y,19,rust,'none',2.5)
 }
 svg+=text(104,134,'阳',dark,17)+text(216,154,'阴',light,17)
 const pins=[]
 if(motion){
  svg+=circle(160,144,111,'#46706c','none')
  positions.forEach(([x,y],i)=>pins.push([x,y,'season',i,'春夏秋冬'[i],season===i,49]))
  svg+=line(160+(positions[season][0]-160)*.63,144+(positions[season][1]-144)*.63,...positions[season],rust,4)
 }else{
  const [a,b]=[['同一整体','圆内相参'],['阳 · 昼','阴 · 夜'],['上眼 · 浅色里看深点','下眼 · 深色里看浅点'],['边界再分',divisions[depth]+' 分']][focus]
  svg+=text(160,21,a,jade,16)+text(160,267,b,jade,16)
 }
 return figure(motion?seasons[season]:features[focus][0]+' · '+features[focus][1],288,svg,pins)
}
export const changes=[
 ['偏盛','阳偏盛','阴偏盛','实热','实寒','一方有余，制约另一方，着眼于实。','此处以有余为出发点，再讨论怎么理解制约。','AKPGSHFG、AK3JYREG、AKFSMZXC · 图 374、373'],
 ['偏衰','阳偏衰','阴偏衰','虚寒','虚热','一方不足，另一方相对偏显。不能把相对偏显读成它本身偏盛。','先看哪一面不足，再看对面为何显得突出。','AKFSMZXC、AKP7QUG4、AKAC687N、AK4DJUBB · 图 427、359'],
 ['互损','阳损及阴','阴损及阳','阳虚在先','阴虚在先','一方先亏，日久累及另一方。由单侧不足读到双方均亏，仍有先后与侧重。','互根互用可以说明为何一方的不足会影响另一方。','AK4DJUBB、AKTT3RJB · 图 391'],
 ['格拒','阳盛格阴','阴盛格阳','里热 · 外假寒','里寒 · 外假热','同一时点，书中的内在性质与外在表现相反。作者另提示阴盛格阳还涉及阳虚的解读。','反治的术语里有寒因寒用，也有热因热用。先辨名称所指的是外在表现还是内在性质。这里只讨论词义。','AKTT3RJB、AK3T5CEG、AKBMLSK6、AKDECYAB、AK9B295W · 图 424、354'],
 ['亡失','亡阳','亡阴','阳气骤脱','阴液骤失','书中用来描述骤然严重耗失的危候，可相互影响。不可用来给日常疲乏或口渴分级。','本页没有评估功能，不能依据图示自查。','AKBMLSK6、AKDHTYXT'],
 ['转化','阳证转阴','阴证转阳','先阳后阴','先阴后阳','对比前后两个阶段，证的性质发生改变。不能把同一时刻的真假表现直接说成转化。','回到四时图，对读消长和转化的区别。','AKDHTYXT']
]
const questions=[
 ['鱼眼与鱼身颜色相反，提示什么？',['一方含另一方','逐渐消失'],0,'鱼眼讲互藏，曲线另有渐变之意。'],
 ['同讲气血，气生血、血养气侧重哪层？',['相互转化','互用'],1,'强调彼此资助。转化需要考察性质改变的条件。'],
 ['文本讲同一时刻里热外假寒，属于哪组？',['转化','格拒','互损'],1,'格拒看内外，转化看先后，互损还要看一方亏损怎样累及另一方。']
]
function render({tab,focus,depth,move,season,kind,side}){
 const controls=row('从图到概念','tab',tabs,tab)
 const base={quiz:questions[tab],subject:tabs[tab]}
 if(tab===0){
  const [name,key,bodyText,page]=features[focus]
  return {...base,title:name+' · '+key,bodyText,refs:'Ⅰ '+page,
   controls:controls+row('点亮一处','focus',features.map(x=>x[0]),focus,4)+(focus===3?row('叠加分线','depth',['两仪','四象','八分','六十四分'],depth,4):''),
   plot:taiji(focus,depth,0,false),caption:'浅色为阳，深色为阴。选“曲线”可继续分。',
   contrast:'阴阳的归类要先说比较对象和角度。图上的面积、颜色与分线都不代表人体读数。'}
 }
 if(tab===1){
  const [name,key,bodyText,page]=moves[move]
  const links=move===2?[{version:14,selection:{tab:2,direction:1}}]:[]
  return {...base,title:name+' · '+key,bodyText,refs:'Ⅰ '+page+'',
   controls:controls+row('同一图，换一个问题','move',moves.map(([term],i)=>numberedTerm(term,i)),move,2),
   plot:taiji(move===1?2:move===0?1:3,0,season,true)+compare('所选四时',seasons[season],'移到对面',seasons[(season+2)%4]),
   caption:'按春夏秋冬点读一周。这里的季节独立于时序钟。',
   contrast:'图 422 的方位为上夏、下冬、左春、右秋。红线标所选的时段，四时主要帮助理解消长与转折。',
   related:links.length?group('换例',linked(0,'看气与血怎样互用')):'',links}
 }
 const [name,a,b,x,y,bodyText,contrast,page]=changes[kind]
 const left=side===0,top=left?light:dark,bottom=left?dark:light
 const both=kind===3
 const mark=both?
  circle(160,94,86,jade,bottom)+circle(160,94,57,jade,top)+
  text(160,94,left?'里热':'里寒',bottom,18)+text(160,22,left?'外假寒':'外假热',top,14):
  line(78,91,242,91,jade)+text(160,58,['偏多','不足','累及','内外','骤失','转为'][kind],jade)+
  [[78,left?'阳':'阴',top,bottom],[242,kind===2||kind===5?(left?'阴':'阳'):(left?x:y),bottom,top]]
   .map(([u,v,c,d])=>circle(u,91,50,jade,c)+text(u,91,v,d,18)).join('')+text(160,91,'→',jade,22)
 return {...base,controls:controls+row('辨别六类用语','kind',changes.map(([term],i)=>numberedTerm(term,i)),kind,2)+row('对读两面','side',[a,b],side,2),
  plot:figure(name+' · '+[a,b][side],190,mark)+compare(a,x,b,y),
  caption:both?'读内外两层。切换上方选项，交换明暗。':'箭头提示阅读顺序，圆的大小无计量含义。',
  title:[a,b][side]+' · '+[x,y][side],bodyText,contrast,refs:'Ⅰ '+page+' · 传统术语'}
}
const words={'太极图':{},'阴阳鱼':{focus:1},'阴阳互藏':{focus:2},'阴阳互根互用':{tab:1,move:2},'互根互用':{tab:1,move:2},'阴阳消长':{tab:1,move:4},'阴平阳秘':{tab:1,move:4},'阴阳失调':{tab:2}}
moves.forEach(([key],move)=>words['阴阳'+key]={tab:1,move})
changes.forEach(([key,...pair],kind)=>{
 words['阴阳'+key]={tab:2,kind}
 pair.slice(0,2).forEach((k,side)=>words[k]={tab:2,kind,side})
})
export const yinYang={name:'阴阳变化',version:21,initial:{tab:0,focus:2,depth:1,move:1,season:0,kind:0,side:0},words,render}
