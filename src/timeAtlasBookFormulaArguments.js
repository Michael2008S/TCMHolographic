import {row,group,pick,figure,text,compare} from './timeAtlasStudyKit.js'
import {fishEyes} from './timeAtlasBookFishEyes.js'
import {inquiry,ledger,tag,arrow} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'

const topics=[
 ['三与三','按补和泻分组，两边各列三项。','作者质疑把两边的个数当作作用相等的依据。','数目只说明怎样分组，作用的相对侧重还需另讲。','BRFDGKZ8','BRA8LMCG'],
 ['分类的理由','在三补三泻的说法里，每一项都先取得一个分类。','作者逐个检查归到补的一组，又追问祛湿的说法与另一处解释能否相容。','作者为原先统归于泻的几项另加说明，改从相互配合的角度读。','BRQVJ38P BRNMZYJF','BRVNAXRB BRBU599C'],
 ['补精与补阴','通行解释以滋养肾阴为要，也提及精与髓。','作者问的是论述的重心，不能把这个问题简化成有或没有。','作者提出先从精这一层立论，再解释它与阴的联系。宽泛归类与分开说理须区分。','BREE7JEY BRT8URS7','BRFVLXFL BRHK5EPR BRF7ET95 BR37R37B']
]
const fixed='六味地黄丸'
function compareReadings({dispute:i,challenge:h,source:s,bridge:b}){
 const carried=i===2&&b
 const why=carried?(b>2?'纳气':'生长')+' · '+(b%2?'按属性归类':'试作同义'):''
 const follow=i===2?[b?'带来的“'+why+'”能让补阴概括整段方意吗？':'这里能把补精和补阴当作同义词吗？',
   ['同义','只能说有关','两者无关'],1,'概念上可有联系，讲方意的主次仍要另取依据。']:
   i===1?['要改动其中一味的分类，先查什么？',['这一味的分组理由','两组有几味','方名长短'],0,'要先查分组的根据，再谈不同解释。']:null
 const [point,common,critique,revisit,left,right]=topics[i]
 const proof=s?'从精与阴的不同说法查起。两者可在宽泛语境下并提，也有分别讨论的理由。':'只读本轮三列的材料。'
 return {title:fixed+' · '+point,
  controls:row('方名不变，只换争点','dispute',topics.map(a=>a[0]),i)+
    group('拆开说明来源',pick('challenge',1-h,h?'收起反问':'恢复反问',!!h)+pick('source',1-s,s?'收起概念背景':'回看精与阴',!!s)),
  plot:ledger([carried&&['带来的理由',why,'先保留原问题'],['通行解释',common],h&&['作者反问',critique],['作者另解',revisit],s&&['上文概念',proof]]),
  caption:'逐栏比较同一争点。各栏标记发言层次，不要求从两种方解中选出胜者。',
  bodyText:h?critique:common,contrast:'这是关于方义的讨论。材料不提供作用强弱的测量值，也不能转作个人选方。',
  bids:'BRVJ57XF BR7UDSY7 '+right+(h?' '+left:'')+(s?' BRFVLXFL BRHK5EPR':''),
  rows:[0,1],more:'F15',links:[reading('精的几个含义',35,{tab:2}),reading('原有方解和角色',42,{tab:3})],
  quiz:follow||['两边各有三项，能判断作用大小相同吗？',['可以','不能'],1,'同数只说项数，不能推出作用等量。']}
}
const history=[
 ['起点','作者回溯较早的方论，将儿科语境与补精的解释相联。','BR66NSQC BR37R37B'],
 ['转向','按作者的梳理，宋明之间偏重补精，明以后谈补阴渐多。这一分期还需独立史料核实。','BR6FFKEU BR2LWK3P'],
 ['祖方','作者强调后来的论述可以沿用、变化和借鉴。这个评价没有比较作用强度。','BRQLJ3SW BR7Z6WQL'],
 ['质疑','把补精和补阴看成同一个意思吗？这个疑问针对解释的界限。','BREE7JEY BRT8URS7 BRFVLXFL']
]
function origin({chronicle:i,question:j}){
 const [label,note,ids]=history[j]
 const can=i||j>=2,why=can?note:'沿革材料已经收起，不能从名称复原历史次序。'
 const track=i?figure('作者列举的方义重心变化。此处未用独立史料证实',137,
  tag(67,44,'补精',gold,112)+arrow(129,44,190,44,mint)+tag(253,44,'补阴',mint,112)+text(160,103,'作者的分期 · 须另证',blue,15)):
   ledger([['沿革','未列时间证据','',false]])
 return {title:fixed+' · '+label+' · '+(can?'作者所述':'待查'),
  controls:row('分辨历史叙述与评价','question',history.map(a=>a[0]),j,2)+group('沿革单独核查',pick('chronicle',1-i,i?'收起沿革':'恢复沿革',!!i)),
  plot:track+compare(label,why,'另问研究证据','文中谈到制剂与质量研究，不能自动作这一方解的历史或临床佐证。'),
  caption:'保留祖方的概念，不把后人的解释倒推为最初原意。',bodyText:why,
  contrast:'方论沿革按作者观点转述。历史分期与大小强弱均需另有依据。',
  bids:'BRQLJ3SW BR7Z6WQL BRJSC8HK '+(i?'BR66NSQC BR6FFKEU BR2LWK3P ':'')+(can?ids:''),
  rows:[2,3],links:[reading('回到方意与证据',66,{tab:3})],
  quiz:j===2?['祖方这个称呼说明什么？',['作用最强','后人可以取法'],1,'作者讨论的是影响与借鉴，并未排序作用。']:
   j===3?['本题提出的质疑针对哪一层？',['两种解释能否等同','实际作用排序'],0,'先分清解释对象，没有引入效果对照。']:
   !i?['收起沿革后，还能确定重心转变的时间吗？',['能','尚待史料'],1,why]:
   ['“'+label+'”在这里属于哪类材料？',['沿革转述','作用实测','效果评价'],0,'叙述还要另据史料复核。']}
}
const angles=[['一对 · 寒温',0,1],['一对 · 补泻',1,1],['整方 · 补泻',1,2]]
function eyes({axis,level,eye,reveal,scaleCheck},c){
 const idx=angles.findIndex(([,a,l])=>a===axis&&l===level)
 const selection={tab:0,axis,level,eye,reveal}
 const v=fishEyes.render({...fishEyes.initial,...selection},c)
 return {title:'鱼眼对读 · '+angles[idx][0],controls:row('只保留原课明确涉及本方的三格','angle',angles.map(a=>a[0]),idx)+
   row('追问 · 刚才比较的尺度','scaleCheck',['局部寒温','局部补泻','整方补泻'],scaleCheck,3),
  plot:v.plot+(scaleCheck===3?'':compare('核对尺度',scaleCheck===idx?'对应':'再看范围和属性','本格',angles[idx][0])),caption:'复用鱼眼图只查当前一格。换轴后需重新打开例证。',bodyText:reveal?v.bodyText:'眼的位置只提示互藏，不能据此复原其他方解。',
  contrast:'引注可支持在本轴上比较，不提供沿革的年表，不给药味分配作用大小。',
  bids:v.bids.join(' '),rows:[3],more:'R33',links:[reading('原位回鱼眼卡',64,selection)],
  quiz:['这张卡能代表完整方论史吗？',['不能','可以'],0,'这张图只回答一项关系怎样借符号理解。']}
}
const edges=[
 ['三补三泻','将六项分作两组来讲。',0,'BR7UDSY7'],
 ['归类能否成立','归到补的一组是否应当一体看待？',1,'BRQVJ38P'],
 ['另看重心','换从补精解释，再谈如何理解补阴。',2,'BRF7ET95'],
 ['沿革可信度','要证明这种重心确实在该时期普遍改变。',3,'BR2LWK3P'],
 ['祖方的解释','用后人能取法来理解这个称呼。',2,'BR7Z6WQL']
]
function debate({edge:i}){
 const [label,note,answer,id]=edges[i],kinds=['原说','质疑','另作解释','需外证']
 return {title:'给关系归类 · '+label,controls:row('每次核对一条关系','edge',edges.map(x=>x[0]),i,2),
  plot:figure('给当前关系的依据分类，回答后看解释',151,tag(160,35,fixed,gold,177)+arrow(160,60,160,91)+tag(160,117,label,mint,180))+
   ledger([['待归类',note]]),caption:'标注当前语句在论证中做什么，不选哪一种方解更有效。',
  bodyText:note,contrast:'常解、作者设问、作者重释与外部核验要求分开。',bids:id+' BRVJ57XF',rows:[3],more:'R33',
  links:[reading('核对上文',95,i>=3?{tab:1,question:i-2}:{tab:0,dispute:i})],
  quiz:['这一条该标成哪类？',kinds,answer,['它是在复述常见的分法。','这里追问分类是否成立。','这是作者提出的一种读法。','提出分期的人不能独自证明历史上的普遍性。'][answer]]}
}
export const formulaArguments=inquiry(95,{bridge:0,scaleCheck:3,dispute:0,challenge:1,source:0,chronicle:1,question:1,axis:0,level:1,eye:1,reveal:1,edge:0},'PBR24XT7S PBRVJ57XF PBRFDGKZ8 PBRF7ET95 PBRBU599C PBRER2JEF',
 'jing.9 jing.10 R32.0 R32.3',
 [['三层方解',compareReadings],['沿革与祖方',origin],['回看鱼眼',eyes],['逐线归类',debate]],(s,k,n)=>{
 if(k==='angle'){
  s.scaleCheck=3;s.axis=angles[n][1];s.level=angles[n][2];s.reveal=0
 }else s[k]=n
})
