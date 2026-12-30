import {formulaRelations} from './timeAtlasFormulaRelations.js'
import {formulas} from './study.js'
import {herbs} from './herbs.js'
import {numberedTerm,row,group,linked,figure,path,line,text,circle,compare} from './timeAtlasStudyKit.js'

// These are textual comparisons. They deliberately do not contain doses,
// disease-to-herb rules, instructions for use or personalized selections.
const tabs=['药象','同为甘平','配伍七情','八幅方意','对读方解']
export const facets=[
 ['四气','寒、热、温、凉','书中追溯由所记作用反推寒热的思路。药性另有平的说法。','药物四气与《四气调神大论》里讲的四时分开读。','BK4NRNG5'],
 ['五味','酸、苦、甘、辛、咸','一是记载的实际滋味，二是据文献所说的作用归味。先问这一条怎么得来。','同味可有不同归经。五行归类不能直接推出药材的全部属性。','BKB693WJ、BK49FWZG、BKZN52A7、BKD8LVS7、BKBQ582K、BKNT8VGQ、BKWYZG2K'],
 ['归经','文献所列的联系','将书中甘草的心、肺、脾、胃与观络已有编号 '+herbs.gc.codes.join('、')+' 核对，顺序虽异，所列范围相同。','不同材料分列来源。归经表达传统联系，不等于器官靶向。','BKV7ERTK、BKMDKKL9、BK7LZUR7，参观络甘草归经 JG'],
 ['升降','升、降、浮、沉','作者从气味、轻重、形状和量等不同角度谈方向。以紫苏为例，叶与子被赋予不同方向。','古人常从轻花取升象，书末又从秋、味等角度解菊花之降。单一属性不足以下结论。','BKWYZG2K、BKWFWCX7、BKJ6AQ2X、BKNPGZV2、BKQKWGG9、BKKC8X56、BKTETUG5、BKYV3LCN、BK7XBT53'],
 ['五色','同物有不同观察面','以黑芝麻为例，表面颜色与折断处所见需要分开。','颜色可作古代比类的线索，不提供药材识别或品质鉴定。','BKTETUG5、BK2PUKP7、BK2ZYCU2、BKUWPHUX'],
 ['部位','来自哪里','根、茎、枝、叶、子取自不同部位。讲紫苏要分苏叶、苏梗与苏子。','相同来源不能推出各部位可以互换。','BKJ6AQ2X、BK2PUKP7、BKDB5K8U、BK33KLPV、BKYQ47JT'],
 ['形状','外观怎样','书中引芦苇中空的形状解释古人怎样联想到通达，后面再把它放进方义中。','形似是类比的起点，不能拿来预测实际作用。','BKYQ47JT、BKJJ6DGX、BKMKZ9N7、BKF3D9CS、BKJ5ERWV'],
 ['质地','轻重与润燥','蜂蜜的稠润和种子的油性都可作润的取象线索。这里比较物性与解释之间的距离。','物性可描述，借物性作出的传统解释还需要分别核对。','BKF3D9CS、BK88X4G4、BK22ZADH、BK7AS8B7、BKUWPHUX'],
 ['习性','环境与行为','书中把动物的生活习性、所处环境等放进取象。配伍举例时又借一飞一潜说方向。','这是古籍说理的材料，不能外推使用价值。','BK22ZADH、BKY7FZEK、BKQKPPKP'],
 ['时间','生成、采集、使用','材料何时长成、记载何时采集、文本怎样讲用时，是三个不同问题。图 434、320 可对读时令与药气。','这里辨原文讨论的是哪一种时间，不按当前节气给用药建议。','BKY7FZEK、BK24DSTZ、BKRMGG6T、BK5RU576 · 图 434、320'],
 ['地候','地域与生境','作者列气温、光照、水土等条件，又用山药举例说明地名怎样进入记载。','产地叙述不能证明某一批材料的品质。','BK5RU576、BKW96ZTR、BKF9VQNB、BK2ZYCU2'],
 ['炮制','名称与加工','保留甘草、炙甘草等原有词形。读逍遥散的组成栏和方论时，两份文字就有差异。','讲解名称差别，不教加工，不据别名自行替换。','BKF9VQNB，另参观络逍遥散两份资料'],
 ['配伍','放进关系再读','同一个名字，放入不同方解会承担不同角色。试对读四君子汤与桔梗汤中的甘草。','先查是哪一方、哪份方论，再看它怎样解释配合。','BKF9VQNB、BKQKPPKP、BKTT83D8、BK2UX55L、BK84KMDG、BKU5YBLY、BKX8YN84'],
 ['参卦','借另一套符号解释','看坎、离的中间一画，前者为阳，后者为阴。这里借卦画谈互含，不能当作原物的形色。','借来的图式和可直接观察的属性分属两层。','BKTT83D8、BKQK3M4B']
]
// Membership and terminology only, as listed in the teaching notes.
export const sweet=[
 ['甘草','心肺脾胃','根和根茎','黄与纤维','留意黄色和甘味怎样被合读。','BKANQEL3、BK768DVK'],
 ['山药','脾肺肾','地下部分','肉质、断面白','书中叙述质地与生长地的差别。','BK2ZYCU2'],
 ['蜂蜜','肺脾大肠','花蜜经蜂酿成','稠润、色有深浅','由稠润取象，另以甘谈缓。','BK7AS8B7、BKANQEL3'],
 ['冬虫夏草','肾肺','菌与虫的复合体','季节与形貌','名称里有冬夏，讲解借时令再谈阴阳。','BK768DVK、BKQK3M4B'],
 ['阿胶','肺肝肾','皮制成胶','胶块与光泽','作者另从来源和色泽寻找比类线索。','BKQK3M4B、BK2ZYCU2'],
 ['枸杞子','肝肾','成熟果实','红色、多籽','留意果实、颜色、种子在解释中分属哪些角度。','BK768DVK、BKQK3M4B'],
 ['黑芝麻','肝肾大肠','成熟种子','表黑、富油','书中将黑色与油润分开再合读。','BK2ZYCU2、BKUWPHUX']
]
export const pairTerms=[
 ['单行','一项独说','讨论单用的概念，七情里也有这一项。'],
 ['相须','同向相助','两者相宜，在相近方向上互相配合。'],
 ['相使','主辅相助','强调一方为主，另一方辅助，注意叙述方向。'],
 ['相畏','受制的一方','从自身偏性受到另一方制约来读。'],
 ['相杀','施制的一方','换到施加制约的一方，与相畏对看。'],
 ['相恶','一方受损','在文献描述中，一方原有作用受另一方削弱。'],
 ['相反','相合有害','古籍将有害的配合另列。只认名词，不据此查询或判断具体组合。']
]
// Teaching roles for the shared comparison. Positions are generated
// by this lesson, with no connection to the arrangement of its sources.
const excerpts=[
 ['太极丸','升降相因','BKX8YN84','书中又称升降散。先找出方向相反的两组，再看它们怎样配合。',[
  ['蝉蜕等','向上','书中将蝉蜕、僵蚕放在上行一侧。'],['姜黄等','向下','姜黄、大黄列在另一侧，与前一组相对。'],['两向合读','通和','保留两向，才能读出全图内外相通的意思。']
 ]],
 ['阳和汤','由里及外','BKJKFTAL','图中从内向外分层，又另列甘草与各层的联系。',[
  ['内层','精血','鹿角胶、熟地的文字从内层起。'],['过渡','阳与血','中间一层借肉桂、炮姜承接前后。'],['外层','皮里膜外','图中再向外展开，读层次时留意白芥子、麻黄的不同位置。'],['甘草','协调','图下的多条连线提示这一角色与多层相联。']
 ]],
 ['礞石滚痰丸','顺势下行','BK5WLLLW','此处的“势”用滚石下行作比。先问几个层次为何能一起说。',[
  ['黄芩','上端','以图的上端作为读图起点。'],['礞石与沉香','中段','取石之重与沉香之沉，作者借此说明同向配合。'],['大黄','下端','末段以通路收束整张图。箭头表示方解的逻辑。']
 ]],
 ['白虎汤','清中有护','BK4T6SZN','同一图既有主线也有辅助。一条主线可以有几种不同的配合。',[
  ['石膏、知母','主线','主线以清与润配合，图上并列两名。'],['甘草','缓','方解用甘缓来说明如何调节主线。'],['粳米','和','书中另从粳米讲和。辅助作用也有分工。']
 ]],
 ['真武汤','水与土同读','BK46FT36','两侧分工围绕下方主位展开，读温、制、渗、散、收几种不同解释。',[
  ['附子','主位','方解以温阳统摄诸项。'],['白术、茯苓','土与水','白术与茯苓同列，制与渗的说法各有侧重。'],['生姜','散','书中用散的一面解释此支。'],['芍药','收','另一侧借收与散相对。']
 ]],
 ['理中汤','中轴怎样带动两轮','BK97MLGX','书中转述彭子益的圆运动方解。中间为轴，两侧升降为轮。',[
  ['中轴','中气','参、草、术、姜的分工都在中间这一层讲。'],['左轮','升','图左一侧取上升之意，围绕中轴来读。'],['右轮','降','图右一侧取下降之意，和另一侧相对。']
 ]],
 ['麦门冬汤','中间和两侧怎样配合','BKBY3HYW','把中间、上方与下降的一侧分开。作者用土与金的关系把它们联系起来。',[
  ['中轴','补中','中间一组围绕中气、生津来解。'],['上方','麦冬','上方举麦冬，联系肺金与滋润的说法。'],['下行','半夏','由另一方向读降。轴与轮在这张图中各有分工。']
 ]],
 ['小柴胡汤','分路调升降','BKPHNGQC','从中间与两侧对读。同一个降字，图中还分不同的对象。',[
  ['中央','补中','姜、草、枣等在中间一组，着眼中气。'],['柴胡','升','书图以三焦一路讲升。'],['黄芩','降','图左另从胆经一路讲降。'],['生姜、半夏','降','另看胃这一支，比较它与胆的方向。']
 ]]
]
export const layouts=excerpts.map(([name,topic,ref,note,items])=>
 [name,topic,ref,note,items.map(([who,role,why],i)=>[96,60+58*i,who,role,why])])
