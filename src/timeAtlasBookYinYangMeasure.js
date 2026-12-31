import {figure,text,line,compare} from './timeAtlasStudyKit.js'
import {sampleView} from './timeAtlasBookCircleSample.js'
import {tag,ledger,on,sources} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const topics=['时点关系','曲分互含','八纲分栏','制约方向','阴虚一词']
const stances=['不附观点','重阳说','重阴说','换作处事']
const notes=['','一种侧重，先谈阳的推动。另有重视阴的解释。','另一种侧重，先谈阴的濡养。也有重视阳的解释。','借互含谈处事留有余地。请讨论，从图形换到了什么问题？']
const markers=[4,7,0]
const records=[
 ['外记寒','里记热','同刻两处','并列内外','同一时刻登记两处，只比较两处的描述。'],
 ['同处先寒','同处后热','同处两次','可谈转变','题内在同处前后两次另记了性质。'],
 ['一签记寒','一签记热','未写时点','先补时间','同时还是先后，题内没有说明。'],
 ['一签记寒','另一签缺','只给一端','先补乙签','只剩甲，缺的乙签不能按相反填入。']
]
function chart({equal:e,mask:m,base:b,flip:r}){
 const measure=i=>i&&!e?3:6
 const marker=markers[b]
 const labels=[]
 let art=line(35,119,284,119,blue,1.6)
 if(marker)art+=line(34,119-marker*13,285,119-marker*13,blue,1.5,'stroke-dasharray="4 3"')
 for(let i=0;i<2;i++){
   const x=r===i?96:224,tone=i?mint:gold,n=measure(i),yes=on(m,i)
   if(yes)for(let j=0;j<n;j++)art+=line(x-22,112-j*13,x+22,112-j*13,tone,9)
   const label=(i?'阴端':'阳端')+(yes?' · '+n+'格':' · 未列')
   labels[r===i?0:1]=label
   art+=text(x,135,label,tone,13)
 }
 return figure('虚构长度。'+(marker?'横线在第'+marker+'格':'未给参照线')+'。从左到右，'+labels.join('，')+'。隐藏的格数不做推断。',149,
   text(160,10,marker?'参照 '+marker+' 格':'未附标尺线',blue,13)+art)
}
function quantity({base:b,mask:m,equal:e}){
 const key=!m||!markers[b]?'missing'+Number(!!m):'compare'+m+b+Number(e&&on(m,1))
 const value=m===1?'只见阳端':m===2?'只见阴端':'两端均缺'
 const why=!m?'两端均未列，观点补不出数值。':!markers[b]?'条长可见，超过哪条线还不明确。':m<3?'比较需要两端都可读，不能从一边推出另一边。':
   b?'两条都在七格线下，不能换成四格线来判。':e?'两边都是六格，均高于四格。这不能证明身体协调。':'阳端高于四格，阴端低于四格。仅描述这张图。'
 const answer=!m?value:!markers[b]?'缺参照线':m<3?value:b?'都在线下':e?'都高于线':'一上一下'
 return question(key,'要对读两端与横线，材料支持哪一句？',key.startsWith('missing')?Number(!!m):m+b+Number(e&&on(m,1)),
   [answer,why],[answer==='都高于线'?'一上一下':'都高于线','必须先看横线，再核对每一端。'],
   ['已知协调','图中长度和协调的要求分开读。'])
}
function sub({panel:p,time:t,flip:r,eyes:e}){
 if(!p){
   const [a,b,title,right,why]=records[t]
   const order=r?[b,a]:[a,b]
   return [figure(title+' · '+order.join('，'),83,text(160,16,title,blue,13)+order.map((w,j)=>tag(82+156*j,53,w,gold,138)).join('')),
     question('event'+t,'只按下栏这两签，有哪些关系可读？',t,
       [right,why],[t===1?'并列内外':'可谈转变','核对是否同处，时间有没有分开。'],['证明制约','这两签没有交代作用方向。'])]
 }
 if(p===1)return [sampleView({mode:3,stage:e,slot:0,edge:3}),
   question('eyes'+e,'曲分之外，有没有用小点另示互含？',e,
     [e?'有两点':'未标两点',e?'色块中的异色点用来表示互含。互含与两项一起出现分开说。':'这一版图里只有分界，没有另加小点。'],
     [e?'只有分界':'已标互含','看异色小点在不在。'],['可排先后','小点的所在没有约定起点和方向。'])]
 if(p===2)return [ledger([['表里','没有填写','',false],['寒热','另记热'],['虚实','没有填写','',false]]),
   question('outline','下栏能核到哪个范围？',1,['仅寒热','已列的热不能代填表里和虚实。'],['虚实已定','缺对应材料。'],['三栏齐全','总括不能填满空格。'])]
 if(p===3)return [compare('另列两记','一方长，另一方短','再问方向','没有给出先后和干预记录'),
   question('mutual','下栏足以支持方向吗？',2,['方向待核','两项高低并未证明是谁制约谁。'],['长使短','并列不说明致因。'],['短使长','还缺另证。'])]
 return [compare('另读名称','阴虚','另列关注','只问失于滋润这一面'),
   question('word','此处该圈哪一个问题？',1,['润养一面','同一概括下仍可分别问热象、所涉部位和润养。'],['已有热象','没有记下。'],['已定部位','只留名称无法确定。'])]
}
function problem(s){
 const {base:b,mask:m,stance:i,panel:p,time:t,flip:r,eyes:e}=s
 const [example,second]=sub(s)
 return {focus:stances[i]+' · '+topics[p],subject:'读数不随观点改',
   controls:options(s,['base','横线',['四格','七格','收起']],['equal','换阴端的记录',['原签','另一签']],
     ['flip','阅读顺序',['照原位','左右换位']],['stance','叠加观点',stances,2],['panel','下栏另问',topics],
     ...(!p?[['time','另看两签',['同刻','先后','缺时','只给甲'],4]]:p===1?[['eyes','异色小点',['撤去','列出']]]:[]))+
     sources('保留上栏的哪一端',m,['阳端','阴端']),
   diagram:()=>chart(s)+(i?ledger([['观点',notes[i],'说明不改变记录']]):'')+example,
   questions:[quantity(s),second],before:'图中长度是教学用的格数。选定一条线，分别看两个色条。下栏另起一个例子。',
   instruction:'上栏改横线、收起一端或换观点。下栏只依这道小题的签。调换左右不会交换签上的先后。',
   after:'重视一方不证明另一方不足。两边一样长也不足以定义协调。谈偏盛要说与谁比。谈转化另查先后。',
   sources:[['PAR2ZUKNQ','AR7BBBJQ'],['PBRUGQR54','BRHWALSN'],'PARF5WKTT','PAR5FCDX6',...(!p?['PAR453SDP','PARSF7GM7']:p===1?['PARJ7CT9W']:p===2?[['PARCQ6EQK','ARJLLCS6']]:p===3?[['PARLUHD6V','AR6YEWLW']]:[['PBRFXE7YC','BRB484X2']])],
   witnesses:['Q23.3 相对平衡',b===1?'R07.2 背景不同':'R07.0 读数',
     ...(p===1?['Q23.2 曲分','R23.1 中爻另读']:[]),...(i===3?['Q23.0 不同话题']:[]),
     ...(i===1?['R30.0 阳画增加']:i===2?['R30.1 阴画增加']:[])],
   links:[reading('再看参照开关',81,{tab:0,cover:Number(m!==3)}),
     p===1?reading('回到曲分小点',180,{mode:3,stage:e}):!p?reading('改第二签内容',156,{time:t,flip:r}):
       p===2?reading('八纲分开查',23,{tab:1}):p===3?reading('关系与状态',21,{tab:1,move:0}):
        reading('同词另换对象',155,{missing:m===3?0:1})],
   quiz:['改为先讲阴的一面，原来的两条记录怎样处理？',['调低另一条','保持原记录','补一条日期'],1,'观点改变不增加或修改观察。']
 }
}
export const yinYangMeasure=caseLesson(207,{mask:3,base:0,stance:0,equal:0,panel:0,time:0,flip:0,eyes:1},problem,
 s=>({time:(s.time+1)%4,panel:(s.panel+1)%5,stance:(s.stance+1)%4}),'条件取象',[
 '侧重哪一方属于解释取向。处事的引申仅供讨论。','量的示意、时间登记和另附的观点分开核对。','比较看参照，转化要有对应时点，制约方向另需材料。','图形不添时点，不补缺失的记录，也不提供个人判断。'
])
