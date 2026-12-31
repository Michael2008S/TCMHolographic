import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {figure,path,text,circle} from './timeAtlasStudyKit.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'

const names=['气逆','气滞','气陷','气闭','气脱']
const motions=['升','降','出','入','聚','散']
const axis=[['高低趋向','只比较往上和往下。'],['内外转换','圆圈示意一个范围，观察箭头从哪边穿过。'],['分合变化','看两端正在靠近还是分开。']]
const guides=['向上','向下','由内向外','由外向内','从两边靠近','从中间分开']
const examples=['另有例子把应当下行却向上冲的变化放在这个名目下。','讨论运行受阻时有相应举例，仍要另外交代条件。']
const evidence=[['只认名目','这一栏只核对分类中的名称，不能拿方向代写含义。'],
 ['另有举例','列名以外，还有具体变化的例子。举例的条件不能推广到每一支箭头。'],
 ['暂不归名','未说明功能有何变化，或材料相互抵触，均应保留问题。']]
function drawing(n){
 const arrow=(x,y,a,b)=>{
   const angle=Math.atan2(b-y,a-x),tip=d=>(a-11*Math.cos(angle+d))+','+(b-11*Math.sin(angle+d))
   return path('M'+x+','+y+'L'+a+','+b+'M'+tip(.5)+'L'+a+','+b+'L'+tip(-.5),'#ffda91',3)
 }
 const shape=n<2?arrow(70,n?16:91,70,n?91:16):
  n<4?circle(52,54,33,'#679994')+arrow(n===2?52:122,54,n===2?122:52,54):
  arrow(n===4?10:58,54,n===4?58:10,54)+arrow(n===4?130:82,54,n===4?82:130,54)
 return figure('方向示意 · '+guides[n]+'。本栏不指示失调。',108,shape+text(221,48,'方向 · '+guides[n],'#c5e6df',15)+text(221,76,'没有程度刻度','#a3c8bb',12))
}
function problem(s){
 const {term:t,arrow:n,note:p}=s
 const word=names[t],kind=p===1?(t<2?1:0):2
 const slip=['只画了左边的箭头，没有写变化条件。','分类中列有'+word+'。'+(examples[t]||'本题没有另给一则解释。'),
   '同一项记录既写符合原来的职分，又写偏离职分，未说明区别。','这次谈的是正常职分，未说它发生偏离。'][p]
 return {focus:'方向和名称分开读',subject:word+' · 先辨问题',
  controls:options(s,['arrow','换一个方向',motions],['term','本次核对的词',names],['note','换一份说明',['只有箭头','分类记录','说法相冲','平常职分'],2]),
  diagram:done=>drawing(n)+ledger([['备选词',word],['说明',slip,done?evidence[kind][0]:'箭头与说明分别核对']])+
    detail('移动方向和教材分类分别演示，图中没有患者信息。'),
  questions:[decide('motion'+n,'只读箭头，此处在比较什么？',Math.floor(n/2),axis,n%2),
    decide('name'+t+p,'就所给说明，这个词可以核到哪一步？',kind,evidence,t)],
  before:'正常的职分也有方向。先问箭头讲什么，再看有没有材料支持所列名称。',
  instruction:'保持向上不变，在平常职分和分类记录之间切换。再只改方向，分类中的文字有没有增加？',
  after:'举例只说明这个词在该例中怎样使用。失调词辨读不用于给人归类。',
  sources:['PAR5VN5UW',['PARX56N9N','ARSWD434'],'PARAZBFGC',...(p===1&&t<2?[t?['PBRE2GLBG','BR3T536P']:['PBR5FYXBV','BRHNCB2S']]:[])],
  witnesses:['qi.3 气机方向','R39.0 呼气两向','R39.1 吸气两向'],
  links:[reading('方向和功能再分',153),reading('回问名称与变化',193)],
  quiz:['一张上行图可以直接说明什么？',['箭头所向','已经气逆','变化程度'],0,'还得看图在说明正常职分还是职分发生变化。']}
}
export const motionNames=caseLesson(227,{term:0,arrow:0,note:1},problem,
 s=>({term:(s.term+1)%5,arrow:(s.arrow+1)%6,note:(s.note+1)%4}),'查读与基本关系',s=>[
 '这里练习辨读传统术语。圆和箭头由课堂重绘。','两种运动分法分列。'+(s.term<2?'有条件的例子与分类分开看。':'本练习止于名目，不补充临床解释。'),
 '有明确的说明才谈该例。','只有方向或说法冲突时不作失调判断。'
])
