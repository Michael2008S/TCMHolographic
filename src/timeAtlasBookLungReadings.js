import {row,figure,text,body,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger,sources,on} from './timeAtlasSeminarInquiry.js'
import {assignments,clues} from './timeAtlasBookAnalogy.js'

const ways=['形位','主职','局部特征']
const aspects=['升扬','发散']
const cols=assignments.map(a=>'木火土金水'[a.indexOf('肺')])
function arrange({basis:b,side:i,openSide:f}){
 const own=cols[1]+'中之'+['木','火'][i]
 const cards=[['古文一行',cols[0],'按位置来解释这一行'],['今文一行',cols[1],'从职分来理解主配'],
   ['另看宣发',f?own:'待核',f?'只取'+aspects[i]+'这一面':'宣发已撤，主配仍在']]
 const sorted=[b,...[0,1,2].filter(j=>j!==b)]
 const plot=sorted.map((j,n)=>{
  const y=30+n*64,ok=j!==2||f,tone=ok?n?mint:gold:blue
  return tag(59,y,ways[j],tone,104)+(ok?arrow(121,y,193,y,tone):text(157,y,'未连',blue))+tag(254,y,cards[j][1],tone,108)
 }).join('')
 const note=cards[b][2]
 return {title:'肺 · '+ways[b]+' · '+cards[b][1],scene:body(3),
  controls:row('把这一问放在最前','basis',ways,b)+row('兼性只取一个特征','side',aspects,i,2)+row('宣发这项依据','openSide',['暂撤','恢复'],f,2),
  plot:figure('按问题重排三种读法。'+note,192,plot)+ledger(sorted.map(j=>[cards[j][0],cards[j][2],j===b?'当前问题':'',j!==2||!!f])),
  caption:'两种历史分类各有口径。局部取象只讨论肺金所兼的一面。',bodyText:note+'。两行的理由属于对配法的解释。',
  contrast:'两种配属加一项兼性，不计作三次观察。人体只标共同题名，不给类比作证。',
  bids:(b===1?'ARJRFM2H BRPN7D7R BRYUTBB5':'BRYUTBB5 BRPN7D7R ARJRFM2H')+(f?' '+(i?'ARZPZQEQ':'ARFCRYU7'):''),
  quiz:['依当前选定的理由，首行可以怎么填？',['火','金','金中之木','金中之火','待核'],b<2?b:f?2+i:4,note],
  wrong:{0:'兼性里也可谈火。要看问的是归入哪一行，还是在金里另取一面。'},
  links:[reading('还原两行次序',26,{tab:1,basis:b}),reading('对读宣降两面',98,{tab:2,both:f?3:2})]}
}
const routes=['看形体','记外在表现','回看前后','比拟时序','依五行归类','核对阴阳用词','借卦说关系','借职官谈分工','个人体察']
const families=[0,1,2,3,3,3,3,3,4]
const sorts=['形体观察','由外推想','事后回看','归类或比拟','个人经验']
function inquiry({clue:i}){
 const [title,ids,material,feature,meaning,,limit]=clues[i]
 return {title:title+' · '+routes[i],controls:row('按观察或解释的来路选','clue',clues.map(t=>t[0]),i,3),
  plot:ledger([['起点',material],['着眼处',feature],['可追问',meaning]])+compare('先分来路',routes[i],'需要另核',limit),
  caption:'九项可以交叉。这里只问例子的着眼处，不作等级排序。',bodyText:limit,
  contrast:'传统分类是组织材料的一种方式。从外在现象作推想还需检查别的解释。',
  bids:ids,quiz:['在本例中，'+title+'从哪一路入手？',sorts,families[i],routes[i]+'。'+limit],
  links:[reading('打开当前线索的三步',26,{clue:i}),reading('上一个研究问题',84,{tab:1,probe:i===0?0:i===2?1:2})]}
}
function check({mask:b,aim:a,times:r}){
 const labels=['取类','亲历','回看']
 const notes=['特征可以并读','记录一次体会','用后来所见追问先前解释']
 const asks=['比较两种特征','回顾自己的感受','按前后变化复查','证明可测结构']
 const ok=a<3&&on(b,a)
 const reason=a===3?'缺少独立的形态或测量材料。':ok?notes[a]+'，限于这一问。':'能回答这一问的材料未列。'
 return {title:asks[a]+' · '+(ok?'有相应材料':'还须另查'),controls:sources('分别列出三种材料',b,labels)+
    row('要回答什么','aim',asks,a,2)+row('同一份说明','times',['讲一次','重述三次'],r,2),
  plot:ledger(labels.map((n,i)=>[n,on(b,i)?notes[i]:'收起',ok&&a===i?'切合此问':'',on(b,i)]))+
   compare('表达',r?'同一说法重复三次':'仅说一次','新增独立观察','零次'),
  bids:['BRPN7D7R',on(b,0)?'BRKLX9RF':'',on(b,1)?'BRFLZUUG':'',on(b,2)?'BRR3DCEQ':''].join(' '),
  caption:'改变重述次数不会改变材料的来源。',bodyText:reason,contrast:'事后回看可以提出新问题，还须排查其他解释。',
  quiz:['只按当前材料，哪份切题？',[...labels,'还须另查'],ok?a:3,reason],
  links:[reading('核验前还要什么',84,{tab:1,point:2,probe:a===3?0:2}),reading('材料能否答题',72,{tab:1})]}
}
const waters=[
 ['水液','肺行水','讨论水液的布散和下行。','BR6JUQJ7 BRNZQBZT',reading('查三焦的分工',99)],
 ['五行兼性','金中之水','先保留肺金，再取行水这一面。','ARBMETYY',reading('读肺金的互藏',20,{organ:3,inner:4})],
 ['经水外合','手太阴','问肺经外合哪个水名，不涉及体内通道。','BR5FGQAK BRAEZ889',reading('回到经水',19,{channel:0})],
 ['五输取象','井到合','借水流说五类的次序，不推算实际流速。','BRDN85XR BRLV4RB8',reading('辨流动之喻',86,{tab:2})]
]
function water({water:i}){
 const [category,name,note,bids,link]=waters[i]
 return {title:'同一个水字 · '+name,controls:row('先看这句话在问谁','water',waters.map(t=>t[1]),i,2),
  plot:ledger(waters.map(([kind,topic,n],j)=>[topic,j===i?n:'另一问',j===i?kind:'',j===i])),
  caption:'从肺例展开的四种课堂问题，还可以另查其他义项。',bodyText:note,contrast:'问经水时，外合对象要按经名核对。问五输时还要把水流比喻和五行的水列分开。',
  bids,quiz:['这一项把水用在哪层？',waters.map(t=>t[0]),i,note],links:[link,reading('水道各段',100)]}
}
export const lungReadings=studio(109,{water:0,basis:0,side:0,openSide:1,clue:0,mask:7,aim:0,times:0},'PBRYUTBB5 PBRPN7D7R L02 PBRX4HVY8 PBR76A9WB PBRR3DCEQ PBRUFJKH6 PBR3D3FVN PBRFLZUUG L01 L03 PBRKLX9RF W01 W02 W10 W12',
 'variants.1 variants.2 variants.3 R19.0 R19.1 R19.2 R20.1 R32.2',[
 ['肺的三读',arrange],['九种线索',inquiry],['谁能作答',check],['水字四问',water]
])
