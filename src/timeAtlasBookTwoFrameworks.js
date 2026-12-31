import {scenes} from './timeAtlasBookThreeWays.js'
import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {figure,text,line,circle,compare} from './timeAtlasStudyKit.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {reading} from './timeAtlasSeminarKit.js'

const classes=[...'木火土金水']
const captions=['同类与互补','哪边先变','相互影响','内外对读']
const comments=['谈脾与湿的归类，再讲燥润相济，前后两问所取条件不同。','讨论阴的一面先减时，不能把相对显热直接归成另一面先增。','谈相互受累，仍要记明哪边先出现变化。','内在与外显可以分开叙述，单凭外面一项不能代答另一面。']
const ratings=[['缺参照','没有比较对象，单写中间一格不能说明相对偏向。'],['偏暖取阳','本题只就温度看，比参照暖的一面取阳。'],['偏凉取阴','只看与参照的相对关系，较凉的一面取阴。']]
const icons=['未指定','记录的位置','原件的份数']
function problem(s,c){
 const {object:i,base:b,feature:f,legend:l,meaning:n,aside:k}=s
 const [subject,,action,,card]=scenes[i],trait=c.axes[0][1][i],reference=['未给','较凉一格','较暖一格'][b]
 const which=t=>[classes[t]+'类','按五性表查这一列，所用特征是'+c.axes[0][1][t]+'。']
 const row=f?trait+' · '+action:'未给归类特征'
 const object=subject+' · 中间温格'
 const unit=n===0?'给这枚点选一个含义。':n===l+1?(l?'一份原件，两问共用。':'点表示记录所在的一格。'):'单位不合，位置和份数需分开。'
 return {focus:'同一例 · '+subject,subject:'相对比较和五行分类',
  controls:options(s,['object','固定课堂物件',scenes.map(x=>x[0]),3],['base','左栏参照',['撤参照','换较凉','换较暖']],['feature','右栏依据',['撤特征','给五性']],
   ['aside','图外另问',captions,2],['legend','下方图例',['按位置读','按数量读']],['meaning','请给圆点指定含义',icons]),
  diagram:done=>compare('阴阳 · 只比冷热',reference,'五行 · 只取五性',row)+
    figure('两窗共用一条虚构记录。圆点含义由下方图例指定。',113,line(78,5,160,47)+line(242,5,160,47)+
     circle(160,49,7,'#efc668','#efc668')+text(160,82,object,'#f4d787',16))+
    ledger([['图例',l?'按数量读':'按位置读',unit],['图外',comments[k]]])+
    detail(done?'原件仍只有这一份。右面的类名不能补左面的参照。':'中间温格是课堂假设，不能凭物件名字补上缺项。'),
  questions:[decide('relative'+i+b,'在给定的参照下，这一温格怎么读？',b,ratings,i),
    decide('kind'+i+f,'只照给出的五性特征，可归哪一类？',f?0:2,[which(i),which((i+2)%5),['暂缓归类','还没有提供本题约定要核的特征。']],i+1)],
  before:'两种读法取同一个例子。左边需要比较，右边按指定的一种特征查表。',
  instruction:'收起温度参照，再去掉右栏特征。只补右栏，看哪一问可以重做。换一下圆点的含义。',
  after:'同一材料可有多种解释。改变图例时，先说明点指的是一格还是一份，不能沿图形搬用结论。',
  sources:['PARQQYTE3','PARRJES7M','PAR8WVAXC',...(f?[card]:[]),...([[['PARBNWNBP','AR4WENTN'],['PARBNWNBP','ARUQQDVQ']],['PART7YZPR'],['PAR7JPKJ9'],['PARAVC38Q']][k])],
  witnesses:['R07.0 读数另核','matrix.0 五性表',...(k===0?['R10.0 同类','R10.1 互补']:[])],
  links:[reading('同物件再看取象',177,{element:i,axis:0,task:1,motion:f}),reading('相对变化另问',207)],
  quiz:['同一份记录用了两种读法，有几份独立原件？',['一份','两份','按圆点数量定'],0,'原件数须回到记录本身。']}
}
export const twoFrameworks=caseLesson(241,{object:0,base:1,feature:1,aside:0,legend:0,meaning:0},problem,
 s=>({object:(s.object+1)%5,base:(s.base+1)%3,feature:1-s.feature,meaning:0}),
 '读图与比较',['用传统两种框架阅读同一件教学材料。','课堂温格是虚构的，五性归类另依表。','换哪一项，只重核依赖它的一侧。','两个读法共一份记录，比较材料不足时留空。'],
 (s,k,n)=>k==='legend'?{legend:n,meaning:0}:undefined)
