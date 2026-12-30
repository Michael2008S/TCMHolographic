import {figure,row,text,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,on,sources,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {fragmentPlate} from './timeAtlasBookFormulas.js'

const names=['潜阳丹','封髓丹','潜阳封髓丹']
const materials=['砂仁','甘草']
const spots=[[0,3],[1,2],[4,2]]
const entries=['BREPREK9','BR2YM7EK','BR7V9R8Z']
const readNode=(i,k)=>fragmentPlate(5+i,spots[i][k])
const back=(i,k)=>reading('在散图核对'+materials[k],42,{tab:1,fragment:5+i,part:spots[i][k],wordsOn:1})
const material=i=>row('固定同一个名称','material',materials,i,2)
const scope=s=>row('再换所读的图','formula',names,s.formula,3)
const types=['图中角色','图中角色','合读关系']
function mention({formula:i,material:k,uncover:u}){
 const {label,link}=readNode(i,k),role=link.split(' · ').at(-1)
 const answer=u?i===2?2:1:0
 return {title:names[i]+' · '+label,controls:material(k)+scope({formula:i})+row('一步一步查','uncover',['先认同名','展开本图'],u,2),
  plot:figure('只展开当前一个名称。'+(u?types[i]:'角色未核'),173,
   tag(160,32,label,gold,106)+text(160,79,names[i],mint)+
   (u?arrow(160,95,160,118):'')+tag(160,143,u?role:'角色待核',u?mint:blue,126)),
  caption:'同名先对齐，再读它在这一幅图中承担的任务。',
  bodyText:!u?'前一图的角色先留在原处。待核对当前图，再补下一笔。':i===2?'合读讨论的是关系。不能借用前两图的角色栏位。':'当前图列在'+role+'。单看所列位置，仍然不够说明理由。',
  contrast:'仅选课堂中的一个角色，不据图组合药物。',bids:entries[i],links:[back(i,k)],
  quiz:['这一次展开到哪一层？',['只有同名','图中角色','合读关系'],answer,u?types[i]+'只在本图中核对。':'只完成名称核对。']}
}

const explains=[
 ['在这一说法里，砂仁被用来解释向内收纳的方向。','先看它在图中的使这一栏，本题不从另一幅借来理由。'],
 ['一说借三焦与津液解释砂仁，还可与行气化湿的说法并读。','本图列入佐的角色，不能把另一图的分工照搬进来。']
]
function distinguish({material:k,mask:b,ask:i}){
 const kept=on(b,i)
 const list=[0,1].map(j=>[names[j],on(b,j)?explains[j][k]:'已撤这项说明',readNode(j,k).link,on(b,j)])
 const ids=['BREPREK9','BR2YM7EK',on(b,0)&&'BR22L5SK',on(b,1)&&(k?'BR7CWQ4C':'BR2MPNXP BR9X4GU3')]
 return {title:materials[k]+' · 两种分说',controls:material(k)+sources('只撤对应一项说明',b,names.slice(0,2))+row('问谁的依据','ask',names.slice(0,2),i,2),
  plot:ledger(list)+compare('固定项',materials[k],'本次核对',names[i]),
  bids:ids.filter(Boolean).join(' '),caption:'收起一方的解释，图中的角色依然可见。',bodyText:'角色栏回答列在哪里。方解还要说明为何这样读。'+(k?'不把佐与使混为一个角色。':'几种说理可以并列，不能自动合成同一条。'),
  contrast:'以上是对解释层次的教学整理，不能据此判断药物疗效。',
  quiz:['能否核对'+names[i]+'的这项说明？',['本栏可读','从对面移来','本栏待补'],kept?0:2,kept?explains[i][k]:'请恢复这一栏的说明。'],
  wrong:{1:'同名只让两图可以对照，不能搬运结论。'},links:[back(i,k)]}
}

function combined({material:k,joint:j}){
 const rel=readNode(2,k).link.split(' · ').at(-1)
 return {title:'两图合读 · '+materials[k],controls:material(k)+row('第三幅图的说明','joint',['先对同名','查新增关系'],j,2),
  plot:figure('两处同名只接到中央名称。第三幅图另核。',193,
    tag(78,27,names[0],blue,123)+tag(242,27,names[1],blue,123)+arrow(80,51,127,77,blue)+arrow(240,51,193,77,blue)+
    tag(160,97,materials[k],gold,105)+(j?arrow(160,121,160,139):'')+tag(160,163,j?rel:'另待核查',j?mint:blue,116)),
  caption:'上两条线仅连同名。下方另有依据才显示。',bids:'BREPREK9 BR2YM7EK'+(j?' BR7V9R8Z BRWZ7BYK':''),
  bodyText:j?'合读在此处加上“'+rel+'”这一层解释。它的依据来自第三幅图。':'把前两张角色表叠起来，仍不知道合读如何解释这个位置。',
  contrast:'只读图中方意，不能据此合方或增减。',
  quiz:['下方的判断现在哪一项成立？',['两表相加即可','第三图另有说明','还缺合读依据'],j?1:2,j?'新增解释单列，不能回填到两张角色表中。':'先打开合读说明。'],
  links:[back(2,k),reading('另查守位的解释前提',105,{tab:2})]}
}
export const sharedIngredient=studio(106,{formula:0,material:0,uncover:0,mask:3,ask:0,joint:0},'PBREPREK9 PBR2YM7EK PBR7V9R8Z PBRKWLJ47 PBRULYDN9 PBRK89ZVV PBRTYN568 PBRSSXUG9',
 'R32.0 R33.0 R38.0',[
 ['固定一味',mention],['分读',distinguish],['合读',combined]
],(s,k,n)=>{
 if((k==='formula'||k==='material')&&s[k]!==n)s.uncover=s.joint=0
 s[k]=n
})

export {readNode as sharedFormulaNode,names as comparisonNames,materials as commonNames}
