import {row,figure,text,path,line,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger} from './timeAtlasSeminarInquiry.js'
import {relations,stroke} from './timeAtlasBookLines.js'

const rules=['同类','互补','位置规则','暂不能定']
const cards=[
 ['天时','春日生发','肝木之说','题目只取向外展开这一点。',0,'ARMQQLQQ ARTHA9CU'],
 ['内外','外在表现','内在联系','还没有说明两端据何相联系。',3,'ARQNXUA4 ARTHA9CU'],
 ['发病说法','脾属土','湿也属土','此处只给出共同归类，尚无某人发病的材料。',0,'ARJ75J6Y ARUQQDVQ'],
 ['药物','桂枝取散','芍药取收','方义举例已说明收与散如何配合。',1,'ARMMHCKK ARMEWCFY'],
 ['方法','姜与桂','都从散看','换组后说的是同向相助。',0,'ARKRE98H ARQJK5JF'],
 ['作用','一升','一下','只有相反方向，未说明是否分工合作。',3,'ARVBKLE2 ARKPWJXG']
]
function match({caseNo:i,choice:j}){
 const [name,a,b,why,key,bids]=cards[i],ok=j===key
 const result=j===4?'先选规则':ok?key===3?'保留空线':'可以连线':'再看条件'
 const paint=ok&&key!==3
 return {title:name+' · '+result,controls:row('换一张例卡','caseNo',cards.map(x=>x[0]),i,3)+row('按什么读这两端','choice',rules,j,2),
  plot:figure('判断'+a+'与'+b+'。'+result,136,tag(65,43,a,gold,117)+tag(255,43,b,mint,117)+
    (paint?line(126,43,194,43,gold,3):text(160,43,'？',blue,19))+text(160,102,ok?rules[key]:result,ok?gold:mint,16))+
    compare('条件',why,'检查',j===2?'本卡没有六个爻位。':result),
  bodyText:why,caption:'相似要指明共同之处，互补要说明各自的作用。',contrast:'这是六种举例。不能用它们判定病因或选择方药。',bids,
  quiz:['依已给条件，哪一项能保留？',rules,key,why],wrong:{2:'位置规则要先给出上下两组三画。'},
  links:[i===3||i===4?reading('回到方中分工',65,{layer:i===3?1:3}):reading('另读时序条件',49,{tab:1}),reading('同位另算',123,{tab:1})]}
}
const sites=['初','二','三','四','五','上']
function locate({pattern:p,at:i},c){
 const v=relations(p,i,0,c),j=v.peer
 const y=k=>221-38*k
 const art=[...v.seq].map((b,k)=>{
  const t=k===i?gold:k===j?mint:blue
  return text(25,y(k),sites[k],t)+stroke(54,y(k),90,b,t)+text(257,y(k),k===i?'本爻':j===k?'对位':Math.abs(k-i)===1?'邻位':'',t)
 }).join('')+path('M150 '+y(i)+' H192 V'+y(j)+' H150',mint,2,v.info.pairs[i%3]?'':'stroke-dasharray="4 5"')
 return {title:v.info.name+' · '+sites[i]+'位 · '+v.far,controls:row('从下向上','at',sites,i,3)+row('改这一画','bit',['阴','阳'],Number(v.seq[i]),2),
  plot:figure('上、下卦中的相同位置。实线相应，虚线无应。',250,art)+ledger(v.near)+compare('看同位',sites[j]+'位 · '+v.far,'只看本位',v.center),
  bodyText:'先找上下两组中的同一位置，再看两画是否相异。邻位还在，得比与否则要再查。',
  caption:'相邻与同位各有范围。换一画不会把邻位挪开。',contrast:'只在卦画内计算这一条线。',bids:'ARGK7T2V ARRXKMJN ARGGV9BS ARSWP5WC',
  quiz:['现在按什么考查上下两组的这一对？',rules,2,'同位再核阴阳，不能只看是否相邻。'],
  links:[reading('原卦核比',31,{at:i,pattern:p,rule:2}),reading('原位核中正',111,{tab:1,pattern:p,at:i})]}
}
const prompts=['脾的归属','脾的偏好','只说过度','方中散收']
function analogy({why:i}){
 const [pair,note,k,bids]=[
  ['脾与湿','两项都归入土，当前只问分类。',0,'ARUQQDVQ ARFABYBQ'],
  ['脾与燥','另一个问题谈怎样与湿相济。',1,'ARUQQDVQ ARGL7NK7'],
  ['偏盛的一端','没有交代另一端及其作用，连线暂留空。',3,'ARBNWNBP ARVBKLE2'],
  ['散与收','这则方论分别指出两边承担的作用。',1,'ARDEPLGA ARMMHCKK']
 ][i]
 return {title:prompts[i]+' · '+pair,controls:row('保留对象或换到方中','why',prompts,i,2),
  plot:ledger([['观察对象',pair],['按此问',note],['卦位判断','已撤下','',false]]),
  caption:'共同归类与彼此配合分别说明。',bodyText:note,contrast:'只读传统解释，不能从相反推出疗效。',bids,
  quiz:['本题给的条件支持哪一项？',rules,k,note],links:[i===3?reading('方中另一组',65,{layer:1}):reading('复看脾胃',31,{tab:2,example:0,choice:i})]}
}
export const rulesForPairs=studio(123,{caseNo:0,choice:4,pattern:42,at:4,why:0},'PARGK7T2V PARJ75J6Y PARBNWNBP PARRXKMJN PARGGV9BS PARDEPLGA PAR3FQMD8 PARVBKLE2 PARKPWJXG PARTWLDXL PARFABYBQ PARSWP5WC',
 'R05.0 R05.1 R10.0 R10.1 R06.1 Q27.3',[
 ['先选规则',match],['同位与邻位',locate],['换回医理',analogy]
],(s,k,n)=>{
 if(k==='bit'){
  const mask=1<<(5-s.at)
  s.pattern=n?s.pattern|mask:s.pattern&~mask
 }else s[k]=n
 if(k==='caseNo')s.choice=4
})
