import {row,pick,group,figure,text,compare} from './timeAtlasStudyKit.js'
import {stroke} from './timeAtlasBookLines.js'
import {inquiry,ledger,arrow,tag} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'

const subjects=[
 ['单行','单独描述甲。'],
 ['相须','甲与乙所取方向接近，作为相互配合的一组来谈。'],
 ['相使','甲是所助的主方，乙处在辅助的一边。'],
 ['相畏','从甲看，乙对甲有所制约。'],
 ['相杀','从甲看，甲对乙有所制约。'],
 ['相恶','从甲看，甲原有的一面被乙削弱。'],
 ['相反','这是古代分类中另列的关系，不能由形态相反推出。']
]
function relation({duo:d,relation:i,reverse:r},{pairTerms}){
 const one=!d||!i,dir=[2,3,4,5].includes(i),turn=!one&&dir&&r
 const k=turn&&[3,4].includes(i)?7-i:i,name=pairTerms[k][0]
 const who=turn?'乙':'甲'
 const claim=turn?['','','乙在辅助甲，主辅没有掉换。','从乙看，乙制约甲。','从乙看，乙受甲制约。','乙使甲的一面减弱，不能反说乙也受损。'][i]:
   one?'甲单列，没有另一张卡的关系材料。':subjects[i][1]
 const role=one?'单行':!dir?'合读':turn&&i===5?'施加影响':pairTerms[k][1]
 const question=one?'一张纸卡够不够说明两方关系？':i===3||i===4?'当前叙述者从哪一面读？':'换叙述者能不能把关系的实际方向也倒转？'
 const quiz=!one&&(i===3||i===4)?[question,['受制','施制'],Number(k===4),claim]:
   [question,['不能','能'],0,one?'只有一方时，不凭空补一方。':'换主语改变叙述立场。实际关系保持原样。']
 const pins=one?[[160,76,'reverse',0,'甲',true,100]]:[[55,76,'reverse',0,'甲',!turn,83],[265,76,'reverse',1,'乙',!!turn,83]]
 const edge=one?'':i===1?arrow(103,60,217,60)+arrow(217,93,103,93):i===6?text(160,76,'古类名',blue):
   i===4?arrow(104,76,216,76):arrow(216,76,104,76)
 return {title:(one?'一张卡':dir?'从'+who+'看':'双卡合读')+' · '+(one?'单行':name),
  controls:row('纸卡数量','duo',['只留甲','甲和乙'],d,2)+
   (d?group('从甲的表述开始',pairTerms.slice(1).map(([term],n)=>pick('relation',n+1,term,n+1===i)).join('')):''),
  plot:figure('纸卡表示主语。箭头只画示例中帮助、制约或影响的方向',153,
    text(160,20,one?'只读甲':dir?'点一张卡换叙述方':'按两张卡共同读',blue)+edge+text(160,130,role,gold),pins)+
    ledger([['甲乙练习',claim],['需再核对','争议语句只作历史读法，待专业复核。']]),
  caption:'换主语时边的方向保持。受制和施制从两面命名。图中没有任何真实药物组合。',bodyText:claim,
  contrast:'古代关系名不能用于判断现实中能否合用，也不能据此排定整方角色。',
  bids:'BRJQY88M BRXNCLH3 '+(i>=5?'BRUHXHR9 BRRNVDG6':''),rows:[0,1],more:'methods',
  links:[reading('按当前关系回原课',24,{tab:2,pair:one?0:k}),reading('另看方论答辩',66,{tab:3})],quiz}
}
function images({kind:i,comment:k},c){
 const name=i?'外与内':'飞与潜'
 const notes=i?['生活环境写到咸水','材料的味另记为淡']:['甲 · 飞','乙 · 潜']
 const why=i?'所引解释借坎的外柔内刚谈环境与自身的区别。':'讨论从相须出发，却仍保留习性的差异。形态相反不能直接命名为配伍的相反。'
 const image=i&&k?figure('用现有卦爻标记转释。中央实爻与两侧断爻分别读',160,
   [...c.yi.bits['坎']].map((bit,n)=>stroke(51,118-37*n,90,bit,n===1?gold:mint,7)+text(223,118-37*n,n===1?'内 · 借喻':'外 · 借喻',blue)).join('')):''
 return {title:name+' · '+(k?'另加解释':'只读物象'),
  controls:row('两组关系各自核对','kind',['习性不一','参卦转释'],i,2)+group('解释另开一层',pick('comment',1-k,k?'收起转释':'加读转释',!!k)),
  plot:compare('所述之一',notes[0],'另有所述',notes[1])+image+ledger([['解释层',k?why:'已收起','',!!k]]),
  caption:'纸卡只比两类文字。不据真实物种、药性或方名试配。',bodyText:k?why:notes.join('。')+'。两条描述保留。',
  contrast:'习性、关系分类和卦象推论各有依据。争议解释待审。',bids:i?'BR8WLCKF '+(k?'BR8MWUCZ BRJRYZH8':''):'BRVD854J BRP6AT3R BRXNCLH3',rows:[0,1],more:'R32',
  links:[reading('物象与转释',93,{tab:2,show:k}),reading('回太极图的对读层',64,{tab:1})],
  quiz:i?['撤去卦象以后，原有描述还在吗？',['在','不在'],0,'转释不改变记述。']:
    ['飞与潜的区别足以判成配伍相反吗？',['足够','不能'],1,'此处对照的是习性，原题还讨论双方共有的一面。']}
}
function whole({book:i,proof:p},c){
 const f=c.formulas[i?'jgt':'sjzt'],ok=!!(p&&!i)
 const why=!p?'本轮没有核对整方资料。只有两方相助的说法，不能排君臣。':i?'原栏目讨论的是药对，没在此处另排君臣。':'观络原方资料明列这一项为使。只在此方复述。'
 return {title:f.name+' · '+(ok?'本方有据':'角色待查'),
  controls:row('固定方例，不允许任意试配','book',[c.formulas.sjzt.name,c.formulas.jgt.name],i,2)+group('整方材料另查',pick('proof',1-p,p?'撤角色资料':'核对本方资料',!!p)),
  plot:ledger([['甲乙关系','只有相互配合一层'],['整方资料',p?f.name+' · '+f.source:'未列'],['甘草角色',ok?f.roles.gc:'本轮留空',why,ok]]),
  caption:'同一个对象换到另一方，先清掉原来的角色依据。',bodyText:why,
  contrast:'作者以阵形和卦爻解释组合，也提出整方研究问题。另述的方论和研究设想不作角色证据。',
  bids:'BRNXDUE5 BRSSXUG9 BRWWQYMX BRB8LY88 BRJSC8HK BRU28BUW ARUXPTAC',rows:[2],
  links:[reading('核对观络方例',42,{tab:3,lens:0,example:i?2:0}),reading('一味与药对',65,{tab:1}),reading('整方论证边界',66,{tab:3})],
  quiz:['当前这些材料明列所问角色了吗？',['没有','仅本方有据'],Number(ok),why]}
}
export const pairSubjects=inquiry(94,{duo:1,relation:3,reverse:0,kind:0,comment:1,book:0,proof:0},'PBRXNCLH3 PBRVD854J PBRZK98E5 PBRJRYZH8 PBRSSXUG9 PBRJSC8HK',
 'R10.0 R10.1 R33.2',
 [['甲乙换位',relation],['习性和参卦',images],['角色有据吗',whole]],(s,k,n)=>{
 if(k==='duo'){s.relation=n?1:0;s.reverse=0}
 if(k==='relation')s.reverse=0
 if(k==='reverse'&&![2,3,4,5].includes(s.relation))return
 if(k==='book'&&n!==s.book)s.proof=0
 s[k]=n
})
