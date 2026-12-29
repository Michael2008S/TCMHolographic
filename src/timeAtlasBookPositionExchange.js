import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,sources,on,ledger,arrow} from './timeAtlasSeminarInquiry.js'
import {stroke} from './timeAtlasBookLines.js'

const captions=['守位解释','交通解释']
function draw(c,x,seq,role){
 const name=c.lab.describe(seq).name
 return text(x,18,name,role?gold:mint,17)+[...seq].map((bit,i)=>stroke(x-42,137-i*18,84,bit,bit==='1'?gold:blue,6)).join('')
}
function sides({position:p,exchange:e,mask:b,ask:a},c){
 const first=p?c.yi.hex('震','坤'):c.yi.hex('坤','艮')
 const second=e?c.yi.hex('乾','坤'):c.yi.hex('坤','乾')
 const left=on(b,0),right=on(b,1)
 const pos=p?'初爻':'上爻',status=e?'相交':'不交'
 const answer=on(b,a)?a?e?1:0:p?0:1:2
 return {title:'独阳在'+pos+' · '+(right?status:'交通待核'),
  controls:row('只换左图','position',['剥','复'],p,2)+row('只换右图','exchange',['否','泰'],e,2)+
   sources('从卦画到解释',b,captions)+row('保留哪个问题','ask',['问守位','问交通'],a,2),
  plot:figure('左看一阳位置，右看上下关系。两边独立取证。',222,
    draw(c,78,first,!a)+draw(c,235,second,a)+line(156,12,156,205,ink)+
    text(78,165,'独阳在'+pos,gold)+text(235,165,e?'下乾上坤':'下坤上乾',blue)+
    text(78,199,left?(p?'归下之喻':'在上之喻'):'暂不解释',left?mint:blue)+text(235,199,right?status:'暂不解释',right?mint:blue)+
    (right?arrow(298,e?52:87,298,e?87:52)+arrow(298,e?134:99,298,e?99:134):'')),
  bids:['BR3UYNM2','BREED6NK',left?'BRTBLUUH BR4LVQFH':'',right?'BR5XZQJ3':''].join(' '),
  caption:'从下向上数六爻。右侧小箭头表示一种解释中的趋向。',
  bodyText:'剥与复都只留一条实画，变的是它所在的一端。谈否与泰时，还要说明两部分的趋向能否相遇。',
  contrast:'两组符号分开比较。不能从左图替右图作答，也不能看作人的能量移动。',
  quiz:a?['按右栏已展开的解释，上下相接吗？',['不相接','可以相接','解释未列'],answer,right?'本次读作'+status+'。':'先恢复交通一栏。']:
   ['按左栏已展开的守位解释，本例取哪一端？',['归下','在上','解释未列'],answer,left?'从'+pos+'取意，未据此推断交通。':'卦画还在，所问的解释已收起。'],
  links:[reading('换到既济的另一问',50,{tab:1}),reading('复核卦画操作',82,{tab:1})]}
}

const names=[['君火','相火'],['少火','壮火'],['龙火','雷火']]
const meanings=['按职分分主与辅。','比较常态和偏盛的说法。','这里分别借潜龙与雷来谈肾与肝。']
function terms({term:i,sort:k}){
 const type=['角色','状态','取象']
 return {title:names[i].join('与')+' · '+(k===3?'待配':i===k?'相合':'换个尺度'),
  controls:row('选词组','term',names.map(a=>a.join('与')),i,3)+row('先试配一项','sort',type,k,3),
  plot:compare(names[i][0],names[i][1],'试配',type[k]||'尚未选择')+ledger([['要分的是什么',k===3?'先读两个词':meanings[i],'只对照这一组',k===i]]),
  bids:i===2?'BRC5CMCZ BR98E3FQ':'BR98E3FQ BRV55SXB',caption:'相同的“火”字可以出现在不同问题里。',
  bodyText:'先问按什么区分，再去找所谈的角色、状态或所借的形象。',contrast:'角色不能预先指定状态。不能按这些词推断个人寒热。',
  quiz:['这一组的分法最接近哪一项？',type,i,meanings[i]],links:[reading('查旧课的五层用法',35,{tab:1,fire:[1,0,2][i]})]}
}

function source({mask:b,intention:t}){
 const l=on(b,0),r=on(b,1)
 return {title:'引火归源 · '+(t?'核对原意':'分开两个条件'),
  controls:sources('只改一个前提',b,captions)+row('换问题','intention',['看当前解释','能否确认原意'],t,2),
  plot:ledger([['所居',l?'用潜藏讲守位':'未列','不代答上下关系',l],['两端',r?'还要问能否相交':'未列','不代答所在位置',r],
   ['归属',t?'原意仍待核':'暂按后来的解释读','解释可以并存']]),
  bids:['BRK89ZVV','BRQQQ7Z4',l?'BRVNNEY3':'',r?'BR5XZQJ3':''].join(' '),caption:'这是理解比拟的两个问题。',bodyText:'一个说法讨论能否安于所居，另一个讨论上下怎样联系。单看向上或向下都可能漏掉前提。',
  contrast:'保留解释者的推想。不能把这种解释变成用药指引，或据此确认原方的立意。',
  quiz:t?['两项俱全就能证实原先立意吗？',['可以','仍不能'],1,'后来的会通仍需与原来的表述分开。']:
   ['本次解释保留哪几项？',['都没列','仅守位','仅交通','两项都列'],b,'按两个开关分别核对。'],
  links:[reading('返回学说与位置',104,{tab:1})]}
}

export const positionExchange=studio(105,{position:0,exchange:0,mask:3,ask:0,term:0,sort:3,intention:0},'PBRTBLUUH PBREED6NK PBRK89ZVV PBR98E3FQ PBRC5CMCZ PBRQQQ7Z4 PBRV55SXB PBRUMLGB2 PAR7VXKTV',
 'R01.0 R01.1 R23.0 R23.1 R30.2',[
 ['两图对读',sides],['角色与状态',terms],['解释前提',source]
],(s,k,n)=>{
 if(k==='term'&&s.term!==n)s.sort=3
 s[k]=n
})
