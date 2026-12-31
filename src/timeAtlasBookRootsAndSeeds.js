import {row,figure,text,circle,line,path,compare} from './timeAtlasStudyKit.js'
import {mint,blue,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger,sources,on} from './timeAtlasSeminarInquiry.js'

const segments=['近苗一端','根身','根梢','皮','心']
const comments=['举例从近苗处讲向上。','取中间一段，讲留守于中。','取细末，另谈下行。','按外层比拟另一种表层。','从里面的心字另取类比。']
function local({segment:i,read:k}){
 const marks=['上行','中守','下行','外层比拟','内层比拟']
 const tint=j=>i===j?gold:mint
 const drawing=path('M88 47 Q48 23 65 14 Q87 14 88 47 Q105 10 122 20 Q120 43 88 47',mint)+
    [[77,53,66,106,104,106,100,53],[66,111,80,166,102,166,104,111],[80,171,103,225,99,225,102,171]].map((coords,j)=>
     path('M'+coords.join(' ')+' Z',tint(j),i===j?4:2)+text(34,79+j*59,['近苗','中段','末端'][j],tint(j))
    ).join('')+text(90,256,'沿长度',blue)+text(238,256,'看内外',blue)+
    circle(233,113,54,tint(3),'#123032',i===3?7:3)+circle(233,113,28,tint(4),'#102329',i===4?6:2)+
    text(233,113,'心',tint(4))+line(270,154,280,185,tint(3))+text(283,202,'皮',tint(3))
 const word=k?marks[i]:'未读解释'
 return {title:segments[i]+' · '+word,controls:row('选局部','segment',segments,i,3)+row('区分位置与转释','read',['只查位置','另读解释'],k,2),
  plot:figure('左看一根的三段，右边另看皮和心。金色是所选。',280,drawing)+compare('当前',segments[i],'传统举例',k?comments[i]:'暂收起'),
  caption:'符号只表示部位，不按比例。右图不与左图分段一一对应。',bodyText:k?comments[i]:'先说选的是哪一个部分。',contrast:'只读文献如何借位置作比，不作采制方法或效果判断。',bids:i<3?'BRB83JQK BR8AKYJB BRDP9MJZ':'BR8AKYJB BR57TWVZ BRDP9MJZ',
  quiz:['现在能看到哪类说明？',['只有位置','三段中的方向或留守','表里的比拟'],k?i<3?1:2:0,word+'。'],
  links:[reading('原课另看根的位置',62,{plant:0,part:0}),reading('换到同株提问',92,{tab:2,plant:0,part:0})]}
}
const seeds=[
 ['菟丝子','引说把注意力放在子中的油脂。','BR2FL7P9'],
 ['枸杞子','另从甘味和味厚展开。','BRYUCNY2'],
 ['五味子','此条从多味里再提出酸的一面。','BRM63YVQ'],
 ['覆盆子','甘与酸收分作两点看。','BRXXYSD3 BRJJB8ET'],
 ['车前子','先看滑与薄，另问它在组合里的角色。','BR5JR4D3']
]
function group({seed:i,verify:k}){
 const [name,reason,ids]=seeds[i]
 return {title:name+' · '+(k?'逐项已查':'共用组名'),controls:row('按文献分组','seed',seeds.map(v=>v[0]),i,3)+row('另查本项','verify',['收起','核对'],k,2),
  plot:ledger([['共同点','按子取象'],['这一项',name],['另查材料',k?reason:'本项待核'],['统一方向','不能由组名推出']]),
  caption:'五子是这段方论的分组。不能只凭名称认定现代植物部位。',bodyText:k?reason:'换一项，上一项的依据不会跟来。',contrast:'这里只比各条的说明，不能据此换药或组方。',
  bids:'BRWNR6RF BRASSSWD BRQRQJRB '+(k?ids:''),
  quiz:['组名之外，眼下还能保留哪项？',['另有本项说明','仍待核对'],k?0:1,k?reason:'下一步只展开本项。'],
  links:[reading('子类的例外',62,{tab:2,exception:1}),reading('回到颜色条件',127,{part:1,hue:2})]}
}
function limits({exception:i,mask:b}){
 const label=i?'子类':'花类',term=i?'偏降':'偏升',name=i?'蔓荆':'旋覆'
 return {title:label+' · '+(on(b,0)?'反例在场':'倾向说法'),
  controls:row('换类','exception',['花类','子类'],i,2)+sources('加入另一种材料',b,['反例','质地与气味']),
  plot:figure('同一类与例外分开',115,tag(56,51,label,gold)+line(105,51,126,51,ink)+tag(168,51,term,mint,74)+
   text(262,51,on(b,0)?name:'未查反例',blue))+
   ledger([['进一步查',on(b,1)?'轻重和气味可能提示不同方向。':'只给类别'],['未提供','一切个体的统一结论']]),
  caption:'本页借旧课分辨通常与一律。',bodyText:on(b,0)?name+'使原先的全称判断站不住。':'暂时没有展开反例不能证明不存在反例。',
  contrast:'只讨论升降的举例，不把浮沉和具体作用补成结论。',bids:'BRURCMGP BRC9EWBK BRG8EYF6 BRJTDU2F BRWCQG78 AR56XE2Y',
  quiz:['现在明列出反例了吗？',['已列','未列'],on(b,0)?0:1,'查看反例一栏。'],
  links:[reading('回到类别与个体',62,{tab:2,exception:i})]}
}
export const rootsAndSeeds=studio(128,{segment:0,read:0,seed:0,verify:0,exception:0,mask:0},'PBRB83JQK PBRC2XJBZ PBRWNR6RF PBRURCMGP PBRC9EWBK PBRG8EYF6 PBRJTDU2F PBRWCQG78 PBRASSSWD PAR56XE2Y',
 'R17.0 R17.1 R17.2 R33.0 R33.1 R33.2',[
 ['根段与内外',local],['同组五子',group],['类别与反例',limits]
],(s,k,n)=>{
 if(k==='seed'&&s.seed!==n)s.verify=0
 if(k==='segment'&&s.segment!==n)s.read=0
 s[k]=n
})

export {segments as rootParts}
