import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {figure,text,line,names,body} from './timeAtlasStudyKit.js'
import {tag,arrow,on,ledger,sources} from './timeAtlasSeminarInquiry.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'

const phases='木火土金水'
const kinds=[...phases]
const extent=r=>[r?'力度较轻':'通常分寸','制约过强','程度未记']
const notes=[
 ['相克','按通常方向、有节制地约束对方。'],
 ['相乘','起讫仍旧，制约超出了正常限度。'],
 ['相侮','本题另记原来受制的一端反过来施加制约。'],
 ['暂缓命名','缺作用说明，或虽有通常方向却不知是否过度。']
]
function lower(s,a,b){
 if(s.layer)return decide('inner'+s.start+s.inner+Number(on(s.mask,0)),'换到一脏里，底栏能说明什么？',on(s.mask,0)?0:2,[
   ['只论兼性','按一项特征在一脏内部再归类。'],['两脏相制','要有另一脏与作用的另行说明。'],['兼性待核','收起说明后，只知道要查的两项。']])
 const {start:i,reverse:r,mask:m,degree:d}=s
 const supported=on(m,0)
 const answer=!supported?3:r?2:d===2?3:d
 const keys=supported&&r?[2,1,3]:[0,1,3]
 return decide('direct'+i+(supported?r+''+(r?'':d):'x'),'只读底边。'+a+'和'+b+'在这条记录中怎样相制？',keys.indexOf(answer),keys.map(k=>notes[k]),i)
}
function sketch(s,a,b,t,trait){
 const m=s.mask,r=s.reverse,shown=on(m,0),inner=s.layer
 let svg=tag(48,143,a,gold,66,18)+tag(272,143,b,gold,66,18)
 const stroke=(x,y,p,q,vis,tone)=>vis?arrow(x,y,p,q,tone):line(x,y,p,q,blue,1.6,'stroke-dasharray="4 6"')
 if(s.third){
   svg+=tag(160,24,t,mint,68,18)+stroke(48,123,135,44,on(m,1),mint)+stroke(185,44,272,123,on(m,2),mint)
   svg+=text(52,49,on(m,1)?'资助':'待核',on(m,1)?mint:blue)+text(268,49,on(m,2)?'资助':'待核',on(m,2)?mint:blue)
 }else svg+=text(160,59,'第三方已收起',blue)
 if(inner){
   svg+=text(160,143,'底边另放',blue)+tag(160,194,shown?trait:'兼性未附',gold,258)
 }else{
   svg+=(r?stroke(236,143,84,143,shown,gold):stroke(84,143,236,143,shown,gold))
   svg+=text(160,114,shown?'制约':'单边待查',gold)+text(160,184,shown?(r?'反向已见制约':extent(r)[s.degree]):'不从旁边补入',blue)
 }
 const base=inner?'底栏另查一脏。'+(shown?trait:'说明未附。'):!shown?'底边待查。':(r?b+'反制'+a:a+'制'+b)+'。'
 const pair=s.third?a+'到'+t+(on(m,1)?'有说明。':'待核。')+t+'到'+b+(on(m,2)?'有说明。':'待核。'):'另两段收起。'
 return figure(base+pair+'虚线表示未列材料。',inner?221:202,svg)
}
function problem(s,c){
 const {start:i,layer:l,inner:k,reverse:r,mask:m,third:j}=s
 const a=phases[i],t=phases[(i+1)%5],b=phases[(i+2)%5]
 const shown=on(m,0),organ=names[i],attr=c.inside[i][k].split('|')[0]
 const pair=(r?b:a)+' 约束 '+(r?a:b)
 const trait=organ+' · '+attr+'取'+phases[k]+'象'
 const total=j*(Number(on(m,1))+Number(on(m,2)))
 const facts=['两段都缺','仅有一段','两段齐备']
 const term=l?organ+'内另分':a+'、'+b
 return {focus:term,subject:'制约方向与归类层次',
  controls:options(s,['start','固定一组的起点',kinds,5],['layer','底边所问',['两端制约','移入一脏']])+
   (l?options(s,['inner',organ+'内另取哪一象',kinds,5]):options(s,['reverse','施加制约的一端',[a+'制'+b,b+'反制'+a]],['degree','制约程度',extent(r)]))+
   options(s,['third','另两边',['只看两端','展开'+t]])+
   sources('每条记录单独收放',m,[l?'脏内说明':'制约说明',...(j?[a+'助'+t,t+'助'+b]:[])]),
  diagram:done=>sketch(s,a,b,t,trait)+ledger([
    ['底栏',!shown?'本项待核':l?trait:pair,l?'本栏只读一脏里的特征。':shown?extent(r)[s.degree]+'。通常从'+a+'制'+b+'读起。':'位置和介质都可能改变关系。',shown],
    j&&['两侧',a+'到'+t+'，再到'+b,'两段分别记录，不用它们代填底边。'],
    l&&i===0&&['另问肝的影响','讲肝的升发怎样协助他脏，需另找向外作用的说明。']
   ])+(done?detail('反向须有实际制约的设定，仅把图的位置换过来不算。兼性一栏是尝试性的比拟。'):''),
  questions:[lower(s,a,b),decide('sides'+i+(j?m>>1:'x'),'按眼下展开的记录，两段相生能核出多少？',total,facts.map((x,k)=>[x,[
   '未展开或两段都没给。','只有一段单独给了资助条件。','两段各自有记录，也不能由此补出底边。'][k]]),1)],
  before:'底边从通常制约的两端开始。青色支线另问资助。虚线表示未列记录，收起第三方时两段都暂不采用。',
  instruction:'先加重制约，再把起点与终点互换。展开两侧，收起底边，最后将底栏换成脏内分读。',
  after:'通常制约、过度制约与反向制约要分开。强弱的成因仍可再问。图上没有强度数值，也不能据此预测病情。',
  sources:['PARWTYG69','PARQFLBFZ','PAR734T5T',!shown&&['PARKNQKS3','AR9HASA3'],(r||s.degree===1)&&!l&&'PAR2JGYKY',
   ...(l?['PAR9L7DU9','PARFHMKDF',['PAR2T9CK9','ARZD3Y29'],...(i===0?[['PARRWG97R','ARJPUVHN'],...(k===3&&shown?['PARQVQ4BB']:[])]:[])]:[])].filter(Boolean),
  witnesses:['R40.2 说明限度',...(l?['R40.1 再作分类','mutual.'+i+' 兼性分读',...(i===0?['M1.0 对外另核',...(k===3&&shown?['M1.5 下行取金']:[])]:[])]:[])],
  scene:l?body(i):undefined,
  links:[reading('回到五行关系轮',20,l?{tab:0,organ:i,inner:k}:{tab:1,organ:r?(i+2)%5:i,tie:!shown||!r&&s.degree===2?4:r?3:s.degree===1?2:1}),
   l?reading('同一脏另作归类',134,{organ:i,clue:k}):reading('换一组三边条件',208,{model:Number(i===3)})],
  quiz:['两段相生各有材料，能推出缺失的制约程度吗？',['能直接补','另核程度','一概过度'],1,'方向、程度和适用条件需要各自的记录。']}
}
export const restraintAndAnalogy=caseLesson(242,{start:0,reverse:0,degree:0,mask:7,third:1,layer:0,inner:2},problem,
 s=>({start:(s.start+1)%5,reverse:1-s.reverse,degree:(s.degree+1)%3,mask:s.mask^1,inner:(s.inner+1)%5}),
 '读图与比较',['传统制化与互藏的探讨分开讲。','五组关系借用旧轮的顺序，凭据按题设收放。','同向要核程度，反向须另见制约。','缺项逐边留空，一脏内的属性不能填进作用栏。'])
