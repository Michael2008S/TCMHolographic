import {row,figure,text,circle,compare,line} from './timeAtlasStudyKit.js'
import {mint,gold,ink,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger} from './timeAtlasSeminarInquiry.js'

const places=['左右分称','两肾合称','两者之间','肾间动气']
const roles=['藏精与生殖','元气','水火','命火']
const views=['左右分称时把命门放在右侧。','合起来称呼两肾，内部还有不同侧重。','取两肾之间，另立一个讨论对象。','用动气作解释，着重活动和职能。']
const reasons=['这个例子把藏精、神与生殖放在一起讨论。','几种说法都谈原气或元气，其中一支用它来解动气。','借水与火分说作用的两面。','这个说法突出火的一面，其他讲法未必从这里出发。']
const schools=[1,2,0,3]
const examples=[[0,1],[1,2],[3],[1]]
const locations=['BRVBULA5','BRFVN3DK','BRK5639J','BRCTUM6F']
const functions=['BREWZKN4','BR8BLZCM','BRGGD83A','BR34A7UR']
const choose=s=>row('先固定一种说法','school',places,s.school,2)
const aside=s=>row('另列后来借坎求同的解释','merge',['收起','列出'],s.merge,2)
const old=i=>reading('回到原来的分说',35,{layer:0,school:schools[i]})
function positions(s){
 const {school:i,role:j,proof:p}=s
 const selected=examples[i].includes(j),ok=p&&selected
 const state=ok?'有此例':p?'此格待核':'已撤职分'
 const all=places.map((name,a)=>{
  const y=67+43*a
  return text(46,y,name,i===a?gold:mint,13)+roles.map((_,b)=>{
    const x=119+55*b,active=examples[a].includes(b)&&p,chosen=a===i&&b===j
    return circle(x,y,chosen?16:13,chosen?gold:ink,active?'#17544a':'#0c2729',chosen?2:1)+text(x,y,active?'有':'·',active?mint:blue)
   }).join('')
 }).join('')
 return {title:places[i]+' · '+state,controls:choose(s)+row('换一项职分','role',roles,j,2)+row('例子里的职分材料','proof',['收起','恢复'],p,2),
  plot:figure('四种讲法和四项提问。'+places[i]+'与'+roles[j]+'，'+state,228,
    ['精','元气','水火','命火'].map((v,k)=>text(119+55*k,23,v,j===k?gold:mint,13)).join('')+all)+
    compare('位置或所指',views[i],'职分核对',ok?reasons[j]:state),
  bids:'BRE5DQ7C '+locations[i]+(p?' BRVLFDQS '+functions[j]:''),
  bodyText:ok?'按所选两项，材料中有相应例子。'+reasons[j]:'本格暂不连线。位置的论述仍在，也可以另看其他职分。',
  caption:'“有”表示本课可对上的例子。圆点表示仍需另核，不能读成反对。',contrast:'按同一名称排在一起，并不让每个位置说都拥有全部职分。',
  quiz:['所选位置和职分能否按本课材料联读？',['有例可读','待核','可标成器官'],ok?0:1,ok?views[i]+reasons[j]:'不能把别行的例子借到当前格。'],
  wrong:{2:'这张表记录讲法，不给出器官坐标。'},links:[old(i)]}
}

function group(s){
 const {school:i,merge:m}=s
 const fits=m&&i>0
 return {title:places[i]+' · '+(fits?'另有归并意见':'分说'),controls:choose(s)+aside(s),
  plot:ledger(places.map((x,j)=>[x,views[j],m&&j?'另解可合看':'保留分说',i===j]))+
   (m?compare('取象','坎中一阳','还要分辨','合称、居间和动气各有侧重'):''),
  bids:'BRE5DQ7C '+locations[i]+(m?' BRV5ZNH8 BRCSHHBZ':''),
  bodyText:m?'一种后来的解释把合称、居间和动气放在一起读，取其中相通的一点。':'先保留四种讲法。暂不采用后来的总括。',
  caption:'撤去归并意见，四行分说仍可查。',contrast:'共同的取象不能替四种讲法作定位。教师入口只供延伸。',
  quiz:['当前行列入了所显示的归并意见吗？',['列入','未列入','未展开这层'],m?fits?0:1:2,m?'归并的范围是后三行。':'先展开另解再看。'],
  links:[old(i),reading('坎卦取象另读',33,{organ:4,inner:1})]}
}

const meanings=['目','生命根本','督脉穴名','题记']
function name({meaning:i},c){
 const point=i===2,scene=point?c.markedPoint('GV4',0,'督脉穴名'):undefined
 const note=['早期语境中指目。','讨论生命的根本时，所问已经改变。','沿用已登记的督脉体表点。','题记和图像只能在原语境中读。'][i]
 return {title:meanings[i]+' · '+(point?scene.mark.id:'不定位'),scene,subject:point?'命门穴':undefined,
  controls:row('只换这个词的所指','meaning',meanings,i,2),
  plot:figure('同名分流。'+note,132,tag(59,66,'命门',gold,90)+line(113,66,148,66,ink)+
   tag(230,66,meanings[i],mint,144)+text(230,112,point?scene.mark.name+' · '+scene.mark.id:'不放体表点',blue)),
  caption:'体表点只作穴名索引。',bodyText:note,contrast:'穴位的坐标不能证明学说中的具体位置，图像中的题记也不能替穴位作定位。',
  bids:point?'BRP47S3U BRNBV45Z':'BREJV4VC BRCGWPDL',links:[reading('回到三种语境',35,{layer:i===3?2:point?1:0,school:i===0?4:0})],
  quiz:['这次要不要在人体上留穴位点？',['留点','清掉'],point?0:1,note]}
}
export const gatePositions=studio(104,{school:0,role:0,proof:1,merge:1,meaning:1},'PBRE5DQ7C PBRVLFDQS PBRP47S3U PBREJV4VC PBRV5ZNH8 PBRCSHHBZ PBR59W3UJ',
 'F15.0 R36.2 Q26.4',[
 ['位与用',positions],['另解',group],['同名',name]
])
