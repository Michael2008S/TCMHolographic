import {figure,text,line,compare} from './timeAtlasStudyKit.js'
import {arrow,sources,tag,ledger,on} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const boards=['谁在助行','气血互用','两路化血','津与液','心阳诸说']
const strips=[['脾化','肺助'],['气的说明','血的说明'],['合成材料','中间环节'],['性状签','用途签'],['血色依据','另说依据']]
const asks=['推动','贮调','约束','协助','化生']
const notes=['从心气说推动。','从肝藏说储备与调配。','从脾统说约束。另一种取象不能代替这个动词。','由肺的职分读宗气助心。','从脾所化水谷精微问来源。']
const history=[
 ['blood.0 推动','F04.0 心主血脉','bloodRoles.0 心主'],
 ['blood.1 贮与调','bloodRoles.1 肝藏'],
 ['blood.2 约束','blood.8 固摄','F07.0 脾统','F07.1 另说脾统','bloodRoles.2 统与藏分工'],
 [],['F07.2 后天所资']
]

function roles({job:i,mask:m},c){
 const [name]=c.blood[i],source=on(m,0),help=on(m,1)
 const flags=7+(source?16:0)+(help?8:0)
 const open=['两项待查','只留来路','只留协助','各有一条']
 return {
   diagram:()=>c.flow(i,flags)+compare('来路签',source?'水谷精微':'暂缺','协助签',help?'呼吸所得，宗气贯心脉':'暂缺'),
   questions:[
     question('role'+i,'单问词义，'+name+'要查哪件事？',i,
       [asks[i],notes[i]],[asks[(i+2)%5],notes[(i+2)%5]],[asks[(i+4)%5],notes[(i+4)%5]]),
     question('edge'+m,'只凭下面两张签，来路和协助各怎样？',m+2,
       [open[m],'来路查水谷，助行查宗气。'+(help?'协助不能多算一份血。':'此处不补协助线。')],
       [open[m^2],'只按宗气助心的说明决定是否画这条线。'],
       [open[m^1],'查有没有给出化生的材料。'])
   ],
   focus:name+' · 两张材料',
   after:(i===1?'贮调从肝藏血核对。气行这一说另问运行，不能代证贮调。':'')+'五项围绕同一对象。气行与血行有联系，肺助和心主仍分开读。知道肺的方向，也不能替另一脏定下全部作用。借用近似的说法，也不能断定是同一条解剖路线。',
   sources:[...[['PBRHSJUZP'],[['PBR2RF4RE','BRWCYHBQ'],'PBR5FYXBV'],['PBRE6DEZP','PBRCNUDL2'],[],['PBRSSUZWP']][i],
     'PBR6AYMUS','PBRZHRV9S','PBRC633AE'],
   witnesses:[...history[i],'blood.3 肺与心','blood.7 行与行','F12.0 朝会','F12.1 比较的限度','F12.2 宗气来路','R39.3 另查方向'],
   links:[reading('同一动词 · 五项图',47,{tab:0,job:i,mask:flags}),reading('胸中宗气',48,{tab:2,support:0}),reading('血的分工换例',158,{mode:2,spot:i})]
 }
}

// 隐去一条说明，只擦去它自己的箭头。血养气另起一行。
export function lineOfWork(y,from,verb,to,show,inverse=false){
 const a=inverse?to:from,b=inverse?from:to
 const join=show?arrow(inverse?214:106,y,inverse?106:214,y,gold):line(111,y,209,y,ink,1,'stroke-dasharray="3 4"')
 return tag(54,y,a,mint,94,13)+tag(266,y,b,mint,94,13)+join+text(160,y-15,show?verb:'缺据',show?gold:blue,13)
}
function check(key,title,present,n,correct,explain,other,why){
 return question(key+present,title,n+Number(present),
   [present?correct:'保留空位',present?explain:'这一问要单查相应的一条，不能借旁边的说明补出来。'],
   [present?'保留空位':correct,present?'图上这条关系有独立依据。':'不能把缺的那条推回来。'],[other,why])
}
function exchange(a,b){
 return {focus:'气与血 · 各查一次',
   diagram:()=>figure('上行从气到血，下行另从血读到气。'+(a?'上行给出化生。':'上行缺据。')+(b?'下行给出濡养。':'下行缺据。'),131,
     lineOfWork(39,'气','化生','血',a)+lineOfWork(106,'血','濡养','气',b,true)),
   questions:[
     check('make','上行能标出哪条关系？',a,1,'气生血','从气这一端问化生。','血生气','不能把图的左右位置直接调过来。'),
     check('feed','下行能标出哪条关系？',b,2,'血养气','另一条从血出发，动词也换了。','气养血','注意下行箭头从右边出发。')
   ],
   after:'气与血可以相互联系。两条说明独立成立，撤去任何一条都不改变另一条的方向。',
   sources:['PARHQKZBV'],witnesses:['blood.5 气生血','blood.6 血养气','substances.1 血的分工'],
   links:[reading('气血 · 从血问气',28,{tab:3,pair:1,readingNo:3}),reading('再看诸气',193,{kind:1,lens:1})]
 }
}
function making(a,b,k){
 const fluid=k?'津液':'津'
 return {focus:'化生 · '+(k?'合称':'单说'),
   diagram:()=>figure('上行读'+(a?fluid+'与营气':'材料待补')+'，下行看精与血之间'+(b?'有髓':'缺一环'),128,
     lineOfWork(37,a?fluid+'与营气':'？','合成','血',a)+tag(54,101,'肾精',mint,94)+
     tag(160,101,b?'髓':'？',b?gold:blue,56)+tag(266,101,'血',mint,94)+(b?arrow(104,101,129,101)+arrow(191,101,216,101):'')),
   questions:[
     check('join'+(a?k:''),'上面的营气和什么合看？',a,1,a?fluid:'可补全','这份记录'+(k?'合称津液。':'单提津。'),k?'只写津':'写了精','照本次给出的范围读。'),
     check('middle','下面从精说到血，经过哪一环？',b,0,'髓','此处保留中间的髓。','直连','知道两端仍须核对中间关系。')
   ],
   after:'一处单说津，一处用津液的合称。下行另讲由精经髓的解释，不能拼接成同一条先后流程。',
   sources:['PARP6MWLH','PBRRAHPAY',k?'PBRSSUZWP':'PARAA4UVS'],
   witnesses:[k?'blood.9 合说津液':'fluids.2 单说津','blood.4 由精及髓'],
   links:[reading('逐字核对材料',28,{tab:3,pair:2,readingNo:k}),reading('精到血的中间一环',28,{tab:3,pair:3,readingNo:0})]
 }
}

