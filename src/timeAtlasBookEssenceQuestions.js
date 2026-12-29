import {row,figure,text,line,path,group,pick,compare} from './timeAtlasStudyKit.js'
import {inquiry,ledger,fork,tag,arrow} from './timeAtlasSeminarInquiry.js'
import {gold,mint,ink,blue,reading} from './timeAtlasSeminarKit.js'

const axes=['范围','来源','职分','阴阳归类']
const fields=[
 ['广与狭','广义讨论维持生命的基础材料，狭义只取生殖这一义。功能名称不直接指定范围。','不止生殖','不能据此分','BRD6KUSD BRM2S3EN',[0,1]],
 ['先与后','先天从父母禀受说起，后天从饮食充养来读。只见作用，还不能分配给某一个来源。','不能只选一端','单凭此项未定','BRGJUEVV BRTGKJVV BRL6VYTB',[0,1]],
 ['合与分','谈生长时，作者允许精和气合说。谈纳气、主水、固摄时，侧重肾气的作用。','精气合说','偏问气的作用','BRTMLRJX BR85SV35 BRZZ2BVC BRDYWZ3M BR2YT6AT',[2,3,4]],
 ['归类与同一','按物质和作用的侧重，可把精列在阴的一侧，气列在阳的一侧。再谈阴阳时，作者还会把它们当作两类效应来辨。','不能只填肾阴','不能只填肾阳','BRFVLXFL BRTMLRJX BR85SV35 BRHK5EPR BR24XT7S',[5,4]]
]
function retain({axis:i,caseNo:k,equal},c){
 const [title,why,a,b,ids,rows]=fields[i],swap=i===3&&equal
 const names=['生长发育','纳气'],ex=['说到生长，精气可合说。若把肾精只当肾阴，另一面就无处安放。','纳气属于这段里侧重说气的职分，不能直接换成肾阳的全部含义。']
 const facts=[c.bookLessons.get('jing').rows[5],c.bookLessons.get('F17').rows[0]]
 const cards=names.map((w,j)=>[62,59+73*j,'caseNo',j,w,j===k,104])
 const panel=figure('左边固定两张卡，右边只随分类的问题变化',173,text(62,17,'固定例子',gold,13)+text(222,17,axes[i],mint,13)+
   [a,b].map((x,j)=>line(118,59+73*j,143,59+73*j,k===j?gold:ink,2)+tag(228,59+73*j,x,k===j?gold:mint,158)).join(''),cards)
 let detail=compare('选中 · '+names[k],k?'先看摄纳一职。':'从生长的共同作用提问。',title,why)
 if(i===3)detail=ledger([['试读',swap?'肾精等于肾阴':'从精的物质属性说属阴',swap?'这一步把归类换成了全同。':'暂按这一种角度说明归属。',!swap],
  ['看两个例子',ex[k]],['换问效应','还要分作用的不同表现，并没有多生出两种独立材料。']])
 if(i===1)detail+=compare('先天','从禀受说起','后天','食物化生的精微持续充养。')
 return {title:'精与气 · '+title+(swap?' · 等号不成立':''),
  controls:row('保留两张卡，换一种分法','axis',axes,i,2)+(i===3?row('试改动词','equal',['属','等于'],equal,2):''),
  plot:panel+detail,caption:'选中一行看理由。两张卡来自已有教案，可以跨栏，也可以暂不归入某栏。',
  bodyText:swap?ex[k]:why,contrast:'这里的分类服务于不同问题。图中位置、连线长短均不对应体内存量。',
  bids:ids+' '+facts[k].bids.join(' ')+(i===1?' '+c.bookLessons.get('jing').rows[3].bids.join(' '):''),rows,
  more:['F15','jingx3 jingx4','F15 F16 F17','M5'][i],
  links:[reading('精的分支原位',35,{tab:2,branch:i===1?0:4,nodeNo:i===1?0:i===3?2:k}),
   reading('肾的主职',13,{organ:4,role:k?2:0}),k&&reading('肺肾与呼吸',48,{breath:3}),
   i===3&&reading('另例 · 同一对象换轴',64,{axis:0})],
  quiz:i===3?['这张卡允许把归类改成等号吗？',['可以','不可以'],1,ex[k]]:
    ['两卡刚才按什么问题对读？',['词的范围','从哪里来','讲哪种作用'],i,why]}
}
function marrow({stage:i},c){
 const terms=['精','髓','血']
 const notes=['先问可供化生的材料。与津、液比时，作者会换用质地和濡养的角度。','这一路中，髓是中间的一项，不能省去它再说两端完全相同。','到血为止是在问生成依据。若改问推动、贮调等职分，应回到同一份血的五项分工。']
 const pins=terms.map((name,j)=>[45+j*115,49,'stage',j,name,i===j,73])
 return {title:'精髓与血 · '+terms[i],controls:'',
  plot:figure('教学关系，沿精、髓、血选择所问',108,arrow(89,49,116,49)+arrow(204,49,231,49)+text(102,20,'生',mint)+text(217,20,'化',mint),pins)+
   compare('生成解释','材料和中间环节','分工解释',c.blood[0][0]+'、'+c.blood[1][0]+'等，另问血怎样运行与贮调。'),
  caption:'箭头表示材料中的生成关系，三项均可直接选择。',bodyText:notes[i],contrast:'不要把概念关联画成解剖管道，或当作现代造血机制。',
  bids:'BRRAHPAY ARP6MWLH',rows:[6],more:'F15',
  links:[reading('精血之间还有髓',28,{tab:3,pair:3,readingNo:0}),reading('同一份血 · 五项分工',47,{job:i===2?4:0})],
  quiz:['这一层强调什么？',['所凭材料','中间一项','生成与分工分开'],i,notes[i]]}
}
function symbols({note:i,show,point},c){
 const order=[...'水火木金土']
 const bits=c.yi.bits.坎,light=c.yi.count(bits)
 let plot,extra='',controls='',why
 if(i===0){
  controls=group('只改变图说',pick('show',1-show,show?'收起河图说':'另读河图说',!!show))
  plot=ledger([['先天之精','父母所禀','从来源说明先天。']])
  if(show){
   const pins=order.map((w,j)=>[29+j*65,51,'point',j,w,j===point,52])
   plot+=figure('生成顺序用编号条展示，点五行看对应的数',132,order.map((w,j)=>text(29+j*65,15,j+1,gold,13)).join('')+
     text(160,102,order[point]+' · 生数 '+(point+1)+'　成数 '+(point+6),mint,16),pins)
   extra=' BRXTHVA5 BRD57T3S'
  }
  why=show?'水排在生数的第一位。作者借这个次序补充对先天的理解。':'没有采用数序解释，禀受一层仍可保留。'
 }else if(i===1){
  const bars=[...bits].map((b,j)=>{const y=139-53*j;return text(38,y,['初','二','上'][j],blue)+
   path('M84 '+y+(b==='1'?'H231':'H145 M170 '+y+'H231'),gold,10)+text(277,y,b==='1'?'阳':'阴',mint)}).join('')
  plot=figure('坎三画从下向上读',175,bars)+compare('阴画',bits.length-light+' 画','阳画',light+' 画')
  why='这里只能数卦画。没有个体资料，也没有能把笔画折算为人体数量的规则。'
  extra=' BRUGQR54'
 }else{
  plot=fork('作者用来比较轻重的角度','评论',[['看位置','取上下'],['看数目','借多少'],['看重视','论轻重']])
  why='作者由上下位置、卦画多少引出何者更应重视的讨论。这里保留为作者的价值判断，不能推出每个人都应偏向一面。'
  extra=' BRU8YC2Y BRUGQR54 BRHWALSN'
 }
 return {title:['先天与数序','坎 · 只数三画','论轻重 · 作者评论'][i],controls:row('数、位置和评论分开读','note',['生成次序','坎卦','作者评论'],i)+controls,
  plot,caption:'本栏只用解释图。切换问题后不把卦画贴到人体上。',bodyText:why,
  contrast:'不据此测算精气、肾功能、生长发育或生育能力。',bids:i?extra:'BRTGKJVV BRL6VYTB'+extra,
  rows:i?[5]:[0],more:'jingx3 M5',links:[reading('先天所禀',35,{tab:2,branch:0,nodeNo:0})],
  quiz:['目前是哪一层讨论？',['来源与先天一词','数卦画','作者比较轻重'],i,why]}
}
export const essenceQuestions=inquiry(78,{axis:3,caseNo:0,equal:0,stage:1,note:0,point:0,show:1},'PBRZEAMMB PBRGJUEVV PBRXTHVA5 PBRDYWZ3M PBR24XT7S PBRUGQR54',
 'jing.0 jing.1 jing.7 jing.8 jing.9 jing.10 blood.4',
 [['两卡四问',retain],['精髓与血',marrow],['数与解释',symbols]],
 (s,k,n)=>{s[k]=n;if(k==='axis')s.equal=0})
