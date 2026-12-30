import {group,pick,row,figure,text,line,path,compare,body} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,blue,mint,ink,rose} from './timeAtlasSeminarKit.js'
import {analogy,stroke} from './timeAtlasBookLines.js'

const lower=[
 ['肾阳亏','ARBXEZC9','作者以火离其位、两火并于上解释下方肾阳亏。'],
 ['肾阴亏','AR9F5A6W','下方阴亏不能上济。作者又讲到从心火先亢、耗及肾阴的另一来路。'],
 ['阴阳同亏','ARFQL2GX','既少上济之阴，也少蒸阴之阳。再对读心火不降、下失温助这层。']
]
function branches({below:b},c){
 const old=b===4,k=old?1:b-1,t=lower[k],example=c.cases.heartCase
 const xs=[54,160,266]
 const tree=text(160,19,'心火亢于上',gold,17)+text(160,86,t?'下方条件已给':'下方条件遮住',t?blue:ink)+
  (t?line(160,39,160,65,mint,3)+path('M160 106 V125 H'+xs[k]+' V150',mint,3):'')
 return {title:'共用上方叙述 · '+(old?'旧例只对照肾阴':t?t[0]:'三路待辨'),
  controls:group('保留上方 · 再点图中条件',pick('below',0,'遮住下方',b===0)+pick('below',4,'观络旧病例',old)),
  plot:figure('三张肾侧条件卡。只接所选的一路，遮住后全部断开',213,tree,
    lower.map(([name],i)=>[xs[i],180,'below',i+1,name,i===k,95]))+
    (old?compare('观络原镜头',example.steps[0][1],'书中相符处','仅对照下方条件。书中的其他环节仍要另查。'):''),
  scene:body(1,4),caption:'心肾位置固定。图线是读法索引，位置参照与原动画分开。',
  bodyText:t?t[2]:'上方描述相近，尚缺肾侧条件。任选下方一张卡，或调出原演示的起始镜头。',
  contrast:'Q18 按不同前提分路。不能凭失眠、心悸等表现选择个人分支，三路也没有先后次序。',
  bids:t?t[1]:lower.map(a=>a[1]).join(' '),teachers:[original('Q18',0)],
  links:[reading('原病例 · 首个镜头',40,{tab:3,caseNo:Object.keys(c.cases).indexOf('heartCase'),moment:0}),reading('再看肾的功能',13,{organ:4})],
  quiz:t?['下方换成哪一项才符合旧例？',['肾阳亏','肾阴亏','阴阳同亏'],1,'原镜头明说以肾阴不足为例，不能补成另外两路。']:
    ['只给上方，可定哪一路？',['第一路','第二路','仍需下方条件'],2,'三段有共同的上方叙述。']}
}
function positions({order:i,choice:k},c){
 const s=c.yi.forms[i],t=c.bookLessons.get('R23').rows[k],v=analogy({example:1,choice:k},c,'')
 const art=text(49,37,'心 · 上',rose)+text(49,146,'肾 · 下',blue)+line(99,11,99,173,ink)+
  Array.from(s,(bit,j)=>stroke(132,159-j*27,88,bit,j%3===1?gold:mint)).join('')+
  text(268,48,i?'离火':'坎水',gold)+text(268,130,i?'坎水':'离火',blue)
 return {title:c.yi.titles[i]+' · '+t.verb,controls:row('只换卦序','order',c.yi.titles.slice(0,2),i,2)+row('另问功能 · 固定原例','choice',['本性','中爻','同气'],k,3),
  plot:figure('左边心上肾下保持。右边变换上下卦，中画标金色',183,art)+v.plot,scene:body(1,4),
  caption:'左读位置，右读卦序，下图沿用水火类比。换卦不改下方条件或原病例。',
  bodyText:(i?'第二册图 406 题作“水火未济卦象”，正文称“火水未济”。此处按正文核下坎上离，保留题名差别。':'下离上坎。书中取水火相用，比拟肾水上济和心火下降。')+' 功能一栏单读'+t.from+'，'+t.to+'。',
  contrast:'功能层仍在问交济如何解释。卦序只决定图中爻位，不能判定哪一种失交。',
  bids:[...t.bids,...c.bookLessons.get('R05').rows[i].bids,'BRPH2TAH','BRK5MRMK',...(i?['BRKZY76Q']:[])].join(' '),
  teachers:[original('R23',k),original('R05',i)],links:[reading('保留卦序 · 查应与位',31,{pattern:parseInt(s,2),rule:3}),reading('保留功能 · 回到类比',31,{tab:2,example:1,choice:k})],
  quiz:['换卦能替换病例的前提吗？',['可以','不能'],1,'图式与病例各有材料。']}
}
function scope({scope:i},c){
 const common=i>0
 return {title:common?'同类失援 · 只作广义讨论':'水火失济 · 本段狭义',
  controls:row('对照心与肾，按问答换条件','scope',['三路共性','同见阳虚','同见气虚'],i,3),
  plot:figure('同为心肾，分别读上盛下虚与上下均虚',163,
   [0,1].map(j=>text(50,40+83*j,j?'肾':'心',gold,17)+line(85,40+83*j,136,40+83*j,ink)+
    text(218,40+83*j,common?['','阳虚','气虚'][i]:j?'下虚':'上盛',j||common?blue:rose,18)).join(''))+evidence(c.bookLessons.get('Q18'),1),
  caption:'按第一册相邻两页连读。广义是作者答问中的保留说法。',
  bodyText:common?'这里上下均虚，同类的阳或气失去相互支持。作者只在广义下勉强纳入，另与三路分开。':'三种情形均从上盛下虚、水火阴阳不相交济着眼。',
  contrast:'同在心肾不等于所说关系相同。本图不供自测。',bids:'ARU29DQ3 ARRNF6NP',teachers:[original('Q18',1)],
  quiz:['上下同虚能并入这三路吗？',['并入第三路','不能直接并入'],1,'第三路指肾侧阴阳同亏，上方仍述火亢。']}
}
export const heartKidney=workshop(50,{below:0,choice:0,order:0,scope:0},'PAREACB7U PARBXEZC9 PARU29DQ3 PBRPH2TAH PBR7XJ8H7',
 [['肾侧条件',branches],['卦序与功能',positions],['广义与狭义',scope]])
