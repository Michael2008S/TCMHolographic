import {row,group,pick,figure,text,line,path,circle,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,blue,mint,ink,rose} from './timeAtlasSeminarKit.js'

const scales=['古代计数','程序交节','只读概念'],seasons=[...'春夏秋冬']
// 图 399 夏至朝上，时序页则从立春开始。保留横排，给相邻二字留空。
const quarter=[[0,-98],[31,-94],[61,-83],[86,-66],[100,-45],[107,-22],[110,0]]
const offset=i=>{
 const [x,y]=quarter[i%12>6?12-i%12:i%12]
 return [160+(i>12?-x:x),164+(i>6&&i<18?-y:y)]
}
function dial(c,n){
 const {terms,qBase}=c.calendar
 const names=qBase.map(i=>c.climate[i]),t=terms[n],k=Math.floor(((n+1)%24)/4)
 let out=circle(160,164,70,ink)+text(160,124,'土中',blue,14)+text(160,160,t.name,gold,20)+text(160,198,names[k],mint,15)
 for(const [i,{name}] of terms.entries()){
  const [x,y]=offset((i+15)%24)
  out+=text(x,y,name,n===i?gold:mint,13)
  if(n===i)out+=line(x-12,y+10,x+12,y+10,gold,2)
 }
 const locations=[[44,255],[44,73],[111,34],[276,73],[276,255],[209,294]]
 names.forEach((name,i)=>{out+=text(...locations[i],name,i===k?gold:blue,12)})
 const outer=[[13,164],[160,12],[307,164],[160,316]]
 seasons.forEach((s,i)=>{out+=text(...outer[i],s,t.season===i?gold:blue,17)})
 return figure('图 399 重排。夏在上，冬在下。中心放大所选节气和时序页对应的主气名',330,out)
}
const cycles=[
 ['呼吸','出','入','BRQDV8YY','书中从一呼一吸说节奏，分开呼与吸两个方向。'],
 ['心搏','一搏','再搏','BR4A8E6D','书中另举心搏。原段的比照不拿来计算个人心率。'],
 ['卫气','昼行阳','夜入阴','BRHNWKL4','书中从卫气昼夜分行，反推宣肃也有节奏。']
]
function sample(i){
 const [label,a,b]=cycles[i]
 return figure('固定两幅示意，不计秒，不随日历播放',110,text(160,18,label+' · 只读先后',blue)+
  text(60,70,a,gold,16)+text(260,70,b,mint,16)+path('M105 63 H215 l-7 -6 M215 79 H105 l7 6',ink,2))
}
function compareTime({scale:k,cycle:j,solar},c){
 const n=solar===24?c.clock.i:solar,{terms,boundary}=c.calendar,term=terms[n],q=term.season
 const [,,,bid,detail]=cycles[j]
 const msg=[
  '古代等分举例。五日一候，三候一气，六个这样的节气为一时，四时为岁。这里的“一气”指十五日，与图外圈的六气分组要分读。',
  '随时序页所选的立春至大寒周期，按太阳黄经近似推算交节。北京时间约 '+boundary(c.clock,n)+'。相邻两次交节不按固定十五日相加。',
  '只比较有序与周而复始。四时每季六个节气，外圈六气每组平均四个节气，分组的尺度不同。'
 ][k]
 return {title:'图 399 · '+term.name+' · '+scales[k],controls:row('切换时标 · 图下可换节气和身体节律','scale',scales,k,3),
  plot:dial(c,n)+
   row('选季 · 先到本季之始','seasonPick',seasons,q,4)+row('选节气','within',terms.slice(6*q,6*q+6).map(t=>t.name),n%6,3)+
   group('只读时序页',pick('solar',24,'跟随时序页 · '+c.clock.term.name,solar===24))+
   row('同图旁读','cycle',cycles.map(t=>t[0]),j,3)+sample(j),
  caption:'图 399 按夏上冬下重排。中圈逐项列二十四节气，保留“土中”。外周主气沿用时序页的大寒起步规则。固定两幅仅供读先后。',
  bodyText:msg+' '+detail,contrast:'共同有节只能用来类比。换节气不变更时序页，也不改变呼吸、心搏或卫气的节奏，不作同步换算或个人评估。',
  bids:'AR7UM8ZR ARR9VLED BR3VYETD '+bid+' BRAZYEU7 BRTMTUQR BRTS6N3K BR34NSVA BRG6AGXD BRRL2F28',
  teachers:[original('R38',0),original('F13',0),original('Q14',k===1?2:1)],links:[
    [reading('另读肺与肾的呼吸分工',48),reading('另读肺朝百脉',13,{organ:3,role:3}),reading('另读卫气',28,{tab:2,kind:3})][j],
    reading('回到四象与四时',32,{scale:3,spoke:[3,6,9,0][q]})],
  quiz:[['一候按这段怎样计？','两个交节间一定十五整日吗？','可用交节推算一次呼吸吗？'][k],
    [['五日','十五日'],['一定','不一定'],['可以','不能']][k],k?1:0,
    ['书中三候合为十五日。','程序求黄经，古代等分另列。','同有节律不表示周期可换算。'][k]]}
}
const readings=[
 ['职能','呼吸、气机','行血、行水','先读一般释义，再问“治”所指的状态。'],
 ['治','治理之举','协调之态','书中从治理动作引到大治，关注功能是否协调有序。'],
 ['相傅','辅君之喻','以气为中介','这是作者用君相说明协作的一层。由此谈节律时还需另列举例。'],
 ['节','身体节律','天地时节','作者将不同事物各有节度并列看。先后次序、周期和实际时长分别核对。']
]
function offices({role:i},c){
 const [label,b,d,bodyText]=readings[i],j=Math.min(i,2),t=c.bookLessons.get('F13')
 return {title:'肺主治节 · '+label,controls:row('治、节与相傅分读','role',readings.map(t=>t[0]),i,4),
  plot:figure('两栏都从同一词展开，分别读语境',161,text(160,25,label,gold,18)+
   path('M160 49 V71 H78 V97 M160 71 H242 V97',ink)+text(78,128,b,mint)+text(242,128,d,blue))+
   (i===3?evidence(c.bookLessons.get('R38'),0):evidence(t,j)),
  caption:'上方列所问的词，下方可返回教师原行。',bodyText,
  contrast:'相傅是职官比喻。天地之节与身体节律放在一起，不代表两者具有相同的结构或速度。',
  bids:i===3?'AR7UM8ZR ARR9VLED BR3VYETD BRHNWKL4 BR9RXLSL BRRL2F28':t.rows[j].bids.join(' '),
  teachers:[original('F13',j),original('R38',i===3?0:1)],links:[reading('本职 · 治节',13,{organ:3,role:4}),reading('职官 · 相傅',17,{tab:2,officer:1})],
  quiz:['“大治”在本段着重哪一层？',['协调的状态','节气的数量'],0,'先问治，再论节。']}
}
function observed({context:i},c){
 const t=c.bookLessons.get('R07'),q=c.bookLessons.get('Q14')
 return {title:'从时标到观察 · '+t.rows[i].from,controls:row('判断还需什么','context',['只看温度','再问体感','再读季节'],i,3),
  plot:compare('两次读数','同为 20 °C','另一份材料',['体感待问','体感另记','作者解释'][i])+evidence(t,i)+evidence(q,i===2?3:2),
  caption:'复用春秋同温的书面例。读数没有改动。',bodyText:'交节计算只给出历法参照。'+t.rows[i].to+'。即使有常位，还要分开条件、实际观察与解释。',
  contrast:'没有接入个人体感、地点或天气，不从历法生成观测结果。',bids:['BR6PMN9V',...q.rows[i===2?3:2].bids].join(' '),
  teachers:[original('R07',i),original('Q14',i===2?3:2)],links:[reading('回同温两读',32,{tab:2,context:[0,2,1][i]})],
  quiz:['同样的读数可以推定同感吗？',['可以','还要另问'],1,'体感和读数属于不同材料。']}
}
export const cadence=workshop(54,{scale:0,cycle:0,solar:24,role:1,context:0},'PBRC9ETTC PBR3VYETD PBR4UYEFR PBR92GNDP PBRRL2F28',
 [['图 399',compareTime],['相傅治节',offices],['常位与实测',observed]],(s,k,n,c)=>{
  if(k==='seasonPick')s.solar=n*6
  else if(k==='within')s.solar=(s.solar===24?c.clock.season:Math.floor(s.solar/6))*6+n
  else s[k]=n
 })
