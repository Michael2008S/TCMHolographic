import {row,group,pick,figure,text,line,path,compare,names} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,blue,mint,ink,rose} from './timeAtlasSeminarKit.js'
import {disc} from './timeAtlasBookScales.js'
import {trials} from './timeAtlasBookSeasons.js'

const compass=(season,space)=>[['东春晨',37,137],['南夏午',160,21],['夕秋西',283,137],['夜冬北',160,254]]
 .map(([label,x,y],i)=>text(x,y,space?label:label.replace(/[东西南北]/,''),i===season?gold:mint,16)).join('')
const directions=['东南','西北']
const seasons=[...'春夏秋冬']
function scope({viewpoint:i,season:j,lock,region},c){
 const geo=lock&&region
 const reference=['总图','东南视野','西北视野'][i],n=[330,328,336][i]
 const lens=['合看一圈，先分时与位。','本图从左上看，上方和外围读作阳，下方与内部读作阴。','本图从右下看，文中讲阴在外，阳在内。'][i]
 const remark=geo?'另加地域前提。作者把'+directions[region-1]+'气候类比为'+(region===1?'春夏':'秋冬')+'格局，又追问分布，仍没有当地记录。':
  lock?'没有给出地域，只读图的方位，不引申到地域。':'只读季节消长。图中东南和西北是看图方向。'
 const total=['阳渐长','阳盛','阴渐长','阴盛'][j]
 const views=i===1?path('M30 39 L91 85 l-14 -2 M91 85 l-6 -13',gold,3):i===2?path('M290 233 L229 189 l14 2 M229 189 l6 13',gold,3):''
 return {title:'图 '+n+' · '+reference+' · '+seasons[j]+'季保留',
  controls:row('季节总图固定 · 换看法','viewpoint',['总图','东南看','西北看'],i,3),
  plot:figure('固定四季和鱼眼。东南箭头从左上来，西北从右下来',279,disc(160,137,78,10)+compass(j,lock)+views)+
   compare(seasons[j]+' · 总量说法',total,'实况','没有温度记录')+
   row('选季节，换视野仍保留','season',seasons,j,4)+row('锁定时间或空间提问','lock',['读时间','读空间'],lock,2)+
   (lock?row('地域是额外前提','region',['撤去地域',...directions],region,3):''),
  caption:'第一册三种视角 用同一个圆。左东右西，南上北下。图号由视野决定，不改季节选择。',
  bodyText:lens+' '+remark,contrast:'“'+total+'”只讲所选季节的消长，不能据此推出内外分布。换视野是在读另一个例子，图上的方位不能用作定位或预测。',
  bids:['ARPQNHE9','ARZEKXAR','AR4YEBN7','ARAZXHDY',...([[],['ARA3PAT6','ARBYT9TJ'],['ART2GAXA','ARYLMAGJ']][i]),...(geo?['ARB9NFKL',region===1?'ARK6HSS6':'ARB5VC7H','ARAH5UZC']:[])].join(' '),
  teachers:[original('R28',geo?1:0),original('Q14',2),original('R07',1)],
  links:[reading('四时总图 · '+seasons[j],32,{scale:3,spoke:[3,6,9,0][j]}),reading('另查同温两读',32,{tab:2}),reading('交节与实况',54,{tab:2})],
  quiz:['保留季节能自动给温度吗？',['不能','能'],0,'图的刻度和当地记录是两份材料。']}
}
const spring=[
 ['气机为主','春气舒展，原段用来解释郁气易散。','ARV6ZW5B BR5EAMBY'],
 ['情志为主','作者另列情志和社会因素，保留相反情形。','ARV6ZW5B'],
 ['欲升乏力','第二册补充欲升而不得的一种情形，不能沿用第一格结论。','BRBFBXBE']
]
function liver({reason:i,caseNo:j,season:s},c){
 const v=trials({caseNo:j,season:[0,1,3,4][s]},c,'')
 const [name,note,bids]=spring[i]
 return {title:'固定春天 · '+name,controls:row('春与肝的三种前提','reason',spring.map(t=>t[0]),i,3),
  plot:compare('本题 · 始终是春',note,'另题 · '+seasons[s]+'季','下方保留肝与四时旧例')+row('另看原课设例','caseNo',['肝气郁结','肝火上炎','寒凝肝脉'],j,3)+v.plot,
  caption:'先对读两册的春例。下方三支和教师行沿用法时课，季节取自总图。',
  bodyText:note+' 另题中，'+v.bodyText,
  contrast:'气机、情志和升发条件是不同前提。作者的举例、两张表的关系和对个人的判断须分开。',
  bids:bids+' ARCKE46F AR7H3NWZ '+c.bookLessons.get('R12').rows[j+1].bids.join(' '),
  teachers:[original('R12',j+1),original('R13',2),original('circle',1)],
  links:[reading('回原例 · '+seasons[s]+'季',27,{tab:1,caseNo:j,season:[0,1,3,4][s]}),reading('肝升与脾升',46)],
  quiz:['从“同在春天”能推出三种说法一样吗？',['能','还要核条件'],1,'春天相同，原段另换了前提。']}
}
const external=[
 ['春 · 晨 · 东','木之生升与肝的条达','BRRZB7LP BRLR4JEF BR2NN4AL BR5EAMBY BRBFBXBE'],
 ['夏 · 午 · 南','由夏长、日中读心火之象','BR6R29X4 BRJ26USA BRVWVQUZ'],
 ['长夏或季月 · 中','湿热生化与脾运，湿过反困','BRGXFZVR BRW9GYCS BR992T26 BR5XQSTZ'],
 ['秋 · 暮 · 西','由日落和秋收读肺的敛降','BRQAVM4F BRKCHEHD BR2UNVPN BR5G5K6M BR2DDHBD'],
 ['冬 · 夜 · 北','由冬令密藏读肾的藏','BRXTLPS9 BRK5VXDT BRGVCK76 BRG6ZRB5']
]
function outward({organ:i}){
 const [when,how,bids]=external[i]
 return {title:names[i]+'之外应 · '+when,controls:row('五段分别回查','organ',names,i,5),
  plot:figure('只连本段所指的时、位与功能',142,text(160,25,when,blue,16)+line(160,47,160,84,mint,2)+text(160,111,how,gold,15)),
  caption:'五季另列长夏，四时图没有第五个等分区。',
  bodyText:how+'。本段依此比类，不把一脏的理由平移到其余四脏。',
  contrast:'时点只供比较两种说法。外应关系不用于个人推演。',bids,teachers:[original('R13',2)],
  links:[reading('回看'+names[i]+'的职能',13,{organ:i}),reading('四时与五时',32,{tab:1,earth:i===2?1:0})],
  quiz:['长夏能直接塞成四时圆的第五个等分吗？',['不能','可以'],0,'两套分法分别标注。']}
}
const layers=[
 ['时','图 425 将春夏秋冬与晨午夕夜并看。图 339 另列卯时和春天。','ARYALJW7 ARARXKQH'],
 ['位','图 339 第二个圆把督、任列在左右，问的是作者安排的图位。','ARV8TGRH ARHG77Y8'],
 ['类比','图中把少阳与柴胡放到春、卯一侧。作者又以图中同侧试比督脉。','ARXWE3PW ARHG77Y8'],
 ['自问','作者回看这个设想时，对当时想到的药是否合适仍有保留。','ARHG77Y8 ARS3EPSA']
]
function caseLayers({mask:m}){
 const on=k=>!!(m&(1<<k)),enabled=layers.filter((_,k)=>on(k)),paired=on(0)&&on(1)&&on(2)
 const art=['卯时和春','督与任的位置','少阳和柴胡'].map((label,i)=>{
   const y=27+i*50
   return text(27,y,layers[i][0],blue,13)+text(108,y,on(i)?label:'已收起',on(i)?mint:ink,14)+
     (on(i)?path('M163 '+y+'H184V77H201',paired?gold:ink,2):'')
 }).join('')+text(259,66,paired?'三项齐备':'条件有缺',paired?gold:blue)+
  text(259,93,paired?'只作试比':'暂不连线',blue,13)
 return {title:'图 339 · '+(paired?'试比同位':'条件分列'),
  controls:group('逐层撤下或放回',layers.map(([name],k)=>pick('mask',m^(1<<k),name,on(k))).join('')),
  plot:figure('试比的三个前提。撤下一项即停止合读',152,art)+compare('作者保留意见','即使前提齐备，也还要问能否这样配。','本图范围',paired?'虚拟同位的试比':'前提未齐，不连线'),
  caption:'时、位、类比可单独核对。收起问答细节仍留作者的保留意见。',
  bodyText:enabled.map(t=>t[1]).join('')||'暂时没有选中任何材料，可以逐项恢复。',
  contrast:'卯时与春是书中设例。左右是图面位置，不能改变任督在人体的路线，也不给出药物选择、用量或服用时间。',
  bids:['ARCKE46F','AR5L5GDM','ARS3EPSA',...enabled.map(t=>t[2])].join(' '),
  teachers:[original('Q27',on(1)?3:2),original('R13',2)],
  links:[reading('另查任督原课',36,{tab:3,pathNo:1}),reading('另问当位',31,{rule:1})],
  quiz:['把柴胡和督脉列于图中同侧，可证明什么？',['图上的类比','药物最佳'],0,'作者在后文继续追问。']}
}
export const perspectives=workshop(55,{season:0,viewpoint:0,lock:0,region:0,caseNo:0,reason:0,organ:0,mask:15},
 'PARFJY2YE PARCKE46F PARHG77Y8 PARZEKXAR PARAZXHDY',[['同圆换看',scope],['春与肝',liver],['五脏外应',outward],['时位与自问',caseLayers]],
 (s,k,n)=>{s[k]=n;if(k==='lock'&&!n)s.region=0})
