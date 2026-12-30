import {figure,text,line,path} from './timeAtlasStudyKit.js'
import {plantPartNames,plantExamples} from './timeAtlasBookPlantParts.js'
import {rootParts} from './timeAtlasBookRootsAndSeeds.js'
import {arrow,ledger,tag} from './timeAtlasSeminarInquiry.js'
import {blue,mint,gold,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const places=[[0,2],[0,4],[0,6],[1,3],[1,7]]
const parts=[...places.map(([i,j])=>plantPartNames[j]),...rootParts.slice(0,3)]
const rows=[parts.slice(0,3),[...parts.slice(3,5),'未列'],parts.slice(5)]
const plant=p=>p>=5?'另株根样':p>=3?'桂':'紫苏'
const label=p=>plant(p)+' · '+parts[p]
const approaches=['综合读','根的三段','花类','子类','换一条件']
const weights=['另记轻','另记重','未记轻重']
const direct=['没有另述方向','另文谈趋下','以质为主，形为辅']
const papers=['只留常例','加反例','仅反例','两签撤下']
const remarks=[
 ['时令','只交代季节','另查性质','时令不替代性状记录。'],
 ['地候','换成另一处生境','保留地候','生境可另记，实际差异另查。'],
 ['气味','换问气味的厚薄','另核厚薄','问气味厚薄不改观察到的形状。'],
 ['加工','只见处理后的描述','分状态','另记状态，不能覆盖处理前的描述。'],
 ['搭配','另列组合时的说法','查关系','组合的解释只作用于这一组。']
]
function description(p){
 if(p>=5)return parts[p]
 const [i,j]=places[p]
 return plantExamples[i][j][0]+' · '+parts[p]
}
function board({axis:j,part:p,direct:d,mass:w}){
 const tone=i=>j===i?gold:mint
 const stem=path('M35 125Q65 97 43 39M49 87Q24 87 16 62M50 63Q66 65 78 48',mint,2.5)+arrow(83,95,83,37,tone(0))
 let middle=''
 const labels=rows[places[p]?.[0]??2]
 for(const [i,name]of labels.entries()){
   middle+=tag(160,44+39*i,name,name===parts[p]?gold:blue,84,12)
 }
 const side=d===1?arrow(264,42,264,124,tone(2)):text(264,84,d?'看主次':'未另述',tone(2),13)
 return figure('虚构向上长势，部位另读'+label(p)+'。'+direct[d],151,
   ['甲签','乙签','丙签'].map((name,i)=>text(54+i*106,12,name,tone(i),13)).join('')+stem+middle+side)+
   ledger([['对象',plant(p),'部位由本株名称表另查'],['甲签','课堂另设，枝梢向上生长'],['乙签',description(p)],
     ['丙签',direct[d],'只读题内的传统解释'],['质地',weights[w],null,w!==2]])
}
function classify({axis:i,part:p,direct:d}){
 const word=['长势观察','取材部位','另述方向']
 const labels=['长势观察','取材部位',d===1?'另述方向':d===2?'解释主次':'方向未记']
 const ans=['甲记生长变化，不是效用方向。','乙只圈'+label(p)+'。',d===1?'趋下是另一句的解释。':d===2?'丙给出解释的主次，未直接说方向。':'没有写明这一层，另两条不能顶替。']
 const options=word.map((w,j)=>j===i?[labels[i],ans[i]]:[w,'只按所选签，先分清在读哪件事。'])
 return question('position'+i+(i===1?p:i===2?d:''),'只问'+['甲','乙','丙'][i]+'签，应放在哪一栏？',i+1,
   options[i],options[(i+2)%3],options[(i+1)%3])
}
function priority(d,w){
 const label=d===1?'照记趋下':d===2?w===2?'先补轻重':w?'质重取降':'质轻取升':'另待说明'
 const why=d===1?'明确提到的趋势另存。生长方向和质地都不能改写这句话。':!d?'没有给取舍次序或直接说明，不能按票数推。':
   w===2?'虽然指定先看质，实际轻重还不知道。':'仅按题给规则，先看质地，再把长势作为另一条线索。'
 return question('priority'+d+(d===1?'':w),'这里先查直接说明，再查有没有指定主次，留哪种读法？',d===1?2:w,
   [label,why],[!d?'一概向上':'由长势改写','长势和趋向各有对象，不一定同向。'],['按多票定向','相似点多并不代表这一层最有用。'])
}
function counter(j,k){
 const group=j===2?'花':'子',way=j===2?'升':'降',exception=j===2?'旋覆另说降':'蔓荆子另说升'
 const story=ledger([['概括',k<2?group+'常说'+way:'无常例',null,k<2],
   ['另例',k===1||k===2?exception:'无反例签',null,k===1||k===2]])
 const label=['只说常见','并列例外','限于另例','两项暂撤']
 return [story,question('general'+j+k,'下方另例保留多大范围？',k,
   [label[k],['常见仍容有例外。','列出例外，才不会把大类说成一概如此。','一张反例不能倒推出整类反向。','没有留下相应材料。'][k]],
   [label[(k+1)%4],'先查常例和反例有没有分别给出。'],['全类必然','有限的例子不支持绝对词。'])]
}
function readingType({module:i,part:p,direct:d,mass:w,proof:k,context:r}){
 if(!i)return [ledger([['约定','若指定按质为主，这里轻比升，重比降。','未给主次时不据此定向。']]),priority(d,w)]
 if(i===1){
   const term=['近端比升','中段比守','根梢比降'][p-5]||'另选根样'
   return [ledger([['另问','只核一根三段的传统比方，不看丙签。']]),question('segment'+p,'所选位置按三段举例怎样读？',p,
    [term,p>=5?'只讲该段借意，不把整条根定成同一向。':'另株根样的分段不能直接移到已选部位。'],
    [p===5?'根梢比降':'近端比升','先查是否根样，再确认取了哪段。'],['通例皆降','不能忽略具体段落。'])]
 }
 if(i<4)return counter(i,k)
 const [key,l,choice,why]=remarks[r]
 return [ledger([[key,l]]),question('condition'+r,'新增的这条材料该怎样处理？',r,
   [choice,why],['改成长势','它没有改动生长的记录。'],['就能定向','尚未说明怎样适用。'])]
}

function problem(s){
 const {axis:a,part:p,module:i,direct:d,mass:w,proof:k,context:r}=s
 const [extra,second]=readingType(s),plantRow=places[p]??[0,0]
 return {focus:label(p)+' · '+approaches[i],subject:'三签说的是哪一种方向',
   controls:options(s,['axis','上图只圈一签',['甲签','乙签','丙签']],['part','同株选一处，另有根样',parts.map((_,j)=>label(j)),2],
     ['mass','质地线索',weights],['direct','丙签给什么',['无','另述趋下','先质后形']],
     ['module','第二问',approaches],...(i===2||i===3?[['proof','下栏两签',papers,2]]:
       i===4?[['context','另增哪一种',remarks.map(v=>v[0])]]:[])),
   diagram:()=>board(s)+extra,
   questions:[classify(s),second],before:'甲丙为教学假设，乙另用固定部位表或根样。中间三个框用于比对部位，并非实物比例。',
   instruction:'上方只读选中的一签。再看下方在问综合、分段、类别，还是新增加的证据。形质相近也要另查条件。',
   after:'长势向上可以与另一条趋下的说法并列。换部位不改变原株登记，轻重和形态也不能靠计数裁决。',
   witnesses:['Q12.0 材料特点',...(!i&&w!==2?['R17.1 轻重']:[]),...(!i&&!d?['R33.2 证据']:[]),
     ...(i===1?['R33.0 形的比方']:i===2||i===3?[k?'R17.2 修订条件':'R17.0 类别概括']:
       i===4?[r===2?'Q12.2 味的说明':'R33.1 再加条件']:[])],
   sources:[['PBRGW8NF7','BRZ6MV7M'],['PBRBEY2W4','BRX9YQHQ'],'PAR9YLWUJ',...(!i?[['PBRLJAXXU','BR7NULA9'],['PBRC9EWBK','BRATW7PZ']]:i===1?['PBRB83JQK',['PBRWCQG78','BRB62C38']]:
     i<4?['PAR32TA4Y','PBRURCMGP']:[['PAR7MS3AF','PBRUGWPRH','PBRBWUUDT','PBRTY8UKJ','PBRC9EWBK'][r]])],
   links:[p>=5?reading('重看根的分段',128,{tab:0,segment:p-5,read:1}):
     reading('查同株部位',62,{tab:0,plant:plantRow[0],part:plantRow[1]}),
     reading('再分位置与方向',92,{tab:0,word:[2,0,1][a]}),
     i===4?reading('时地另列',63,{tab:2,dimension:r===4?2:r===3?1:0}):
      reading('换花子反例再改',171,{kind:Number(i===3),packet:k,aspect:w===2?2:0})],
   quiz:['仅有一则相反的例子，原来的全称怎样改？',['全称不改','限定范围','改成全类相反'],1,'一个反例可以限制原说法，不能支持反向全称。']
 }
}
export const trendAxes=caseLesson(212,{part:0,axis:0,direct:0,mass:0,module:0,proof:1,context:0},problem,
 s=>({part:(s.part+1)%8,axis:(s.axis+1)%3,direct:(s.direct+1)%3}),'药方比较',[
 '位置、观察与传统借象属于不同材料。题设不代表真实使用结果。','同株只更换一栏，另例的地候和加工状态分别登记。',
 '有指定主次才在对应条件下比较。反例保留自己的范围。','没有条件或实记，不用其他栏和多数票补出结论。'
],(s,k,n)=>k==='module'?{module:n,proof:1,context:0}:undefined)
