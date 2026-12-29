import {row,group,pick,figure,text,line,path,circle,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,mint,blue,gold,ink,rose} from './timeAtlasSeminarKit.js'
import {excerptPlate,analogies} from './timeAtlasBookFormulas.js'

// 横向三列只对齐“中”。各列的其他位置依据自己的图，不给空位补名。
// 引用方论、书中配图、三方小结和课堂解释分别列出。
const sources=['本书配图','原方论','本书小结','编者提问']
const plates=[
 ['BRG4DN2G','BRBX3D9S BRMLKKC7','运轴行轮','所转述方论以中气为轴，从中间再说上下左右怎样联系。','图上的两侧只有方向，能否直接加上脏名？'],
 ['BRRDJHQE','BR4NQ6ES BR98BC3B','轴轮并运','引文分中气、肺金，续页用土与金来讲两者并运。','上方组与下行支的分工，能否只从中轴读出？'],
 ['BRS8SU92','BRKHFC6Y','升陷、降逆与补中','引文分三焦、胆、胃与中气，最后才合看调升降。','两支都写降，各自的对象是什么？']
]
const labels=[['左升','中气','右降','—'],['上方','补中','下行','—'],['三焦升','补中','胆降','胃降']]
function aligned(c,chart,mask){
 const pins=[]
 const art=plates.map((_,k)=>{
  const x=54+k*106,on=chart===k+5,shown=!!(mask&(1<<k)),tone=on?gold:mint
  pins.push([x,31,'chooseChart',k+5,c.layouts[k+5][0],on,96,tone])
  if(!shown)return text(x,151,'图已遮',blue)
  const top=text(x,81,labels[k][0],tone),mid=circle(x,151,29,tone)+text(x,151,labels[k][1],gold)
  const along=text(x,220,labels[k][2],tone)+text(x,266,labels[k][3],tone)
  const up='M'+(x-23)+' 190q-37-43 0-83l-11 2m11-2-1 12'
  const down='M'+(x+23)+' 107q37 43 0 83l11-2m-11 2 1-12'
  return top+mid+along+path(k===0?up+down:k===1?'M'+(x-33)+' 108v84m0-84-6 8m6-8 6 8'+down:
    'M'+(x-36)+' 145v-44l-6 7m6-7 6 7M'+(x-36)+' 156v44l-6-7m6 7 6-7M'+(x+36)+' 114v130l-6-7m6 7 6-7',tone,1.8)
 }).join('')
 return figure('三方中轴对齐。上方、左升和不同下降支分别保留，下方破折号表示没有第二条降支',293,
  line(107,66,107,281,ink)+line(213,66,213,281,ink)+art,pins)
}
function study({chart,spot,source,mask,pending},c){
 const i=chart-5,fig=[358,417,315,371,314,365,330,328][chart],bit=1<<i,shown=!!(mask&bit)
 const [name,,,,nodes]=c.layouts[chart]
 const [plate,comment,summary,words,prompt]=plates[i]
 const node=nodes[spot],title='图 '+fig+' · '+name
 const branch=pending?'请选择本方图位':node[2]+' · '+node[3]
 const selected=shown&&!pending
 const graphic=shown?excerptPlate(chart,pending?-1:spot,c):''
 const displayed=plates.filter((_,j)=>mask&(1<<j)).map(t=>t[0])
 const facts=[shown?pending?'换方后先选图位。':'课堂节选 · '+branch:'本图已遮，只保留其他来源。',words,summary+'。这是作者合看三图的说法。',prompt]
 const evidenceIds=[[],comment.split(' '),['BR8N8VL9'],[...comment.split(' '),'BR8N8VL9']][source]
 return {title:title+' · '+(shown?branch:'图已遮'),
  controls:row('只换证据来源','source',sources,source,2)+
    group('遮一幅图，保留文字',plates.map((_,k)=>pick('mask',mask^(1<<k),'图 '+[365,330,328][k],!!(mask&(1<<k)))).join('')),
  plot:aligned(c,chart,mask)+compare('当前 · '+title,shown?branch:'已遮，位置暂存',sources[source],facts[source])+graphic,
  caption:'点图名选方，三列只对齐中轴。弧线和直线按阅读需要简化，横杠表示没有另列的第二降支。'+(shown?'下图沿用原课图位。':'本方节选也已收起。'),
  bodyText:facts[source]+(source===0&&selected?' '+node[4]:'')+
    (source===0&&selected&&chart===7&&spot>=2?' 两个降字一支在胆，一支在胃，按位置分别查。':''),
  contrast:'BRA5KNMG 交代方论来历，三幅轮转图 由本书另配，BR8N8VL9 才是合读。编者问题不能作为方论原话。只比较文献思路，不判断疗效。',
  bids:['BRA5KNMG',...displayed,...evidenceIds].join(' '),teachers:[original('R27',2),original('R11',1)],
  links:[!pending&&reading('查图 '+fig+(shown?' · '+node[2]:' · 回原位'),42,{tab:2,chart,spot}),
   !pending&&reading('回八幅方意原位',24,{tab:3,chart,spot}),reading('用另一例答辩',66,{tab:3})],
  quiz:chart===7?['图 328 的两处降字能互作同一个位置吗？',['能','不能'],1,'位置与对象都要核对。']:
    ['把配图遮住，仍能从哪里读到方论？',['另查正文','猜图上箭头'],0,'图题 '+plate+' 与方论 '+comment+' 分属不同依据。']}
}
function axis({motion:i},c){
 const ref=c.motionRefs[i]
 const art=ref.paths.map((d,k)=>path(d,k?blue:gold,3)).join('')+
  ref.labels.map(([x,y,t],k)=>text(x,y,t,k?blue:gold,16)).join('')+
  path(i?'M135 144l9-8 4 11M212 285l4 11 9-8':'M168 73l12 8-12 8M192 354l-12 8 12 8',mint,3)
 return {title:'气机图 · '+ref.label,controls:row('先看旧图的观察对象','motion',['圆转','中轴'],i,2),
  plot:figure('沿用气机推演的路径，仅示读图方向',300,'<g transform="translate(-2 -49) scale(.9)">'+art+'</g>')+
    evidence(c.bookLessons.get('R27'),i?2:0),
  caption:'取气机推演中的两张图。只借用原来的路径和文字，未更改时钟和播放设置。',
  bodyText:i?'作者以脾升胃降说中央枢转。两种方向共处中间，不能因此给每幅方图补上同一组脏名。':'左升右降是这张气机示意的安排。三方要另查图位，特别是图 328 的左侧本身就有升与降。',
  contrast:'方向、功能和方论分层。轴与轮是传统比喻，不是测得的运动。',
  bids:'AREVH5E8 AR52MNEZ BRA5KNMG BR8N8VL9',teachers:[original('R27',i?2:0),original('R11',i?1:0)],
  links:[reading('复查三对与两组',29,{tab:4,mode:i?2:0}),reading('同向能否换职',46,{tab:i?1:0})],
  quiz:['脾胃都在中间能说明方向相同吗？',['不能','能'],0,'同一部位要分别查所说功能。']}
}
function transfer({material:i,conditions},c){
 const [caseTitle,kind,seen,idea]=analogies[i],id=i<2?'BRDNHQ8Q':'BRV8XWZU'
 return {title:conditions?'运方 · 古今条件':'象会 · '+caseTitle,
  controls:row('将问题从图位换到论述','conditions',['象会','古今条件'],conditions,2)+row('保留所选例','material',analogies.map(a=>a[0]),i,2),
  plot:conditions?compare('原例',caseTitle,'另段的追问','自然环境、社会条件和问题范围有无改变？')+
    evidence(c.bookLessons.get('R33'),2):compare('原段所述 · '+kind,seen,'方论引申',idea)+
    compare('所据段',id,'仍缺','由比类到验证的独立证据'),
  caption:'这里只读象会与运方文字。换题后撤下三图的轴轮与方向。旧课保留相同例次。',
  bodyText:conditions?'BRB8LY88 续至 BR5EAEG5，作者提出古今条件的变化。先标原说的条件，再问新情形是否具备，未交代处保留未知。':
   (i<2?'苇茎与薏苡仁分别谈形、色与味。':'另段用寄生与相连作比。')+' 先列所见，再辨方论中的解释。BR7VKY5S 另以提问收束。',
  contrast:'只讨论文献能支持到哪一步，不按今人情况推演加减、适用性或效果。',
  bids:'BR57K8YU BRVNLGV7 '+id+' BR7VKY5S'+(conditions?' BRLNNEJH BRB8LY88 BR5EAEG5':''),
  teachers:[original('R33',2)],links:[reading('原课同例',42,{tab:3,lens:4,example:i}),
    reading('原课 · 守与变',42,{tab:3,lens:5,example:1}),reading('物象维度',41,{tab:3,trial:2,argumentNo:2,facet:[6,4,8,6][i]})],
  quiz:['换到象会可否把上一图的升降线搬来？',['可以','不能'],1,'这两例在读形色和生境的比类。']}
}
// 不接收自由输入。逐项作答，保留原题及返回路径。
const trials=[
 ['一则方论写到瓜瓣处在瓤中，作者又借此谈比类。','BKJ5ERWV · 末段','BRDNHQ8Q',[
   ['瓜瓣所在与引申','图中的两条降支'],['AREVH5E8','BRDNHQ8Q'],['独立验证','瓜瓣的位置描述'],['文中用了比类','能据此证明效果']
 ],[0,1,0,1]],
 ['先看自然和社会环境怎样改变，再结合另一段讨论今天读旧方的条件。','BK98MWFT、BKZYKEPS','BRB8LY88 BR5EAEG5',[
   ['药图的左右方位','古今条件的差异'],['BRB8LY88 与 BR5EAEG5','BRG4DN2G'],['是否提到环境','新旧条件是否一致'],['古方可直接照搬','要结合两段材料']
 ],[1,0,1,0]]
]
const fields=['所问对象','找一处依据','指出缺项','不可推出'],keys=['object','proof','missing','limit']
function defend(s){
 const [story,locator,ids,options,correct]=trials[s.trial]
 const picks=keys.map(k=>s[k]),count=picks.filter(Boolean).length
 const done=count===4,misses=fields.filter((_,j)=>picks[j]!==correct[j]+1)
 const questions=fields.map((label,i)=>group((i+1)+' · '+label,options[i].map((answer,n)=>pick(keys[i],n+1,answer,picks[i]===n+1)).join(''))).join('')
 const verdict=done?(misses.length?'重查 · '+misses.join('、'):'四项均有依据'):'还缺 '+(4-count)+' 项回答'
 return {title:'方意答辩 · '+count+'／4',controls:row('换材料会清空本题作答','trial',['材料甲','材料乙'],s.trial,2),
  plot:compare('另举一段',story,'查阅位置',locator)+questions+
    group('可重新作答',pick('clearReply',0,'重答本题')),
  caption:'四问只看给出的节选。选择后仍能改答，答齐再核对。用“返回”可回到进入答辩前的原课、原图位和答案。',
  bodyText:verdict+'。'+(done?'依据在 '+ids+'。'+(s.trial?'两页同讲变通，没有证明新旧条件相同。':'原段交代位置和比类，独立验证仍缺。'):'先说正在读什么，再指出依据、缺失与推断边界。'),
  contrast:'自动核对的是四个课堂选项，不评估临床能力，也不作个人判断。',
  bids:ids,teachers:[original('R33',2)],
  links:[reading('另读证据与推断',60,{tab:1,question:1}),reading('取象怎样撤回',44,{tab:1})],
  quiz:['还原原文说法能证明实际疗效吗？',['能','不能'],1,'原文归属与有效性验证需要不同材料。']}
}
export const roundTables=workshop(66,{chart:5,spot:0,pending:0,mask:7,source:0,motion:0,material:0,conditions:0,trial:0,object:0,proof:0,missing:0,limit:0},
 'PBRCJ9ERB PBR7H88UY PBRSJMTLL PBRDH3FQP PBR57K8YU PBRLNNEJH',
 [['三方对齐',study],['气机原图',axis],['象会与运方',transfer],['陌生题答辩',defend]],
 (s,k,n)=>{
   if(k==='chooseChart'){
     if(s.chart!==n){s.chart=n;s.spot=0;s.pending=1}
     return
   }
   if(k==='spot')s.pending=0
   if(k==='clearReply'||k==='trial'&&s.trial!==n)for(const key of keys)s[key]=0
   if(k!=='clearReply')s[k]=n
 })
