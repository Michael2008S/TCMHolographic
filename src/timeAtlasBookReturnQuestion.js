import {caseLesson} from './timeAtlasSeminarCase.js'
import {decide,rails,detail} from './timeAtlasBookSteps.js'
import {reading} from './timeAtlasSeminarKit.js'
import {ledger} from './timeAtlasSeminarInquiry.js'

const pages=[
 ['元气','气机的方向','四向怎么分','qix10.3',0,153,'PAR5VN5UW'],
 ['宗气','气机的方向','四向怎么分','qix11.3',0,153,'PAR5VN5UW'],
 ['三焦水液','肾与肺的联系','回布的一段','waterJiao.2',0,137,'PBR8T252S'],
 ['先天之精','先后天相资','双向支持','jingx3.4',0,108,'PBRU55K5T'],
 ['后天之精','先后天相资','双向支持','jingx4.4',0,108,'PBRU55K5T'],
 ['五味总表','五味原序','比较两列','matrix.2',1,135,['M09','BR2P3X6W']],
 ['五味竖读','木一栏所见','核对该格','D3.0',0,135,'PBR2P3X6W'],
 ['脾升助力','多种条件','只取一对','Q22.1',2,null,'PBRMWJBMV']
]
const kind=[['同问再读','核对的关系保持一致。可共用练习，仍须记下各自的入口。'],
 ['换题对照','原序与比较是两件事。列里都有五味，也不能沿用原题答案。'],
 ['留在讲解','只拿一对升降，检查不了原行所说的多项条件。']]
const menus=[[0,1,2],[3,4,7],[5,6,0]]
function problem({entry:i},c){
 const [where,ask,aim,key,why,v,source]=pages[i],choice=menus[i<3?0:i===5||i===6?2:1]
 const [id,n]=key.split('.')
 const r=c.bookLessons.get(id).rows[+n]
 const go=choice.map(k=>[pages[k][0],k===i?'恢复从这里打开的那一行，以及当时的阅读方向。':'题目可能相关，但这不是刚刚打开的入口。'])
 return {focus:where+' · '+ask,subject:'先区分问法，再还原来路',
  controls:'',
  diagram:done=>rails('选择要出发的教师行',pages.map(([name,line,goal],j)=>[name,line,goal,true,['entry',j,j===i]]))+
    ledger([['原行',r.from+' · '+r.verb+' · '+r.to],['要核对',aim,done?kind[why][0]:'先看问题有无改变']])+
    detail(i===6?'这里沿着同一列往下读，返回时要保留方向。':'同一个题目可以有不同的入口。'),
  questions:[decide('ask'+key.split('.')[1]+ask,'这次可以怎样接着读？',why,kind,1),
    decide('came'+i,'读完后还应看到哪个起点？',choice.indexOf(i),go,i)],
  before:'左边是进入专题的位置，中间是原问题，右边是下一步。点一行模拟从那里出发。',
  instruction:'元气和宗气下都有气机问题，来回换两次。再试五味的总表和竖读。',
  after:'核对同一行要看所问关系和条件。回程跟随实际选行，不依据练习名称猜测。',
  sources:[source,'PAR6NKKN8'],witnesses:[...(i===7?[]:[key+' '+where+'原行']),'methods.4 比较记录'],
  links:[reading('判断该往哪里读',219),...(v?[reading('再看另一课的问法',v)]:[])],
  quiz:['从两个专题进入同一问，回来时需要另记什么？',['练习总数','原来的行','相似术语'],1,'同问可共用一个练习，原入口决定返回哪一行。']}
}
export const returnQuestion=caseLesson(225,{entry:0},problem,
 s=>({entry:(s.entry+1)%pages.length}),'查读与基本关系',[
 '表中选用课程的教师问题。','教师行逐项核对。用途和回程分开记录。',
 '两个专题须在关系、说明与材料上都能对上，才能共用同问。','只共用材料的另开一问。范围不齐就保留讲解。'
])
