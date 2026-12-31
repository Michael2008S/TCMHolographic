import {figure,text,line} from './timeAtlasStudyKit.js'
import {tag,ledger} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const units=['参与者','事件','测次']
const counts=['人','件','测']
const prompts=['甲的感受','两组并看','解释关系']
const groups=['只有原表','乙另测','乙改标准','乙标准缺','甲另一次']
const notes=['甲组以到场时段划分','乙组同按到场时段分','乙组改按场地来分','乙组未写如何划分','另记甲的一次活动，仍在甲组']
const stamps=['同次有证名和一项读数','证名先记，读数次日才取','读数在，未附证名']
const talks=[
 ['收起',''],['分两栏','方案准备怎么比？预期会见到什么？哪些结果还没取得？'],
 ['换因素','保持同一时段，只换场地。还要记什么才能比较？多项微小影响如何另查？'],
 ['换尺度','把“甲说冷”“两组各有记录”“拟解释差异”分别交给谁核查？'],
 ['定标准','改问记录是否完整，原先比较体感的标准还能直接沿用吗？'],
 ['下一步','补一组、缩小所问、暂缓比较，各自留下了哪一处空白？']
]
const marks=['①','②','③','④']
function table({sample:k,copy}){
 const rows=[['甲','早场','初测'],['甲','早场','复测']]
 if(k)rows.push([k===4?'甲':'乙',k===4?'晚场':'午场','另测'])
 if(copy)rows[3]=rows[0]
 return rows
}
function count(s,rows){
 const i=s.unit,kept=new Set(),hits=[]
 rows.forEach((r,j)=>{
   const key=r.slice(0,i+1).join('/')
   if(!kept.has(key))hits.push(j)
   kept.add(key)
 })
 const options=[[0],[0,2],[0,1],[0,1,2],[1]]
 const mark=arr=>arr.map(j=>marks[j]).join('')+' · '+arr.length+counts[i]
 const wrong=options.filter(arr=>mark(arr)!==mark(hits)&&arr.length<=rows.filter(Boolean).length&&(!arr.includes(2)||s.sample))
 return question('by'+i+(s.sample===4?4:Number(s.sample>0)),'按'+units[i]+'各留最小的行号，选哪组？',i+Number(s.sample>0),
   [mark(hits),'沿金色栏归并，重抄不另算。①②是同一人的同一活动中两次读表。'],
   ...[0,1].map(j=>[mark(wrong[j]),'注意行号、参加者、场次和读表次数是四件事。']))
}
function reach({ask:i,personal:h,sample:k,stamp:j}){
 if(!i)return question('personal'+h,'这次能怎样复述甲的感受？',h,
   [h?'引述转告':'复述自记',h?'保留甲的说法和转述这一层。':'甲写下自己的感受，限于这一次。'],
   [h?'本人手记':'他人转述','看①旁边交代了谁在写。'],['两组都冷','甲的感受只涉及甲。'])
 if(i===1){
   const why=['没有乙组，不拿甲的复测充数。','两组标准相同，限于并排阅读本表。每组仅有一人。','分组条件已经改变，分列保留。','不知道分组口径，先补这一项。','换时段仍只有甲一人。']
   return question('group'+k,'只核分组口径，两组能怎样比？',k,
     [['没有乙组','限表内并读','标准不同','补分组标准','仍是一组'][k],why[k]],
     [k===1?'没有乙组':'两组可比','复测和抄件不能顶替另一组。也要有共同分组口径。'],['推至人群','本题的登记不足以向表外推论。'])
 }
 const why=['同次并列仍需另查关联、定义与其他因素。','时点没有对齐，先查测量所指。','只有读数，没有名称可对照。']
 return question('link'+j,'对①的附记最多能说什么？',j+1,
   [['同次并列','分时登记','缺名称'][j],why[j]],['彼此等同','一个读数不能替代证名的使用条件。'],
   [j===2?'已知因果':'没有测量','辨清已有的读数和待核的解释。'])
}
function board(s,rows){
 const u=s.unit
 const entries=rows.map((r,i)=>[r,i]).filter(Boolean)
 if(s.flip)entries.reverse()
 let art=text(20,16,'行',blue,12)+units.map((w,j)=>text(84+91*j,16,w,u===j?gold:mint,13)).join('')
 entries.forEach(([r,i],y)=>{
   art+=text(20,y*40+48,marks[i],blue,15)
   art+=r.map((w,j)=>tag(84+91*j,y*40+48,w,u===j?gold:mint,80,13)).join('')
 })
 const h=entries.length*40+33
 return figure('按'+units[u]+'点数。'+entries.map(([r,i])=>marks[i]+r.join(' ')).join('。'),h,art+line(9,h-3,311,h-3,ink))+
   ledger([s.copy&&['④','由①照抄'],['①',s.personal?'丙转述甲说早场觉得冷':'甲自记早场觉得冷'],
     ...(s.ask===1?[['分组',notes[0],s.sample?notes[s.sample]:'没有附页']]:s.ask===2?[['附记',stamps[s.stamp]]]:[]),
     s.talk&&['讨论',talks[s.talk][1],'开放问题，不计入本次作答']])
}
function problem(s){
 const {unit:u,ask:i,sample:k,talk:t,stamp:j,personal:h}=s
 const rows=table(s),effect=t===2,scale=t===3
 return {focus:units[u]+' · '+prompts[i],subject:'单位和问题分开选',
   controls:options(s,['unit','按哪一栏归并',units],['sample','加一张独立登记',groups],
     ['copy','另抄一行',['不抄','加④']],['flip','换行序',['小号在上','大号在上']],
     ['ask','用同一张表问',prompts],...(!i?[['personal','①的来路',['亲笔','转告']]]:i===2?[['stamp','另附说明',['同次','异时','只给读数']]]:[]),
     ['talk','教师另问',talks.map(x=>x[0])]),
   diagram:()=>board(s,rows),questions:[count(s,rows),reach(s)],
   before:'虚构课堂表。读一行，沿金色栏找相同项。④若出现，是①的抄件。第二问只核指定材料。',
   instruction:'按人、按活动或按每次读表选行。同一项留小号。换行序、换第二问或开讨论，再看哪些答案仍能用。',
   after:'归并和比较要分别核对。评价一种做法，先写它能回答哪一问。方案、所期望的结果和实际取得的资料分开说。',
   sources:[['PBRRQVZHK','BRG2ZFET'],'PARBFZ3KC',...(i===1?[['PBRUJLBLY','BRRDCMUX']]:i===2?[['PBR8WHFX6','BRPG2XSC'],['PBRX2J3PX','BRB4SR4E'],['PBRTXWN6V','BR3TLX6C']]:[]),
      ...(effect?[['PARGCLJD7','AR2D3ZLZ'],['PBRXBLNJ2','BRY5T6KH']]:scale?[['PBRFJS3GL','BR2WQQUQ']]:t===4?[['PBRWURH88','BRJNCE97']]:[])],
   witnesses:[!i?'R07.1 体感':i===1?'R38.2 比频次':'R07.0 读数',
     ...(!i&&h?['Q11.3 问得']:[]),...(i===2?['Q11.5 核材料']:[]),
     ...(i===1&&k===2?['R28.1 时地区别']:[]),...(t===5?['R28.2 核自查表']:[])],
   links:[reading('个人和群组各一窗',167,{display:s.flip,window:s.copy?1:k===4?2:0,study:[3,0,4,1,3][k]}),
     !i?reading('查记录来路',164,{viewer:h,slip:h}):i===1?reading('标准与兼项另问',120,{tab:0,rule:[2,0,1,2,2][k]}):
      reading('命名与解释分问',60,{tab:1,question:2}),
     t?reading('问题与检验换例',84,{tab:1,point:t===4?1:2,probe:2}):reading('按人和按次另算',200,{third:k===4?2:k?1:0,count:Number(u!==0)})],
   quiz:['另拟一种说明，参与人数就增加了吗？',['增加一人','人数不变','人数翻倍'],1,'改说法没有增加观察对象。']
 }
}
export const questionUnits=caseLesson(205,{unit:0,ask:0,personal:0,stamp:0,sample:0,copy:0,flip:0,talk:0},problem,
 s=>({unit:(s.unit+1)%3,ask:(s.ask+1)%3,sample:(s.sample+1)%5}),'条件取象',[
 '活动记录为虚构。教师讨论用于比较研究方法，不给立场判分。','人数、独立活动、读表次数各有不同的归并方式。',
 '同一标准使两列可在表内对读。并列、相关、可以互代并非同一判断。','缺组先留个人记录。缺标准就补问，不能把相同词当同一条件。'
])
