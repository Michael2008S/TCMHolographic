import {figure,text,line,path,compare} from './timeAtlasStudyKit.js'
import {frameLabels,frameVocabulary,columnName} from './timeAtlasBookLogic.js'
import {tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {blue,mint,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const patterns=['甲处寒','乙处寒','甲处热','乙处热','只记热','只记乙处','两项未记']
const details=[['甲处','寒'],['乙处','寒'],['甲处','热'],['乙处','热'],['','热'],['乙处',''],['','']]
const dates=['甲早乙晚','日期未记','同一时刻','乙早甲晚','乙转抄甲','署时相抵']
const timePairs=[['初日','末日'],['未写','未写'],['同日同刻','同日同刻'],['末日','初日'],['原登记','声称转抄'],['初日','初日或末日']]
const midNotes=['中间一天无登记','中间一天另记一处有热','中间一天明记与前次相同']
const ordered=d=>d===0||d===3
const modes=['不附','翻画两形','水势作比']
const facts=[
 ['两项相同','两栏都可直接比对。相同并不排除中途另有经历。'],
 ['仅位置异','两栏都作寒读。在前后确立的例子中，换位用传来讨论。'],
 ['仅性质异','同一处的寒热标记不同。前后确立后，这里用变谈换性。'],
 ['两项有别','两栏都不同。要讨论传和变，还须核对独立登记及其时间。'],
 ['性质异缺位','乙有热的描述，位置没注明。'],
 ['位置异缺性','乙指明了另一处，却没有寒热描述。'],
 ['两项不明','不能把乙的空格解释成与甲相同。']
]
function endpoints(p){
 const wrong=i=>[facts[i][0],'要选这一项，乙签应是“'+patterns[i]+'”。请分别看两行。']
 return question('detail'+p,'只对照两张纸上写下的内容，差在哪？',p+1,facts[p],
   wrong([6,5,4,1,2,1,0][p]),wrong([3,2,1,2,6,6,3][p]))
}
function timeline(d,m){
 if(!ordered(d)){
   const selections={1:['次序未知','图从左向右画，题目没有登记日期。'],2:['只可并列','两处同记没有早晚。'],
     4:['先核原件','转抄不独立。遇到字样有异，也应先核对原件。'],5:['时点待核','末次和同刻两说相抵，保留两种登记。']}
   return question('stamp'+d,'这两份登记能怎样排？',d,selections[d],
     ['甲先乙后','没有两个独立、明确而有先后的日期。'],[d===2?'日期不详':'同刻登记','核对两张纸上的时标，不能从间距推断。'])
 }
 const orientation=d?'乙先':'甲先'
 const good=['只知两端','中间有热','中间同前']
 return question('stamp'+d+m,'按登记，谁先记？中段知道多少？',d+m,
   [orientation+good[m],['先后有据，不能插入中间一步。','另有一条记载，但不足以画出连续经过。','明写相同与没有登记不同。'][m]],
   [(d?'甲先':'乙先')+good[m],'图的左右位置不定早晚。'],
   [orientation+good[(m+1)%3],'只看另附的中间一笔有没有写这一点。'])
}
function tracks(p,d,m){
 const [a,b]=timePairs[d]
 let art=tag(68,23,'甲签',mint,82)+tag(252,23,'乙签',gold,82)
 const segment=(k,y,word,first,last)=>{
   const tone=[mint,gold,blue][k]
   return line(114,y,137,y,ink)+line(183,y,206,y,ink)+tag(68,y,first,tone,90,13)+tag(252,y,last||'未记',last?tone:blue,90,13)+text(160,y,word,blue,13)
 }
 art+=segment(0,72,'位置','甲处',details[p][0])+segment(1,117,'性质','寒',details[p][1])+segment(2,162,'登记',a,b)
 if(ordered(d))art+=arrow(d?252:68,195,d?68:252,195,blue)
 return figure('甲签甲处寒，乙签'+patterns[p]+'。时间材料 · '+dates[d],ordered(d)?207:186,art)+
  (ordered(d)?ledger([['另签',midNotes[m],null,!!m]]):'')
}
function aside(i){
 if(!i)return ''
 if(i===2)return compare('比方','水面在窄处和宽处形状有别','另问日期','画面没有说明水先到哪端')
 const draw=(x,a)=>[0,1,2].map(j=>{
   const y=13+14*j
   return path('M'+x+' '+y+(a===j?'h25m10 0h25':'h60'),gold,4)
 }).join('')
 return figure('两幅另画的线组，互换一处。先看哪张不表示时间顺序。',59,draw(14,0)+draw(246,2)+text(160,27,'看图先后另说',blue,13))
}
function problem(s,c){
 const {pattern:p,dates:d,frame:f,note:n,mid:m}=s
 const [title,names]=frameVocabulary(c)[f]
 return {focus:title+' · '+dates[d],subject:'比两张纸，再核登记',
   controls:options(s,['pattern','固定甲签，换乙签',patterns,3],['dates','另给时间材料',dates],
     ...(ordered(d)?[['mid','中间一天',['无记录','另记热','明记同前']]]:[]),
     ['frame','只换上栏目录',frameLabels],['note','附一条比方',modes]),
   diagram:()=>ledger([['词表',names.map((name,i)=>columnName(i)+' '+name).join('，'),f===2?'按部位和按病证分读，另看教师栏':'名称的排列']])+tracks(p,d,m)+aside(n),
   questions:[endpoints(p),timeline(d,m)],
   before:'虚构甲乙两签。上栏只是可选的分层名称。下方的位置、性质各看一行。箭头仅按日期画。',
   instruction:'先比字面。再看时间材料，确定能否排出先后。试换词表、展开比方，观察日期有没有改变。',
   after:'在这个约定下，换位谈传，换性谈变。能说两张纸有别，不一定能说发生了变化。中间没写，留白即可。',
   sources:[['PARF6QRZY','ARZS2CYH'],...(f===1?['PARF2FGES']:f===2?['PBRQEUAEX']:[]),...(n===1?[['PAR7P9MFL','ARPKP3N6'],['PARY6W4ZH','ARVQ8M5N'],'PARBH95TZ']:n===2?[['PAR8F97XX','ARYY9AB9']]:[]),
     ...(d===2?['PAR453SDP']:[])],
   witnesses:['R38.0 次序',...(n===1?['R38.1 图形对照']:[]),...(!ordered(d)?['Q11.5 独立资料']:[]),
     ...(f===2?['R21.0 部位角度','R21.1 病证角度','R21.2 合看功能']:[])],
   links:[reading('按三轨重放',166,{frame:f,event:[m?0:1,4,2,3,4,4][d],lens:n===1?3:1}),
     p<4?reading('两项齐全再比坐标',40,{tab:0,site:p%2,nature:p>>1}):reading('查另一份登记的缺项',118,{tab:2}),
     reading('换一对名词再排',148,{record:[1,4,3,2,0,4][d],left:[0,6,10][f],right:[2,8,12][f]})],
   quiz:['只有甲乙两端，换了三种目录后能确定哪件事？',['有三次经历','中段已补齐','看过三种分法'],2,'分法增加，不会多出时点。']
 }
}
export const twoTrackChange=caseLesson(204,{pattern:1,dates:0,mid:1,frame:0,note:0},problem,
 s=>({pattern:(s.pattern+1)%7,dates:(s.dates+1)%6,mid:(s.mid+1)%3}),'四诊辨机',[
 '位置与性质采用传统辨析用语，例签、线组和比方均为课堂示意。','两个维度独立抄录。时标另核，图形只作比较。','有独立记录和明确时间，才讨论登记先后。中段需要额外证据。','漏记、同刻、转抄和时点相抵分别保留。不预测下一步。'
])
