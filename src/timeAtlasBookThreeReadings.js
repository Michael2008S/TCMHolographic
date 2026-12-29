import {row,figure,text,line,group,pick,compare} from './timeAtlasStudyKit.js'
import {inquiry,ledger,tag,fork} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {trials} from './timeAtlasBookSeasons.js'

const ways=['易简','变易','不易']
const basis=[
 ['立一条线索','取一条关系帮助把握许多材料。要能复原这一轮压缩掉的细节。','ARJN9FZ2'],
 ['查变了哪项','先找时点、地方或记录上的差别。原来的概括可能需要改写。','ARVPNRB8 ARFU26VH ARZCAV6Y'],
 ['说清所守','承认变化的同时，可以从中概括次序。不能指定每次都发生同一个结果。','AR34WS6F ARS5CUB6']
]
function observation({phase:i,person,when,leaf,weather,show},c){
 const story=c.stories[1],who='甲乙'[person]
 const terms=[12,14].map(n=>c.calendar.terms[n].name),season=terms[when],local=['物候未知','尚未落叶','已经落叶'][leaf]
 const brief=who+'在秋日回忆昨晚怕冷。'
 const [action,note,ref]=basis[i]
 const branch=i===0?'被省去的是'+season+'这一时点、平素叙述和外候栏。':i===1?
   leaf?'同一历注下可以换一次观察。这里说的是一棵树。':'保留历注，叶子的情况暂缺。':
   '两节气的先后仍可说。眼前这棵树怎样，要看相应日期的记录。'
 const fixed=terms.map((name,j)=>[76+168*j,43,'when',j,name,j===when,101])
 const mark=76+168*when
 const diagram=figure('历法次序保留，选一个时点读下方现场记录',166,
   line(118,43,201,43,ink,2)+text(160,16,'先后',blue,12)+line(mark,68,mark,92,gold,2)+
   tag(mark,111,show?local:'概括中省略',show&&leaf?mint:blue,130)+text(160,150,show?'编者设例 · 树的记录':'可回放原记录',blue,12),fixed)
 const recall=ledger([['问得',story[1],story[2+person]],['历注',season,'两节气相隔一项，中间省略处暑。'],
  ['天气',weather?'当晚有雨':'未记','同地日志',!!weather],['树叶',local,'一次观察不代表整片区域。',!!leaf]])
 return {title:ways[i]+' · '+action,controls:row('选读法，保留记录','phase',ways,i)+
    row('沿用两份编者记录','person',['甲','乙'],person,2)+group('比较原记录与概括',pick('show',1-show,show?'只读一句':'回放细节',!!show))+
    (show?row('固定节气，改变一项观察','leaf',['撤掉记录','未落叶','已落叶'],leaf)+group('天气单独记',pick('weather',1-weather,weather?'撤雨的记录':'补雨的记录',!!weather)):''),
  plot:diagram+compare('编者缩写',brief,'此刻能说',branch)+(show?recall:''),
  caption:'点击节气会清空上一个时点的天气和物候。点回放可区分未记录与暂时省略。',bodyText:note+' '+branch,
  contrast:'三步是观络练习。两份记录沿用旧课，具体节气是本课设定，均不存为个人资料。',
  bids:'ARPCB8LA '+ref+' ARTZ9MA3 ARF9DSVL',rows:[0,1],more:'methods',
  links:[reading('甲乙 · 回到外候',43,{person,prior:show,leaf,date:1,weather}),reading('气候 · 同温两读',32,{tab:2,context:leaf?1:0}),
   reading('对照节气位置',54,{scale:1,solar:when?14:12}),!i&&reading('道简理详',44,{tab:2}),reading('另看平素记录',56,{tab:1,person,prior:show})],
  quiz:i===0?['压成一句后，还能从这句话知道什么？',['昨晚的自述','树叶的状态','当晚降水'],0,'缩写留下了当事人的回忆，天气和物候需另查。']:
   ['哪一项能随历注保留？',['树叶的状态','两节气的次序','下一次感受'],1,'历法排定先后，树叶和自述需要另记。']}
}
function review({testNo:i}){
 const checks=[
  ['常位','按时间次序组织参照，先不填一个地方的实况。','ARYMY7RZ ARW8HYB5'],
  ['时地','补问何时、何地、怎样观察，才能讨论这次与参照有什么差别。','ARTZ9MA3 ARF9DSVL ARS5CUB6 ARZCAV6Y'],
  ['验证','查表的判断来自哪些材料？看过多少例？是否记录没对上的例子？只举一个相合例子不能说明命中比例。','ARYMY7RZ ARFLUFYD']
 ]
 const [name,note,ids]=checks[i]
 return {title:'查一张表 · '+name,controls:row('分开三个问题','testNo',checks.map(a=>a[0]),i),
  plot:fork('查表时每个问题需要不同依据','历表',[['可供','参照'],['还需','当地观察'],['另查','检验记录']])+ledger([[name,note]]),
  caption:'上栏整理运气讨论，末栏是教师分支的追问。',bodyText:note,contrast:'不把年份、出生信息和居住地代入个人疾病预测。',bids:ids,rows:i===2?[2,3]:[i],
  links:[reading('常位与实测',54,{tab:2}),reading('从取象到理由',44,{tab:2})],
  quiz:['这次追问的对象是哪一类？',['历法参照','现场条件','表的验证'],i,note]}
}
function three({caseNo:i,premise:p},c){
 const conditions=['郁结能否条达','火会不会更盛','寒能否因热而散']
 const v=trials({caseNo:i,season:1},c,''),rowInfo=c.bookLessons.get('R12').rows[i+1]
 return {title:'锁定夏季 · '+rowInfo.from,controls:row('作者设例 · 切换前提','caseNo',['肝气郁结','肝火上炎','寒凝肝脉'],i)+
   row('固定夏，变化的是哪个前提','premise',conditions,p),
  plot:v.plot+ledger([['所换前提',p===3?'先选一项':i===p?'已核 · '+conditions[i]:'再对照本例，夏季未变','',p===i],['可带走','先分清立论前提，再与通例比较。'],['须撤回','三个例子有同一结局。','全段评价与夏季这一格也要分开。',false]]),
  caption:'用三义回读设例是编者安排。沿用肝与四时课的证候对照。',bodyText:v.bodyText,
  contrast:'保留追问条件的方法，不能据这个季节判断个人病势。',bids:'ARX53QU8 '+rowInfo.bids.join(' ')+(i===2?' AR7L4XJU':''),rows:i===1?[4]:[1],more:'R13 R12',
  links:[reading('逐季对看',27,{tab:1,season:1,caseNo:i}),reading('另问春与肝',55,{tab:1,caseNo:i,season:1})],
  quiz:['换例之后还可沿用的是什么？',['原先的结局','先核实前提的做法'],1,'同一季节下，换一组所据就可能换一个解释。']}
}
export const threeReadings=inquiry(79,{phase:0,person:0,leaf:1,weather:0,when:0,show:1,testNo:2,caseNo:1,premise:3},'PARR933D9 PARYMY7RZ PARW8HYB5 PARLM6SU9 PARZCAV6Y PAR7L4XJU',
 'R28.0 R28.1 R28.2 Q14.3 R12.2',
 [['同一例三读',observation],['审表',review],['迁移到肝例',three]],(s,k,n)=>{
  if(k==='when'&&n!==s.when)s.leaf=s.weather=0
  if(k==='caseNo')s.premise=3
  if(k==='phase')s.show=Number(n!==0)
  s[k]=n
 })
