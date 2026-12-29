import {row,group,pick,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {plantParts,plantPartNames as section} from './timeAtlasBookPlantParts.js'
import {inquiry,tag,ledger} from './timeAtlasSeminarInquiry.js'
import {gold,blue,ink,mint,reading} from './timeAtlasSeminarKit.js'

const notes=[
 ['作用在上部','位','作用涉及的范围，尚未说朝哪里变化。'],
 ['作用趋向上','效','文献所说的作用方向，不能拿生长方向代替。'],
 ['植株向上长','观察','记录形态和生长特点，尚未说明作用。']
]
function sort({word:i,put:j}){
 const [label,term,why]=notes[i],names=['位置','方向','生长观察']
 const pins=names.map((t,k)=>[55+105*k,146,'put',k,t,k===j,96])
 const art=tag(160,36,label,gold,170)+(j<3?line(160,60,55+105*j,119,i===j?mint:blue,2):text(160,86,'请选择记录栏',blue))
 return {title:'位与效 · '+(j===3?'未归类':i===j?'对应':'换栏再看'),
  controls:row('选择要归档的话','word',notes.map(r=>r[0]),i),
  plot:figure('先选话，再选下方记录栏。连线只表示你的选择',190,art,pins)+
   ledger([[label,j===3?'尚未放入':names[j],j===3?'它在回答哪里、朝哪儿，还是长成什么样？':why,i===j]]),
  caption:'这里的位和效沿用作者谈升降时的两个问题。观察栏由观络另设。',
  bodyText:j===3?'换句话再试时，上一项归类不会保留。':term+' · '+why,
  contrast:'气味、轻重、形态和生长习性都可能用于解释。它们没有共用的测量刻度。',bids:'BRZ6MV7M BRQDMVEY BR7NULA9 BRX9YQHQ BRCWJJKC',
  rows:[0],more:'methods',links:[reading('原课 · 升降',24,{facet:3}),reading('树枝向上 · 再问取象',44,{tab:0})],
  quiz:['这句话应放在哪一栏？',names,i,why]}
}
const stories=[
 ['藤蔓',['只看到藤条弯曲、伸展的形态。','再查柔韧的质地，和形态分开记。','作者从可曲可直与韧性，联想到筋的伸缩。'],
  ['BRXKFSN5 BRSKV5CL BRVBQ9UB','BRLE5TPJ BR4DY6VB','BR4DY6VB BRG3K3KG']],
 ['黑芝麻',['单看种子的外表，记录黑色。','加看断面，另有白色。','再加油润感，色与质要分开列。'],
  ['BRLLZ3L4','BRBQDYVL BR5X28T6','BRYAMK4S BRLLZ3L4']],
 ['生长习性',['所引材料有一则关于冬季积雪的说法。','原来所举的对象是麻黄。没有补充实测记录。','引说又将这种叙述与阳气伸展联读。'],
  ['BRCWJJKC BRJLPYPU','BRJLPYPU','BRJLPYPU BRG3K3KG']]
]
function detail({example:i,depth:j},c){
 const [name,records,ids]=stories[i]
 const limit=i===1?'不同维度可以合读。由颜色到效用还缺别的材料。':'个别形态或习性可以提示一种解释。不能由这个相似点推出整类或单个对象的所有作用。'
 const rows=records.map((r,k)=>[i===1?['外表','断面','质地'][k]:['材料','补充','引申'][k],k<=j?r:'暂未列出','',k<=j])
 return {title:name+' · '+(j+1)+' 项材料',controls:row('换例，从第一项重新核查','example',stories.map(t=>t[0]),i)+
   group('逐项改变材料',(j<2?pick('depth',j+1,'加一项'):'')+(j>0?pick('depth',j-1,'撤一项'):'')),
  plot:ledger(rows)+compare('作者怎样分层','较大类别看共同特点，部位等还要分小类核查。','这一例的限度',limit),
  caption:'原课的'+c.sweet[6][0]+'可回到甘平组比较。此处分层不设置权重。',
  bodyText:records[j]+' '+limit,contrast:'材料中的描述、作者的归纳与另行验证分别处理。',bids:ids.slice(0,j+1).join(' ')+' BRNPFKQN BRPCR6BL BRY9JP93 BRPZJTR5',
  rows:[2,3],more:'R32',links:[reading('黑芝麻回甘平组',24,{tab:1,left:6,right:0,reveal:1}),reading('从形到取象',44,{tab:0}),reading('同味异气',91,{lock:1})],
  quiz:['这一组材料能否推出所有个体的作用？',['不能','能'],0,limit]}
}
function parts({plant:i,part:k,exception:e,caseNo:h},c){
 const original=plantParts.render({...plantParts.initial,plant:i,part:k},c)
 const reason=h?'作者比较柴胡和香附时，选取前者与春季生发、肝的升发相应这一层，另谈方中角色。课堂只追问其取舍理由。':
  e?'石类中也有质地较轻的例子。作者另举旋覆和蔓荆，提醒读者核对花与子的大类说法。':'本轮没有列反例，仍只能说一般倾向，不能升级为全称。'
 return {title:h?'柴胡与香附 · 作者取舍':original.title+' · 趋向另查',
  controls:row('要检查哪一步','caseNo',['同株换部位','作者的取舍'],h,2)+
    (h?'':row('同株','plant',['紫苏','桂'],i,2)+row('只改部位','part',section,k,4)+group('另举类别之外的材料',pick('exception',1-e,e?'收起反例':'加入反例',!!e))),
  plot:h?compare('所取的角度','春与升发','需要另查','单味形状与实际作用不能由比较推定。'):
    ledger([['已有部位课',original.title],['作用方向','本栏没有独立材料，暂不指定。'],['归纳的限度',reason]]),
  caption:'同株的名称对应来自部位课。改变部位不会把原方向倒过来。',bodyText:reason,
  contrast:'保留作者取舍的语境。这里不排序药效，不标器官靶点。',bids:h?'ARDNWCZP BRPZJTR5':'BRB83JQK BR7NULA9 BRPCR6BL BRPZJTR5 '+(e?'BRURCMGP ':'')+original.bids.join(' '),
  rows:h?[3]:[0,1],links:[reading('带回同株部位',62,{plant:i,part:k}),reading('疏达一组的取舍',41,{chartNo:3,organ:0}),reading('花与子另论',62,{tab:2})],
  quiz:h?['能由一个部位判断所有例子的趋向吗？',['能','还须另查'],1,'换部位不等于已经取得趋向的证据。']:
   ['在'+(i?'桂':'紫苏')+'的'+section[k]+'这一项，能沿用另一部位的方向吗？',['能直接沿用',original.quiz[2]?'名称和方向都待查':'有名称，方向另查'],1,section[k]+(original.quiz[2]?'在本组还缺对应名称。':'能核到名称，但方向仍需独立材料。')]}
}
export const directionsOfEvidence=inquiry(92,{word:0,put:3,example:0,depth:0,plant:0,part:0,exception:0,caseNo:0},'PBRGW8NF7 PBRB83JQK PBRURCMGP PBRWCQG78 PBRVBQ9UB PBRUGWPRH PBRC4ZNAP',
 'R17.0 R17.1 R18.2 R33.2',
 [['位与效',sort],['逐项添据',detail],['同株与例外',parts]],(s,k,n)=>{
  if(k==='word'&&s.word!==n)s.put=3
  if(k==='example'&&s.example!==n)s.depth=0
  s[k]=n
 })
