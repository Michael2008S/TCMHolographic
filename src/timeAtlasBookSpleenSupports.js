import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {figure,line,text,compare,partner,light} from './timeAtlasStudyKit.js'
import {on,ledger} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'

const titles=['温助','肝升','湿困']
const leads=['心、肾之阳取温煦的一面。','肝的升发可帮助脾升。','问是否免受湿困，留意妨碍条件。']
const sides=['单谈脾','单谈胃','脾胃合看']
const terms=['脾在此与湿困相对，取喜燥一面。','胃在此与过燥相对，取喜润一面。','把脾的喜燥和胃的喜润放在一对里看。']
const questions=['本栏在比较哪一边的相对偏好？','若把相对偏好推到越多越好，这一步怎样看？','改问有利于生长的土，温润是在回答什么？']
const choices=[
 [['脾一边','单就脾问，参照是湿困。'],['胃一边','单就胃问，参照是过燥。'],['两边相济','脾与胃合看，燥与润各有所对。']],
 [['要留限度','借土取象时，太干也难生长。相对的喜好不能无限推。'],['取到极端','过燥的反例不能省略。'],['改成相反','遇到限度并不能直接反转偏好。']],
 [['生长条件','温润针对能否生长。原有相对偏好仍可保留。'],['替代脾职','换了所问，不宜用土的条件改写脾的职分。'],['补证肝升','说到温润也不能据此接上肝升一项。']]
]
function supports(mask,ask){
 let img=text(160,23,'脾升 · 逐项问','#f3d999',15)
 const buttons=[]
 for(let i=0;i<3;i++){
   const present=on(mask,i),x=54+i*106,tone=present?i===2?'#ffdc8c':'#82dbc5':'#8ca69f'
   img+=line(160,39,x,78,tone,2,present?'':'stroke-dasharray="4 4"')+
     text(x,144,(ask===i?'在问 · ':'')+['温','升','免困'][i],tone,13)
   buttons.push([x,100,'mask',mask^(1<<i),titles[i]+(present?' −':' ＋'),present,92,tone])
 }
 return figure('三项分别表示温助、肝升和免受湿困。按各项可单独收放。',164,img,buttons)
}
function problem(s){
 const {mask:m,ask:k,pair:p,goal:q}=s,here=on(m,k)
 const show=p===1?[partner(2)]:p===2?[light(2),partner(2)]:[light(2)]
 return {focus:'合问拆开核',subject:'脾升条件和燥润参照',
  controls:options(s,['ask','上图问哪一项',titles],['pair','下图所谈对象',sides],['goal','下图要问什么',['相对偏好','推到极端','生长所宜']]),
  diagram:done=>supports(m,k)+detail('点减号收起说明，点加号补回。同一份说明分三处读，不能相加打分。')+
   ledger(titles.map((item,i)=>[(i===k?'问 · ':'')+item,on(m,i)?leads[i]:'本题已收起',null,on(m,i)]))+
   compare(sides[p],terms[p],['问偏好','推远一步','另借土取象'][q],['只据当前参照比较。','干到难以生长，还能一直加重吗？','换成能否生长的问题，再读温与润。'][q])+
   (done?detail('湿影响运化与运化失常后生湿，叙述起点也不同。'):''),
  questions:[decide('given'+k+Number(here),'所问的'+titles[k]+'在上图中起什么作用？',!here?2:k===2?1:0,[
    ['提供助力','温煦与肝升分别讲怎样相助。'],['排除妨碍','要看能否免受湿的困扰。'],['暂缺本项','缺这一项说明不影响其余两项的读法。']]),
   decide('scope'+q+(q===0?p:''),questions[q],q===0?p:0,choices[q],1)],
  before:'一条说明里有三层。上图问什么能帮助脾升，下图才问燥润怎么看。',
  instruction:'收起肝升，仍问温助。再从单谈脾换成合看，最后把所问换为生长。',
  after:'喜燥带着相对条件。借土讲生长时另有温润的说法，不能把这种取象换成个人调理建议。',
  sources:['PBRWT2T4G',m?'PBRMWJBMV':null,on(m,2)?['PBRHHMEMT','BRB8EMLQ']:null,p!==1?'PBRHHMEMT':null,p!==0?'PBRWBNRPX':null,
    q?['PBRFWDZ65','BR8TVDYY']:null,q?['PBRAAHAXR','BR8TVDYY']:null,q===2?['PBRFWDZ65','BRRXHS4P']:null,q===2?['PBRAAHAXR','BRRXHS4P']:null].filter(Boolean),
  witnesses:['R11.1 脾的升举',m===7&&'Q22.1 三项合问',on(m,1)&&'R11.2 肝升相助',on(m,2)&&'R35.1 从湿说起',
   p===2&&'R10.1 燥润互补',p===1&&'pair.2 脾胃对看',q===1&&'R35.2 过燥反例',q===2&&'R35.3 转问生长'].filter(Boolean),
  scene:{lights:show},links:[reading('另问燥润所宜',159),reading('肝升的其他分支',229,{focus:1})],
  quiz:['收起肝升一项，能否由此否定温助？',['能','须另核温助','改按胃来判'],1,'同段列出的关系仍各有所指。']}
}
export const spleenSupports=caseLesson(230,{mask:7,ask:0,pair:0,goal:0},problem,
 s=>({mask:s.mask^(1<<s.ask),ask:(s.ask+1)%3,pair:(s.pair+1)%3,goal:(s.goal+1)%3}),
 '脏腑协作与形神',['传统脾胃分工与取象分开说。','同一处的三个条件分别显示，图上没有强度。','偏好须看对象和问题，助力与限制分开核。','收起某一项只改变上图中的相关判断。'])
