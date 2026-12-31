import {names,figure,text,line,circle} from './timeAtlasStudyKit.js'
import {flavorsByPhase} from './timeAtlasBookFlavors.js'
import {charts,alternate} from './timeAtlasBookMateria.js'
import {tag,ledger} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const classes=[...'木火土金水']
const tastes=flavorsByPhase.map(row=>row[0])
const rules=['五味常配','另一取义']
const kinds=['味下再分','脏内特征','材料举例','另取金石']
// Each original cell keeps its own reading. The colour interpretation
// has a different source and lists just one of the five columns.
const cells=[
 [['PARYW4BCN','AREJL2JD'],['PARYW4BCN','ARRB4YY2'],['PARYW4BCN','ARNSX9UV'],['PARYW4BCN','ARJCS7ZE'],['PARYW4BCN','ARH68HWW']],
 [['PARWR8X7T','ARB4TDB7'],'PARWR8X7T',['PARWR8X7T','AR6C3V9D'],['PARWR8X7T','ARQ49MLS'],['PAR5V2ASE','AR6RZ65R']],
 [['PARE8WBNF','ARFTXTWS'],['PARE8WBNF','ARLH7TB9'],['PARE8WBNF','ARM4WSFM'],['PARE8WBNF','ARUS7N2L'],['PARE8WBNF','ARK954JL']],
 [['PAR9JH3ZF','ARH2MMEV'],'PAR56XE2Y',['PAR56XE2Y','AR7LXNKN'],['PAR56XE2Y','ARX2DRKP'],['PAR56XE2Y','ARHJ2JWB']],
 [['PARGYHPC8','ARCBTVJH'],['PARGYHPC8','ARJS85LD'],['PARGYHPC8','ARSKHS85'],['PARGYHPC8','AR4M2SW5'],['PARGYHPC8','AREB4TB8']]
]
const index=i=>charts.findIndex(x=>x[0]===i)
function classification(k,r,c){
 const i=c.axes[2][1].indexOf(tastes[k]),j=r?k:i
 const reason=r?'这套解释另取脏的特点。':'按常配逐味查回。'
 const note=i===k?'本味同列，其他味仍可换位。':'本味换位，材料描述不随之改写。'
 const opt=n=>[classes[n],'先确认问的是哪一套表，再去查这一味。']
 return question('taste'+k+r,rules[r]+'一栏，'+tastes[k]+'归哪一行？',k+r,
   [classes[j],reason+note],opt(k===i?(j+1)%5:r?i:k),opt([0,1,2,3,4].find(h=>![i,k,(j+1)%5].includes(h))))
}
function doubleHeader(k,r,c,done){
 const labels=[]
 const art=tastes.map((t,i)=>{
   const col=c.axes[2][1].indexOf(t),x=40+60*i
   const upper=!done&&!r&&i===k?'？':classes[col],lower=!done&&r&&i===k?'？':classes[i]
   labels.push(t+'，上'+upper+'、下'+lower+'，'+(i===col?'同列':'换列'))
   return text(x,11,t,i===k?gold:mint,15)+line(x,57,x,80,i===col?gold:ink,2,i===col?'':'stroke-dasharray="3 4"')+
     tag(x,42,upper,!r&&i===k?gold:blue,42)+tag(x,94,lower,r&&i===k?gold:mint,42)
 }).join('')
 return figure('五味两种读法，上为常配，下为另一取义。'+labels.join('。'),143,art+
   text(160,130,'上 · 常配　下 · 另一取义',blue,13))
}
function inspect({taste:k,kind:h,organ:o,inner:i,shown:v},c){
 const j=index(i),row=h?names[o]:tastes[k]+'味'
 const word=!h?flavorsByPhase[k][2][i].replace(/[［］]/g,''):h===1?c.inside[o][i].split('|')[0]:h===2?charts[j][4][o][0]:i===3?alternate[o]:''
 const type=['味中举例','一脏兼性','材料取象','另按石色'][h]
 const answer=!v?'仅有格位':!word?'原说未列':type
 const reason=!v?'收起例证，行列仍在。':!word?'另取金石这一说只列金的一组。':'先看对象，再查这个位置的材料。与上方是否换表无关。'
 const result=question('what'+h+(h?o:k)+i+v,'在下栏这个格子，能核到哪一层？',i+h+v,
   [answer,reason],[!v||!word?type:'全无记录','要先核实该表有没有给到这一格，例证是否打开。'],
   [['脏内特征','味下举例','另说已定','按原取义'][h],'同名的行或列不能换掉当前表头。'])
 return {ask:result,row,word:v?word||'此格空缺':'例证已收',source:v&&word&&(h===2?cells[j][o]:h===3?'PARCZ7EUH':null)}
}
function square(row,i,x,h,v){
 let art=''
 for(let j=0;j<5;j++){
   art+=text(89+j*48,14,classes[j],i===j?gold:blue,13)+text(34,40+22*j,h?names[j]:tastes[j],x===j?gold:blue,13)
   for(let k=0;k<5;k++){
     const hit=j===x&&i===k,listed=h!==3||k===3
     art+=circle(89+k*48,40+22*j,hit?8:5,hit?gold:ink,listed&&v?hit?gold:mint:'none',hit?2:1)
   }
 }
 const range=!v?'例证已收起。':h===3?'仅金列亮起。':'各列均有例子。'
 return figure(kinds[h]+'。当前读'+row+'、'+classes[i]+'。'+range,148,art)
}

