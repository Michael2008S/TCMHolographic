import {row,figure,text,path,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger,sources,on} from './timeAtlasSeminarInquiry.js'

const choose=(i,s,c)=>row('保留同一经名','channel',c.short,i,4)+row('看哪侧','side',['左','右'],s,2)
const grades=['登记点位','区域参照','只读文字','尚未说明']
const types=['经别','别络','经筋','皮部']
function board({channel:i,side:s,mask:b,sketch:k,section:a},c){
 const chart=c.shuRows[i].points
 const marks=[chart[1],chart[4]].map((p,j)=>c.markedPoint(p.code,s,'题板'+'甲乙'[j]))
 const [first,other]=marks.filter((_,j)=>on(b,j))
 const scene=first?{...first,excerpt:'point',mark:{...first.mark,peer:other?.mark},legend:other?'青点甲 · 金点乙 · 不连线':'单点参照 · 不画通道'}:undefined
 const grade=a===1?3:on(b,a===2?1:0)?0:on(b,2)?2:3
 const name=j=>marks[j].mark.name
 const can=on(b,0)&&on(b,1)
 const note=a===1?'中间没有分段材料。已知两端也不能补出体内路径。':grade===0?'本项沿用已登记的体表标记。':grade===2?'仍有名称可读，已撤去这一点的定位。':'这一项的定位和文字都已撤去。'
 return {title:c.short[i]+' · '+(k?'检查假设线':'先认已知项'),controls:choose(i,s,c)+sources('材料分开取放',b,['甲点定位','乙点定位','名称文字','感受叙述'])+
   row('检查哪一段','section',['甲点','两点之间','乙点'],a)+(can?row('只在二维板上试画','sketch',['撤去','试连'],k,2):''),
  subject:c.short[i]+(other?' · 双点参照':' · 单点参照'),scene,plot:figure('两个题板位置没有身体方向，虚线仅代表假设',154,
    [0,1].map(j=>tag(67+186*j,49,'甲乙'[j]+' · '+(on(b,j)||on(b,2)?name(j):'未列'),on(b,j)?(j&&other?gold:mint):blue,121)+
      text(67+186*j,94,on(b,j)?'点位在册':on(b,2)?'文字在':'待查',mint)).join('')+
     (k&&can?path('M132 49H188',gold,2,'stroke-dasharray="4 4"'):'')+text(160,131,k?'假设待核 · 请撤线':'中间段未定',gold))+
    compare('名称一栏',on(b,2)?name(0)+'与'+name(1):'暂藏','课堂感受记录',on(b,3)?'有人描述一段移动感，走向未记':'暂藏'),
  caption:'图谱只给已知点。图上虚线不会写进三维路线。',bodyText:note,contrast:'地点与感受记录各有范围。没有操作示范。',
  bids:'BRDFJGFD BRUBMGPV '+(on(b,3)?'BRRPCL9Z':'')+(on(b,2)?' BRE8GMNV':''),
  quiz:['仅按现有材料，所选这一项可怎样标？',grades,grade,note],
  links:[reading('核对本经资料',36,{tab:2,channel:i,side:s,layer:0}),reading('来源与研究问题',53,{tab:2})]}
}
function level({channel:i,side:s,layer:j,extra:e,loc:l,listed:h},c){
 const n=c.network,k=e?e+11:i,ref=c.markedPoint(n.collaterals[k],s,'络穴名')
 const word=[n.divergences[i][0],ref.mark.name,n.sinews[i][0],n.skinHint[i]][j]
 const result=j===1&&l?0:!h?3:j===0||j===1||!l?2:1
 const view=result===0?{...ref,excerpt:'point',legend:'只留该络穴的体表点'}:undefined
 const subject=e?['任脉络','督脉络','脾之大络'][e-1]:c.short[i]
 return {title:subject+' · '+types[j],subject:subject+' · 络穴参照',scene:view,controls:choose(i,s,c)+row('切换经络类别','layer',types,j,2)+
   (j===1?row('另三络单列','extra',['本经络穴','任脉络','督脉络','脾之大络'],e,2):'')+
   row('文字','listed',['收起','保留'],h,2)+row('允许原有范围的定位','loc',['关闭','开启'],l,2),
  plot:ledger([['当前层',types[j],subject],['名称或范围',h?word:'已收起'],['题板能留',grades[result],view?ref.mark.id:'不画支线']]),
  caption:'经筋和皮部使用已有的区域文字，不能根据一道示意画出边界。',bodyText:'经别的文句与别络的络穴分开。更换类别后重新检查本层是否有定位材料。',
  contrast:'不沿正经补画另一层路径。',bids:'BRE8GMNV BR6UFUV7 BRUBMGPV',
  quiz:['这一次能保留哪一种标示？',grades,result,grades[result]+'。不能据此追加深部的走向。'],
  links:[reading('看旧课这一类',18,{tab:j+2,channel:i,luo:k,side:s,segment:0}),reading('按层读证据',36,{tab:2,channel:i,side:s,layer:[4,3,5,6][j]})]}
}
const ideas=['先点后线','先线后点','点线相参','内观记述']
const limits=['少数已知点不足以确定中间走向。','感受一段移动也不能自动定位各点。','两类材料可以互相提示，仍要逐段验证。','个人叙述不能直接成为他人可核对的空间路线。']
function origins({account:i,claim:j}){
 return {title:ideas[i]+' · '+(j?'问机制':'问来路'),controls:row('比较四种起源说','account',ideas,i,2)+row('要证明什么','claim',['提出一种解释','确认唯一机制'],j,2),
  plot:ledger(ideas.map((t,k)=>[t,k===i?limits[k]:'另题','',k===i])),
  caption:'四种讲法保留为讨论对象。',bodyText:limits[i],contrast:'观察与一种说法相符，还应检验别的解释。',
  bids:['BRM4W59G','BRNRPCCZ','BRDFJGFD','BRR8WJ9Z'][i]+' BR74BJWW BRUBMGPV',quiz:['按选择的问题，这段材料够用吗？',['可以提出','不能确认唯一机制'],j,limits[i]],
  links:[reading('带回同一起源说',36,{account:i}),reading('对读观察和解释',53,{tab:2})]}
}
export const routeLimits=studio(121,{channel:0,side:0,mask:15,sketch:0,section:1,layer:0,extra:0,loc:1,listed:1,account:2,claim:0},'PBRDFJGFD PBRE8GMNV PBR74BJWW PBRUBMGPV PBRM4W59G PBRNRPCCZ PBRR8WJ9Z PBRRPCL9Z PBRMKT7VV PBR6UFUV7 PBRB9EZRK',
 'R32.0 R32.1 R38.1 Q16.0',[
 ['两点试连',board],['换层重判',level],['起源说',origins]
],(s,k,n)=>{
 s[k]=n
 if(['tab','channel','layer','side','mask'].includes(k))s.sketch=0
 if(k==='layer'||k==='channel')s.extra=0
})
