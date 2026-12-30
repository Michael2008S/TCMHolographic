import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const clues=[
 ['滑利','课堂样片摸起来滑，借容易滑过的一面。','质地记录','表面怎样是这一张的材料。',['PBR4JPCFU','BR8CXVGJ']],
 ['香气','另记芳香易散，拿气味的散开作比。','气味记录','气味有单独的说明。',['PBR4JPCFU','BRR46LU3']],
 ['木通','只给木通一名，取名中的通字。','名称联想','字面可以作线索，却没有观察到材质。',['PBR4JPCFU','BRWSV4ST']],
 ['穿行','讲行动特点时用穿行来比喻通过。','行动描述','这里借的是活动方式。',['PBR4JPCFU','BRWGYKQC']]
]
const parallels=[
 ['同一部位','两份说明都指样片的中心。','同指可连','所指确实相同，先按部位归档。','断开同指','两处都已经指明是材料中心。','PBRAXSU79'],
 ['同字','甲说去掉材料的心，乙说心主神明。','断开同指','甲谈部位，乙谈藏象。字相同不能把对象合并。','同指可连','材料的中心和传统概念还没有共同的所指。','PBRAXSU79'],
 ['形似','两块样片的轮廓相近，能说用途也相同吗？','只比外形','直接材料只及于形状。','用途也同','没有作用方面的依据。',['PBRFTJSSR','BRWYC9N6']],
 ['依附','谈桑寄生时，另有依树而生的说明。','取依附关系','所取的是怎样依存，不能缩成只看地点。','只取生长处','材料还交代了它和树的关系。',['PBRTY8UKJ','BRXLM968']],
 ['生境','课堂卡只记长在近地处。','只取生长处','标出的是所处位置。','取穿行特点','没有记录怎样活动。',['PBRTY8UKJ','BRQSXCZ8']],
 ['行动','另一例只说能从空隙中钻过去。','取穿行特点','所借是通过时的行动。','取依附关系','没有记载靠什么而生。',['PBRTY8UKJ','BRS5LWTP']]
]
function problem(s){
 const {focus:i,mask,side:j}=s
 const shown=k=>!!(mask&(1<<k))
 const [name,clue,label,why]=clues[i]
 const [title,story,right,note,miss,hint,card]=parallels[j]
 const first=ask('第'+'一二三四'[i]+'签凭什么谈通？',i+Number(shown(i)),
    shown(i)?[label,why]:['本签无据','别的线不能移来代替已经收起的一张。'],
    shown(i)?['本签无据','本格还留着一张材料。']:[label,'这张材料已经收起。'],
    ['有实效记录','这四条线索都不提供疗效资料。'])
 const second=ask(j<2?'两处心字要不要按同指相连？':'旁例借了哪一面？',j,[right,note],[miss,hint],
    ['可推人体用途','文字类比不能代替独立验证。'])
 const witnesses=['Q12.0 取象的角度',i===2?'R32.1 从设想提问':'R32.0 从记录取象',
   j===1?'R32.3 同名复核':j===2?'R33.0 相似的限度':'R33.2 能说明到哪']
 return {focus:'通窍 · '+(shown(i)?name:'待核')+'与'+title,subject:'同词的不同来路',questions:[first,second],
   controls:row('第一问查哪张','focus',['一','二','三','四'],i,4)+row('第二问的例子','side',parallels.map(x=>x[0]),j,3),
   diagram:done=>{
     let art=text(160,14,'点一张签可收起或补回',gold,13)
     const pins=[]
     for(const [k,[word]]of clues.entries()){
       const x=43+k*78,tone=i===k?gold:shown(k)?mint:ink
       pins.push([x,51,'slip',k,shown(k)?word:'补'+'一二三四'[k],!!shown(k),72,tone])
       if(shown(k))art+=line(x,94,160,119,tone,i===k?3:1,'stroke-dasharray="4 3"')
       art+=text(x,86,i===k?'查此签':'',tone,12)
     }
     art+=tag(160,132,'通 · 只核借喻',blue,155)
     if(j<2){
       const action=done?right:second.choices[s.second]?.[0]
       if(action!=='断开同指')art+=line(114,187,206,187,action==='同指可连'?mint:ink,2,action==='同指可连'?'':'stroke-dasharray="3 4"')
       art+=tag(63,187,'心 · 甲',mint,102)+tag(257,187,'心 · 乙',blue,102)
       if(action==='断开同指')art+=text(160,187,'断开',gold)
     }
     const active=clues.filter((_,k)=>shown(k)).map(x=>x[0])
     return figure('现有签。'+(active.join('、')||'全缺')+'。'+(j<2?'甲乙两个心字，供辨同指。':''),j<2?214:158,art,pins)+
       compare('当前一签',shown(i)?clue:'此签没有内容。','另辨 · '+title,story)
   },
   before:'上方虚线表示可以拿来讨论的一条材料。点签改变有无。选同字的判断时，下面的等同线会随选择变化。',
   instruction:'先查材料到底提供了什么。借通字来讨论，未必真有疏通作用。右边的例子独立作答。',
   after:'归档时保留观察和取象的差别。上方四签不构成药效或用法的依据。'+note,
   witnesses,sources:[['PBR4JPCFU','BRD442NL'],...clues.filter((_,k)=>shown(k)).map(x=>x[4]),card],
   links:[reading('回看药象角度',24,{tab:0,facet:[7,1,5,8][i]}),
     reading('换一条取象理由',152,{object:0,aim:j===2?1:0}),reading('只核名称',169,{focus:2,mask:4,side:1})],
   quiz:['撤去气味记录，名称签还在，能从名称恢复先前的气味吗？',['可以','不可','看字数'],1,'要查独立的气味描述。']}
}
export const imageOrigins=evidenceLesson(169,{focus:0,mask:15,side:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.focus=(s.focus+1)%4;s.side=(s.side+1)%parallels.length;return}
 if(k==='slip'){s.mask^=1<<n;return s.focus===n?'first':false}
 if(k==='focus'||k==='side'){s[k]=n;return k==='focus'?'first':'second'}
 return false
},'药方寻义',[
 '样片是观络举例，用来说明传统取象怎样选一个特点。',
 '质地、气味、名称和行动分别登记，名称签只作联想。',
 '先确定对象，再说明想借哪一面。同字和同形都不足以证明用途。',
 '收起某签后，不从其他签恢复它的内容。'
])
