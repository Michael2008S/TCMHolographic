import {figure,compare,text,line} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'
import {relations,stroke} from './timeAtlasBookLines.js'
import {lists,subjects} from './timeAtlasStudyLists.js'

const roles=[2,3,0]
const acts=['列出两种展陈方案','决定用第二种方案','协调各组的分工']
const tasks=['拟案','取舍','统筹']
const ideas=['谋虑','决断','统摄']
const boards=['两读','两表','中正']
const places=['初','二','三','四','五','上']
const seasonNames=['春生','甲','子','甲与子']
const means=['说少阳有生发之意','排在天干开头','排在地支开头','分别核对两套次序']
const targets=['季节取象','天干配属','时辰配经','各有起点']
const reasons=['由春天万物初生来讲升发。','甲的归属在天干表中查。','子时的配经关系要在时序课中查。','两者分别居首，不说明二者属于同一列。']

function work({person:i,slip:k},c){
 const [name,title]=c.officers[roles[i]]
 const has=k!==2,did=k!==1
 const event=did?acts[i]:'只写了班展日期'
 const office=has?title+' · '+ideas[i]:'职官签收起'
 const prompt=question(i+'-'+k,'两张签能合起来说明谁的分工？',i+k+1,
   [k?'还差一签':name+' · '+ideas[i],k===1?'日程没有记录谁做了这件事。':k===2?'登记里有行动，职官比对的依据却缺了。':name+'的职官比方对得上这次行动。'],
   [k?name+' · '+ideas[i]:'还差一签',k?'猜中可能的职官也不能代替缺项。':'记录和职官签已经凑齐。'],
   [c.officers[roles[(i+1)%3]][0]+' · '+ideas[(i+1)%3],'请分清拟方案、最后拍板和协调全局。'])
 return {prompt,event,office}
}
function second(s,c){
 const {board:j,season:i,time,merge,at,pattern}=s
 if(j===1){
   const total=lists[1].length+lists[2].length
   const distinct=new Set([...lists[1],...lists[2]])
   const label=merge?'同名合并':'两列分计'
   const count=n=>n+' 项'
   const chart=tag(61,26,'六腑',blue,106)+tag(259,26,'奇恒之腑',blue,106)+
     line(61,43,160,75,ink)+line(259,43,160,75,ink)+tag(160,75,'胆',gold)+
     text(49,72,lists[1].length+' 项',mint)+text(271,72,lists[2].length+' 项',mint)
   return {panel:figure('胆在两表都有位置，'+label,103,chart),
     prompt:question('lists'+merge,label+'，两张名单共几项？',merge,
       [count(merge?distinct.size:total),'只重了胆。'+(merge?'合计时去掉一次。':'分计时两边各数一次。')],
       [count(merge?total:distinct.size),'请核对是否合并同名。'],[count(total-2),'合并同名也要留下其中一项。']),
     note:'两列各有自己的理由。按表里关系看六腑，换成贮藏的角度还可查奇恒。',extra:['PBRRZY9M9','PBRCC55FU'],
     link:reading('核胆所在的两张表',145,{left:1,right:2,unique:merge,subjectNo:subjects.indexOf('胆')})}
 }
 if(j===2){
   const v=relations(pattern,at,0,c),bit=+v.seq[at]
   let svg=''
   for(let k=0;k<6;k++){
     const y=119-k*21,tone=k===at?gold:mint
     svg+=text(35,y,places[k],tone,13)+stroke(57,y,70,v.seq[k],tone,5)
   }
   svg+=text(225,40,places[at]+'位 · '+(bit?'阳画':'阴画'),gold)+text(225,69,'二、五居中',blue,13)+text(225,95,'奇配阳，偶配阴',mint,13)
   const right=v.correct?'当位':'不当位'
   return {panel:figure('由下往上读，当前'+places[at]+'位为'+(bit?'阳':'阴')+'画',138,svg),
     prompt:question(at+'-'+bit,'只看阴阳与位次，当前这一画呢？',at+bit,
       [right,places[at]+'位属'+(at%2?'偶':'奇')+'，所选画'+(v.correct?'符合':'不合')+'本栏约定。'],
       [v.correct?'不当位':'当位','核对奇偶，不能只看中间。'],['取决于时令','这是图内的位次问题。']),
     note:(v.middle?'在中位。':'没居中。')+'这一画'+right+'。改阴阳不会挪动所选位置。',extra:['PBR9VDLEC'],
     link:reading('把中与正分开标',111,{tab:1,at,pattern})}
 }
 const a=s.slip!==2,b=!!time
 const left=a?'职官分工':'职官待补',right=b?means[i]:'时序签撤下'
 const title=i===0?'两条解释能并读到哪一步？':'第二张签谈的是哪一层？'
 const chart=tag(70,23,left,a?mint:blue,125)+tag(250,23,b?seasonNames[i]:'缺签',b?gold:blue,120)+
   line(70,41,70,54,ink)+line(250,41,250,54,ink)+text(70,68,a?'按职能':'未给',blue)+text(244,68,right,b?mint:blue,13)
 return {panel:figure(left+'，'+right,91,chart),
   prompt:question('time'+i+time+(!i&&a),title,i+time,
     [!b?'缺时序签':i?targets[i]:a?'两说可参':'只读春生',
       !b?'职官和名单都填不了空出的时序栏。':i?reasons[i]:a?'一边说如何分工，一边取生发的意思。':'另一说所用的职官签已撤下。'],
     [!b?targets[i]:i?'同属职官':a?'只读春生':'两说齐备',!b?'当下没给这条说明。':i?'先看它在哪个序列里。':'要对照职官签是否还在。'],
     ['代替决断','时令不能代替行动记录。']),
   note:b?reasons[i]:'时序说明撤下，原有的班展记录仍按原样核对。',extra:b?[i?'PBRQ5LWRA':'PBR5C4FSA',...(a&&!i?['PBRN5UTP4','PBRD4DNB8']:[])]:[],
   link:reading('取决的两条读法',49,{person:s.person,office:+a,timing:time,period:[3,0,1,2][i]})}
}
function problem(s,c){
 const {person:i,board:j,time,slip:k,season:l}=s
 const first=work(s,c),other=second(s,c)
 return {focus:'班展 · '+tasks[i]+'与'+boards[j],subject:'胆的几种问法',
   controls:options({...s,bit:(s.pattern>>(5-s.at))&1},['person','先问哪一项',tasks],['slip','班展材料',['两签齐','缺行动','缺职官']],
     ['board','换一组问题',boards],['time','时序签',['撤下','保留']],
     ...(!j?[['season','看哪一项',seasonNames,2]]:j===1?[['merge','计数',['两列分计','同名合并']]]:
       [['at','从下选一画',places],['bit','只换此画',['阴','阳']]])),
   diagram:done=>compare('班展登记',first.event,'职官签',first.office)+other.panel+
     (done?compare('本栏',other.note,'回看行动',k===1?'未记行动，不能断言从未发生。':'班展只是比方，分工不表示性格。'):''),
   questions:[first.prompt,other.prompt],
   before:'班展是虚构的课堂例。第二问可换成读名单或辨画位。时序签只供两读栏查用。',
   instruction:'核一项分工，要找出一则做事的记录和对应职官。只说时令或列入哪份名单，都不说明当时作了决定。',
   after:other.note+(i===0?' 谋虑属于职官比方，肝的疏泄等主职另有提问。':''),
   sources:['PBRQ5LWRA',...(k===2?[]:[['PBRCC55FU','PBRKKT37W','PBRXVQQQA'][i],...(i?[]:['PBRKMU895'])]),...other.extra],
   witnesses:['R22.0 职官读法',...(!j&&time?[l?'R31.'+(l-1)+' 核对序列':'R22.1 春生取象']:[]),
     ...(i===0?['F01.0 另问疏泄']:[]),...(i===2?['R22.2 两面相参']:[])],
   links:[reading('还原班展的三项分工',111,{person:i,tab:0}),other.link,
     i===0&&reading('回到肝的主职',13,{part:0,organ:0,role:0})],
   quiz:['只见班展安排的日期，可否判断谁拍板？',['按季节找','还缺记录','看哪一画'],1,'需要关于取舍的行动说明。']
 }
}
const init={person:1,slip:0,board:0,time:1,season:0,merge:0,at:4,pattern:42}
export const decisionTracks=caseLesson(189,init,problem,s=>({...init,person:(s.person+1)%3,board:(s.board+1)%3}),
 '脏腑辨线',['以职官取象来讲分工，春生另取开端的意思。','班展用行动与职官两签。名单和画位沿用旧课的分类与规则。',
 '两份解释即使可以并读，也要分别指出依据。','缺少行动叙述不判谁作了选择。图内判断不转成性格评定。'],
 (s,k,n)=>{
   if(k==='board')return {board:n,season:0,merge:0,at:4,pattern:42}
   if(k==='bit'){
     const mask=1<<(5-s.at)
     return {pattern:n?s.pattern|mask:s.pattern&~mask}
   }
 })
