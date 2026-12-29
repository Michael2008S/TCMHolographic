import {row,group,pick,figure,text,compare} from './timeAtlasStudyKit.js'
import {inquiry,on,ledger,arrow,tag,sources,present} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,reading} from './timeAtlasSeminarKit.js'

const questions=[
 ['何时','时间','时有间歇，已经持续一段时间。','得到时间特点，确切日期仍未知。','BRPPYKZC'],
 ['何处','部位','材料中另举了前额一带的例子。','这项补充的是范围。不能推出性质或选穴。','BRK7MU66'],
 ['怎样','性质','例中把痛感形容为隐隐连着。','这是感觉的描述。要核部位，仍应另问。','BRPPYKZC'],
 ['谁观察','来源','','材料没交代另有谁在场。问过未答，不等于有人否认。','BRS7PEG4']
]
function inquire({asked:m,latest:last,review:r}){
 const first=last===4,place=on(m,1),x=questions[last]
 const reply=first?'只知道提到头部和痛。还缺哪种信息？':x[3]
 const next=!m?'先选一个问题':!place?'部位待问':!on(m,2)?'性质待问':!on(m,0)?'时间待问':!on(m,3)?'来源待问':'保留未答'
 const art=questions.map(([label,what,detail],i)=>{
  const y=36+i*57,tone=last===i?gold:on(m,i)?mint:blue
  return text(175,y,what,tone,14)+tag(260,y,!on(m,i)?'未问':detail?'已补充':'问过未答',tone,110)
 }).join('')
 const answers=questions.map(([label,what,detail],k)=>on(m,k)&&[what,detail||'本题没有答复','',!!detail]).filter(Boolean)
 return {title:'纸上提问 · '+next,controls:group('预置话语',pick('asked',0,'甲说「我头上疼。」从头再问'))+
   (place?group('对读原例',pick('review',1-r,r?'收起部位例子':'另读作者分区举例',!!r)):''),
  plot:figure('左边选下一问，中间是所问的维度，右边记录答复情况',246,art,
   questions.map(([label],k)=>[65,36+57*k,'latest',k,label,k===last,116]))+
   ledger([['预置话语','甲说「我头上疼。」'],...answers,place&&r&&['作者举例','前额一带与阳明并举，连到项背则另谈太阳。只比较文义，不由例子确定经穴。']]),
  caption:'点击不同问题只翻开对应一栏。几种示例各自独立，不拼为一个人的病历。',
  bodyText:reply,contrast:'没有答案的格子不能填成明确否认。这里不接收个人描述，也不产生诊断结果。',
  bids:'BRS7PEG4 BRGCRV3R BR22NBUX '+present(m,questions.map(t=>t[4])),rows:[2],
  links:[reading('复习问诊取得方式',23,{tab:0,method:2}),reading('时间怎样记',43,{tab:0}),place&&r&&reading('分清经名与病类',59,{tab:0})],
  quiz:['只根据已经问过的内容，能否复述部位例子？',['还没问到','可复述一例','可以定位穴位'],Number(place),
     place?'部位材料只补了一种例子。':'需要针对具体范围另问。']}
}
function sound({via:i,sort:k},c){
 const entry='旁边传来两声咳嗽。',source=i?'由乙转述':'甲在场',verb=i?'询问得知':'亲耳听见'
 const lookup=id=>c.bookLessons.get(id).rows.map(r=>r.to).join('、')
 const captions=['本题核查取得方式。','五声的分类示例为'+lookup('D15')+'。','五音的分类示例为'+lookup('D2')+'。']
 const why=source+'，甲'+verb+'。'+(i?'虽提到声音，甲在此得到的是答复。':'亲自在场听取属于闻，闻还包括嗅辨。')
 return {title:'咳声 · '+verb,controls:row('固定句子，只换甲如何取得','via',['甲在场','后来问乙'],i,2)+row('哪一种表能判明来路','sort',['看来源','看五声','看五音'],k),
  plot:figure('从谁那里，以什么方式，得到哪一类材料',135,tag(71,39,source,mint,121)+arrow(140,39,175,39)+tag(246,39,verb,gold,133)+text(160,104,entry,blue,16))+
   compare('来源与动词',why,'换一种分类',captions[k]+(k?'它没有提供是谁取得这条记录的信息。':'')),
  caption:'同一句话不等于同一种取得方式。切换来源时只改变动词和归类。',bodyText:why,contrast:'五音、五声是另两套归类用语。这里没有录音，也不采集声音。',
  bids:'BRZS46ZG BRDPDXBD BR3E3C2C BRS7PEG4',rows:[1,2],more:'D2 D15',
  links:[reading('同一声响的另一种记录',38,{tab:1,subjectMatter:0,sourceMode:i}),reading('记录与候',43,{tab:2})],
  quiz:['对甲而言，这条材料从何而来？',['闻诊','问诊','按五音分得','按五声分得'],i,why]}
}
const channels=[
 ['望','可再分色与泽、体形与姿态、舌的形状与活动。','BR2868AX BR8N4JT2 BRGRST3S BRFUUFT2 BRPV5QWH BRU7RRHT BR7SS9M3'],
 ['闻','听到的声响与嗅到的气味分记。','BRZS46ZG BRDPDXBD BR3E3C2C'],
 ['问','另记所问的内容与由谁作答。','BRS7PEG4'],
 ['切','手下所得分为按触和脉的记录。','BRYBYQU9 BRCXUXAP']
]
function missing({mask:m,depend:i}){
 const statements=['观察到的色泽','现场听到的声响','由提问得到的叙述','手下所触的记录']
 const available=on(m,i)
 const rest=channels.filter((t,i)=>!on(m,i)).map(t=>t[0])
 return {title:'四种来源 · '+(rest.length?'缺'+rest.join('、'):'分栏已齐'),controls:sources('每项独立增减',m,channels.map(t=>t[0]+'诊'))+
  group('试一个缺项例子',pick('oneOnly',8,'只留切诊'))+
     row('这个判断依靠哪一路','depend',statements,i,2),
  plot:ledger(channels.map(([label,note],k)=>[label,on(m,k)?note:'没有材料','',on(m,k)])),
  caption:'列出的是可以询问或记录的项目，不表示已经取得某人的数据。',bodyText:rest.length?'未给的栏不能由其他来源代填。':'四类材料有了各自的位置，还要对照是否相符。',
  contrast:'脉的记录不能替代整份材料。合参也不表示一定得到结论。',bids:'BRHJFU38 ARH4HGWU '+present(m,channels.map(t=>t[2])),
  rows:[4,...channels.map((_,i)=>i).filter(k=>on(m,k))],more:'R28',
  links:[reading('切诊的观察背景',58,{tab:3}),reading('另看四诊与八纲',23,{tab:0})],
  quiz:['“'+statements[i]+'”依靠的材料栏还在吗？',['还在','已撤，不能代填'],available?0:1,channels[i][0]+'诊'+(available?'栏还在，仍需获取具体记录。':'栏未列。其他来源不能补出这项记录。')]}
}
export const nextQuestion=inquiry(89,{asked:0,latest:4,review:0,via:0,sort:0,depend:3,mask:15},'PBRYDQP95 PBR7JQXRG PBR4TRG2P PBRPY7GWB PBREFFWTG PBRCXUXAP',
 'Q11.1 Q11.2 Q11.3 Q11.4 Q11.5',
 [['翻开下一问',inquire],['声响与来源',sound],['合参与缺项',missing]],(s,k,n)=>{
  if(k==='latest')s.asked|=1<<n
  if(k==='asked'){s.latest=4;s.review=0}
  s[k==='oneOnly'?'mask':k]=n
 })
