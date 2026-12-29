import {names,color,row,figure,text,line,path,body,compare,group,linked} from './timeAtlasStudyKit.js'
import {correspondences,roles} from './timeAtlasStudyZang.js'

// The same character may name a member of one group and the heading of
// another. Keep the two questions and the separate cognitive sequence visible.
export const spirits=['魂','神','意','魄','志']
const notes=[
 ['借随神往来讲谋虑、梦中形象。肝藏血给魂提供传统理论中的依托。','怒取疏发、上冲的形象，与肝的条达相参。'],
 ['作五神之一时说心神。作总称时，神还能指生命表现或统摄精神活动。','喜取舒展、和缓之意，归在五志的心这一栏。'],
 ['意指心有所忆、念头初起。切到思维次序再看意怎样联系志。','思是情志分类中的思虑。到图 442 又指一种思维活动。'],
 ['从与形相并的感应来讲魄。和魂对读，作者另列不同注家的解释。','这里保留书中悲与忧的并称。'],
 ['志从意有所存来读，涉及记持和志向。这里的志是五神中的一项。','恐归入五志中的肾一栏。“在志为恐”的志是分类名。']
]
const forms=[
 ['血肉之心','从心、血、脉谈有形的心，能借模型看大致位置。','转到神明之心，问题会从“在哪里”转成“谁统摄”。',body(1)],
 ['神明之心','用君主之官的譬喻讲统摄。古书说心时，要先辨清是讲有形之心，还是主宰、认知等职能。','“心有所忆”也要按具体篇章阅读。这里不在心脏上标认知位置。',null],
 ['心脑之辨','作者回顾心主神明与脑为元神之府等历史说法，讨论如何区分心的不同所指。','李时珍谈脑、张锡纯分论元神与识神，论题有交叉。模型只能指认心和脑的形体。',{lights:[...body(1).lights,['brain','#e5b3e8','脑']],legend:'形体位置参照 · 不定位神明'}]
]
export const thinking=[
 ['心','任物','先有感应，事情进入注意范围。','听到窗外一声钟响。'],
 ['意','初忆','对所感形成初步的意象。','想到放学铃。'],
 ['志','留存','将意象保留下来，形成可以追忆的材料。','记起平日的铃声和时刻。'],
 ['思','反复','比较、整理已有材料，辨别异同。','比较这次钟声的长短与节奏。'],
 ['虑','推远','根据比较所得，考虑后续和不同可能。','想到今天或许改了作息，还要核对。'],
 ['智','处物','在思虑之后作出合宜的处理。','看值日表，确认后再收拾书包。']
]
const questions=[
 ['模型的心脏可以直接指认哪一层？',['神明之心','血肉之心'],1,'另外一层谈的是职能和譬喻。'],
 ['按书中读法，刻意比较钟声偏向哪一项？',['识神','元神'],0,'作者借有思有虑说明识神。'],
 ['同是肾一行，“志”和“恐”分别归哪一组？',['五志、五神','五神、五志'],1,'“藏志”的志与“在志”的志用法不同。'],
 ['按图 442，思与智之间是哪一步？',['虑','意'],0,'从反复比较走到推远，再谈处物。']
]
function render({tab,form,kind,cell,stepIndex}){
 let controls=row('读哪种“神”','tab',['形与神','元神识神','五神五志','思维次序'],tab,2)
 const base={controls,quiz:questions[tab]}
 if(!tab){
  const [title,bodyText,contrast,scene]=forms[form]
  const links=line(90,65,137,111)+line(230,65,183,111)+line(160,148,160,195)
  const pins=[[83,52],[237,52],[160,203]].map(([x,y],i)=>[x,y,'form',i,forms[i][0],form===i,122])
  return {...base,title,bodyText,contrast,scene,subject:form===0?'心':'心与脑',
   plot:figure('形体、职能与学说史',253,links+text(160,128,'“心”指什么？','#f1ce8f',17),pins),
   caption:'点选上方两义，再看心与脑的历史争论。',refs:'BK2ZD5N9、BKWAZLAK、BKW9WMXN、BKKA8QXQ、BKZCTL3P、BKVY6U4C、BKJ3BJR7、BK4ZW9DU'}
 }
 if(tab===1){
  const words=kind?['识神','后天经验','有思有虑','听见钟声，想起作息表，比较后作出选择。']:['元神','先天所禀','无思无虑','专心听钟时，并不需要逐项发出维持日常生命活动的指令。']
  const drawing=[0,1].map((i)=>{
   const x=85+i*150,c=i===kind?'#f0cb8d':'#86b8b5'
   return path(`M${x} 91V204`,c)+text(x,140,i?'后天经验':'先天所禀',c,16)+text(x,205,i?'有思有虑':'无思无虑',c,16)
  }).join('')
  return {...base,title:words[0]+' · '+words[2],plot:figure('元神与识神的两种叙述',246,drawing+
   text(160,27,'同一时刻，两种提问','#cedfdb',16),[[85,78,'kind',0,'元神',!kind,110],[235,78,'kind',1,'识神',!!kind,110]]),
   bodyText:'作者借道家概念与张锡纯的论述，'+(kind?'用识神说明后天经验参与的感知、思虑和处事。':'用元神说明先天而自发的统摄与调节。')+'</p><p>课堂举例　'+words[3],
   contrast:'两种读法可以同时使用。它们不对应两个脑区，也不能据此给人作心理分类。',
   caption:'点同一时刻的另一面，换读听钟的例子。',refs:'BK4ZW9DU、BKKGQYAV、BKFSEFTS、BK8TWF6P、BKPMNYL5、BKSP7239、BKQ28QL3、BKBPGVAZ、BKWTRMLG、BKQUEK4D'}
 }
 if(tab===2){
  const i=cell%5,col=Math.floor(cell/5),g=names[i],m=spirits[i],feeling=correspondences[i][4]
  const pins=[]
  const links=names.map((name,j)=>{
   const y=67+51*j
   pins.push([65,y,'cell',j,spirits[j],cell===j,86,color(j)],[255,y,'cell',j+5,correspondences[j][4],cell===j+5,86,color(j)])
   return line(105,y,215,y,j===i?color(j):'#456361')+`<rect x="140" y="${y-14}" width="40" height="28" fill="#0d2628"/>`+text(160,y,name,color(j),19)
  }).join('')
  return {...base,title:g+(col?'在志为'+feeling:'藏'+m),bodyText:notes[i][col],scene:{...body(i),legend:'按脏象查阅 · 不定位精神或情绪'},subject:g+'象',
   contrast:g+'藏'+m+'，在志为'+feeling+'。横向对读是同一脏的两栏，不能由情绪反推脏腑状态。',
   plot:figure('同一脏，左查五神，右查五志',304,links+text(65,23,'五神 · 所藏','#efcd8d',15)+text(255,23,'五志 · 情志','#9edfd4',15),pins),
   related:group('回看所据',linked(0,'五脏藏象 · '+g)),links:[{version:13,selection:{organ:i,part:col?2:0,role:roles[i].length-1,aspect:3}}],
   caption:'按列分组，按行对读。试试肾这一行的两个字。',refs:'Ⅱ '+roles[i].at(-1)[1]+'、'+correspondences[i][0]+''}
 }
 const positions=[[59,50],[160,50],[261,50],[261,150],[160,150],[59,150]]
 const gates=positions.map(([x,y],i)=>[x,y,'stepIndex',i,(i+1)+' · '+thinking[i][0]+'<strong>'+thinking[i][1]+'</strong>',i===stepIndex,76])
 const [key,verb,bodyText,scene]=thinking[stepIndex]
 return {...base,title:key+' · '+verb,bodyText,contrast:'这里按作者对《灵枢·本神》的次序解读，听钟为课程例子。五神、五志不可排成这六步。',
  plot:figure('从心任物到智处物，依序转读',206,path('M59 50H261V150H59','#7bc2b1')+
   text(111,50,'→')+text(211,50,'→')+text(261,100,'↓')+text(211,150,'←')+text(111,150,'←'),gates)+
   compare('听钟 · '+(stepIndex+1)+'/6',scene,stepIndex===5?'回到起点':'接下来',thinking[(stepIndex+1)%6][0]+' · '+thinking[(stepIndex+1)%6][1]),
  caption:'依次点选编号，复述一件小事。',refs:'BK8TWF6P、BKPMNYL5、BKSP7239 · 图 442'}
}
export const mind={version:16,name:'形神世界',render,initial:{tab:1,form:0,kind:0,cell:4,stepIndex:0},words:{
 '元神':{},'识神':{kind:1},'元神与识神':{},'五神':{tab:2},'五志':{tab:2,cell:9},'五神与五志':{tab:2},'神明之心':{tab:0,form:1},
 '血肉之心':{tab:0},'心主神明':{tab:0,form:1},'脑为元神之府':{tab:0,form:2},'意志思虑智':{tab:3},'思维次序':{tab:3}
}}