const readings=[
 ['协同阵象','配合与角色','四君子汤','桔梗汤','四君子汤的甘草一栏作“'+formulas.sjzt.roles.gc+'”。桔梗汤的资料按药对讲，甘草一栏作“'+formulas.jgt.roles.gc+'”。同名药材不必在每篇都对应相同角色。','BK2UX55L、BK84KMDG、BKU5YBLY、BKX8YN84、BKMHZ8AZ、BKJKFTAL、BK5WLLLW、BK6ZLB4Y、BK4T6SZN、BK46FT36、BK97MLGX，观络 SJ、SJroles、JG'],
 ['圆转阵象','谁是轴，谁是轮','理中汤','麦门冬汤','一图从中轴说两侧，一图把中轴与另一组药并读。两种解释都有升降，组织材料的方式不同。','BK97MLGX、BKBY3HYW、BKPHNGQC、BKJ5ERWV · 三幅轮转图'],
 ['象会阵象','形、色与质怎样合读','苇茎汤','形色并参','书中以苇茎中空、薏苡仁色白等物象切入，再将分散的类比合在一起。读者可以逐条问哪些是所见，哪些是引申。','BKJ5ERWV、BK98MWFT'],
 ['运方活象','固定记载与变化语境','原文所载','解释所据','作者把材料之间的关系与所处情境放在一起讨论。读不同版本时要保留组成和解释的来源，不能由本图推出新的选药、加减或用法。','BK98MWFT、BKZYKEPS、BK7GM7E2，另参观络逍遥散的版本说明']
]
const quizzes=[
 ['单看“花”字，就能推定升降吗？',['不能','能'],0,'书中用菊花举例，提醒还要查其他角度。'],
 ['甘、平两个字能说明七项归经完全一样吗？',['可以','不能'],1,'两份归经文字要分别查。'],
 ['相畏与相杀在这里有什么联系？',['同一方向','观察方互换'],1,'分别从受制和施制两面说。'],
 ['方意图中的升降箭头画的是什么？',['文字的关系','实测药物轨迹'],0,'箭头帮助阅读传统方解。'],
 ['所有方解都要补齐君臣佐使四栏吗？',['是','否'],1,'按具体文本列角色、药对或方向，保留未说之处。']
]
const mint='#9ae5d5',gold='#f7c981'
function render({tab,facet,left,right,reveal,pair,chart,spot,reading}){
 const controls=row('读药与读方','tab',tabs,tab,3)
 const base={quiz:quizzes[tab],subject:tabs[tab]}
 if(tab===0){
  const [key,frame,bodyText,contrast,refs]=facets[facet]
  const [a,b]=facet===0?['温热','凉寒']:facet===1?['实际滋味','归味解释']:facet===3?['轻重','升降']:facet===9?['生长与采集','文献用时']:['原文所见','取象解释']
  return {...base,title:key+' · '+frame,bodyText,contrast,refs:'Ⅱ '+refs,
   controls:controls+row('切换观察角度','facet',facets.map(x=>x[0]),facet,4),
   plot:figure(key+' · '+a+'与'+b,181,line(160,39,77,126)+line(160,39,243,126)+
    [[160,39,key],[77,126,a],[243,126,b]].map(([x,y,k],i)=>circle(x,y,i?49:36,mint)+text(x,y,k,gold,i?15:19)).join('')),
   caption:'先区分记载与解释，再到同为甘平页换两项比较。',
   related:group('对照五行分类',linked(0,'归类示例 · 金配辛')),links:[{version:20,selection:{tab:2,axis:2},why:'换题 · 五味分类示例，未推断药物归味'}]}
 }
 if(tab===1){
  const a=sweet[left],b=sweet[right],parts=sweet.map(([name],i)=>numberedTerm(name,i))
  const label=(item,i)=>i?'乙 · '+item[0]:'甲 · '+item[0]
  return {...base,title:a[0]+' 与 '+b[0],
   controls:controls+row('甲 · 选一项','left',parts,left,2)+row('乙 · 选另一项','right',parts,right,2),
   plot:compare(label(a,0),'甘 · 平',label(b,1),'甘 · 平')+row('对照哪一层','reveal',['只看性味','展开来源','再看归经'],reveal)+
    (reveal?compare(a[2],a[3],b[2],b[3]):'')+(reveal===2?compare('甲 · 归经',a[1],'乙 · 归经',b[1]):''),
   caption:'选到另一个已选项会交换甲乙。换材料后重新从性味读起。',
   bodyText:reveal?'<b>'+a[0]+'</b>　'+a[4]+'<br><b>'+b[0]+'</b>　'+b[4]:'同为味甘、性平。只看到这两个标签时，哪些区别还没有呈现？',
   contrast:'这些条目按书中列法转述。读表可以比较文字差别，不能说明两者可替换、合用或适合某人。',
   refs:'BKV7ERTK、BKMDKKL9、BK7LZUR7 · 甘平七例，'+a[0]+' '+a[5]+'，'+b[0]+' '+b[5]}
 }
 if(tab===2){
  const [key,label,bodyText]=pairTerms[pair]
  const pins=pairTerms.map(([name],i)=>i===0?[160,30,'pair',i,name,!pair,96]:
    [i%2?68:252,95+Math.floor((i-1)/2)*68,'pair',i,name,pair===i,104])
  return {...base,title:key+' · '+label,bodyText,
   controls,plot:figure('七情为配伍术语，连线提示对读',268,
    text(160,95,'助',gold,16)+text(160,163,'制',mint,16)+text(160,231,'辨',gold,16)+
    path('M110 95H140M180 95H210M110 163H140M180 163H210M110 231H140M180 231H210'),pins),
   caption:'横向两两比较。七情在这里说药物关系，另有情志的同名说法。',
   contrast:'本页整理书中引用的古代分类。不能据此判断药物相互作用或配伍安全。',refs:'BKF9VQNB、BKQKPPKP、BKTT83D8 · 《本草蒙筌》所列七情'}
 }
 if(tab===3){
  const [name,label,page,caption,nodes]=layouts[chart]
  const [,,key,role,note]=nodes[spot]
  return {...base,controls:controls+row('方意练习 · 选一项','chart',layouts.map(x=>x[0]),chart,2),
   title:name+' · '+label,bodyText:'<b>'+key+' · '+role+'</b>　'+note,
   plot:formulaRelations(name+' · '+label,nodes.map(n=>n.slice(2)),'spot',spot),
   caption,contrast:'点选对象，比较各行分工。此处只选方解中的几处关系，未列处方全貌。线条不表示人体内实际运动或先后用法。',
   refs:'Ⅱ '+page+' · 图 '+[358,417,315,371,314,365,330,328][chart]+'，课程另绘'}
 }
 const [name,label,a,b,bodyText,refs]=readings[reading]
 return {...base,title:name+' · '+label,controls:controls+row('方中关系的四种讲法','reading',readings.map(x=>x[0]),reading,2),
  plot:compare(a,['使药分工','用中轴解释两侧升降','苇茎中空','保留版本'][reading],b,['按药对读','把中间与两侧合看','色与形参读','保留语境'][reading]),
  caption:'每一组都是文本的比较，不能据名字外推到别方。',bodyText,refs,
  contrast:reading===3?formulas.xys.edition:'回看相应药象，区分材料、分组与角色。原文未说明的分工仍待查。'}
}
const words={'药象':{},'多维药象':{},'四气五味':{},'药物四气':{},'药物五味':{facet:1},'药物归经':{facet:2},'药物升降':{facet:3},'同为甘平':{tab:1},'配伍七情':{tab:2},'七情配伍':{tab:2},'方意图':{tab:3},'方象':{tab:3},'配伍思想':{tab:4}}
layouts.forEach(([key],chart)=>words[key+'方意图']={tab:3,chart})
readings.forEach(([key],reading)=>words[key]={tab:4,reading})
export const materiaMedica={name:'药象与方象',version:24,initial:{tab:0,facet:0,left:0,right:2,reveal:0,pair:1,chart:5,spot:0,reading:0},words,render,
 change(s,key,n){
  if(key==='left'||key==='right'){
   const other=key==='left'?'right':'left'
   if(s[other]===n)s[other]=s[key]
   s.reveal=0
  }
  if(key==='chart')s.spot=0
  s[key]=n
 }}
