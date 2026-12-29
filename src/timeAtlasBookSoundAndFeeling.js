import {row,figure,text,compare,names} from './timeAtlasStudyKit.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger,sources,on} from './timeAtlasSeminarInquiry.js'

const axes=[1,14,15,12]
const heads=['五音','五声','五变','五志']
const hints=['音类名称','发声类别','变化表现','情志名称']
const group=(i,c)=>axes.map(k=>c.axes[k][1][i])
const choose=i=>row('换一列，分类仍按原课','organ',names,i,3)
const old=(i,k)=>reading('回到十六类象',20,{tab:2,axis:axes[k],organ:i})
function classify({organ:i,slot:k,show:s},c){
 const words=group(i,c),line=c.bookLessons.get('D'+(axes[k]+1)).rows[i]
 return {title:names[i]+' · 选字“'+words[k]+'”',controls:choose(i)+row('取一张字卡','slot',words,k,4)+row('表头','show',['盖住','展开'],s,2),
  plot:figure('四张卡分列。'+(s?heads[k]+'对应':'所选')+words[k],145,words.map((x,j)=>{
     const a=43+j*78,t=k===j?gold:mint
     return text(a,24,s?heads[j]:'待辨',s?t:blue,14)+tag(a,66,x,t,64,19)+text(a,112,s?hints[j]:'·',t,13)
   }).join('')),
  caption:'先辨字卡属于哪一栏，再想它能说明什么。',bodyText:'配属用来整理词义，个人观察留待另一页。',contrast:'同列的四项不能互相充当实测结果。',
  bids:line.bids.join(' '),quiz:['选中的“'+words[k]+'”来自哪栏？',heads,k,hints[k]+'。核对本列的'+heads[k]+'。'],
  links:[old(i,k),reading('情志的发与应',76,{emotion:i})]}
}
const modes=['亲耳听到','本人转述','文献分类']
const prompts=['一声呼喊','一阵笑声','一小段歌声','一阵哭声','一声低吟']
function record({organ:i,via:v},c){
 const words=group(i,c)
 const heard=v===0,stored=v!==2
 const sentence=['我在现场听到'+prompts[i]+'。','对方告诉我，自己曾发出'+prompts[i]+'。','这里仅列出声类“'+words[1]+'”。'][v]
 return {title:modes[v]+' · '+words[1],controls:choose(i)+row('固定声类，换材料来源','via',modes,v),
  plot:figure('声音这一格从哪里来。'+sentence,89,tag(71,43,modes[v],mint,122)+arrow(142,43,173,43)+tag(246,43,stored?heard?'听见':'问得':'无个人记录',gold,126))+
   ledger(heads.map((h,j)=>[h,'分类 · '+words[j],j===1&&stored?heard?'听到声音':'对方自述':'记录未知',j===1&&stored])),
  caption:sentence,bodyText:'记录一项就只填一项。没有情志描述，不能由声类补写感受。',
  contrast:'全部采用自拟短句，无音频采集。',bids:['BRPY7GWB','BREFFWTG','BR2P3X6W'][v]+' BR2P3X6W',
  quiz:['关于这个人的声音，现在手里有什么？',['在场亲闻','本人转述','没有个人材料','四项已齐'],v,sentence],
  wrong:{3:'一项分类不能补足其他三栏的观察。'},links:[old(i,1),reading('咳声的取得方式',89,{tab:1,via:v===1?1:0})]}
}
function fear({mask:b,kind:k}){
 const allowed=['未列解释','只看心','只看肾','可以并列']
 const uses=['情志一类','记持','志向']
 return {title:'恐与肾 · '+allowed[b],controls:sources('同说恐，分开两问',b,['统摄','分应'])+row('志字另问','kind',['五志','存念','立志'],k),
  plot:ledger([['心',on(b,0)?'从统领情志来讲':'收起','',on(b,0)],['肾',on(b,1)?'五志配属从恐这项来读':'收起','',on(b,1)]])+
    compare('另一个志字',uses[k],'本课所限','不判断任何人的情绪'),
  caption:'撤去某种解释，不改动分类表。',bodyText:'恐在五志中有自己的位置。肾所藏的志还可以另问记存与志向。',contrast:'“在志”和“所藏”问的不同。',
  bids:['BRDARD67',on(b,0)?'BRUGYBDC':'',on(b,1)?'BRQTX6QV':'',['BR2P3X6W','BRLDXUY9','BR8S96BT'][k]].join(' '),
  quiz:['当前展开了哪一层关于恐的说明？',allowed,b,allowed[b]+'。统摄和分应从不同提问出发。'],
  links:[reading('回到恐的讲法',76,{emotion:4}),reading('比较志的两义',77,{tab:1,kind:1})]}
}
export const soundAndFeeling=studio(114,{organ:4,slot:0,show:0,via:0,mask:3,kind:0},'PBRQTX6QV PBRDARD67 PBRPY7GWB PBR86DZZ5 PBRUGYBDC PBRD756LC PBRW9VNL2 PBREFFWTG PBRLDXUY9 PBR8S96BT',
 'D2.4 D15.4 D16.4 D13.4 mind.9 mind.13 F18.0 Q11.2',[
 ['四栏辨字',classify],['来源与记录',record],['心与肾',fear]
])
