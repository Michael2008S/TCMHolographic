import {figure,text,row} from './timeAtlasStudyKit.js'
import {rowAddress} from './timeAtlasReadingRows.js'
import {tag,ledger,arrow} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const cards=[
 ['治','F13.1','治的含义','解释治字','PBR7MZHE8'],
 ['相傅','F13.2','所借的比方','相傅如何说','PBRC9ETTC'],
 ['肝藏','blood.1','血的贮调','藏血一项',['PBR2RF4RE','BRWCYHBQ']],
 ['肺助','blood.3','助心行血','肺的协作',['PBRC633AE','BR2NN8BU']],
 ['所化','blood.9','化血来路','营气与津液','PARP6MWLH'],
 ['位置','jiao.10','肝胆的部位','部位划分','PBRQEUAEX'],
 ['病证','jiao.11','肝系病证','温病分层','PBRQEUAEX'],
 ['经名','jiao.12','手少阳','三焦与枢',['PBREJFLJ7','BRK2AX9V']],
 ['读序','Q08.0','五列的顺序','默认的荥列题','PBRDN85XR'],
 ['总题','F13.0','治节有几说','这里只给讲解','PBR5H9M6G']
]
const situations=[
 ['本行','从第二行进课，又换了一个题内条件。','第二行','入口指向点击时的行。','课内新条件'],
 ['多去向','同一行有两个入口，从后一个进课。返回时焦点在哪？','后一个入口','保留了原按钮，仍能换到前一个问题。','第一个入口'],
 ['换题','课堂已有选择。打开另一题，再按课堂返回。','原选择仍在','新题没有预选，退回时找回上题的选择。','带去新答案'],
 ['同文表','甲乙两张表有相同的一行。从乙表出发回哪里？','乙表原行','内容相同也要记得从哪张表进入。','甲表同文行']
]

function launch(s,c){
 const {caseNo:j,channel,shu,other}=s
 if(j===10){
   const entry=c.shuRows[channel],p=entry.points[shu],next=rowAddress(p.code,5,c.shuRows)
   return {name:'经水',source:c.short[channel]+' · '+p.role+'列',aim:c.short[channel]+'外合',...next,
     book:'Q08.0 列名另核',refs:['PBRDN85XR',c.network.main[channel].startsWith('足')?'PBR5VNDTE':'PBR5LP56V']}
 }
 const [name,code,source,,id]=cards[j]
 const dest=j<2&&other?1-j:j
 const aim=cards[dest][3]
 const [item,index]=cards[dest][1].split('.')
 const next=j===8?{target:{version:133,selection:{}},kind:'other',note:'原行只问表头，默认练习已经改问具体的一格。'}:
   j===9?{target:null,kind:'explain',note:'此例没指定要进的某一课。先读说明即可。'}:rowAddress(item,+index)
 const task=j<2&&other?{...next,kind:'other',note:'两格在同一页，但把治字与相傅的提问交换了。'}:next
 return {name,source,aim,...task,book:code+' '+name,refs:j<2?['PBRATJRRX',id]:[id]}
}
function questionAt(s,a){
 const units={same:'原位回看',other:'换题对照',explain:'停在讲解'}
 const choices=Object.entries(units).filter(([k])=>k!==a.kind).map(([k,label])=>[label,
   k==='same'?'比较对象、问法和题位，不能只看标题。':k==='other'?'先查有没有另一个实际问题。':'题面已经给了明确的去向。'])
 return question([s.caseNo,s.other,s.channel,s.shu].join('/'),'从这行到所列位置，属于哪一种？',s.caseNo+s.shu+s.other,[units[a.kind],a.note],...choices)
}
function problem(s,c){
 const {caseNo:j,channel:i,shu:k,backTo:b}=s,a=launch(s,c)
 const [place,prompt,answer,why,bad]=situations[b]
 const aim=a.target?'V5.'+a.target.version:'未指定课'
 const first=a.target?[reading('按题中去向查看',a.target.version,a.target.selection)]:[]
 const change=j<2?[['other','同一页上换哪一格',['本格','交换两格']]]:[]
 const links=j===10?reading('同一列另看配行',198,{channel:i,shu:k}):j<2?reading('再查治节的职分',187,{frame:1,aim:j}):
   j<5?reading('对照另一种分工',194,j===4?{panel:2,alternative:1}:{job:j===3?3:1}):
   j<8?reading('换一个问题',192,{angle:[3,7,6][j-5]}):
   j===8?reading('同一经读外合',37,{tab:1,channel:0,readRing:1}):reading('另学选课',218,{term:0})
 return {focus:a.name+' · '+place,subject:'核对去向与来时的行',
   controls:options(s,['caseNo','选一个教师问题',[...cards.map(z=>z[0]),'经水'],4],...change,
     ['backTo','再问返回位置',situations.map(z=>z[0]),4])+
     (j===10?row('同一列换经','channel',c.short,i,4)+row('保留来时的格','shu',c.shuRows[i].points.map(p=>p.role),k,5):''),
   diagram:done=>figure('来时的行问'+a.source+'。'+aim+'，'+a.aim+'。',112,
     text(70,18,'出发的行',mint)+text(250,18,aim,blue)+tag(70,57,a.source,mint,130,13)+
     tag(250,57,a.aim,gold,130,13)+(a.target?arrow(138,57,182,57,gold):text(160,57,'…',blue))+
     text(160,97,done?'返回时仍找原来的一行':'核对两端的所问',blue,13))+
     ledger([['再问',prompt],...(j===10?[['暂存',c.shuRows[i].points[k].name,'外合查经，回题保留本列。']]:[])]),
   questions:[questionAt(s,a),question('back'+b,'按再问这一栏，应保留什么？',b,[answer,why],[bad,'要保留原先选中的来处。'],
     ['只记总标题','同一标题下会有多个入口。'])],
   before:'行内的图表说明可以有好几个去向。比较两端所问，不要因为标题相同就把它们当成一个问题。',
   instruction:'先看入口问的是什么，再看另一边能核到哪里。下栏单独问返回位置。核对后可以进到指定课再返回。',
   after:'原行、换题和只读讲解各有用途。题内选择只跟原题走，退回时也要分清同文的两次入口。',
   sources:a.refs,witnesses:[a.book],links:[...first,links],
   quiz:['从一个读序问题转到默认穴位题，前一题的答案怎样处理？',['填进新题','留在前题','两题一起评分'],1,'新题重新读条件，原题仍可返回。']
 }
}
const defaults={caseNo:0,channel:0,shu:1,backTo:0,other:0}
export const rowDestinations=caseLesson(219,defaults,problem,
 s=>({...defaults,caseNo:(s.caseNo+1)%11,backTo:(s.backTo+1)%4}),'教师复盘',[
 '示例复用教师图解与内置课程。','相同内容可共用去向，仍保留访问的那一行。',
 '按具体对象、问题与条件辨别入口。','教师表里没有准确题位时，可以把另题标明，或停留在讲解。'
],(s,k,n)=>k==='caseNo'?{...defaults,caseNo:n,backTo:s.backTo}:undefined)
