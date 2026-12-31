import {row,pick,group,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'
import {frames} from './timeAtlasBookLogic.js'
import {sixSlots} from './timeAtlasSixWindowsData.js'

const topics=[
 ['太阳','同一病证名，作者还要分哪两项？','作者先问营卫与正邪，再区分太阳伤寒和太阳中风。','AR4Y9GKX AR8L65DX','伤寒与中风'],
 ['阳明','“胃家实”后，原段还追问什么？','文中再分阳明经证、腑证，注意原段有没有内结这项说明。','ARXA2YFV','经证与腑证'],
 ['少阳','作者怎样从病类换问枢？','原段列半表半里、枢机不利，并谈胃失和降等联系。','ARUTHS5T','半表半里与枢机'],
 ['太阴','本段把解释落在哪一对脏腑？','作者在此以脾胃虚寒说明太阴病类。','ARQ3ZJL6','脾与胃'],
 ['少阴','从心肾关系再分哪两种说法？','原段先提心肾相交，再分别谈寒化与热化。两者都不能由少阴二字独定。','AR7AACXU','寒化与热化'],
 ['厥阴','这里并列了哪两种关系？','先看寒与热如何相杂。再看厥热胜复，问的是厥与热怎样此消彼长。作者从这两处回到辨机。','ARW2L9D6 ARKBA43G ARWKY2PB','寒热错杂与厥热胜复']
]
const select=i=>row('固定名称 · 换名会收起解释','termNo',topics.map(t=>t[0]),i,3)
const kin=(c,i)=>c.yi.kin[(i+3)%6]
function layers({termNo:i,use:k,limb:j},c){
 const [name,gua,rank,...ids]=kin(c,i),channel=c.channels[ids[j]].index
 const caption=['经名另查手与足','六子排行与阴阳次序','六经病类 · 只知名称']
 const message=[c.network.main[channel],gua+' · '+rank,name+'病']
 return {title:name+' · '+caption[k],controls:select(i)+row('同名换问','use',['经脉','排行','病类'],k,3)+(!k?row('保留病类资料','limb',['手','足'],j,2):''),
  plot:figure('同名的三个问题各用一行。未选的行不沿用旧联系',212,
   ['经脉','排行','病类'].map((word,r)=>{
    const y=36+68*r
    return text(48,y,word,k===r?gold:blue,15)+(k===r?line(88,y,134,y,mint,2):'')+text(217,y,k===r?message[r]:'另问',k===r?mint:ink,16)
   }).join('')),
  caption:'点选同名，另换一问。排行沿用六子表，单个名次不等于病程。',
  bodyText:['这里只读观络经脉目录。手与足两条同名经不替病类补材料。','本栏取第二册类比。第一册关于厥阴的计数字另保留两册异文。','即使确定病类名，仍没有为某人选定病机的依据。'][k],
  contrast:'手足、排行和六经病类分别查证。三栏的同名不表示可把一套次序搬去另一套。',
  bids:'AR26G3SG BRMMGLJT BRCB2ZV8 '+(k===1?'ARV7UHJT':'ARQQF5UY'),teachers:[original('R38',1),original('R31',2,'另例 · 两个居首')],
  links:k===0?[reading('查本经文字',36,{tab:1,channel})]:k===1?[reading('两册异文',52,{tab:3})]:[reading('另问病、证与机',23,{tab:2,layer:3})],
  quiz:['换手足经，能否改变病类判断？',['不能','可以'],0,'只换了所查的经名。']}
}
function reasons({termNo:i,show},c){
 const [name,q,why,bids,key]=topics[i]
 const shown=show?bids.split(' ')[0]:'暂未展开'
 return {title:name+'病 · '+(show?'分项提问':'只有病类'),
  controls:select(i)+group('病类名保持',pick('show',1-show,show?'撤回解释材料':'展开本类提问',!!show)),
  plot:figure('左为固定病类，右为本课问题索引，无证据时断开',151,text(59,46,name+'病',gold,17)+
   (show?line(106,46,172,46,mint,3):'')+text(240,46,shown,show?mint:ink,16)+
   text(160,110,show?key:'病机未定',blue,17))+compare('查的范围',show?'作者如何问':'只见类名','本次不做','按人定机'),
  caption:'每一类都有对应材料。换类时收起上一问，切换手足经则保留。',
  bodyText:show?q+why:'六经病证名只给出可查的章节。展开材料，看作者接着问什么。',
  contrast:'病机、证机、症机各有提问对象。文献分问不推定个人病证，不列方治。',
  bids:'ARBGW8QG ARPSXV88 '+(show?bids:'ARQQF5UY'),teachers:[original('methods',4),original('R38',1)],
  links:[reading('辨机的提问对象',23,{tab:2,layer:3}),...(show&&i===4?[reading('心肾 · 三路另查',50,{below:0})]:[])],
  quiz:show?[q,[key,topics[(i+1)%6][4]],0,'按本段查“'+key+'”。只判断出处。']:
   ['只凭'+name+'这个病类，能直接选定病机吗？',['能','缺材料'],1,'同一类名还要查正文如何分问。']}
}
function orders({frame,readingMode,timing},c){
 const mode=timing?readingMode:0,v=frames({frame,readingMode:mode},c,!!timing)
 return {title:v.title+(timing?'':' · 时序已隐'),
  controls:group('单独控制原课的先后与并见',pick('timing',1-timing,timing?'遮时序':'展开时序',!!timing)),
  plot:v.plot,caption:timing?v.caption:'只保留三栏层名。列内位置不表示某一次记录的时间。',
  bodyText:(timing?v.caption:'撤掉时序和并见材料。没有越经或并病的先后依据。')+
    ' 三栏没有逐格配对。'+(frame===2?'本段未列举三焦并见的实例。':'卫、气、营、血自成一栏。'),
  contrast:v.contrast,bids:timing?'ARQQF5UY AR26G3SG':'ARQQF5UY',teachers:[original('R38',1)],
  links:[reading('回原图 · 保留这栏',40,{tab:1,frame,readingMode:mode}),reading('另问肝的三焦归类',51,{tab:3,context:1})],
  quiz:['能把三栏的第一格逐一互译吗？',['可以','未给对应'],1,'框架不同。看见共同次序还要查对应材料。']}
}
function windows({termNo:i,outside}){
 const name=topics[i][0],slot=sixSlots[name]
 return {title:name+' · '+(outside?'转引与引申':'只查转引'),controls:select(i)+
   group('区分引号内外',pick('outside',1-outside,outside?'只留转引':'展开作者引申',!!outside))+
   '<button class="sixOpen" data-six-open="'+slot[0]+'" aria-haspopup="dialog">六经时相对读</button>',
  plot:figure('原句与作者解释各自成栏，不作时刻提醒',144,text(160,23,'原书转引 · 欲解时',blue)+
    text(160,66,name+' · '+slot[0]+'至'+slot[2],gold,18)+text(160,114,outside?'引号外 · 另说当治时':'引号外已遮',outside?mint:ink)),
  caption:'材料 AKL7PNBM的六条转引按原次序读。'+(!i?'该处也引太阳这句。':'该处的太阳例不移给这一行。'),
  bodyText:outside?'引号内是“欲解时”的转引。引号外“当治时”是作者随后给出的解释。两段的说话人和证据范围要分开。':'先只辨“欲解时”与原列的地支字样。尚未打开作者的进一步解释。',
  contrast:'只核对历史文献的归属。本页不读取当前时钟、不设置用药时点，也不推演病程。',bids:'ARZW6EHN'+(i?'':' ARFPF2HH'),
  teachers:[original('R31',1,'另例 · 胆经与地支')],links:[reading('另例 · 甲与子',49,{tab:1,period:1})],
  quiz:['“当治时”也在这六句的引号内吗？',['在','属作者引申'],1,'核对该处的引号边界。']}
}
function withOutline(render){
 return (s,c)=>{
   const view=render(s,c)
   const name=topics[s.termNo][0]
   view.controls+='<button class="olOpen" data-six-outline="'+name+'" aria-haspopup="dialog">六经提纲 · '+name+'</button>'
   view.controls+='<button class="evOpen" data-six-evidence="'+name+'" aria-haspopup="dialog">同症异机对读 · '+name+'</button>'
   view.controls+='<button class="gtOpen" data-six-gates="'+name+'" aria-haspopup="dialog">三阴三阳开合枢 · '+name+'</button>'
   view.controls+='<button class="phOpen" data-six-phases="'+name+'" aria-haspopup="dialog">六经时相辨析 · '+name+'</button>'
   view.controls+='<button class="phOpen" data-six-keys="'+name+'" aria-haspopup="dialog">病机关键条件 · '+name+'</button>'
   view.controls+='<button class="phOpen" data-six-context="'+name+'" aria-haspopup="dialog">四时脉与方论异读 · '+name+'</button>'
   return view
 }
}
export const sixNames=workshop(59,{termNo:0,limb:0,use:0,show:0,frame:0,readingMode:0,timing:0,outside:0},'PARV7UHJT PAR4Y9GKX PARWKY2PB PAR4VHSQU',
 [['同名三问',withOutline(layers)],['六类辨机',withOutline(reasons)],['框架范围',withOutline(orders)],['引号内外',withOutline(windows)]],
 (s,k,n)=>{if(k==='termNo'&&n!==s.termNo)s.show=0;s[k]=n})
