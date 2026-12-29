import {row,group,pick,figure,text,line,circle,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,mint,gold,blue} from './timeAtlasSeminarKit.js'
import {disc} from './timeAtlasBookScales.js'
import {fragmentPlate} from './timeAtlasBookFormulas.js'

const axes=['寒温','补泻','升降'],levels=['单味','药对','整方']
// 原段没有举出同层实例时留空。图上两眼是互藏符号，不给药名固定分阴阳。
const readings=[
 [
  ['鹿角胶','作者合读温性与胶质，还借生境作比。这里跨了两个属性，并非一物同时标寒、温。','ARXZF5AT AREFM9MD'],
  ['熟地与丹皮','从六味地黄丸方论中只取一对，汪注并列温、凉。','ARNBRGDJ'],
  ['金匮肾气丸','第一册从整体中读温热的一面与其余部分怎样相参，另用鱼眼作比。','ARUXPTAC']
 ],
 [
  null,
  ['熟地与泽泻','从同段费注抽出一对，比较补与宣泄。换了引书，也换了配对。','ARNBRGDJ'],
  ['六味地黄丸','作者合读两家方论，总括为补中有泻。下一段另举反向概括，续到下一页。','ARNBRGDJ ARXUAPG5 ARUV33QW']
 ],
 [
  null,
  ['麻黄与杏仁','原段用宣中带降作例。作者还列刚柔、燥润，那是另两条轴。','ARXZF5AT ARUY7DXZ'],
  ['两种方意','文中分别谈升中略降、降中略升。这里只对读全方方向的说法。','AR9LN45J']
 ]
]
function eyeChart(eye){
 const y=eye?166:76
 return figure('上为白鱼中的黑眼，下为黑鱼中的白眼，圈选的是符号位置',242,
  disc(160,121,90,11)+circle(160,y,18,eye?gold:'#a44528','none',3)+
   line(76,76,134,76,blue)+line(186,166,244,166,gold)+
   text(43,122,'阳中阴',blue)+text(277,212,'阴中阳',gold),
  [[42,76,'eye',0,'黑眼',!eye,67,blue],[278,166,'eye',1,'白眼',!!eye,67,gold]])
}
function within({eye,axis:i,level:j,reveal}){
 const rowData=readings[i][j],scope=axes[i]+' · '+levels[j]
 const [title,why,refs]=rowData||['所选材料未举','这组单味例着重温性、质地和生境，不能把别处的配对结论移来。','ARXZF5AT AREFM9MD']
 const symbol=eye?'阴中之阳':'阳中之阴'
 return {title:symbol+' · '+scope,
  controls:row('换阅读轴','axis',axes,i,3)+row('换对象层次','level',levels,j,3),
  plot:eyeChart(eye)+compare('鱼眼 · 图 371',symbol,'当前阅读',reveal?title:'等待重选解释')+
   group('先读符号，再查实例',pick('reveal',1-reveal,reveal?'撤下实例':'按本轴看例子',!!reveal)),
  caption:'大面中容有相反的小点，先读互藏。圈只标所看位置，换轴或换对象都要重新选取依据。',
  bodyText:reveal?why:'只看鱼眼可读互藏。作者用心阴、肾阳举例，再追问一方所求。寒温之外，补泻、升降也可另立问题。',
  contrast:'互藏是图式，互求是作者借它解释关系。不能由小点推定药位、分量或相互作用。',
  bids:'AREHNK5D ARX6EHPA ARAMB75W ARE53YVN ARDRWE6Q AR5K4R87 AR4FLMH7'+(reveal?' '+refs:''),
  teachers:[original('R23',1),original('R10',1)],
  links:[reading('回看太极图鱼眼',21,{focus:2}),reading('另看心肾相交',50,{tab:1}),
    i===0&&j===2&&reading('方名另据图 426',64,{tab:1,eye,axis:i,level:j})],
  quiz:reveal?['选段是否足以在这一层举例？',['有此例','本段未举'],rowData?0:1,why]:
    ['从升降换成补泻后能直接沿用原例吗？',['能','须重查'],1,'换轴要重查，位置相同不表示解释相同。']}
}
const passages=[
 ['只看图','只保留图上的栏目与节选名称。方名里的“气”仍待解释。',''],
 ['第一册','第一册借黑鱼白眼说明阴中含阳，另谈桂枝与肉桂的用字。','ARUXPTAC'],
 ['第二册','第二册图后另问“气”字，续页借少火温蒸作解释。文中区别干地黄与熟地、桂枝与肉桂。','BR3YPU5S BR8YX2KT BR6AY9BY']
]
function composition({part,passage:i}){
 const pict=fragmentPlate(4,part),[name,why,refs]=passages[i]
 return {title:pict.title+' · '+name,controls:row('锁定原栏，切换文字','passage',passages.map(a=>a[0]),i,3),
  plot:pict.art+compare('图上 · '+pict.label,pict.link,'另查 · '+name,i?why:'—'),
  caption:'沿用旧课图 426 的三个栏位。省略数量、操作和未节选的内容。',
  bodyText:why,contrast:'图名为组成。两册文字各有侧重，不把括注与图上名称混写，也不能据此换药。',
  bids:'BRNTWF6J '+refs,teachers:[original('R32',3)],
  links:[reading('原课查图 426 · '+pict.label,42,{tab:1,fragment:4,part,wordsOn:Number(!!i)}),reading('另查少火一词',35,{tab:1})],
  quiz:['只给图 426 能读出整段气化解释吗？',['不能','能'],0,'组成图列栏，问题和解释在正文，并跨到下一页。']}
}
function repeat({retold},c){
 const labels=['第一册','第二册','并排读']
 return {title:'左归丸 · 龟鹿二胶 · '+labels[retold],controls:row('同一方论重讲','retold',labels,retold,3),
  plot:compare('Ⅰ ARCCMZN4',retold===1?'—':'偏重阳中求阴','Ⅱ BRVLRA23',retold===0?'—':'兼读两个方向')+
   evidence(c.bookLessons.get('R32'),3),
  caption:'第二册明说沿用前说并调整一处，合读时只算一次重述。',
  bodyText:['第一册着眼于补阴的方论中何以谈阳。','第二册在龟、鹿二胶关系上补入反向阅读，并说明改动。','相同的是左归丸中合看二胶。改变的是解释的侧重，从单向强调到双向互配。'][retold],
  contrast:'两处文字是同一论述的改写，不能作为两次独立验证。方论改动和疗效判断分开。',
  bids:['AR5K4R87 ARCCMZN4','BRVLRA23 BRYFVEXU','AR5K4R87 ARCCMZN4 BRVLRA23 BRYFVEXU'][retold],
  teachers:[original('R32',3)],links:[reading('另读两种用词的边界',44,{tab:1})],
  quiz:['重讲并改了侧重，能否算两份独立论证？',['能','不能'],1,'第二册交代了重述关系。']}
}
function boundaries({term:i},c){
 const rows=[['互藏','一方中仍包含另一面，图形给出这种容纳关系。','AREHNK5D ARX6EHPA ARDRWE6Q'],
  ['互求','引书由一方再问所求，作者转到方论。','AR5K4R87 ARJ7CT9W'],
  ['反佐','原段一例先讲格拒，另一例引方解说明主次与相反用意。名称须有方论语境。','AR52R2DW ARE6XMRG']]
 const [name,note,bids]=rows[i]
 return {title:'辨词 · '+name,controls:row('分别问什么','term',rows.map(t=>t[0]),i,3),
  plot:compare(name,note,'不够的依据','仅见两个方向词')+evidence(c.bookLessons.get('R10'),1),
  caption:'教师行另举互补，不能据“相反”两个字判作反佐。',bodyText:note,
  contrast:'本课只辨文字。反佐、格拒和反治须各查原题，不推演个人治法。',
  bids,teachers:[original('R10',1),original('R32',3)],
  links:[reading('另读格拒',32,{tab:3}),reading('另读正治与反治',40,{tab:4,rule:1})],
  quiz:['相反方向都能叫反佐吗？',['不能','能'],0,'还须查有无相应方论与配合目的。']}
}
export const fishEyes=workshop(64,{eye:1,axis:0,level:0,reveal:0,part:0,passage:0,retold:2,term:2},
 'PARDRWE6Q PARUXPTAC PARUV33QW PAR7TQAWF PBR697DFQ',[['鱼眼换轴',within],['图 426',composition],['两册重述',repeat],['边界辨词',boundaries]],
 (s,k,n)=>{if((k==='axis'||k==='level')&&s[k]!==n)s.reveal=0;s[k]=n})