function liquids(a,b,k){
 const texture=k?'较稠，行得较缓':'较稀，行得较快'
 return {focus:'两张记录 · 各问一件事',
   diagram:()=>ledger([['记录甲',a?texture:'性状暂缺','只辨称谓',a],['记录乙',b?'偏于濡养':'用途暂缺','去向未给',b]]),
   questions:[
     check('feel'+(a?k:''),'按本课性状对比，甲偏向哪种称谓？',a,k&&a?2:0,a?(k?'液':'津'):'可以定名','只就轻重缓急作相对区分。',a?(k?'津':'液'):'必为汗','性状还没有说五液如何配属。'),
     check('use','乙的用途和去向能填到哪一步？',b,1,'只填用途','乙说了作用，没说送到哪里。','可定去向','从另一张签也不能代推此项。')
   ],
   after:'甲、乙各有自己的材料，不能拼成同一液的来历。性状只能相对比较。肠的分说和汗的归类要另查相应的教师行。',
   sources:['PARAA4UVS',...(k?['PBRK8Z6Q7']:[])],
   witnesses:[k?'fluids.1 液':'fluids.0 津','substances.3 分类','fluids.3 两肠另说',...(k?['fluids.5 汗的归类']:[])],
   links:[reading('两肠分说',67,{tab:0,claim:k?0:1}),reading('汗另查五液',70,{tab:0,fluid:1,show:1})]
 }
}
function heart(a,b,k){
 return {focus:'心阳 · '+(k?'行血引申':'温煦之说'),
   diagram:()=>compare('甲 · 化赤',a?'问赤色从何解释':'未给解释','乙 · '+(k?'推动运行':'温煦'),b?k?'从去旧引申':'联系脾的运化':'未给解释'),
   questions:[
     check('red','甲在解释什么？',a,2,'血的颜色','化赤只答色泽这一问。','直接生血','不能只据颜色补出化生。'),
     check('other'+(b?k:''),'乙从哪里谈到生血？',b,b&&k?2:0,b?(k?'行与生新':'助脾运化'):'能定来路',k?'从旧去联系新生，是一层引申。':'温煦联系到脾的作用，再谈化生。','用甲补足','血色和生成分问。')
   ],
   after:'同一个心阳，可以从不同说法设问。温煦、推动与生新之间的联系要单独说明。图中没有画新的器官或血管。',
   sources:['PBRHSJUZP','PBRSSUZWP'],witnesses:['blood.10 血色',k?'blood.12 生新引申':'blood.11 温煦'],
   links:[reading('心阳诸说分开读',101,{tab:0,predicate:k?3:1}),reading('再读血色',101,{tab:0,predicate:0})]
 }
}
const prompts=['点图选一个职分。图中另外两条可以单独撤去，核对还留下哪些关系。','右边也可以是起点。两条箭头各自查证。','上下两路都谈化血，各查各的中间材料。','只换甲的性状，核对乙的用途是否仍有材料。','甲、乙分别读一种说法，化赤和化生先不合并。']
const angles=[null,null,['单说津','合说津液'],['稍稀快','稍稠缓'],['温煦','推动']]
function problem(s,c){
 const {panel:i,mask:m,alternative:k}=s
 const view=i?[exchange,making,liquids,heart][i-1](on(m,0),on(m,1),k):roles(s,c)
 return {...view,subject:'气血津液的协作',
   controls:options(s,['panel','换问法',boards,2],...(angles[i]?[['alternative',['','','换上行用词','换甲的记录','换乙的读法'][i],angles[i]]]:[]))+
     sources('分别收起或补回',m,strips[i]),
   before:'图上只表传统分工与说明的方向，与真实血流的方向、速度均无换算关系。',
   instruction:prompts[i],
   quiz:['看见一条助心行血的说明，能把血的来源也登记上吗？',['能','先查化生','看箭头大小'],1,'说明如何协助，不能同时交代如何生成。']
 }
}
const select=panel=>({panel,job:3,mask:3,alternative:0})
export const bloodVerbs=caseLesson(194,select(0),problem,
 s=>select((s.panel+1)%boards.length),'形神经脉',s=>[
 '课堂重组了几种传统解释，箭头标明各自所问。',prompts[s.panel],
 '两个动词可以有同一个对象。换说法时分别核对各自需要的材料。','留空的关系不靠反向、形态或另一张签补齐。'
],(s,k,n)=>k==='panel'?select(n):undefined)
