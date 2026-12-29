import {figure,row,text,group,pick,path,compare} from './timeAtlasStudyKit.js'
import {inquiry,sources,on,ledger,tag,arrow,fork} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'

const terms=['发脾气','喜','思','悲与忧','恐']
const clues=[
 ['话说到一半，他发脾气了。','这是一句日常表达，可用来描述发怒。词里有哪个字，不能决定它归哪一栏。','BR2MQG7Z BRS2JXKN','上','比喻升动的一面，不等于量出速度或高度。','BRQH48LV'],
 ['读完信，她很高兴。','这里读的是欢喜，情境没有交代程度。','BRD756LC','缓','和缓与过度的弛散要按语境分开。','BRZMTEWY'],
 ['同一桩事总在心头盘旋。','本例先按情志里的思虑来读。可与另一段的思考过程比较。','BR7K7Y29','结','作者着重谈过度思虑，不把日常推敲也写成郁结。','BREVCKLT'],
 ['听到分别的消息，心里难过。','表中用悲，讨论时也谈到忧伤。不可据此把所有栏目的忧都改成悲。','BRH7TTPQ','消','所列动词连着悲来读。忧在五变栏的用法另查。','BRH7TTPQ'],
 ['忽逢险情，感到害怕。','这里说恐。仅凭一句描述无法交代一个人平时的状况。','BRK935JW','下','这个方向用在谈恐的语境。另谈容易受惊的条件，不能据此反推个人禀赋。','BRQFS698 BRV5TDC4']
]
function layers({emotion:i,mask},c){
 const [saying,usage,ids,move,why,proof]=clues[i]
 const t=c.bookLessons.get('D13').rows[i],name=t.from.split(' · ').at(-1)
 const first=on(mask,0),second=on(mask,1),third=on(mask,2)
 const labels=['从何发','与谁应','气机用词']
 const tones=[gold,mint,blue],values=[first?'心':null,second?t.to+'应'+name:null,third?'气'+move:null]
 let art=tag(160,36,terms[i],gold,110,17)
 for(const [j,label] of labels.entries()){
   const x=55+j*105,shade=values[j]?tones[j]:ink
   art+=path('M160 53V68H'+x+'V87',shade,1.5,values[j]?'':'stroke-dasharray="3 4"')+
    text(x,105,label,tones[j])+tag(x,152,values[j]||'未展开',shade,94)
 }
 const level=[0,1,2].find(k=>!on(mask,k))
 const active=[first&&'BR7ZZHUM BRUGYBDC',second&&'BR2P3X6W',third&&proof,third&&'BR4YDBE7',ids].filter(Boolean).join(' ')
 return {title:terms[i]+' · '+(mask?values.filter(Boolean).length+' 项已展开':'先读用法'),
  controls:row('自编短句 · 换句后重新判断','emotion',terms,i,3)+sources('分开补充三种材料',mask,labels)+
   (level==null?'':group('顺着问题读',pick('reveal',level,'再问 · '+labels[level]))),
  plot:figure('同一句话旁的三个问题，各自可以收起',183,art)+ledger([
    ['短句',saying,usage],first&&['发动','心','这是传统理论里的统摄之说。'],
    second&&['分应',t.to+'与'+name,'分栏说明相应关系。'],third&&['动词','气'+move,why]]),
  caption:'实线代表本次采用的解释。句子只交代用词，三条解释互不代填。',
  bodyText:mask?second?'本次可以按分类谈所应。'+(first?'从何发还要看另一组论述。':'关于发动的说明已收起。'):'没有选表内配属，所应一栏继续留空。':usage,
  contrast:'不从言语、性格或情绪推断个人脏腑状况，也不对情绪强弱打分。',bids:active,
  rows:[...(first?[1]:[]),...(second&&!i?[2]:[])],more:second&&!i?'':'D13',
  links:[reading('回到五志与气机',34,{tab:2,organ:i}),reading('区分所藏和所应',16,{tab:2,cell:i+5}),
   first&&reading('对读职官的比喻',49,{person:2,office:1,timing:0})],
  quiz:['当前展开的解释能支持哪一栏？',['只支持发动','只支持所应','两栏都有','两栏都未展开'],first?second?2:0:second?1:3,
    '发动和所应各有材料。日常用语、气机动词都不能单独补足这两项。']}
}
function thinking({sense:i},c){
 const [title,from,to,bodyText,bids]=[
  ['认知过程','推敲','辨别异同','复用听钟的例子。'+c.thinking[3][3]+' 这里在比较信息。','BR7K7Y29'],
  ['五志之一','思虑','气结','五志中的思与脾相应。讲到思虑过度，作者才用结来说明其特点。','BR7K7Y29 BREVCKLT BR2P3X6W'],
  ['作者的推论','思为基础','其余四志','作者提出，从感受到喜怒等反应，中间还有意念和思量。这里的中心位置只表达这层解释。','BRFNS76M BR4YDBE7 BR7K7Y29']
 ][i]
 const sketch=i===2?figure('思与其余四志的解释性关系',205,
   [54,266].map(x=>[37,168].map(y=>path('M160 103L'+x+' '+y,ink,1.8)).join('')).join('')+
   tag(160,103,'思',gold,62)+['喜','怒','忧','恐'].map((t,j)=>tag(j<2?54:266,j%2?168:37,t,mint,68)).join('')):
  figure('同一词，随所问改变解释',116,tag(67,59,from,gold,115)+arrow(130,59,190,59)+tag(252,59,to,mint,114))
 return {title:'思 · '+title,controls:row('同一个字放在哪一层','sense',['思考','情志','作者引申'],i),
  plot:sketch,caption:'只有采用情志里过度思虑的解释，才显示相应的气机动词。',bodyText,
  contrast:'分类中的一项，和解释其他项目为何发生，要分开追问。',bids,rows:[0,1],more:'thinking',
  links:[reading('听钟时怎样比较',16,{tab:3,stepIndex:3}),reading('对读所藏与所应',34,{tab:2,organ:2})],
  quiz:['这里的思在回答什么？',['怎么比较','怎样归类情志','作者怎样解释其余四志'],i,bodyText]}
}
function columns({word:i},c){
 const verb=c.bookLessons.get('D16').rows[1].to
 const [title,a,b,note,ids]=[
  ['恐','所应','气下','情志这一栏是恐。不能拿它的动词去解释所藏的志。','BRK935JW BRQFS698'],
  ['志','所藏','记持','五神中的志涉及保留已经形成的意念。在五志这个组名里，志又是类别名称。',c.bookLessons.get('R29').rows[0].bids.join(' ')],
  ['悲与忧','五志','五变','五志表的肺一项写悲，相关论述又提忧。另在五变栏看到忧时，先辨清它所在的栏目。','BR2P3X6W BRH7TTPQ BR7ZZHUM']
 ][i]
 const pairs=i===2?[[a,'肺 · 悲'],[b,'心 · '+verb]]:[[a,i?'志':'恐'],[i?'取义':'气机',b]]
 return {title:title+' · 先认栏目',controls:row('换词重新查','word',['恐','志','悲与忧'],i),plot:fork('分别核对类名与动词',i===2?'查表':'肾',pairs),
  caption:'换栏目时，只保留该栏有依据的说法。',bodyText:note,contrast:'同一个字可以承担不同角色。合并解释要另找理由。',
  bids:ids,rows:[3],more:i===2?'D13 D16':'mind',links:[reading('两栏对读',16,{tab:2,cell:[9,4,8][i]})],
  quiz:['当前要区分哪一组？',['情志和气机','所藏和组名','同字所处的栏'],i,note]}
}
export const emotionContext=inquiry(76,{emotion:0,mask:0,sense:0,word:0},'PBR7ZZHUM PBR2MQG7Z PBRUGYBDC PBRD756LC PBRFNS76M PBRQTX6QV',
 'mind.10 mind.13 D13.0 R29.0',
 [['三个问题',layers],['思的三层',thinking],['换词查栏',columns]],
 (s,k,n)=>{if(k==='reveal')s.mask|=1<<n;else{s[k]=n;if(k==='emotion')s.mask=0}})