function problem(s,c){
 const {taste:k,rule:r,kind:h,organ:o,inner:i,shown:v}=s
 const a=inspect(s,c),metal=h===3
 return {focus:tastes[k]+' · '+rules[r]+' · '+kinds[h],subject:'先分表头，再查行列',
   controls:options(s,['taste','固定一味',tastes,5],['rule','上图要查',rules],
     ['kind','下图按谁再分',kinds,2],...(h?[['organ','固定一脏',names,5]]:[]),['inner','固定一列',classes,5],
     ['shown','该表例证',['收起','列出']]),
   diagram:done=>doubleHeader(k,r,c,done)+square(a.row,i,h?o:k,h,v)+
     ledger([['表头',kinds[h],metal?'仅在金列另有举例':'下图只改选中的对象'],
      ['反查',a.row+' · '+classes[i],a.word,!!v&&(!metal||i===3)]]),
   questions:[classification(k,r,c),a.ask],
   before:'上图看味的归类，实线处两法同列。下图为另题。点亮的格子有例，金圈指本题复查处。',
   instruction:'保持原味，先切表头。下方换味、脏或举例法，核对同一列究竟在分什么。再试撤下例证。',
   after:'五味常配不单独决定具体材料的归经。一脏中的特点、味内举例与按某种属性分组，各自都有提问范围。',
   sources:['PARWLCM3Q','PBRZ729LY','PAR9C2727',...(h>=2?['PBRJBQ7ZH',...(a.source?[a.source]:[])]:[]),
      ...(h===2&&i===0&&o===0&&v?['PARVF3JM4']:[])],
   witnesses:[r?'Q12.2 读味名':'Q12.3 常配',
     ['R40.1 再分类','mutual.'+o+' 本脏兼性','R40.0 查哪一格','R40.2 空缺范围'][h],
     ...(h===1&&o===3?['R19.2 宣发另读']:[])],
   links:[reading('回到这一味',61,{tab:h?0:1,taste:k,sub:i}),
     !h?reading('两种配属另问',130,{tab:2,method:0,taste:k}):h===1?reading('回脏内一格',176,{mode:0,organ:o,inner:i}):
     metal?reading('另查金列两说',130,{tab:1,organ:o,viewpoint:1}):
       reading('回到本格材料',41,{tab:0,organ:o,chartNo:index(i)})],
   quiz:['甘味在两套分法里都落在土，能推什么？',['两套都相同','只核了这一味','可以确定归经'],1,'仍须逐项核对。']
 }
}
export const insideFlavours=caseLesson(213,{taste:0,rule:0,kind:0,organ:3,inner:2,shown:1},problem,
 s=>({taste:(s.taste+1)%5,rule:1-s.rule,kind:(s.kind+1)%4,inner:(s.inner+2)%5}),'药方比较',[
 '两种传统配法并列。按金石另取的举例有自己的栏目。','上方只按味查表，下方按味、脏内特点或材料反查。','取同一行列仍要核表头。切上图不覆盖下图记录。','空格或例证收起只读到相应范围，不推功效。'
])

export {inspect as flavourSlot}
