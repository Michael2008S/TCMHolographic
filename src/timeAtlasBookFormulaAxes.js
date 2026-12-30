import {row,figure,text,line,path,compare} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {shared} from './timeAtlasBookFormulas.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// Each sentence retains its own subject and origin. These arrows are
// conventions for reading the sentence, never physical trajectories.
const topics=['两方','肺系','火字','反向故事','潜与敛','营与卫','借同一象']
const pairs=[
 [['交泰丸','借上面的火往下与下面的水相会来讲。','交泰一说','上下相向','本方说明',0,'PAR22AYKM'],
  ['黄连阿胶汤','另一方论也谈上与下如何相接。','另一方论','上下相向','另段引说',0,['PAR7AB2S4','ARLZWP6Z']]],
 [['玉屏风散','这段问卫外，区分里面与外表。','里外两层','表里轴','原有关系',1,'PBR595T63'],
  ['肺的宣与肃','换问向上布散与向下清肃，分别核对。','宣肃分工','上下轴','课堂对比',2,['PBR595T63','BRJXDP8M']]],
 [['命门之火','先读传统的功能比方，不给出起点和终点。','命门功能','未定方向','功能比喻',3,'PBRNR3CA8'],
  ['归源说','在另一段方论中，借由上而下说归源。','归源一说','向下','方论用语',4,['PBRNR3CA8','BR5XUNX3']]],
 [['两面用力','故事用相反的两种动向解释配合。','故事人物','反向','叙事比方',2,'PAR72J6K9'],
  ['上下相济','换到方论中只给上下呼应的说法。','方义两端','上下相应','另段引说',5,['PBRPNEG7N','BRY7ZAGT']]],
 [['潜与重','借物有重量来讲潜下，不能折算数值。','轻重特点','向下','取重作比',4,['PAR7AB2S4','ARFLLMH7']],
  ['敛与收','收敛二字取向内的意思，没有指定落到下焦。','收束动作','向内','词义辨析',6,['PAR7AB2S4','ARLZWP6Z']]],
 [[shared[2][0],'先借向外舒展与向内收束来比较。','一散一收','内外两向','动作取象',1,['PBRPNEG7N','BR42Z8DS']],
  ['另读营卫','另一段用营卫的配合来讲，不在这里补上下。','营卫配合','未定上下','另段引说',3,['PBRPNEG7N','BR4WAF7N']]],
 [['交会比方','在另一处重讲同一组水火的升降。','水火两端','上下相向','同一比方',0,['PAR22AYKM','ARV8JD6H']],
  ['接到新例？','观络设问，能否将这样的升降搬到另一段？','新例提问','暂借上下','另提设想',0,['PAR7AB2S4','ARP9YVHJ']]]
]
const asks=['说的是谁','如何读方向','这段话的层次']
function head(x,y,dx,dy,tone){
 const end=x+dx,top=y+dy,xx=Math.sign(dx),yy=Math.sign(dy)
 return line(x,y,end,top,tone,2)+path('M'+(end-6*xx+5*yy)+' '+(top-6*yy-5*xx)+' L'+end+' '+top+' l'+(-6*xx-5*yy)+' '+(-6*yy+5*xx),tone,2)
}
function symbol(x,n,color){
 if(n===3)return text(x,89,'方向另查',ink)
 if(n===5)return line(x,62,x,113,color,2,'stroke-dasharray="4 4"')+text(x-16,63,'上',color)+text(x+16,112,'下',color)
 if(n===1)return text(x-55,89,'里',color)+text(x+55,89,'表',color)+head(x-33,80,66,0,color)+head(x+33,98,-66,0,color)
 if(n===6)return head(x-44,89,35,0,color)+head(x+44,89,-35,0,color)
 if(n===4)return head(x,60,0,56,color)
 if(n===0)return head(x,56,0,26,color)+head(x,121,0,-26,color)
 return head(x-12,114,0,-51,color)+head(x+12,63,0,51,color)
}
function problem({pair:i,task:t,mask,swap}){
 const rowData=pairs[i],on=k=>!!(mask&(1<<k))
 const questions=rowData.map((a,k)=>{
    const col=t+2
    const next=rowData[1-k][col]
    const alt=next===a[col]?'横向平移':next
    return ask('甲乙'[k]+' · '+asks[t]+'？',i*2+t+k+Number(on(k)),
       on(k)?[a[col],a[1]]:['本段缺据','此段已撤，不能猜它和另一幅的读法一样。'],
       on(k)?['本段缺据','目前有这条独立的说明。']:[a[col],'已有题名没有提供这一项说明。'],
       [alt,next===a[col]?'所选轴与这一段不符。':'回到当前一栏，不移用别处的话。'])
 })
 const rows=i===1?['R25.1 由上谈下','R25.2 由下及上']:i===0?['R23.0 水火本性','R23.1 卦画中层']:
   i===6?['R23.2 同气的一说','R32.1 另提设想']:i===3?['R32.0 记录与推想']:['R32.3 核对范围']
 const other=i===1?reading('分别看宣肃与卫外',132,{tab:1,mask:7}):
   i===5?reading('同一方的两套说法',42,{tab:0,pair:2}):i===6?reading('把后说放回原档',172,{slip:2}):
   i===4?reading('旁注和图内关系',150,{chart:2}):reading('另看上下交会',157,{pair:0})
 return {focus:topics[i]+' · '+asks[t],subject:'方意两图对读',questions,
   controls:row('固定两份材料','pair',topics,i,4)+row('依次核对','task',asks,t,3)+
     row('单独撤回说明','changeNote',[on(0)?'撤甲':'补甲',on(1)?'撤乙':'补乙'],-1,2)+
     row('保留甲乙身份','swap',['甲在左','乙在左'],swap,2),
   diagram:done=>{
     let art=line(160,4,160,168,ink)
     const order=[swap,1-swap]
     const notes=[]
     for(const [pos,k]of order.entries()){
       const x=80+pos*160,tone=k?blue:mint
       const a=rowData[k],tagName='甲乙'[k]+' · '+a[0]
       art+=text(x,21,tagName,tone,13)
       art+=on(k)?symbol(x,a[5],tone):text(x,87,'说明收起',ink)
       art+=tag(x,151,done?questions[k].choices[questions[k].correct][0]:asks[t],gold,144)
       notes.push(tagName,on(k)?a[1]:'只留题名。')
     }
     return figure('两图分别核对。'+notes.join('。'),179,art)+compare(...notes)
   },
   before:'切换左右保留甲乙身份。箭头取自本题说明，虚线只表呼应。收起哪一段，只重答对应的一问。',
   instruction:'先认题名，再看说明。箭头相同还要问动作属于谁。试着换成另一种问题，分别从上下和表里读。',
   after:['两方可以都借交会，不能将方义并成一段。','表里问题不能靠一个上下方向填答。','火字相同，功能比方和方论词义分开。','去掉故事，不会抹去另一段自己的说明。','借重说潜与借收说敛各有范围。','撤掉动作比方，另一段的营卫说仍独立登记。','复述不多出一份观察。新设想还需要其他材料。'][i],
   sources:rowData.map(a=>a[6]),witnesses:rows,
   links:[other,reading('上下交会与守位',105,{tab:0,ask:1}),reading('换一问对比',173,{pair:i,task:(t+1)%3,mask,swap})],
   quiz:['说明里出现同一种方向，能直接认定两段在讲同一对象吗？',['能','先查主体','只看箭头'],1,'方向、对象和话语归属须分别核对。']}
}
export const formulaAxes=evidenceLesson(173,{pair:0,task:0,mask:3,swap:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.pair=(s.pair+1)%topics.length;s.mask=3;s.task=(s.task+1)%3;return}
 if(k==='changeNote'){s.mask^=1<<n;return n?'second':'first'}
 if(!['pair','task','swap'].includes(k))return false
 s[k]=n
 if(k==='swap')return false
 if(k==='pair')s.mask=3
},'药方寻义',[
 '方名只供定位到讨论对象。图中分读传统方论、课堂比较和设问。',
 '甲乙各用一张说明。换过位置要按甲乙身份追查原句所问。',
 '说明给了明确方向，才读箭头。另查是否是同一对象。',
 '撤掉解释时只留题名。没有给出配合依据时不合并两说。'
])
